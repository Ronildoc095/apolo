import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { ehEco, Reuniao } from "../src/reuniao.ts";

const criar = (transcrever: (p: Buffer) => Promise<string>, resumir = async (_i: string, t: string) => `## Resumo\n${t.split("\n").length} falas`) =>
  new Reuniao({ pasta: mkdtempSync(join(tmpdir(), "reuniao-")), transcrever, resumir });

test("ordena as falas, espera as pendentes e salva resumo e transcrição", async () => {
  const r = criar(async (p) => { await new Promise((ok) => setTimeout(ok, p[0] === 1 ? 60 : 5)); return p[0] === 1 ? "primeira fala" : "segunda fala"; });
  assert.match(r.consultar(), /Nenhuma reunião/);
  r.iniciar();
  assert.throws(() => r.iniciar());
  r.adicionar("participantes", 1, 3, Buffer.from([1, 0]));
  r.adicionar("voce", 65, 66, Buffer.from([2, 0]));
  await r.encerrar();
  const t = readFileSync(r.estado.arquivo!, "utf8");
  assert.match(t, /## Resumo\n2 falas[\s\S]*## Transcrição\n\n\[00:00:01\] Participantes: primeira fala\n\[00:01:05\] Você: segunda fala/);
  assert.match(r.consultar(), /última reunião/);
  r.adicionar("voce", 70, 71, Buffer.from([1, 0])); // depois de encerrada, ignora
  assert.equal(r.estado.trechos, 2);
});

test("falha no resumo não perde a transcrição", async () => {
  const r = criar(async () => "decidimos adiar", async () => { throw new Error("fora do ar"); });
  r.iniciar(); r.adicionar("voce", 0, 1, Buffer.from([1, 0])); await r.encerrar();
  assert.match(readFileSync(r.estado.arquivo!, "utf8"), /Não consegui gerar o resumo[\s\S]*decidimos adiar/);
});

test("descarta o eco dos participantes no microfone, mas não a resposta da pessoa", () => {
  const outro = { quem: "participantes" as const, inicio: 10, fim: 14, texto: "Vamos entregar o relatório na sexta-feira às dez" };
  assert.ok(ehEco({ quem: "voce", inicio: 10.2, fim: 14.1, texto: "vamos entregar o relatório na sexta feira às dez" }, [outro]));
  assert.ok(!ehEco({ quem: "voce", inicio: 14.5, fim: 17, texto: "Pode deixar, eu mando o relatório para o cliente" }, [outro]));
  assert.ok(!ehEco({ quem: "voce", inicio: 90, fim: 94, texto: "vamos entregar o relatório na sexta feira às dez" }, [outro]));
});
