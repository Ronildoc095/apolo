import WebSocket from "ws";
import { criarAuxiliar } from "./email.ts";
import { cabecalhosIA, erroIA, provedor, responderIA, urlIA } from "./provedor.ts";
import { executarFonte } from "./fontes.ts";
import { criarNavegador } from "./navegador.ts";

type Opcoes = { pastaDados: string; lerPublico: (nome: string) => Buffer; chave?: string; aoAndar?: (texto: string) => void };

/** Mede cada parte neste computador. Só lê e só anota tempos: não envia nada e não registra nomes, assuntos nem textos. */
export async function medirVelocidade(op: Opcoes): Promise<string> {
  const linhas: string[] = [], ia = provedor();
  /** `referencia`: tempo medido no computador em que o Apolo foi feito. */
  async function medir(nome: string, referencia: string, f: () => Promise<unknown>, vezes = 1): Promise<boolean> {
    op.aoAndar?.(nome);
    const tempos: number[] = [];
    try {
      for (let i = 0; i < vezes; i++) { const t = performance.now(), r = await f(); tempos.push(typeof r === "number" ? r : performance.now() - t); }
      const s = (ms: number) => (ms / 1000).toFixed(ms < 995 ? 2 : 1).replace(".", ",") + " s", meio = [...tempos].sort((a, b) => a - b)[Math.floor(tempos.length / 2)]!;
      linhas.push(`${nome.padEnd(44)} ${s(meio).padStart(7)}   referência ${referencia}${vezes > 1 ? `   (1ª vez ${s(tempos[0]!)})` : ""}`);
      return true;
    } catch (e: any) { linhas.push(`${nome.padEnd(44)}  FALHOU   ${String(e?.message ?? "erro").split("\n")[0]!.slice(0, 160)}`); return false; }
  }
  const titulo = (t: string) => linhas.push("", t);

  titulo(ia.nome.toUpperCase());
  if (!op.chave) linhas.push("Sem chave configurada: etapa pulada.");
  else {
    const responder = async (extra: object, input = "Responda só: ok") => {
      await responderIA(op.chave!, { max_output_tokens: 800, reasoning: { effort: "low" }, input, ...extra }, AbortSignal.timeout(30_000));
    };
    if (await medir(`Rede até a ${ia.nome}`, "0,2 s", async () => { await (await fetch(ia.base + "/models", { method: "HEAD", signal: AbortSignal.timeout(10_000) })).arrayBuffer(); }, 3)
      && await medir("Resposta curta do modelo", "0,7 s", () => responder({}), 3)) {
      if (ia.buscaWeb) await medir("Busca na web", "2,5 a 5 s", () => responder({ tools: [{ type: "web_search" }], tool_choice: "required" }, "Qual a capital da Austrália? Responda em uma palavra."));
      if (ia.voz) await medir("Abrir a conversa de voz", "ainda não medida", () => abrirVoz(op.chave!));
    }
  }

  titulo("FONTES DIRETAS");
  await medir("Bolsa (B3)", "0,1 a 0,6 s", () => executarFonte("cotacao_bolsa", '{"codigos":["PETR4"]}'));
  await medir("Banco Central", "0,1 a 0,8 s", () => executarFonte("indicadores_economia", '{"quais":["selic"]}'));
  await medir("Resultado de empresa (CVM)", "0,4 s", () => executarFonte("resultado_empresa", '{"empresa":"Petrobras","periodo":"ultimo_trimestre"}'));
  await medir("Notícias", "0,6 s", () => executarFonte("noticias", '{"assunto":""}'));

  titulo("NAVEGADOR");
  const navegador = criarNavegador({ chamar: async () => { throw new Error("O site não abriu."); }, confirmar: async () => false, simultaneas: 1 });
  await medir("Abrir o Edge oculto e um site", "1 a 2 s", () => navegador.executar("medir", false, new AbortController().signal, { id: "", progresso() {}, naoGravar() {} }, { site: "wikipedia", busca: "Brasil", soAbrir: true }));
  await navegador.fechar();

  if (process.platform === "win32") for (const [nome, rotulo, etapas] of [
    ["outlook", "OUTLOOK", [["Listar e-mails", "0,1 a 0,8 s", "listar", { quantidade: 10, naoLidos: false, busca: "" }], ["Agenda de hoje", "0,1 s no clássico; 1,3 a 2,3 s no novo", "agenda", { dias: 1 }]]],
    ["teams", "TEAMS", [["Listar conversas", "0,2 a 1 s", "conversas", { naoLidas: false, busca: "", quantidade: 30 }]]],
  ] as const) {
    titulo(rotulo);
    const a = criarAuxiliar({ nome, script: op.lerPublico(`${nome}.ps1`), pastaDados: op.pastaDados, via: process.env.EMAIL_VIA ?? "auto", ensaio: true });
    let classico: boolean | undefined;
    // Se a empresa bloquear scripts, a falha aparece aqui e o resto é pulado.
    if (await medir("Conectar", "1 a 1,3 s", async () => { classico = (await a.pedir("aquecer")).classico; })) {
      if (nome === "outlook") linhas.push(`Tipo de Outlook usado: ${classico ? "clássico" : "novo"}`);
      for (const [etapa, ref, acao, dados] of etapas) await medir(etapa, ref, () => a.pedir(acao, dados), 2);
    }
    a.fechar();
  }
  return ["TESTE DE VELOCIDADE DO APOLO", new Date().toLocaleString("pt-BR"), "Este arquivo tem só tempos: nenhum e-mail, nome ou mensagem.", ...linhas, ""].join("\r\n");
}

/** Devolve o tempo até a conversa ficar pronta e já encerra: custa menos de 1 segundo de voz. */
export const abrirVoz = async (chave: string): Promise<number> => { const headers = await cabecalhosIA(chave), ia = provedor(); return new Promise<number>((ok, erro) => {
  const t = performance.now(), ws = new WebSocket(urlIA("voz", ia.modeloVoz), { headers, handshakeTimeout: 10_000 });
  const fim = (e?: Error) => { clearTimeout(prazo); const ms = performance.now() - t; setTimeout(() => ws.terminate(), 500); e ? erro(e) : ok(ms); };
  const prazo = setTimeout(() => fim(new Error("A voz não respondeu em 15 s. A rede pode bloquear WebSocket.")), 15_000);
  ws.on("open", () => ws.send(JSON.stringify({ type: "session.start", session: { model: ia.modeloVoz, audio: { ...(ia.bridge ? {} : { format: { type: "audio/pcm", rate: 24000 } }), output: { voice: process.env.IA_VOZ ?? "tempo" } } } })));
  ws.on("message", (d) => { const e = JSON.parse(d.toString()); if (e.type === "session.started") { ws.send(JSON.stringify({ type: "session.close" })); fim(); } if (e.type === "error") fim(new Error(erroIA(0, e.error?.code))); });
  ws.on("error", (e) => fim(new Error(`Sem conexão de voz: ${e.message}`)));
}); };
