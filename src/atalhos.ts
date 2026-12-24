import { readFileSync } from "node:fs";

/** Endereço de busca de cada site: abre direto no resultado, sem o modelo procurar o campo e digitar. */
export type Site = { nome: string; busca: string; inicio: string };
const PADRAO: Record<string, Site> = {
  youtube: { nome: "YouTube", inicio: "https://www.youtube.com", busca: "https://www.youtube.com/results?search_query={busca}" },
  mercado_livre: { nome: "Mercado Livre", inicio: "https://www.mercadolivre.com.br", busca: "https://lista.mercadolivre.com.br/{busca}" },
  amazon: { nome: "Amazon", inicio: "https://www.amazon.com.br", busca: "https://www.amazon.com.br/s?k={busca}" },
  google_maps: { nome: "Google Maps", inicio: "https://www.google.com/maps", busca: "https://www.google.com/maps/search/?api=1&query={busca}" },
  wikipedia: { nome: "Wikipédia", inicio: "https://pt.wikipedia.org", busca: "https://pt.wikipedia.org/w/index.php?search={busca}" },
  g1: { nome: "g1", inicio: "https://g1.globo.com", busca: "https://g1.globo.com/busca/?q={busca}" },
  infomoney: { nome: "InfoMoney", inicio: "https://www.infomoney.com.br", busca: "https://www.infomoney.com.br/?s={busca}" },
};

/** Junta os sites da pessoa ou da empresa, de um sites.json: {"intranet":{"nome":"Intranet","inicio":"https://…","busca":"https://…?q={busca}"}} */
export function lerSites(arquivo?: string): Record<string, Site> {
  const sites = { ...PADRAO };
  if (!arquivo) return sites;
  let extra: any;
  try { extra = JSON.parse(readFileSync(arquivo, "utf8").replace(/^\uFEFF/, "")); } catch (e: any) { if (e.code !== "ENOENT") console.error("sites.json não pôde ser lido:", e.message); return sites; }
  for (const [chave, s] of Object.entries<any>(extra ?? {})) {
    if (/^[a-z][a-z0-9_]{1,30}$/.test(chave) && [s?.inicio, s?.busca].every((u) => /^https?:\/\//.test(u ?? ""))) sites[chave] = { nome: String(s.nome ?? chave).slice(0, 40), inicio: s.inicio, busca: s.busca };
    else console.error(`sites.json: "${chave}" ignorado. Use nome, inicio e busca, com endereços completos.`);
  }
  return sites;
}
export const enderecoDe = (s: Site, busca: string): string => busca.trim() ? s.busca.replace("{busca}", encodeURIComponent(busca.trim().slice(0, 150))) : s.inicio;

/** O que o modelo informa junto com a tarefa. `soAbrir`: o código resolve sozinho, sem o modelo olhar a página. */
export type Atalho = { site: string; busca: string; soAbrir: boolean };
