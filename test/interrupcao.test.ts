import assert from "node:assert/strict";
import { test } from "node:test";
import { criarInterrupcao } from "../src/interrupcao.ts";

const bloco = (v: number) => { const b = Buffer.alloc(1920); for (let i = 0; i < b.length; i += 2) b.writeInt16LE(v, i); return b; };
function cena() {
  let t = 0; const eventos: string[] = [];
  const i = criarInterrupcao({ limiar: 0.02, agora: () => t, aoCalar: () => eventos.push(`calar ${t}`), aoVoltar: () => eventos.push(`voltar ${t}`) });
  /** Um passo de 40 ms nos dois sentidos. Devolve se o som do assistente passou. */
  const passo = (dele: number, meu: number) => { t += 40; const ok = i.saida(bloco(dele)); i.entrada(bloco(meu)); return ok; };
  return { passo, eventos };
}

test("cala em menos de 0,35 s, descarta o resto e solta a resposta nova", () => {
  const { passo, eventos } = cena();
  for (let k = 0; k < 25; k++) assert.ok(passo(3000, 0));
  for (let k = 0; k < 25; k++) passo(3000, 2500); // alguém fala por cima
  assert.equal(eventos.length, 1);
  assert.ok(Number(eventos[0]!.split(" ")[1]) - 1000 <= 340, eventos[0]);
  assert.equal(passo(3000, 0), false); // o resto da frase não sai
  for (let k = 0; k < 10; k++) passo(0, 0);
  assert.equal(eventos.length, 2);
  assert.ok(passo(3000, 0)); // resposta nova
});

test("ruído curto não interrompe, e falar com ele calado não faz nada", () => {
  const { passo, eventos } = cena();
  for (let k = 0; k < 25; k++) passo(3000, k === 10 || k === 11 ? 8000 : 0);
  for (let k = 0; k < 25; k++) passo(0, 0);
  for (let k = 0; k < 50; k++) passo(0, 2000);
  assert.deepEqual(eventos, []);
});

test("ruído constante do ambiente não interrompe, mas a voz por cima dele sim", () => {
  const { passo, eventos } = cena();
  for (let k = 0; k < 300; k++) passo(0, 600); // ambiente ruidoso, assistente quieto
  for (let k = 0; k < 100; k++) passo(3000, 750);
  assert.deepEqual(eventos, []);
  for (let k = 0; k < 15; k++) passo(3000, 4000);
  assert.equal(eventos.length, 1);
});
