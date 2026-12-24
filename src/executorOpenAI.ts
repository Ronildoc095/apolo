import { executorDemo } from "./executorDemo.ts";
import { ehEmail, FERRAMENTAS_EMAIL, INSTRUCOES_EMAIL, type Email } from "./email.ts";
import { ehTeams, FERRAMENTAS_TEAMS, INSTRUCOES_TEAMS } from "./teams.ts";
import { FERRAMENTA_REUNIAO, type Reuniao } from "./reuniao.ts";
import type { Contexto, Executor } from "./gerenciador.ts";
import type { Atalho } from "./atalhos.ts";
import { ehFonte, executarFonte, FERRAMENTAS_FONTES, INSTRUCOES_FONTES } from "./fontes.ts";
import { provedor, responderIA } from "./provedor.ts";

export const FERRAMENTAS = [
  { type: "function", name: "clima", description: "Clima atual de uma cidade.", strict: true,
    parameters: { type: "object", properties: { cidade: { type: "string" } }, required: ["cidade"], additionalProperties: false } },
  { type: "function", name: "cotacao", description: "Cotação atual em reais.", strict: true,
    parameters: { type: "object", properties: { moeda: { type: "string", enum: ["dólar", "euro", "bitcoin"] } }, required: ["moeda"], additionalProperties: false } },
  { type: "function", name: "horas", description: "Hora atual do computador.", strict: true,
    parameters: { type: "object", properties: {}, required: [], additionalProperties: false } },
];

/** Ferramenta de navegação: roda em segundo plano e avisa quando termina. */
export const ferramentaNavegar = (sites: string[]) => ({ type: "function", name: "navegar", strict: true,
  description: "Abre um navegador de verdade e executa uma tarefa em um site (entrar, buscar, clicar, preencher, consultar). Use quando a pessoa pedir para abrir, acessar ou fazer algo em um site. Uma chamada por tarefa independente.",
  parameters: { type: "object", properties: {
    tarefa: { type: "string", description: "Tarefa completa, com site e todos os detalhes ditos pela pessoa" },
    modo: { type: "string", enum: ["padrao", "oculto", "visivel"], description: "visivel quando o resultado é para ver ou ouvir na tela, como vídeo ou música, ou quando a pessoa pedir para ver; oculto se ela pedir para esconder; nos outros casos, padrao" },
    site: { type: "string", enum: [...sites, "outro"], description: "Site da tarefa, para abrir direto" },
    busca: { type: "string", description: "O que procurar no site; vazio para a página inicial" },
    so_abrir: { type: "boolean", description: "true quando basta abrir o site ou a busca, ou tocar uma música ou vídeo no YouTube; false quando é preciso ler, escolher, preencher ou responder algo" },
  }, required: ["tarefa", "modo", "site", "busca", "so_abrir"], additionalProperties: false } });
export const atalhoDe = (a: any): Atalho => ({ site: String(a.site ?? ""), busca: String(a.busca ?? ""), soAbrir: a.so_abrir === true });
export type Modo = "padrao" | "oculto" | "visivel";

/** Traduz a chamada de ferramenta do modelo em um pedido para o executor. */
export function pedidoDaFerramenta(nome: string, argumentos: string): string {
  const a = JSON.parse(argumentos || "{}");
  if (nome === "clima") return `clima em ${a.cidade}`;
  if (nome === "cotacao") return `cotação do ${a.moeda}`;
  if (nome === "horas") return "que horas são";
  throw new Error(`Ferramenta desconhecida: ${nome}`);
}

/** Frase curta, sem sinal de lista: não precisa do modelo para separar. Se errar, o executor ainda chama várias ferramentas de uma vez. */
export const umPedidoSo = (fala: string) => fala.length <= 140 && !/[,;\n]|[.!?]\s+\S|\s(e|também|depois|além|mais)\s/iu.test(fala.trim());

// Estas ferramentas já devolvem a frase pronta. Se ela responde tudo, o modelo não precisa reescrever.
const PRONTAS = new Set(["horas", "clima", "cotacao", "cotacao_bolsa", "indicadores_economia", "navegar", "enviar_email", "enviar_mensagem_teams"]);
const comBasta = (t: any) => !PRONTAS.has(t.name) ? t : { ...t, parameters: { ...t.parameters,
  properties: { ...t.parameters.properties, basta: { type: "boolean", description: "true quando o resultado desta ferramenta, sozinho, responde tudo o que foi pedido. false se ainda faltar calcular, comparar, opinar ou fazer outra coisa" } },
  required: [...t.parameters.required, "basta"] } };
const frase = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Tira as citações que a busca na web coloca no texto. */
export const semLinks = (t: string) => t.replace(/\s*\(\[[^\]]*\]\([^)]*\)\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").trim();

