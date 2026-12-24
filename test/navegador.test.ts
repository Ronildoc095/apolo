import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { Central } from "../src/central.ts";
import { criarNavegador, pedeConfirmacao, validarEndereco } from "../src/navegador.ts";

// Site de mentira: conta quantos formulários realmente chegaram.
let enviados = 0, base = "";
const site = createServer((q, r) => {
  if (q.url === "/recusa") return void r.writeHead(403).end("não");
  if (q.method === "POST") { enviados++; return void r.end("<h1>Recebido</h1>"); }
  r.setHeader("content-type", "text/html; charset=utf-8");
  r.end(`<h1>Loja</h1><a href="/outra">Ver outra</a><form method="post"><input aria-label="Nome"><input type="password" aria-label="Senha"><button>Continuar</button></form><button onclick="document.title='comprou'">Comprar agora</button>`);
});
before(() => new Promise<void>((ok) => site.listen(0, "127.0.0.1", () => { base = `http://127.0.0.1:${(site.address() as AddressInfo).port}/`; ok(); })));
after(() => { site.close(); site.closeAllConnections(); });

/** Modelo de mentira: segue um roteiro, achando a referência do elemento pelo nome na página. */
function roteiro(passos: Array<[string, any, string?]>) {
  const vistos: string[] = [];
  let i = 0;
  const chamar = async (corpo: any) => {
    const ultimo = corpo.input.at(-1);
    vistos.push(ultimo.output ?? "");
    const [name, args, alvo] = passos[i++]!;
    if (alvo) args.ref = new RegExp(`"?${alvo}"?[^\\n]*\\[ref=(\\w+)\\]`).exec(ultimo.output)?.[1] ?? "nada";
    return { output: [{ type: "function_call", name, call_id: `c${i}`, arguments: JSON.stringify(args) }] };
  };
  return { chamar, vistos };
}
const ctx = { id: "s1", progresso: () => {} };
const sinal = () => new AbortController().signal;

test("ação que envia só acontece com autorização", { timeout: 60_000 }, async () => {
  for (const autoriza of [false, true]) {
    const perguntas: string[] = [];
    // O modelo diz que NÃO é sensível: a barreira do código precisa pegar mesmo assim.
    const r = roteiro([["abrir", { url: base }], ["clicar", { elemento: "Continuar", sensivel: false }, "Continuar"], ["concluir", { resposta: "ok", sucesso: true }]]);
    const n = criarNavegador({ chamar: r.chamar, simultaneas: 1, permitirLocal: true, confirmar: async (p) => { perguntas.push(p.texto); return autoriza; } });
    enviados = 0;
    assert.equal(await n.executar("x", false, sinal(), ctx), "ok");
    await n.fechar();
    assert.equal(perguntas.length, 1);
    assert.equal(enviados, autoriza ? 1 : 0);
    if (!autoriza) assert.match(r.vistos[2]!, /não autorizou/);
  }
});

test("não digita senha, segue links sem perguntar e barra o botão de compra", { timeout: 60_000 }, async () => {
  let perguntas = 0;
  const r = roteiro([
    ["abrir", { url: base }], ["digitar", { texto: "123", enter: false, sensivel: false }, "Senha"], ["clicar", { elemento: "x", sensivel: false }, "Ver outra"],
    ["clicar", { elemento: "x", sensivel: false }, "Comprar agora"], ["concluir", { resposta: "fim", sucesso: true }],
  ]);
  const n = criarNavegador({ chamar: r.chamar, simultaneas: 1, permitirLocal: true, confirmar: async () => { perguntas++; return false; } });
  await n.executar("x", false, sinal(), ctx);
  await n.fechar();
  assert.match(r.vistos[2]!, /Não digito senhas/);
  assert.match(r.vistos[3]!, /Clique feito[\s\S]*\/outra/);
  assert.match(r.vistos[4]!, /não autorizou/);
  assert.doesNotMatch(r.vistos[4]!, /Título: comprou/);
  assert.equal(perguntas, 1);
});

test("endereços perigosos são recusados", () => {
  for (const u of ["file:///c:/x", "javascript:alert(1)", "http://localhost:4310", "http://192.168.0.1", "http://127.0.0.1", "http://[::1]/"]) assert.throws(() => validarEndereco(u), u);
  assert.equal(validarEndereco("pt.wikipedia.org"), "https://pt.wikipedia.org/");
  assert.ok(pedeConfirmacao("Finalizar compra")); assert.ok(!pedeConfirmacao("Pesquisar"));
});

test("cancelar a tarefa nega a confirmação e as escolhas ficam salvas", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "central-")), arquivo = join(pasta, "p.json");
  const c = new Central(arquivo), controle = new AbortController();
  const r = c.confirmar({ sessao: "s", texto: "t", botao: "b" }, controle.signal);
  assert.equal(c.pendentes().length, 1);
  controle.abort();
  assert.equal(await r, false);
  c.mudar({ visivel: true, voz: "invalida" });
  assert.deepEqual(new Central(arquivo).preferencias, { visivel: true, voz: "tempo", nome: "apolo", standby: false });
  const d = new Central(arquivo, (p) => p === "helena");
  d.mudar({ nome: " Helena " });
  assert.equal(d.preferencias.nome, "helena");
  for (const nome of ["ana", "dois nomes", "xpto", "a[unk]"]) assert.throws(() => d.mudar({ nome }));
  rmSync(pasta, { recursive: true });
});

test("atalho: só abrir não usa o modelo; ler começa com a página aberta; site que recusa não é insistido", { timeout: 60_000 }, async () => {
  const sites = { loja: { nome: "Loja", inicio: base, busca: base + "?q={busca}" }, fechado: { nome: "Fechado", inicio: base + "recusa", busca: base + "recusa" } };
  const r = roteiro([["concluir", { resposta: "li", sucesso: true }]]);
  const n = criarNavegador({ chamar: r.chamar, simultaneas: 1, permitirLocal: true, sites, confirmar: async () => false });
  assert.equal(await n.executar("x", false, sinal(), ctx, { site: "loja", busca: "caneta", soAbrir: true }), "Abri a busca por “caneta” no Loja.");
  await assert.rejects(n.executar("x", false, sinal(), ctx, { site: "fechado", busca: "", soAbrir: false }), /não aceita acesso automático/);
  assert.equal(r.vistos.length, 0);
  assert.equal(await n.executar("x", false, sinal(), ctx, { site: "loja", busca: "caneta", soAbrir: false }), "li");
  assert.equal(r.vistos.length, 1);
  await n.fechar();
});
