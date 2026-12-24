// De onde vem a IA: OpenAI direto (padrão) ou a Bridge da empresa. É o único arquivo que conhece endereço, login e formato.
// Com IA_PROVEDOR=bridge nada vai para a OpenAI: se faltar configuração, dá erro em vez de usar outro caminho.

type Ambiente = Record<string, string | undefined>;
export type Provedor = {
  bridge: boolean; nome: string; base: string;
  formato: "responses" | "chat";
  autenticacao: "bearer" | "api-key" | "cabecalho" | "oauth" | "agente";
  voz: boolean; buscaWeb: boolean; prioridade: boolean; raciocinio: boolean;
  modelo: string; modeloVoz: string; modeloTranscricao: string;
  rotas: { texto: string; voz: string; transcricao: string };
  cabecalhos: Record<string, string>;
};

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
/** O token só pode viajar cifrado. */
function endereco(texto: string, variavel: string): string {
  let u: URL;
  try { u = new URL(texto); } catch { throw new Error(`${variavel} precisa ser um endereço completo, começando com https://`); }
  if (u.protocol !== "https:" && !(u.protocol === "http:" && LOCAL.has(u.hostname))) throw new Error(`${variavel} precisa começar com https://`);
  if (u.username || u.password) throw new Error(`${variavel} não pode ter usuário nem senha no endereço.`);
  return texto.replace(/\/+$/, "");
}
function escolha<T extends string>(valor: string | undefined, opcoes: readonly T[], variavel: string): T {
  const v = (valor ?? opcoes[0]) as T;
  if (!opcoes.includes(v)) throw new Error(`${variavel} aceita: ${opcoes.join(", ")}.`);
  return v;
}

export function lerProvedor(env: Ambiente = process.env): Provedor {
  if (escolha(env.IA_PROVEDOR, ["openai", "bridge"] as const, "IA_PROVEDOR") === "openai") return {
    bridge: false, nome: "OpenAI", base: "https://api.openai.com/v1", formato: "responses", autenticacao: "bearer",
    voz: true, buscaWeb: true, prioridade: env.PRIORIDADE !== "0", raciocinio: true,
    modelo: env.MODELO ?? "gpt-6-luna", modeloVoz: env.MODELO_VOZ ?? "gpt-live-1", modeloTranscricao: env.MODELO_TRANSCRICAO ?? "gpt-4o-transcribe",
    rotas: { texto: "/responses", voz: "/live/sessions", transcricao: "/audio/transcriptions" }, cabecalhos: {},
  };
  const formato = escolha(env.IA_FORMATO, ["responses", "chat"] as const, "IA_FORMATO");
  let cabecalhos: Record<string, string> = {};
  if (env.IA_CABECALHOS) {
    try { cabecalhos = Object.fromEntries(Object.entries(JSON.parse(env.IA_CABECALHOS)).map(([k, v]) => [k, String(v)])); }
    catch { throw new Error('IA_CABECALHOS precisa ser um JSON, como {"x-projeto":"apolo"}.'); }
  }
  if (!env.IA_BASE) throw new Error("Defina IA_BASE com o endereço da Bridge.");
  if (!env.MODELO) throw new Error("Defina MODELO com o nome do modelo na Bridge.");
  return {
    bridge: true, nome: "Bridge", base: endereco(env.IA_BASE, "IA_BASE"), formato,
    autenticacao: escolha(env.IA_AUTENTICACAO, ["bearer", "api-key", "cabecalho", "oauth", "agente"] as const, "IA_AUTENTICACAO"),
    // Desligado até alguém confirmar que a Bridge oferece e que a política permite.
    voz: Boolean(env.MODELO_VOZ), buscaWeb: env.IA_BUSCA_WEB === "1", prioridade: env.PRIORIDADE === "1", raciocinio: env.IA_RACIOCINIO !== "0",
    modelo: env.MODELO, modeloVoz: env.MODELO_VOZ ?? "", modeloTranscricao: env.MODELO_TRANSCRICAO ?? "",
    rotas: { texto: env.IA_ROTA_TEXTO ?? (formato === "chat" ? "/chat/completions" : "/responses"), voz: env.IA_ROTA_VOZ ?? "/live/sessions", transcricao: env.IA_ROTA_TRANSCRICAO ?? "/audio/transcriptions" },
    cabecalhos,
  };
}

let atual: Provedor | undefined;
export const provedor = (): Provedor => atual ??= lerProvedor();

