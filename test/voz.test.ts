import assert from "node:assert/strict";
import { test } from "node:test";
import { despediuSe } from "../src/vozLive.ts";

test("só encerra quando a fala termina em despedida", () => {
  for (const t of ["Obrigado, pode descansar.", "Tchau!", "Tá bom, até mais, Apolo.", "Pode encerrar", "volta pro stand-by", "tchau, obrigado"]) assert.ok(despediuSe(t, "apolo"), t);
  for (const t of ["Como se diz tchau em inglês?", "Até mais tarde eu preciso do relatório", "Quem pode descansar no feriado?", "Apolo", ""]) assert.ok(!despediuSe(t, "apolo"), t);
});
