import assert from "node:assert/strict";
import { test } from "node:test";
import { comMemoria, criarEmail } from "../src/email.ts";

const semCancelar = new AbortController().signal;
function montar(op: { ok?: boolean; contatos?: any[]; enviar?: () => any; ler?: any; agenda?: any } = {}) {
  const pedidos: any[] = [], perguntas: any[] = [];
  const email = criarEmail({
    confirmar: async (p) => { perguntas.push(p); return op.ok ?? false; },
    auxiliar: { fechar() {}, pedir: async (acao, dados: any) => {
      if (acao === "aquecer") return {}; // conexão antecipada, sem efeito
      pedidos.push({ acao, ...dados });
      if (acao === "conta") return { via: "classico", conta: "eu@x.com" };
      if (acao === "contato") return { itens: op.contatos ?? [] };
      if (acao === "listar") return { itens: [{ id: "ID-LONGO", de: "Ana", assunto: "Oi" }] };
      if (acao === "ler") return op.ler ?? { texto: "corpo" };
      if (acao === "agenda") return op.agenda;
      return op.enviar ? op.enviar() : { confirmado: true };
    } },
  });
  const enviar = (para: string[], assunto = "Oi", texto = "Olá\nTudo bem?") => email.executar("enviar_email", JSON.stringify({ para, assunto, texto }), semCancelar, "s");
  return { email, enviar, pedidos, perguntas, enviados: () => pedidos.filter((p) => p.acao === "enviar") };
}

test("sem autorização, nada é enviado", async () => {
  const t = montar();
  assert.match((await t.enviar(["ana@x.com"])).resumo, /não foi autorizado/);
  assert.equal(t.enviados().length, 0);
});

test("envia exatamente o que a pessoa viu", async () => {
  const t = montar({ ok: true, contatos: [{ nome: "Ana Lima", endereco: "ana@x.com" }] });
  await t.enviar(["Ana"]);
  for (const x of ["eu@x.com", "Ana Lima <ana@x.com>", "Assunto: Oi", "Olá\nTudo bem?"]) assert.ok(t.perguntas[0].texto.includes(x), x);
  assert.ok(!t.perguntas[0].fala.includes("Tudo bem"));
  assert.deepEqual(t.enviados(), [{ acao: "enviar", via: "classico", de: "eu@x.com", para: ["ana@x.com"], assunto: "Oi", texto: "Olá\nTudo bem?" }]);
});

test("contato desconhecido, duplicado ou endereço inválido não chega à confirmação", async () => {
  const dois = [{ nome: "Ana A", endereco: "a@x.com" }, { nome: "Ana B", endereco: "b@x.com" }];
  await assert.rejects(montar({ ok: true }).enviar(["Ana"]), /Não encontrei/);
  await assert.rejects(montar({ ok: true, contatos: dois }).enviar(["Ana"]), /mais de um contato/);
  const t = montar({ ok: true });
  for (const p of ["ana@", "a@b", "a@x.com,b@x.com", "a@x.com?bcc=c@x.com"]) await assert.rejects(t.enviar([p]), /não parece válido/, p);
  await assert.rejects(t.enviar([]));
  assert.equal(t.perguntas.length + t.enviados().length, 0);
});

test("falha depois de autorizar não repete e avisa da dúvida", async () => {
  const t = montar({ ok: true, enviar: () => { throw new Error("O Outlook demorou demais."); } });
  await assert.rejects(t.enviar(["a@x.com"]), /Não sei se o e-mail saiu/);
  assert.equal(t.enviados().length, 1);
});

test("o modelo recebe números, e o histórico não recebe o conteúdo", async () => {
  const t = montar();
  const l = await t.email.executar("listar_emails", '{"quantidade":999,"somente_nao_lidos":false,"busca":""}', semCancelar, "s");
  assert.ok(!l.conteudo.includes("ID-LONGO") && !l.resumo.includes("Ana"));
  assert.equal(t.pedidos[0].quantidade, 30);
  await t.email.executar("ler_email", '{"numero":1}', semCancelar, "s");
  assert.equal(t.pedidos.at(-1).id, "ID-LONGO");
});

