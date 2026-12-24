import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Gerenciador } from "../src/gerenciador.ts";
import { interpretar, separarTarefas } from "../src/pedidos.ts";

const dormir = (ms: number, sinal?: AbortSignal) => new Promise<void>((ok, erro) => {
  const t = setTimeout(ok, ms);
  sinal?.addEventListener("abort", () => { clearTimeout(t); erro(sinal.reason); });
});

test("respeita o limite de sessões e termina todas", async () => {
  let ativas = 0, pico = 0;
  const g = new Gerenciador({ banco: ":memory:", simultaneas: 3, executor: async (p) => {
    pico = Math.max(pico, ++ativas); await dormir(20); ativas--; return p;
  } });
  const fim = await g.iniciar(Array.from({ length: 10 }, (_, i) => `t${i}`)).fim;
  assert.equal(pico, 3);
  assert.ok(fim.every((s) => s.estado === "concluida"));
  g.fechar();
});

test("uma falha não derruba as outras", async () => {
  const g = new Gerenciador({ banco: ":memory:", simultaneas: 1, executor: async (p) => {
    if (p === "ruim") throw new Error("quebrou"); return "ok";
  } });
  const fim = await g.iniciar(["boa", "ruim", "outra"]).fim;
  assert.deepEqual(fim.map((s) => s.estado), ["concluida", "falhou", "concluida"]);
  assert.equal(fim[1]!.resposta, "quebrou");
  g.fechar();
});

test("cancela sessão em execução e na fila", async () => {
  const executadas: string[] = [];
  const g = new Gerenciador({ banco: ":memory:", simultaneas: 1, executor: async (p, s) => {
    executadas.push(p); await dormir(500, s); return p;
  } });
  const { sessoes, fim } = g.iniciar(["a", "b"]);
  await dormir(20);
  assert.ok(g.cancelar(sessoes[1]!.id));
  assert.ok(g.cancelar(sessoes[0]!.id));
  assert.deepEqual((await fim).map((s) => s.estado), ["cancelada", "cancelada"]);
  assert.deepEqual(executadas, ["a"]);
  assert.equal(g.cancelar("nao-existe"), false);
  g.fechar();
});

test("marca como interrompida a sessão que ficou aberta", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "multi-"));
  const banco = join(pasta, "t.db");
  const executor = async (_: string, s: AbortSignal) => { await dormir(100, s); return "x"; };
  const antigo = new Gerenciador({ banco, simultaneas: 1, executor });
  const { fim } = antigo.iniciar(["a"]);
  const novo = new Gerenciador({ banco, simultaneas: 1, executor });
  assert.equal(novo.listar()[0]!.estado, "interrompida");
  await fim;
  antigo.fechar(); novo.fechar(); rmSync(pasta, { recursive: true });
});

test("separa a fala em tarefas", () => {
  assert.deepEqual(separarTarefas("pesquise sobre Santos Dumont e veja o clima em Recife e qual a cotação do dólar?"),
    ["pesquise sobre Santos Dumont", "veja o clima em Recife", "qual a cotação do dólar"]);
  assert.deepEqual(separarTarefas("pesquise Dom Pedro veja o clima em Natal"), ["pesquise Dom Pedro", "veja o clima em Natal"]);
  assert.deepEqual(separarTarefas("pesquise Romeu e Julieta"), ["pesquise Romeu e Julieta"]);
  assert.deepEqual(separarTarefas("  "), []);
});

test("entende cada pedido", () => {
  assert.deepEqual(interpretar("veja a previsão do tempo em São Paulo hoje"), { tipo: "clima", cidade: "São Paulo" });
  assert.deepEqual(interpretar("qual a cotação do dólar"), { tipo: "cotacao", moeda: "USD" });
  assert.deepEqual(interpretar("pesquise sobre Santos Dumont"), { tipo: "pesquisa", termo: "Santos Dumont" });
  assert.deepEqual(interpretar("que horas são"), { tipo: "horas" });
});