/** O que `montar` recebe como chave. No login por token devolve só um marcador: o token nunca passa por aqui. */
export function chaveIA(env: Ambiente = process.env): string | undefined {
  const p = provedor();
  if (!p.bridge) return env.OPENAI_API_KEY;
  if (p.autenticacao === "oauth" || p.autenticacao === "agente") return "token";
  if (!env.IA_CHAVE) throw new Error("Defina IA_CHAVE com a credencial da Bridge.");
  return env.IA_CHAVE;
}

export const urlIA = (qual: keyof Provedor["rotas"], modelo: string, p = provedor()): string =>
  (qual === "voz" ? p.base.replace(/^http/, "ws") : p.base) + p.rotas[qual].replace("{modelo}", encodeURIComponent(modelo));

// ---- Login ----
type Token = { valor: string; ate: number };
let doAgente: (() => Promise<string>) | undefined, guardado: Token | undefined, buscando: Promise<Token> | undefined;

/** Para reaproveitar o login que o agente já tem na Bridge: `usarToken(() => meuLogin.token())`. Exige IA_AUTENTICACAO=agente. */
export function usarToken(obter: () => Promise<string>): void { doAgente = obter; }

async function pedirToken(env: Ambiente): Promise<Token> {
  for (const v of ["IA_TOKEN_URL", "IA_CLIENTE_ID", "IA_CLIENTE_SEGREDO"]) if (!env[v]) throw new Error(`Defina ${v} para o login da Bridge.`);
  const r = await fetch(endereco(env.IA_TOKEN_URL!, "IA_TOKEN_URL"), { method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000),
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: env.IA_CLIENTE_ID!, client_secret: env.IA_CLIENTE_SEGREDO!, ...(env.IA_ESCOPO ? { scope: env.IA_ESCOPO } : {}) }) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error(`O login na Bridge foi recusado (${r.status}).`);
  return { valor: d.access_token, ate: Date.now() + Math.max(30, Number(d.expires_in ?? 300) - 300) * 1000 };
}

async function token(p: Provedor): Promise<string> {
  if (p.autenticacao === "agente") {
    if (!doAgente) throw new Error("Falta ligar o login do agente: chame usarToken() antes de montar().");
    return doAgente();
  }
  if (guardado && guardado.ate > Date.now()) return guardado.valor;
  buscando ??= pedirToken(process.env).finally(() => { buscando = undefined; });
  return (guardado = await buscando).valor;
}

export async function cabecalhosIA(chave: string, p = provedor()): Promise<Record<string, string>> {
  const c = { ...p.cabecalhos };
  if (p.autenticacao === "oauth" || p.autenticacao === "agente") c.authorization = `Bearer ${await token(p)}`;
  else if (p.autenticacao === "bearer") c.authorization = `Bearer ${chave}`;
  else c[p.autenticacao === "api-key" ? "api-key" : process.env.IA_CABECALHO_CHAVE ?? "Ocp-Apim-Subscription-Key"] = chave;
  return c;
}

// ---- Pedidos ----
/** Os erros que a pessoa consegue resolver, em português. */
export function erroIA(status: number, codigo?: string, p = provedor()): string {
  const c = String(codigo ?? "");
  if (/content_filter|ResponsibleAI/i.test(c)) return "O filtro de segurança da IA bloqueou este pedido. Tente pedir de outro jeito.";
  if (p.bridge) {
    if (status === 401) return "A Bridge não aceitou o login. Entre de novo ou confira a credencial.";
    if (status === 403) return "A Bridge negou o acesso. Peça a liberação para o time responsável.";
    if (status === 404 || /DeploymentNotFound|model_not_found/i.test(c)) return "A Bridge não encontrou o modelo ou o endereço configurado.";
    if (status === 429) return "A Bridge atingiu o limite de uso. Tente de novo em instantes.";
  } else {
    if (/credit_balance|insufficient_quota|billing/.test(c)) return "Os créditos da OpenAI acabaram. Recarregue em platform.openai.com, na parte de Billing.";
    if (status === 401 || c === "invalid_api_key") return "A chave da OpenAI não foi aceita. Confira a chave configurada.";
    if (status === 429 || /rate_limit/.test(c)) return "A OpenAI está limitando os pedidos. Tente de novo em instantes.";
  }
  return `A ${p.nome} respondeu com erro${status ? ` ${status}` : ""}: ${c || "sem detalhe"}`;
}

