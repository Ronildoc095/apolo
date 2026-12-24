import { cabecalhosIA, chaveIA, enviarIA, provedor, responderIA, urlIA } from "./provedor.ts";
import { wav } from "./reuniao.ts";
import { abrirVoz } from "./velocidade.ts";

const REDE: Record<string, string> = {
  ENOTFOUND: "O endereço não foi encontrado: confira IA_BASE e se a VPN ou a rede do banco está ligada.",
  ECONNREFUSED: "O endereço recusou a conexão: confira a porta e o proxy.",
  UND_ERR_CONNECT_TIMEOUT: "Sem resposta da rede: pode ser proxy ou firewall.",
  SELF_SIGNED_CERT_IN_CHAIN: "O certificado interno do banco não é conhecido pelo programa. Aponte NODE_EXTRA_CA_CERTS para o certificado da empresa; não desligue a verificação.",
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: "O certificado interno do banco não é conhecido pelo programa. Aponte NODE_EXTRA_CA_CERTS para o certificado da empresa; não desligue a verificação.",
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: "O certificado interno do banco não é conhecido pelo programa. Aponte NODE_EXTRA_CA_CERTS para o certificado da empresa; não desligue a verificação.",
};
const explicar = (e: any): string => REDE[e?.cause?.code] ?? REDE[e?.code] ?? (String(e?.message ?? "erro") + (e?.cause?.code ? ` (${e.cause.code})` : "")).split("\n")[0]!.slice(0, 200);

/** Testa uma coisa por vez, do essencial ao opcional. */
export async function diagnosticarBridge(aoAndar?: (t: string) => void): Promise<{ texto: string; tudoCerto: boolean }> {
  const linhas: string[] = []; let essencial = true;
  const p = provedor();
  if (!p.bridge) throw new Error("Defina IA_PROVEDOR=bridge antes de testar.");
  const chave = chaveIA() ?? "";
  async function testar(nome: string, obrigatorio: boolean, f: () => Promise<string | void>): Promise<boolean> {
    aoAndar?.(nome); const t = performance.now();
    try { const extra = await f(); linhas.push(`OK      ${nome.padEnd(34)} ${((performance.now() - t) / 1000).toFixed(1).replace(".", ",")} s${extra ? `   ${extra}` : ""}`); return true; }
    catch (e) { if (obrigatorio) essencial = false; linhas.push(`${obrigatorio ? "FALHOU " : "não tem"} ${nome.padEnd(34)} ${explicar(e)}`); return false; }
  }
  const pular = (nome: string, porque: string) => linhas.push(`pulado  ${nome.padEnd(34)} ${porque}`);
  const pedir = (corpo: object) => responderIA(chave, { max_output_tokens: 800, ...corpo }, AbortSignal.timeout(45_000));
  const textoDe = (d: any) => (d.output ?? []).filter((o: any) => o.type === "message").flatMap((o: any) => o.content).map((c: any) => c.text ?? "").join("");
  const HORAS = { type: "function", name: "horas", description: "Hora atual.", strict: true, parameters: { type: "object", properties: {}, required: [], additionalProperties: false } };

  if (await testar("Login", true, async () => { await cabecalhosIA(chave); }) && await testar("Resposta de texto", true, async () => { if (!textoDe(await pedir({ input: "Responda só: ok" }))) throw new Error("Veio sem texto: confira IA_FORMATO (responses ou chat) e IA_ROTA_TEXTO."); })) {
    await testar("Chamar ferramentas", true, async () => {
      const input: any[] = [{ role: "user", content: "Que horas são? Use a ferramenta." }], d = await pedir({ input, tools: [HORAS], tool_choice: "required" });
      const u = d.output.find((o: any) => o.type === "function_call"); if (!u) throw new Error("O modelo não chamou a ferramenta.");
      if (!textoDe(await pedir({ input: [...input, ...d.output, { type: "function_call_output", call_id: u.call_id, output: "10:42" }], tools: [HORAS] })).includes("10")) throw new Error("O modelo não usou o resultado da ferramenta.");
    });
    await testar("Resposta em JSON (separar pedidos)", true, async () => { JSON.parse(textoDe(await pedir({ input: "Separe: clima em Recife e hora atual", text: { format: { type: "json_schema", name: "t", strict: true, schema: { type: "object", properties: { tarefas: { type: "array", items: { type: "string" } } }, required: ["tarefas"], additionalProperties: false } } } }))); });
    if (p.raciocinio) await testar("Nível de raciocínio", false, async () => { await pedir({ input: "ok?", reasoning: { effort: "low" }, include: ["reasoning.encrypted_content"] }); }) || linhas.push("        → defina IA_RACIOCINIO=0; sem isso, os pedidos normais falham");
    if (p.buscaWeb) await testar("Busca na web", false, async () => { const d = await pedir({ input: "Qual a capital da Austrália?", tools: [{ type: "web_search" }], tool_choice: "required" }); if (!d.output.some((o: any) => o.type === "web_search_call")) throw new Error("O modelo respondeu sem buscar."); });
    else pular("Busca na web", "IA_BUSCA_WEB=1 liga, se a política do banco permitir");
    if (p.modeloTranscricao) await testar("Transcrição (reuniões)", false, async () => {
      const f = new FormData(); f.set("model", p.modeloTranscricao); f.set("language", "pt"); f.set("file", new Blob([new Uint8Array(wav(Buffer.alloc(48_000)))], { type: "audio/wav" }), "silencio.wav");
      await enviarIA(urlIA("transcricao", p.modeloTranscricao), chave, f, AbortSignal.timeout(30_000));
    }); else pular("Transcrição (reuniões)", "defina MODELO_TRANSCRICAO");
    if (p.voz) await testar("Voz em tempo real", false, async () => { await abrirVoz(chave); }); else pular("Voz em tempo real", "defina MODELO_VOZ com o nome do GPT-Live na Bridge");
  }
  return { tudoCerto: essencial, texto: ["TESTE DA BRIDGE", new Date().toLocaleString("pt-BR"), `Formato ${p.formato}, login ${p.autenticacao}`, "Este arquivo não tem chave, token nem endereço.", "", ...linhas, "", essencial ? "O essencial funciona: o Apolo pode usar a Bridge." : "Ainda não dá para usar: corrija a primeira linha com FALHOU.", ""].join("\r\n") };
}
