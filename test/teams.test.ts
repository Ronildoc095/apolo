import assert from "node:assert/strict";
import { test } from "node:test";
import { criarTeams, paraChat } from "../src/teams.ts";

const nunca = new AbortController().signal;
const c = (id: string, nome: string) => ({ id, nome, quando: "10:00", previa: "oi", naoLida: false });
function montar(op: { ok?: boolean; conversas?: any[]; enviar?: () => any } = {}) {
  const pedidos: any[] = [], perguntas: any[] = [];
  const teams = criarTeams({
    confirmar: async (p) => { perguntas.push(p); return op.ok ?? false; },
    auxiliar: { fechar() {}, pedir: async (acao, dados: any) => {
      if (acao === "aquecer") return {}; // conexão antecipada, sem efeito
      pedidos.push({ acao, ...dados });
      if (acao === "conversas") return { itens: op.conversas ?? [c("id-ana", "Ana Júlia Lima"), c("id-g", "Projeto Farol")] };
      if (acao === "ler") return { itens: [{ de: "Ana", quando: "hoje", texto: "corpo secreto" }] };
      return op.enviar ? op.enviar() : { confirmado: true };
    } },
  });
  const enviar = (para: string, texto = "Olá\nTudo bem?") => teams.executar("enviar_mensagem_teams", JSON.stringify({ para, texto }), nunca, "s");
  return { teams, enviar, perguntas, enviados: () => pedidos.filter((p) => p.acao === "enviar") };
}

test("sem o clique, nenhuma mensagem é enviada", async () => {
  const t = montar();
  assert.match((await t.enviar("Ana")).resumo, /Nada foi enviado/);
  assert.equal(t.enviados().length, 0);
});
test("envia à conversa confirmada exatamente o texto visto", async () => {
  const t = montar({ ok: true });
  assert.match((await t.enviar("ana julia")).resumo, /enviada para Ana Júlia Lima/);
  assert.ok(t.perguntas[0].texto.includes("Ana Júlia Lima") && t.perguntas[0].texto.includes("Olá\nTudo bem?"));
  assert.deepEqual(t.enviados(), [{ acao: "enviar", id: "id-ana", texto: "Olá\nTudo bem?" }]);
});
test("nome ambíguo ou desconhecido não chega à confirmação", async () => {
  const t = montar({ ok: true, conversas: [c("1", "Ana Lima"), c("2", "Ana Souza"), c("3", "Mariana Reis")] });
  await assert.rejects(t.enviar("Ana"), /mais de uma conversa.*Ana Lima; Ana Souza\./);
  await assert.rejects(t.enviar("Pedro"), /Não encontrei/);
  await assert.rejects(t.enviar(""), /com quem/);
  assert.equal(t.perguntas.length + t.enviados().length, 0);
  assert.match((await t.enviar("Mariana")).resumo, /Mariana Reis/);
});
test("falha depois de autorizar não repete e avisa da dúvida", async () => {
  const t = montar({ ok: true, enviar: () => { throw new Error("O Teams demorou demais."); } });
  await assert.rejects(t.enviar("Ana"), /Não sei se a mensagem saiu/);
  assert.equal(t.enviados().length, 1);
});
test("o conteúdo das mensagens fica fora do histórico, e o identificador fora do modelo", async () => {
  const t = montar();
  const l = await t.teams.executar("ler_conversa_teams", '{"conversa":"farol","quantidade":5}', nunca, "s");
  assert.ok(!l.resumo.includes("secreto") && l.conteudo.includes("secreto"));
  assert.ok(!(await t.teams.executar("listar_conversas_teams", '{"somente_nao_lidas":false,"busca":""}', nunca, "s")).conteudo.includes("id-ana"));
});
test("tira a formatação que o Teams mudaria enquanto digita", () => {
  assert.equal(paraChat("# Resumo\r\n- **Prazo:** 15/03\n* `contrato`\n1. Ana\n\n\n\n> fim _ok_"), "Resumo\n• Prazo: 15/03\n• contrato\n1 - Ana\n\nfim ok");
  assert.equal(paraChat("ok :) valeu ;) 10:30"), "ok 🙂 valeu 😉 10:30");
  for (const t of ["2 * 3 * 4", "arquivo_final_v2.xlsx", "R$ 1.234,50 — ok?"]) assert.equal(paraChat(t), t);
});
