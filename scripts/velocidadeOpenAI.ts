// Mede uma fala completa com o modelo: separar as tarefas e executá-las com 1 e 3 sessões.
import { Gerenciador } from "../src/gerenciador.ts";
import { criarOpenAI } from "../src/executorOpenAI.ts";

const chave = process.env.OPENAI_API_KEY;
if (!chave) throw new Error("Defina OPENAI_API_KEY.");
const ia = criarOpenAI({ chave, modelo: process.env.MODELO ?? "gpt-6-luna", limiteChamadas: 40 });
const fala = "me explica rapidinho quem foi Santos Dumont, vê como tá o clima em Recife e quanto tá o dólar";
let falhas = 0;

for (const simultaneas of [3, 1, 1, 3]) {
  const inicio = performance.now();
  const tarefas = await ia.separar(fala);
  const separou = performance.now() - inicio;
  const g = new Gerenciador({ banco: ":memory:", executor: ia.executor, simultaneas });
  let primeira = 0;
  g.on("sessao", (s) => { if (!primeira && s.estado === "concluida") primeira = performance.now() - inicio; });
  const fim = await g.iniciar(tarefas).fim;
  const total = performance.now() - inicio;
  console.log(`${simultaneas} sessão(ões): separar ${separou.toFixed(0)} ms, primeira ${primeira.toFixed(0)} ms, total ${total.toFixed(0)} ms`);
  for (const s of fim) { if (s.estado !== "concluida") falhas++; console.log(`   [${s.estado}, ${s.duracaoMs!.toFixed(0)} ms] ${s.pedido} -> ${s.resposta}`); }
  g.fechar();
}
console.log(`Falhas: ${falhas}. Uso: ${ia.uso.chamadas} chamadas, ${ia.uso.entrada} tokens de entrada, ${ia.uso.saida} de saída.`);
