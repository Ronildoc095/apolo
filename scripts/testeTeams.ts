// Testa o chat com o Teams aberto neste computador, do pedido em texto até a mensagem escrita na tela. Nunca envia: é sempre um ensaio.
// Uso: CONTATO_TESTE="nome da conversa" node scripts/testeTeams.ts. O conteúdo dessa conversa vai para a OpenAI.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { montar } from "../src/montar.ts";

process.env.TEAMS_ENSAIO = "1"; process.env.EMAIL_VIA = "desligado";
const contato = process.env.CONTATO_TESTE;
if (!contato) throw new Error("Defina CONTATO_TESTE com o nome de uma conversa do Teams.");
const s = await montar({ porta: 0, pastaDados: mkdtempSync(join(tmpdir(), "teams-")), chave: process.env.OPENAI_API_KEY!, lerPublico: (n) => readFileSync(`public/${n}`) });
s.central.on("pergunta", (q: any) => { console.log("  [tela]", q.texto.replace(/\n+/g, " / "), "→", q.botao); setTimeout(() => s.central.responder(q.id, true), 300); });
for (const pedido of ["Tenho mensagem não lida no Teams?", `Resuma a minha conversa com ${contato} no Teams.`, `Mande uma mensagem no Teams para ${contato} avisando que a reunião de amanhã passou para as 15h.`]) {
  const t = performance.now(), [r] = await s.gerenciador.iniciar([pedido]).fim;
  console.log(`${r!.estado === "concluida" ? "OK    " : "ERRADO"} ${((performance.now() - t) / 1000).toFixed(1)} s  ${pedido}\n       ${r!.resposta}`);
}
await s.fechar(); process.exit(0);
