import assert from "node:assert/strict";
import { test } from "node:test";
import { montarGramatica } from "../src/gramatica.ts";

test("a gramática tem o nome, concorrentes conhecidos e o coringa", () => {
  const g = montarGramatica("apolo", new Set(["apolo", "apoio", "polo", "casa", "helicóptero"]));
  assert.equal(g[0], "apolo");
  assert.equal(g.at(-1), "[unk]");
  assert.ok(g.includes("apoio") && g.includes("polo") && g.includes("casa"));
  assert.ok(!g.includes("helicóptero") && !g.includes("rua")); // longe demais; fora do vocabulário
  assert.equal(new Set(g).size, g.length);
});
