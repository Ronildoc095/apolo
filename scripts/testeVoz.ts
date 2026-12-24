// Testa a conversa inteira sem microfone: fala gerada -> servidor -> gpt-live -> resposta em áudio.
// Uso: com "npm run start:openai" aberto, rode "node scripts/testeVoz.ts". Custa alguns centavos.
import { mkdirSync, writeFileSync } from "node:fs";
import WebSocket from "ws";

const chave = process.env.OPENAI_API_KEY;
const falas = process.argv.length > 2 ? process.argv.slice(2) : ["Oi! Tudo bem com você?", "Vê pra mim o clima em Recife e em Curitiba, e quanto tá o dólar agora."];
const abertas = new Set<string>(); // tarefas ainda em andamento
const BLOCO = 1920; // 40 ms
const volume = (b: Buffer) => { let s = 0; for (let i = 0; i < b.length; i += 2) s += (b.readInt16LE(i) / 32768) ** 2; return Math.sqrt(s / (b.length / 2)); };

async function gerarFala(texto: string): Promise<Buffer> {
  const r = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST", headers: { authorization: `Bearer ${chave}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts-2025-12-15", voice: "cedar", input: texto, response_format: "pcm", instructions: "Português do Brasil, conversa casual." }),
  });
  if (!r.ok) throw new Error(`Geração da fala: ${r.status} ${await r.text()}`);
  let b = Buffer.from(await r.arrayBuffer());
  let fim = b.length - (b.length % BLOCO);
  while (fim > BLOCO && volume(b.subarray(fim - BLOCO, fim)) < 0.01) fim -= BLOCO; // corta o silêncio final
  return b.subarray(0, fim);
}

const audios = await Promise.all(falas.map(gerarFala));
const PORTA = process.env.PORTA ?? "4310";
const ws = new WebSocket(`ws://localhost:${PORTA}/ws`, { origin: `http://localhost:${PORTA}` });
const recebido: Buffer[] = [];
let ultimaFala = 0, respondeu = 0, ultimoSom = 0, fila = Buffer.alloc(0), relogio: NodeJS.Timeout, maiorAdianto = 0, bytes = 0, primeiro = 0;
const texto = { usuario: "", assistente: "" };
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
const teto = setTimeout(() => { console.log("TEMPO ESGOTADO"); process.exit(1); }, 150_000);

ws.on("open", () => { console.log("conectado"); ws.send(JSON.stringify({ tipo: "voz.iniciar" })); });
ws.on("message", async (d: Buffer, binario) => {
  const agora = performance.now();
  if (binario) {
    primeiro ||= agora; bytes += d.length;
    maiorAdianto = Math.max(maiorAdianto, bytes / 48 - (agora - primeiro));
    recebido.push(d);
    if (volume(d) > 0.015) { ultimoSom = agora; if (ultimaFala && !respondeu && !fila.length) respondeu = agora; }
    return;
  }
  const m = JSON.parse(d.toString());
  if (m.tipo === "voz.legenda") texto[m.quem as "usuario"] += m.texto;
  if (m.tipo === "sessao") abertas[["na_fila", "executando"].includes(m.sessao.estado) ? "add" : "delete"](m.sessao.id);
  if (m.tipo === "progresso") console.log("   ...", m.texto);
  if (m.tipo === "sessao") console.log(`  +${((agora - ultimaFala) / 1000).toFixed(1)} s tarefa [${m.sessao.estado}] ${m.sessao.pedido} ${m.sessao.resposta ?? ""} ${m.sessao.duracaoMs ? m.sessao.duracaoMs.toFixed(0) + " ms" : ""}`);
  if (m.tipo === "erro" || m.tipo === "voz.erro") console.log("  ERRO", m.erro);
  if (m.tipo === "voz.fim") {
    clearInterval(relogio); clearTimeout(teto);
    const pcm = Buffer.concat(recebido), cab = Buffer.alloc(44);
    cab.write("RIFF", 0); cab.writeUInt32LE(36 + pcm.length, 4); cab.write("WAVEfmt ", 8); cab.writeUInt32LE(16, 16); cab.writeUInt16LE(1, 20); cab.writeUInt16LE(1, 22);
    cab.writeUInt32LE(24000, 24); cab.writeUInt32LE(48000, 28); cab.writeUInt16LE(2, 32); cab.writeUInt16LE(16, 34); cab.write("data", 36); cab.writeUInt32LE(pcm.length, 40);
    mkdirSync("dados", { recursive: true }); writeFileSync("dados/teste-voz.wav", Buffer.concat([cab, pcm]));
    console.log(`fim: ${m.motivo} ${m.segundos.toFixed(1)} s; áudio recebido ${(pcm.length / 48000).toFixed(1)} s; adiantado no máximo ${maiorAdianto.toFixed(0)} ms`);
    ws.close();
  }
  if (m.tipo === "voz.pronta") {
    // Microfone simulado: fluxo contínuo em tempo real, com silêncio entre as falas.
    let proximo = performance.now();
    relogio = setInterval(() => {
      while (proximo <= performance.now()) {
        const b = Buffer.alloc(BLOCO); fila.copy(b); 
        if (fila.length) { fila = fila.subarray(Math.min(BLOCO, fila.length)); ultimaFala = performance.now(); }
        ws.send(b); proximo += 40;
      }
    }, 10);
    await dormir(500);
    for (const [i, a] of audios.entries()) {
      respondeu = 0; texto.usuario = texto.assistente = ""; fila = a;
      const t0 = performance.now();
      // Espera a resposta terminar: 5 s sem som depois de ter respondido.
      while (performance.now() - t0 < 30_000 && !(respondeu && performance.now() - Math.max(ultimoSom, ultimaFala) > 5000)) await dormir(50);
      console.log(`"${falas[i]}"\n  ouviu: ${texto.usuario}\n  respondeu em ${respondeu ? (respondeu - ultimaFala).toFixed(0) + " ms" : "NÃO RESPONDEU"}: ${texto.assistente}\n  terminou de falar em ${(ultimoSom - ultimaFala).toFixed(0)} ms`);
    }
    // Tarefas em segundo plano: espera terminarem e o resultado ser contado.
    if (abertas.size) {
      texto.assistente = "";
      while (abertas.size) await dormir(100);
      const fimTarefa = performance.now(); respondeu = 0; ultimaFala = fimTarefa; ultimoSom = 0;
      while (performance.now() - fimTarefa < 25_000 && !(ultimoSom && performance.now() - ultimoSom > 4000)) await dormir(50);
      console.log(`resultado da tarefa em segundo plano: contado ${respondeu ? (respondeu - fimTarefa).toFixed(0) + " ms depois de terminar" : "NÃO FOI CONTADO"}: ${texto.assistente}`);
    }
    ws.send(JSON.stringify({ tipo: "voz.parar" }));
  }
});
ws.on("error", (e) => { console.log("ERRO", e.message); process.exit(1); });
