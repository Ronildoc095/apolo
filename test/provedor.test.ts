import assert from "node:assert/strict";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { deChat, erroIA, lerProvedor, paraChat, responderIA, urlIA, usarToken } from "../src/provedor.ts";

// Uma Bridge falsa neste computador: nada sai para a internet.
const vistos: Array<{ url: string; cab: IncomingMessage["headers"]; corpo: any }> = [];
let base = "", tokens = 0, recusarLogin = false;
const corpoDe = async (q: IncomingMessage) => { let t = ""; for await (const p of q) t += p; return t; };
const servidor = createServer(async (q, r) => {
  const cru = await corpoDe(q), json = (s: number, d: object) => { r.writeHead(s, { "content-type": "application/json" }); r.end(JSON.stringify(d)); };
  if (q.url === "/token") { tokens++; return recusarLogin ? json(401, { error: "x" }) : json(200, { access_token: `t${tokens}`, expires_in: 3600 }); }
  vistos.push({ url: q.url!, cab: q.headers, corpo: JSON.parse(cru || "{}") });
  if (q.url === "/html/responses") { r.writeHead(502, { "content-type": "text/html" }); return r.end("<html>erro</html>"); }
  if (q.url === "/desvio/responses") { r.writeHead(302, { location: base + "/v1/responses" }); return r.end(); }
  if (q.headers.authorization === "Bearer t1") return json(401, {}); // o primeiro token "venceu"
  if (q.url!.includes("chat/completions")) {
    const jaTem = JSON.parse(cru).messages.some((m: any) => m.role === "tool");
    return json(200, { choices: [{ finish_reason: jaTem ? "stop" : "tool_calls", message: jaTem ? { content: "São dez horas." } : { content: null, tool_calls: [{ id: "c1", type: "function", function: { name: "horas", arguments: '{"basta":false}' } }] } }], usage: { prompt_tokens: 3, completion_tokens: 2 } });
  }
  json(200, { status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: "ok" }] }], usage: {} });
});
before(async () => { await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`; });
after(() => { servidor.closeAllConnections(); servidor.close(); });

const sinal = () => AbortSignal.timeout(5000), ler = (x: object = {}) => lerProvedor({ IA_PROVEDOR: "bridge", IA_BASE: base + "/v1/", IA_CHAVE: "k", MODELO: "modelo-do-banco", ...x });

test("sem configurar nada, continua na OpenAI", () => {
  const p = lerProvedor({});
  assert.equal(urlIA("texto", "m", p), "https://api.openai.com/v1/responses");
  assert.equal(urlIA("voz", "m", p), "wss://api.openai.com/v1/live/sessions");
  assert.equal(p.prioridade, true);
});

test("Bridge incompleta ou sem https dá erro, sem cair na OpenAI", () => {
  assert.throws(() => lerProvedor({ IA_PROVEDOR: "bridge", MODELO: "m" }), /IA_BASE/);
  assert.throws(() => ler({ MODELO: undefined }), /MODELO/);
  assert.throws(() => ler({ IA_BASE: "http://bridge.exemplo.com" }), /https/);
  assert.throws(() => ler({ IA_BASE: "https://u:s@bridge.exemplo.com" }), /senha/);
  assert.throws(() => ler({ IA_AUTENTICACAO: "nenhuma" }), /IA_AUTENTICACAO/);
  assert.throws(() => lerProvedor({ IA_PROVEDOR: "brige" }), /IA_PROVEDOR/);
});

test("formato Responses com api-key: tira o que a Bridge não confirmou", async () => {
  await responderIA("segredo", { input: "oi", service_tier: "priority", tools: [{ type: "web_search" }], tool_choice: "auto" }, sinal(), ler({ IA_AUTENTICACAO: "api-key", IA_CABECALHOS: '{"x-projeto":"apolo"}' }));
  const v = vistos.at(-1)!;
  assert.equal(v.url, "/v1/responses"); assert.equal(v.cab["api-key"], "segredo"); assert.equal(v.cab.authorization, undefined); assert.equal(v.cab["x-projeto"], "apolo");
  assert.equal(v.corpo.model, "modelo-do-banco"); assert.equal(v.corpo.store, false);
  for (const c of ["tools", "tool_choice", "service_tier"]) assert.ok(!(c in v.corpo), c);
});

test("rota do Azure antigo, com o modelo no endereço", async () => {
  const p = ler({ IA_FORMATO: "chat", IA_AUTENTICACAO: "cabecalho", IA_ROTA_TEXTO: "/openai/deployments/{modelo}/chat/completions?api-version=2024-10-21" });
  const d = await responderIA("k", { input: "que horas são?" }, sinal(), p);
  assert.equal(vistos.at(-1)!.url, "/v1/openai/deployments/modelo-do-banco/chat/completions?api-version=2024-10-21");
  assert.equal(vistos.at(-1)!.cab["ocp-apim-subscription-key"], "k");
  assert.deepEqual(d.output, [{ type: "function_call", call_id: "c1", name: "horas", arguments: '{"basta":false}' }]);
});

test("conversão para chat: chamadas juntas, resultados e formato JSON", () => {
  const f = (n: string) => ({ type: "function_call", call_id: n, name: "f", arguments: "{}" });
  const c = paraChat({ model: "m", instructions: "i", max_output_tokens: 9, reasoning: { effort: "low" }, text: { format: { type: "json_schema", name: "n", strict: true, schema: {} } },
    tools: [{ type: "function", name: "f", strict: true, parameters: {} }], tool_choice: "required",
    input: [{ role: "user", content: "oi" }, { type: "reasoning", encrypted_content: "x" }, f("a"), f("b"), { type: "function_call_output", call_id: "a", output: "1" }, { type: "function_call_output", call_id: "b", output: "2" }] });
  assert.deepEqual(c.messages.map((m: any) => m.role), ["system", "user", "assistant", "tool", "tool"]);
  assert.equal(c.messages[2].tool_calls.length, 2);
  assert.deepEqual(c.tools[0], { type: "function", function: { name: "f", strict: true, parameters: {} } });
  assert.equal(c.response_format.json_schema.name, "n"); assert.equal(c.tool_choice, "required"); assert.equal(c.reasoning_effort, "low");
  assert.equal(deChat({ choices: [{ finish_reason: "length", message: { content: "a" } }] }).status, "incomplete");
  assert.throws(() => deChat({ choices: [{ finish_reason: "content_filter" }] }), /filtro de segurança/);
});

test("login por token: um só pedido para várias chamadas e renova quando vence", async () => {
  const antes = { ...process.env };
  Object.assign(process.env, { IA_TOKEN_URL: base + "/token", IA_CLIENTE_ID: "id", IA_CLIENTE_SEGREDO: "s" });
  try {
    const p = ler({ IA_AUTENTICACAO: "oauth" });
    await responderIA("", { input: "oi" }, sinal(), p); // t1 é recusado, t2 serve
    await Promise.all([1, 2, 3].map(() => responderIA("", { input: "oi" }, sinal(), p)));
    assert.equal(tokens, 2); assert.equal(vistos.at(-1)!.cab.authorization, "Bearer t2");
  } finally { for (const k of ["IA_TOKEN_URL", "IA_CLIENTE_ID", "IA_CLIENTE_SEGREDO"]) antes[k] === undefined ? delete process.env[k] : process.env[k] = antes[k]; }
});

test("usa o login que o agente já tem", async () => {
  const p = ler({ IA_AUTENTICACAO: "agente" });
  await assert.rejects(responderIA("", { input: "oi" }, sinal(), p), /usarToken/);
  usarToken(async () => "do-agente");
  await responderIA("", { input: "oi" }, sinal(), p);
  assert.equal(vistos.at(-1)!.cab.authorization, "Bearer do-agente");
});

test("não leva a credencial para outro endereço e explica os erros", async () => {
  const n = vistos.length;
  await assert.rejects(responderIA("k", { input: "oi" }, sinal(), ler({ IA_BASE: base + "/desvio" })));
  assert.equal(vistos.length, n + 1); // não seguiu o desvio
  await assert.rejects(responderIA("k", { input: "oi" }, sinal(), ler({ IA_BASE: base + "/html" })), /A Bridge respondeu com erro 502/);
  assert.match(erroIA(404, "DeploymentNotFound", ler()), /não encontrou o modelo/);
  assert.match(erroIA(400, "content_filter", ler()), /filtro de segurança/);
});
