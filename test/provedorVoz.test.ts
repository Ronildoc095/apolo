import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { WebSocketServer } from "ws";

// Em arquivo separado: o provedor é lido uma vez por processo.
test("voz pela Bridge: endereço, login, modelo e só os campos documentados", async () => {
  let sessao: any = null, cab: any = null;
  const servidor = createServer(), ws = new WebSocketServer({ server: servidor });
  ws.on("connection", (c, q) => { cab = { url: q.url, ...q.headers }; c.on("message", (d) => { const e = JSON.parse(d.toString()); if (e.type === "session.start") { sessao = e.session; c.send(JSON.stringify({ type: "session.started" })); } if (e.type === "session.close") c.send(JSON.stringify({ type: "session.closed" })); }); });
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  Object.assign(process.env, { IA_PROVEDOR: "bridge", IA_BASE: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/v1`, IA_AUTENTICACAO: "api-key", IA_CHAVE: "k", MODELO: "texto-x", MODELO_VOZ: "voz-x", IA_VOZ: "marin" });
  const { iniciarVoz } = await import("../src/vozLive.ts");
  const fim = await new Promise<string>((ok) => {
    const v = iniciarVoz({ chave: "k", modelo: "voz-x", voz: "tempo", nome: "Apolo", porNome: false, modeloBackend: "texto-x", gerenciador: {} as any, maxSegundos: 9, silencioSegundos: 9, aoAudio() {},
      aoEvento: (e) => { if (e.tipo === "voz.pronta") v.encerrar(); if (e.tipo === "voz.fim") ok(e.motivo); } });
  });
  ws.close(); servidor.closeAllConnections(); servidor.close();
  assert.equal(fim, "Conversa encerrada.");
  assert.equal(cab.url, "/v1/live/sessions"); assert.equal(cab["api-key"], "k"); assert.equal(cab.authorization, undefined);
  assert.equal(sessao.model, "voz-x"); assert.deepEqual(sessao.audio, { output: { voice: "marin" } }); assert.equal(sessao.delegation.responses.model, "texto-x");
  assert.ok(!sessao.delegation.responses.tools.some((t: any) => t.type === "web_search"));
});
