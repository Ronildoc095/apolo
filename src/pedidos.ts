const INICIO = "pesquis|procur|busc|veja|ver\\s|qual|quanto|me\\s+(?:diga|fale|mostre)|diga|mostr|clima|previs|temperatura|cota[cç]|pre[cç]o|que\\s+horas";
const VERBO = "pesquise|procure|busque|veja|mostre";

const SEPARADOR = new RegExp(
  `(?:\\s*[,;.]\\s*(?:e\\s+)?|\\s+e\\s+|\\s+depois\\s+)(?:depois\\s+|também\\s+)*(?=${INICIO})|\\s+(?=(?:${VERBO})\\s)`,
  "iu",
);

/** Divide uma fala em tarefas independentes. Um modelo de IA faria isso melhor. */
export function separarTarefas(fala: string): string[] {
  return fala.trim().replace(/[.?!]+$/u, "").split(SEPARADOR).map((t) => t.trim()).filter(Boolean).slice(0, 10);
}

export type Intencao =
  | { tipo: "clima"; cidade: string }
  | { tipo: "cotacao"; moeda: "USD" | "EUR" | "BTC" }
  | { tipo: "horas" }
  | { tipo: "pesquisa"; termo: string };

export function interpretar(pedido: string): Intencao {
  const p = pedido.trim();
  if (/que horas/iu.test(p)) return { tipo: "horas" };
  if (/d[óo]lar/iu.test(p)) return { tipo: "cotacao", moeda: "USD" };
  if (/(^|\s)euro(\s|$)/iu.test(p)) return { tipo: "cotacao", moeda: "EUR" };
  if (/bitcoin/iu.test(p)) return { tipo: "cotacao", moeda: "BTC" };
  if (/(^|\s)(clima|tempo|previs[ãa]o|temperatura)(\s|$)/iu.test(p)) {
    const limpo = p.replace(/\s+(hoje|agora|neste momento)$/iu, "");
    const local = /\sem\s+(.+)$/iu.exec(limpo) ?? /(?:clima|tempo|temperatura)\s+(?:de|do|da|no|na)\s+(.+)$/iu.exec(limpo);
    if (local) return { tipo: "clima", cidade: local[1]! };
  }
  const termo = p
    .replace(/^(pesquise|pesquisar|pesquisa|procure|procurar|busque|buscar|veja|mostre|me\s+(?:diga|fale|mostre)|diga)\s+/iu, "")
    .replace(/^(sobre|por|quem\s+(?:foi|é)|o\s+que\s+é)\s+/iu, "");
  return { tipo: "pesquisa", termo };
}
