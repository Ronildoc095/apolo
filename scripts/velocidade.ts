// Compara o tempo das mesmas tarefas com 1, 3 e 6 sessões simultâneas.
import { Gerenciador } from "../src/gerenciador.ts";
import { executorDemo } from "../src/executorDemo.ts";

const tarefas = ["Recife", "Curitiba", "Manaus", "Salvador", "Fortaleza", "Goiânia"].map((c) => `clima em ${c}`);
const niveis = [1, 3, 6];
const tempos = new Map<number, number[]>(niveis.map((n) => [n, []]));
let falhas = 0;

async function rodada(simultaneas: number): Promise<number> {
  const g = new Gerenciador({ banco: ":memory:", executor: executorDemo, simultaneas });
  const inicio = performance.now();
  const fim = await g.iniciar(tarefas).fim;
  const total = performance.now() - inicio;
  for (const s of fim) if (s.estado !== "concluida") { falhas++; console.log(`  falha: ${s.pedido}: ${s.resposta}`); }
  g.fechar();
  return total;
}

await rodada(3); // aquecimento: abre conexões e cache, não conta
for (let r = 0; r < 3; r++) {
  // Alterna a ordem para nenhum nível ser favorecido.
  for (let i = 0; i < niveis.length; i++) {
    const n = niveis[(i + r) % niveis.length]!;
    tempos.get(n)!.push(await rodada(n));
  }
}
for (const [n, t] of tempos) {
  const o = [...t].sort((a, b) => a - b);
  console.log(`${n} simultânea(s): mediana ${o[1]!.toFixed(0)} ms (de ${o[0]!.toFixed(0)} a ${o[2]!.toFixed(0)})`);
}
if (falhas) { console.log(`MEDIÇÃO INVÁLIDA: ${falhas} tarefa(s) falharam.`); process.exitCode = 1; }
