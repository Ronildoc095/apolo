import { interpretar } from "./pedidos.ts";

// Executor de teste: faz consultas reais em serviços públicos, sem modelo de IA nem chave.
async function obter(url: string, sinal: AbortSignal): Promise<any> {
  const r = await fetch(url, {
    signal: AbortSignal.any([sinal, AbortSignal.timeout(10_000)]),
    headers: { "user-agent": "multi-sessoes-teste/0.1" },
  });
  if (!r.ok) throw new Error(`${new URL(url).hostname} respondeu ${r.status}`);
  return r.json();
}

const numero = (n: number, casas = 0) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export async function executorDemo(pedido: string, sinal: AbortSignal): Promise<string> {
  const i = interpretar(pedido);
  switch (i.tipo) {
    case "horas":
      return `Agora são ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}.`;
    case "clima": {
      const g = await obter(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name=${encodeURIComponent(i.cidade)}`, sinal);
      const l = g.results?.[0];
      if (!l) throw new Error(`Não encontrei a cidade "${i.cidade}".`);
      const c = await obter(`https://api.open-meteo.com/v1/forecast?latitude=${l.latitude}&longitude=${l.longitude}&current=temperature_2m,relative_humidity_2m`, sinal);
      return `Em ${l.name} faz ${numero(c.current.temperature_2m)} graus, com umidade de ${numero(c.current.relative_humidity_2m)}%.`;
    }
    case "cotacao": {
      const d = await obter(`https://economia.awesomeapi.com.br/json/last/${i.moeda}-BRL`, sinal);
      const nome = { USD: "O dólar", EUR: "O euro", BTC: "O bitcoin" }[i.moeda];
      return `${nome} está em ${numero(Number(d[`${i.moeda}BRL`].bid), 2)} reais.`;
    }
    case "pesquisa": {
      const q = new URLSearchParams({
        action: "query", format: "json", generator: "search", gsrsearch: i.termo, gsrlimit: "3", exlimit: "3",
        prop: "extracts", exintro: "1", explaintext: "1", exsentences: "2",
      });
      const d = await obter(`https://pt.wikipedia.org/w/api.php?${q}`, sinal);
      const paginas: any[] = Object.values(d.query?.pages ?? {});
      const pagina = paginas.sort((a, b) => a.index - b.index).find((p) => p.extract?.trim());
      if (!pagina?.extract) throw new Error(`Não achei nada sobre "${i.termo}".`);
      return pagina.extract.trim();
    }
  }
}
