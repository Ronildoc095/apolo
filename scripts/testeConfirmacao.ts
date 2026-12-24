// Pede pela página o envio de um formulário de teste (httpbin.org, feito para isso), nega e depois autoriza.
// Uso: com o servidor aberto em modo OpenAI, `node scripts/testeConfirmacao.ts`.
import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage();
await p.goto(`http://localhost:${process.env.PORTA ?? 4310}/`);
for (const [botao, ok] of [["Não", false], ["autorizar", true]] as const) {
  const t0 = performance.now();
  await p.fill("#texto", `No navegador oculto, abre httpbin.org/forms/post, preenche o nome do cliente com Teste ${ok ? "Dois" : "Um"} e envia o formulário.`);
  await p.click("#form button");
  await p.waitForSelector(".pergunta", { timeout: 40_000 });
  console.log(`${((performance.now() - t0) / 1000).toFixed(1)} s até perguntar:`, (await p.innerText(".pergunta")).replace(/\s+/g, " "));
  await p.click(ok ? ".pergunta button.principal" : ".pergunta button:not(.principal)");
  await p.waitForSelector("#lista li:first-child:is(.concluida,.falhou)", { timeout: 40_000 });
  console.log(`  clique em "${botao}" →`, (await p.innerText("#lista li:first-child")).replace(/\s+/g, " "));
}
await b.close();
