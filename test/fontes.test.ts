import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { enderecoDe, lerSites } from "../src/atalhos.ts";
import { criarOpenAI, semLinks, umPedidoSo } from "../src/executorOpenAI.ts";
import { acharEmpresa, contarDre, lerDre, lerRss } from "../src/fontes.ts";

const NOMES = ["ITAÚSA S.A.", "ITAU UNIBANCO HOLDING S.A.", "BANCO SANTANDER S.A.", "BCO SANTANDER (BRASIL) S.A.", "BCO BRASIL S.A.", "BCO BRADESCO S.A.", "BRADESPAR S/A", "B3 S.A. - BRASIL, BOLSA, BALCÃO", "PETROLEO BRASILEIRO S.A. PETROBRAS", "VALE S.A.", "ALFA NORTE S.A.", "ALFA SUL S.A."];
test("acha a empresa certa, e não uma de nome parecido", () => {
  for (const [dito, certo] of [["Itaú", 1], ["Banco Itaú", 1], ["Itaú Unibanco", 1], ["Itaúsa", 0], ["Santander", 3], ["Banco do Brasil", 4], ["Bradesco", 5], ["B3", 7], ["Petrobras", 8], ["Vale", 9]] as const) assert.deepEqual(acharEmpresa(NOMES, dito), [NOMES[certo]], dito);
  assert.equal(acharEmpresa(NOMES, "Alfa").length, 2); // dúvida volta para a pessoa
  assert.deepEqual(acharEmpresa(NOMES, "Inexistente"), []); assert.deepEqual(acharEmpresa(NOMES, "S.A."), []);
});

test("DRE: usa a versão mais nova, separa trimestre de acumulado e compara com o mesmo período", async () => {
  const l = (versao: number, ordem: string, ini: string, fim: string, conta: string, valor: number) => `00;2026-09-30;${versao};ALFA S.A.;1;DF;REAL;MIL;${ordem};${ini};${fim};${conta};Lucro do Período;${valor}.00;S`;
  const csv = ["CNPJ_CIA;DT_REFER;VERSAO;DENOM_CIA", l(1, "ÚLTIMO", "2026-07-01", "2026-09-30", "3.11", 1), l(2, "ÚLTIMO", "2026-07-01", "2026-09-30", "3.11", 1_500_000), l(2, "PENÚLTIMO", "2025-07-01", "2025-09-30", "3.11", 1_000_000),
    l(2, "ÚLTIMO", "2026-01-01", "2026-09-30", "3.11", 4_000_000), l(2, "PENÚLTIMO", "2025-01-01", "2025-09-30", "3.11", -5000), l(2, "ÚLTIMO", "2026-07-01", "2026-09-30", "3.01.01", 7)].join("\r\n");
  const linhas = (await lerDre(Buffer.from(csv, "latin1"))).get("ALFA S.A.")!;
  assert.equal(linhas.length, 5); // subcontas ficam de fora
  const blocos = JSON.parse(contarDre("ALFA S.A.", linhas).replace(/^[^[]*/, ""));
  assert.deepEqual(blocos, [
    { periodo: "01/07/2026 a 30/09/2026", contas: [{ conta: "Lucro do Período", valor: "1,50 bilhão", um_ano_antes: "1,00 bilhão", variacao: "50,0%" }] },
    { periodo: "01/01/2026 a 30/09/2026", contas: [{ conta: "Lucro do Período", valor: "4,00 bilhões", um_ano_antes: "-5,00 milhões" }] }]);
});

test("manchetes saem limpas, sem marcação nem código", () => {
  const [n] = lerRss("<item><title><![CDATA[Dólar &amp; bolsa]]></title><pubDate>Wed, 23 Dec 2026 22:00:00 GMT</pubDate><description>&lt;p&gt;&lt;img src=\"x\" alt=\"a > b\" /&gt;Texto&lt;/p&gt; The post X appeared</description></item>", "g1");
  assert.equal(n!.titulo, "Dólar & bolsa"); assert.equal(n!.texto, "Texto"); assert.ok(n!.quando > 0);
});

test("atalhos: endereço pronto, sites da empresa e arquivo com erro", () => {
  const pasta = mkdtempSync(join(tmpdir(), "sites-")), arquivo = join(pasta, "sites.json");
  assert.ok(lerSites(arquivo).youtube);
  writeFileSync(arquivo, JSON.stringify({ intranet: { nome: "Intranet", inicio: "https://i.exemplo.com", busca: "https://i.exemplo.com/b?q={busca}" }, ruim: { nome: "x", inicio: "file:///c:/", busca: "javascript:1" } }));
  const s = lerSites(arquivo);
  assert.equal(enderecoDe(s.intranet!, "férias & folgas"), "https://i.exemplo.com/b?q=f%C3%A9rias%20%26%20folgas"); assert.equal(enderecoDe(s.intranet!, " "), "https://i.exemplo.com");
  assert.equal(s.ruim, undefined);
  writeFileSync(arquivo, "{"); assert.ok(lerSites(arquivo).youtube);
  rmSync(pasta, { recursive: true });
});

test("frase com um pedido só não gasta ida ao modelo; lista gasta", () => {
  for (const t of ["Que horas são?", "Quanto está a ação da Petrobras hoje?"]) assert.ok(umPedidoSo(t), t);
  for (const t of ["Vê o clima em Recife e o dólar", "clima, dólar", "Que horas são? E o dólar?", "vê o dólar depois manda um e-mail"]) assert.ok(!umPedidoSo(t), t);
  assert.equal(semLinks("Está em **13,75%**. ([bcb.gov.br](https://x.y/z)) Veja [aqui](https://a.b)."), "Está em 13,75%. Veja aqui.");
});

test("resposta pronta dispensa a segunda ida ao modelo, mas só quando basta e deu certo", async () => {
  const real = globalThis.fetch;
  try {
    for (const [basta, hora, idas] of [[true, "horas", 1], [false, "horas", 2], [true, "inexistente", 2]] as const) {
      let n = 0;
      globalThis.fetch = (async () => { n++; const output = n === 1 ? [{ type: "function_call", name: hora, call_id: "c", arguments: JSON.stringify({ basta }) }] : [{ type: "message", content: [{ type: "output_text", text: "do modelo" }] }];
        return new Response(JSON.stringify({ status: "completed", output })); }) as typeof fetch;
      const r = await criarOpenAI({ chave: "x", modelo: "m", limiteChamadas: 9 }).executor("oi", new AbortController().signal, { id: "s", progresso() {}, naoGravar() {} });
      assert.equal(n, idas); assert.match(r, idas === 1 ? /^Agora são \d/ : /do modelo/);
    }
  } finally { globalThis.fetch = real; }
});