/** Envia e devolve o JSON. Com login por token, renova e repete uma vez se ele venceu. */
export async function enviarIA(url: string, chave: string, corpo: string | FormData, sinal: AbortSignal, p = provedor()): Promise<any> {
  for (let vez = 0; ; vez++) {
    const headers = await cabecalhosIA(chave, p);
    if (typeof corpo === "string") headers["content-type"] = "application/json";
    const r = await fetch(url, { method: "POST", redirect: "error", signal: sinal, headers, body: corpo });
    if (r.status === 401 && vez === 0 && (p.autenticacao === "oauth" || p.autenticacao === "agente")) { guardado = undefined; await r.body?.cancel(); continue; }
    const d: any = await r.json().catch(() => ({})); // um gateway pode devolver HTML
    if (!r.ok) throw new Error(erroIA(r.status, d.error?.code ?? d.error?.type ?? d.code, p));
    return d;
  }
}

/** Só o que o provedor aceita. */
export const ferramentasIA = (lista: any[], p = provedor()): any[] => p.buscaWeb ? lista : lista.filter((f) => f.type !== "web_search");

/** Um pedido de texto no formato Responses, qualquer que seja o formato do provedor. */
export async function responderIA(chave: string, corpo: any, sinal: AbortSignal, p = provedor()): Promise<any> {
  const c = { model: p.modelo, store: false, ...corpo };
  if (p.prioridade) c.service_tier ??= "priority"; else delete c.service_tier;
  if (!p.raciocinio) { delete c.reasoning; delete c.include; }
  if (c.tools) { c.tools = ferramentasIA(c.tools, p); if (!c.tools.length) { delete c.tools; delete c.tool_choice; delete c.parallel_tool_calls; } }
  const url = urlIA("texto", c.model, p);
  return p.formato === "chat" ? deChat(await enviarIA(url, chave, JSON.stringify(paraChat(c)), sinal, p)) : enviarIA(url, chave, JSON.stringify(c), sinal, p);
}

const texto = (c: any): string => typeof c === "string" ? c : (c ?? []).map((x: any) => x.text ?? "").join("");

/** Responses → Chat Completions, o formato mais comum em plataformas internas. */
export function paraChat(c: any): any {
  const messages: any[] = [];
  if (c.instructions) messages.push({ role: "system", content: c.instructions });
  for (const i of typeof c.input === "string" ? [{ role: "user", content: c.input }] : c.input) {
    if (i.type === "function_call") {
      const chamada = { id: i.call_id, type: "function", function: { name: i.name, arguments: i.arguments } }, ultima = messages.at(-1);
      if (ultima?.role === "assistant") (ultima.tool_calls ??= []).push(chamada); // as chamadas de uma vez só vão juntas
      else messages.push({ role: "assistant", content: null, tool_calls: [chamada] });
    } else if (i.type === "function_call_output") messages.push({ role: "tool", tool_call_id: i.call_id, content: i.output });
    else if (i.role) messages.push({ role: i.role, content: texto(i.content) });
    // Raciocínio cifrado não existe neste formato.
  }
  const f = c.text?.format;
  return {
    model: c.model, messages, max_completion_tokens: c.max_output_tokens,
    ...(c.reasoning?.effort ? { reasoning_effort: c.reasoning.effort } : {}), ...(c.service_tier ? { service_tier: c.service_tier } : {}),
    ...(c.tools ? { tools: c.tools.filter((t: any) => t.type === "function").map(({ type, ...t }: any) => ({ type, function: t })), tool_choice: c.tool_choice ?? "auto", ...(c.parallel_tool_calls === undefined ? {} : { parallel_tool_calls: c.parallel_tool_calls }) } : {}),
    ...(f ? { response_format: { type: "json_schema", json_schema: { name: f.name, strict: f.strict, schema: f.schema } } } : {}),
  };
}

export function deChat(d: any): any {
  const e = d.choices?.[0], m = e?.message ?? {};
  if (e?.finish_reason === "content_filter") throw new Error(erroIA(400, "content_filter"));
  return {
    status: e && e.finish_reason !== "length" ? "completed" : "incomplete",
    output: [
      ...(m.content ? [{ type: "message", role: "assistant", content: [{ type: "output_text", text: m.content }] }] : []),
      ...(m.tool_calls ?? []).map((t: any) => ({ type: "function_call", call_id: t.id, name: t.function.name, arguments: t.function.arguments })),
    ],
    usage: { input_tokens: d.usage?.prompt_tokens ?? 0, output_tokens: d.usage?.completion_tokens ?? 0 },
  };
}