test("agenda incompleta ou com vários calendários vem com aviso, também na tela de autorização", async () => {
  const itens = [{ assunto: "Dentista", inicio: "24/12/2026 14:00", fim: "15:00", local: "", diaInteiro: false }];
  const ver = async (agenda: any) => montar({ agenda }).email.executar("ver_agenda", '{"dias":7}', semCancelar, "s");
  const certo = await ver({ itens, faltaram: 0, calendarios: 1 });
  assert.equal(certo.previa, "Dentista · 24/12/2026 14:00 · 15:00");
  assert.ok(!certo.conteudo.includes("Avise"));
  assert.ok(!(await ver({ itens })).conteudo.includes("Avise")); // Outlook clássico
  const r = await ver({ itens, faltaram: 2, calendarios: 3 });
  for (const t of [r.previa!, r.conteudo]) assert.match(t, /não consegui ler.*3 calendários/);
});

test("conversa com várias mensagens aparece inteira na autorização", async () => {
  const t = montar({ ler: { assunto: "Prazo", mensagens: [{ de: "Ana", texto: "Pode ser dia 5?" }, { de: "Beto", texto: "Pode" }] } });
  await t.email.executar("listar_emails", '{"quantidade":5,"somente_nao_lidos":false,"busca":""}', semCancelar, "s");
  assert.equal((await t.email.executar("ler_email", '{"numero":1}', semCancelar, "s")).previa, "Prazo\nAna · Pode ser dia 5?\nBeto · Pode");
});

test("leitura fica guardada por pouco tempo; abrir ou enviar apaga; erro não fica", async () => {
  let n = 0, falhar = false;
  const m = comMemoria({ fechar() {}, pedir: async (acao) => { n++; if (falhar) throw new Error("x"); return { acao, itens: [n] }; } }, 0.2);
  const [a, b] = await Promise.all([m.pedir("listar", { q: 1 }), m.pedir("listar", { q: 1 })]);
  assert.equal(n, 1); a.itens.push(9); assert.deepEqual(b.itens, [1]); assert.deepEqual((await m.pedir("listar", { q: 1 })).itens, [1]);
  await m.pedir("listar", { q: 2 }); assert.equal(n, 2);
  await m.pedir("enviar"); await m.pedir("listar", { q: 1 }); assert.equal(n, 4);
  await new Promise((r) => setTimeout(r, 250)); await m.pedir("listar", { q: 1 }); assert.equal(n, 5);
  await m.pedir("enviar"); falhar = true; await assert.rejects(m.pedir("listar", { q: 1 })); falhar = false; await m.pedir("listar", { q: 1 }); assert.equal(n, 8);
});

test("no Outlook clássico, a semana lida antes responde a agenda de hoje sem incluir os outros dias", async () => {
  const pedidos: any[] = [], dia = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("pt-BR") + " 10:00"; };
  const email = criarEmail({ confirmar: async () => false, auxiliar: comMemoria({ fechar() {}, pedir: async (acao, dados: any) => {
    if (acao === "aquecer") return { classico: true, silencioso: true };
    pedidos.push([acao, dados.dias ?? dados.naoLidos]);
    return { itens: acao === "agenda" ? [{ assunto: "Hoje", inicio: dia(0) }, { assunto: "Amanhã", inicio: dia(1) }] : [] };
  } }) });
  await email.adiantar!();
  assert.deepEqual(pedidos, [["listar", false], ["listar", true], ["agenda", 7]]);
  const hoje = await email.executar("ver_agenda", '{"dias":1}', semCancelar, "s");
  assert.match(hoje.conteudo, /Hoje/); assert.doesNotMatch(hoje.conteudo, /Amanhã/);
  assert.match((await email.executar("ver_agenda", '{"dias":2}', semCancelar, "s")).conteudo, /Amanhã/);
  assert.equal(pedidos.length, 3);
});

test("com a janela minimizada, nada é lido antes: ela apareceria na tela", async () => {
  const pedidos: string[] = [];
  const email = criarEmail({ confirmar: async () => false, auxiliar: comMemoria({ fechar() {}, pedir: async (acao) => { pedidos.push(acao); return { classico: false, silencioso: false }; } }) });
  await email.adiantar!();
  assert.ok(pedidos.every((p) => p === "aquecer"));
});
