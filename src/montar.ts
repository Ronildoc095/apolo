import { join } from "node:path";
import { Central } from "./central.ts";
import { comMemoria, criarAuxiliar, criarEmail } from "./email.ts";
import { executorDemo } from "./executorDemo.ts";
import { criarOpenAI, type Modo } from "./executorOpenAI.ts";
import { lerSites, type Atalho } from "./atalhos.ts";
import { montarGramatica } from "./gramatica.ts";
import { Gerenciador } from "./gerenciador.ts";
import { criarNavegador } from "./navegador.ts";
import { criarTeams } from "./teams.ts";
import { criarParticipante } from "./participante.ts";
import { iniciarVoz } from "./vozLive.ts";
import { Reuniao, transcritorOpenAI } from "./reuniao.ts";
import { iniciarServidor } from "./servidor.ts";
import { provedor } from "./provedor.ts";

/** Junta todas as partes. Usado pelo terminal e pelo Electron. */
export async function montar(op: { porta: number; pastaDados: string; pastaReunioes?: string; lerPublico: (nome: string) => Buffer; chave?: string }) {
  const ia = provedor(), modelo = ia.modelo;
  // Sem o modelo local (npm run preparar), tudo funciona, menos a ativação pelo nome.
  let vocabulario: Set<string> | null = null;
  try { vocabulario = new Set(op.lerPublico("voz-local/vocabulario.txt").toString("utf8").split("\n")); } catch { /* não preparado */ }
  const central = new Central(join(op.pastaDados, "preferencias.json"), (p) => !vocabulario || vocabulario.has(p));
  const visivel = (modo: Modo) => modo === "padrao" ? central.preferencias.visivel : modo === "visivel";

  // Outlook do próprio computador, clássico ou novo. EMAIL_VIA força um deles ("desligado" remove).
  // EMAIL_ENSAIO=1 prepara tudo e pede a confirmação, mas não envia.
  const via = process.env.EMAIL_VIA ?? "auto";
  const email = op.chave && process.platform === "win32" && via !== "desligado"
    ? criarEmail({ confirmar: central.confirmar, auxiliar: comMemoria(criarAuxiliar({ nome: "outlook", script: op.lerPublico("outlook.ps1"), pastaDados: op.pastaDados, via, ensaio: process.env.EMAIL_ENSAIO === "1" })) }) : undefined;

  // Chat do Teams aberto no computador. TEAMS=desligado remove; TEAMS_ENSAIO=1 escreve, confere e apaga, sem enviar.
  const teams = op.chave && process.platform === "win32" && process.env.TEAMS !== "desligado"
    ? criarTeams({ confirmar: central.confirmar, auxiliar: comMemoria(criarAuxiliar({ nome: "teams", script: op.lerPublico("teams.ps1"), pastaDados: op.pastaDados, ensaio: process.env.TEAMS_ENSAIO === "1" })) }) : undefined;

  // Atalhos de sites: os da casa mais os de sites.json, na pasta de dados. FONTES=desligado volta tudo para a busca na web.
  const sites = lerSites(join(op.pastaDados, "sites.json")), fontes = process.env.FONTES !== "desligado";
  const openai = op.chave ? criarOpenAI({ sites: Object.keys(sites), fontes,
    chave: op.chave, modelo, limiteChamadas: Number(process.env.LIMITE_CHAMADAS ?? 500), email, teams, reuniao: ia.modeloTranscricao ? () => reuniao! : undefined,
    navegar: (tarefa, modo, sinal, ctx, atalho) => navegador!.limitar(() => navegador!.executar(tarefa, visivel(modo), sinal, ctx, atalho)),
  }) : null;
  const reuniao = openai && ia.modeloTranscricao ? new Reuniao({
    pasta: op.pastaReunioes ?? join(op.pastaDados, "reunioes"), resumir: openai.resumir,
    transcrever: transcritorOpenAI({ chave: op.chave!, modelo: ia.modeloTranscricao }),
  }) : undefined;
  const navegador = openai ? criarNavegador({ sites,
    chamar: openai.chamar, confirmar: central.confirmar, modelo: process.env.MODELO_NAVEGADOR,
    simultaneas: Number(process.env.NAVEGADORES ?? 2),
  }) : null;

  // Troque o executor pela função que roda o seu agente.
  const gerenciador = new Gerenciador({
    banco: join(op.pastaDados, "sessoes.db"), executor: openai?.executor ?? executorDemo, simultaneas: Number(process.env.SIMULTANEAS ?? 3),
  });

  const navegar = navegador ? async (tarefa: string, modo: Modo, atalho?: Atalho) => {
    const { fim } = gerenciador.iniciar([tarefa], { limitar: navegador.limitar, executor: (p, sinal, ctx) => navegador.executar(p, visivel(modo), sinal, ctx, atalho) });
    return (await fim)[0]!;
  } : undefined;

  // O Apolo como convidado em reuniões do Teams. Quem fala com ele ali pode ser qualquer pessoa: e-mail, agenda e chat pedem
  // autorização na tela, e REUNIAO_EMAIL=0, REUNIAO_TEAMS=0 ou REUNIAO_SITES=0 tiram cada recurso só das reuniões.
  const maxHoras = Number(process.env.REUNIAO_MAX_HORAS ?? 3);
  const participante = reuniao && ia.voz ? criarParticipante({
    nome: process.env.NOME_REUNIAO ?? "Apolo - assistente de IA", reuniao, maxHoras, permitirLocal: process.env.REUNIAO_TESTE === "1",
    abrirVoz: (eventos) => iniciarVoz({
      ...eventos, chave: op.chave!, gerenciador, sites: Object.keys(sites), fontes, reuniao, naReuniao: true, autorizar: central.confirmar,
      email: process.env.REUNIAO_EMAIL === "0" ? undefined : email, teams: process.env.REUNIAO_TEAMS === "0" ? undefined : teams, navegar: process.env.REUNIAO_SITES === "0" ? undefined : navegar,
      porNome: false, nome: "Apolo", modeloBackend: modelo,
      modelo: ia.modeloVoz, voz: central.preferencias.voz, maxSegundos: maxHoras * 3600, silencioSegundos: 0,
    }),
  }) : undefined;

  const servidor = await iniciarServidor({
    porta: op.porta, gerenciador, central, email, teams, reuniao, participante, lerPublico: op.lerPublico, sites: Object.keys(sites), fontes, openai, chave: op.chave, modeloBackend: modelo, gramatica: vocabulario && openai ? () => montarGramatica(central.preferencias.nome, vocabulario) : undefined,
    navegar,
  });
  return { porta: servidor.porta, central, gerenciador, reuniao, participante, fechar: async () => { await participante?.fechar(); servidor.fechar(); email?.fechar(); teams?.fechar(); await navegador?.fechar(); } };
}