/** Separa a fala e executa cada tarefa com o modelo. Endereço, login e formato ficam em provedor.ts. */
export function criarOpenAI(opcoes: {
  chave: string; modelo: string; limiteChamadas: number;
  navegar?: (tarefa: string, modo: Modo, sinal: AbortSignal, ctx: Contexto, atalho: Atalho) => Promise<string>;
  sites?: string[];
  fontes?: boolean;
  email?: Email;
  teams?: Email;
  reuniao?: () => Reuniao;
}) {
  const uso = { chamadas: 0, entrada: 0, saida: 0 };

  function contarChamada(): void {
    if (uso.chamadas >= opcoes.limiteChamadas) throw new Error("Limite de chamadas ao modelo atingido. Reinicie o servidor para continuar.");
    uso.chamadas++;
  }

  async function chamar(corpo: object, sinal: AbortSignal): Promise<any> {
    contarChamada();
    const d = await responderIA(opcoes.chave, { model: opcoes.modelo, max_output_tokens: 1500, reasoning: { effort: "low" }, include: ["reasoning.encrypted_content"], ...corpo },
      AbortSignal.any([sinal, AbortSignal.timeout(60_000)]));
    uso.entrada += d.usage?.input_tokens ?? 0;
    uso.saida += d.usage?.output_tokens ?? 0;
    if (d.status !== "completed") throw new Error("O modelo não terminou a resposta.");
    return d;
  }

  const textoDe = (d: any): string => d.output
    .filter((o: any) => o.type === "message")
    .flatMap((o: any) => o.content.filter((c: any) => c.type === "output_text").map((c: any) => c.text)).join("").trim();

  async function separar(fala: string): Promise<string[]> {
    if (umPedidoSo(fala)) return [fala]; // economiza uma ida ao modelo
    const d = await chamar({
      instructions: "Divida a fala do usuário em tarefas independentes que possam rodar em paralelo. Cada tarefa deve fazer sentido sozinha. Se uma depende do resultado de outra, junte as duas. Não invente tarefas e não responda a elas.",
      input: fala,
      text: { format: { type: "json_schema", name: "tarefas", strict: true, schema: {
        type: "object", properties: { tarefas: { type: "array", items: { type: "string" } } }, required: ["tarefas"], additionalProperties: false } } },
    }, new AbortController().signal);
    return (JSON.parse(textoDe(d)).tarefas as string[]).map((t) => t.trim()).filter(Boolean).slice(0, 10);
  }

  const executor: Executor = async (pedido, sinal, ctx) => {
    const input: any[] = [{ role: "user", content: pedido }];
    for (let passo = 0; passo < 4; passo++) {
      const d = await chamar({
        instructions: "Você é um assistente de voz. Responda em português do Brasil, em até duas frases, sem formatação. Use as ferramentas para dados atuais. Para uma informação da internet, use a busca na web. Use navegar só quando a pessoa pedir para abrir, tocar, preencher ou fazer algo em um site, ou citar o site. Para preço de produto, use a busca na web, a não ser que peçam para abrir o site. Para perguntas sobre a reunião, use consultar_reuniao. Se faltar um dado atual, diga isso." + (provedor().buscaWeb ? "" : "\nA busca na web está desligada: para o que as outras ferramentas não trouxerem, diga que não consegue consultar a internet.") + (opcoes.fontes ? "\n" + INSTRUCOES_FONTES : "") + (opcoes.email ? "\n" + INSTRUCOES_EMAIL : "") + (opcoes.teams ? "\n" + INSTRUCOES_TEAMS : ""),
        input, tools: [...[...FERRAMENTAS, ...(opcoes.fontes ? FERRAMENTAS_FONTES : []), ...(opcoes.navegar ? [ferramentaNavegar(opcoes.sites ?? [])] : []), ...(opcoes.email ? FERRAMENTAS_EMAIL : []), ...(opcoes.teams ? FERRAMENTAS_TEAMS : []), ...(opcoes.reuniao ? [FERRAMENTA_REUNIAO] : [])].map(comBasta), { type: "web_search" }],
      }, sinal);
      const usos = d.output.filter((o: any) => o.type === "function_call");
      if (!usos.length) return semLinks(textoDe(d)) || "Sem resposta.";
      let falhou = false;
      const saidas = await Promise.all(usos.map(async (u: any) => {
        const a = JSON.parse(u.arguments || "{}");
        const acao = (async () => u.name === "navegar" && opcoes.navegar
          ? opcoes.navegar(a.tarefa, a.modo, sinal, ctx, atalhoDe(a))
          : opcoes.reuniao && u.name === "consultar_reuniao"
            ? (ctx.naoGravar(), Promise.resolve(opcoes.reuniao().consultar()))
          : opcoes.email && ehEmail(u.name)
            ? (ctx.naoGravar(), opcoes.email.executar(u.name, u.arguments, sinal, ctx.id).then((r) => r.conteudo))
          : opcoes.teams && ehTeams(u.name)
            ? (ctx.naoGravar(), opcoes.teams.executar(u.name, u.arguments, sinal, ctx.id).then((r) => r.conteudo))
          : opcoes.fontes && ehFonte(u.name) ? executarFonte(u.name, u.arguments)
          : executorDemo(pedidoDaFerramenta(u.name, u.arguments), sinal))();
        const output = await acao.catch((e: Error) => { falhou = true; return `Erro: ${e.message}`; });
        return { type: "function_call_output", call_id: u.call_id, output };
      }));
      if (!falhou && usos.every((u: any) => PRONTAS.has(u.name) && JSON.parse(u.arguments || "{}").basta === true)) return saidas.map((s) => frase(s.output)).join(" ");
      input.push(...d.output, ...saidas);
    }
    throw new Error("A tarefa passou do limite de passos.");
  };

  const resumir = async (instructions: string, input: string): Promise<string> =>
    textoDe(await chamar({ instructions, input, max_output_tokens: 6000 }, new AbortController().signal)) || "Sem resumo.";

  return { separar, executor, chamar, resumir, uso };
}
