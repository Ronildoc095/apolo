// Testa no aplicativo empacotado: logo flutuante, transcrição do áudio do PC, pergunta durante a reunião e resumo.
// O microfone fica desligado: capta só o áudio do PC, de verdade (dispositivos simulados trocariam esse áudio também).
// ATENÇÃO: toca cerca de 20 s de fala nas caixas de som, para simular os participantes.
// Uso: npm run electron:empacotar && node scripts/testeReuniao.ts
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";
import { wav } from "../src/reuniao.ts";

const pasta = mkdtempSync(join(tmpdir(), "reuniao-electron-")), dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function fala(input: string, voice: string): Promise<Buffer> {
  const r = await fetch("https://api.openai.com/v1/audio/speech", { method: "POST", headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts-2025-12-15", voice, input, response_format: "pcm", instructions: "Português do Brasil, reunião de trabalho." }) });
  if (!r.ok) throw new Error(`Fala: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
const pausa = Buffer.alloc(48000 * 1.5);
const [a, b] = await Promise.all([
  fala("Bom dia, pessoal. Sobre o projeto Farol, decidimos adiar o lançamento para o dia quinze de março.", "marin"),
  fala("Certo. A Carla vai revisar o contrato até sexta-feira. Ainda falta definir quem cuida do treinamento.", "onyx"),
]);
writeFileSync(join(pasta, "participantes.wav"), wav(Buffer.concat([a, pausa, b])));
mkdirSync(join(pasta, "perfil"));

const app = spawn(process.argv[2] ?? "dist-electron/MultiSessoes-win32-x64/MultiSessoes.exe", ["--remote-debugging-port=9334", `--user-data-dir=${join(pasta, "perfil")}`], { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, EMAIL_ENSAIO: "1", PASTA_REUNIOES: join(pasta, "reunioes") } });
const saiu = new Promise((r) => app.on("exit", r));
const teto = setTimeout(() => { console.log("TEMPO ESGOTADO"); app.kill(); process.exit(1); }, 100_000);
let alvos: any[] = [];
for (let i = 0; i < 60 && alvos.length < 2; i++) { await dormir(500); alvos = await fetch("http://127.0.0.1:9334/json").then((r) => r.json()).then((l: any) => l.filter((x: any) => x.type === "page" && x.url.startsWith("http"))).catch(() => []); }
const abrir = async (alvo: any) => {
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => ws.on("open", r)); let n = 0;
  const cmd = (method: string, params = {}) => new Promise<any>((ok) => { const id = ++n; const o = (d: Buffer) => { const m = JSON.parse(d.toString()); if (m.id === id) { ws.off("message", o); ok(m.result ?? m.error); } }; ws.on("message", o); ws.send(JSON.stringify({ id, method, params })); });
  return { js: async (expression: string) => { const r = await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }); return r.result?.value ?? r.exceptionDetails?.exception?.description; }, cmd };
};
const logo = await abrir(alvos.find((x) => x.url.endsWith("flutuante.html"))), painel = await abrir(alvos.find((x) => !x.url.endsWith("flutuante.html")));
const foto = async (nome: string) => { const r = await logo.cmd("Page.captureScreenshot", { format: "png" }); mkdirSync("dados", { recursive: true }); writeFileSync(`dados/${nome}.png`, Buffer.from(r.data, "base64")); };
await dormir(800);
console.log("logo fechado:", await logo.js("innerWidth+'x'+innerHeight+' require:'+typeof require")); await foto("logo-fechado");
console.log("painel não capta o áudio do PC:", await painel.js("navigator.mediaDevices.getDisplayMedia({video:true,audio:true}).then(()=>'CAPTOU (errado)',e=>'negado, '+e.name)"));
await logo.js("$('logo').click()"); await dormir(500);
console.log("aberto:", await logo.js("innerWidth+'x'+innerHeight"));
await logo.js("$('reuniao').click()"); await dormir(200); await foto("logo-aviso");
console.log("antes do aceite, captando:", await logo.js("!!captura"));
await logo.js("$('comMic').checked=false;$('comecar').click()"); await dormir(1500);
console.log("estado:", await logo.js("$('estado').textContent"), "| ponto vermelho:", await logo.js("!$('rec').hidden"));
const toca = spawn("powershell.exe", ["-NoProfile", "-Command", `(New-Object Media.SoundPlayer '${join(pasta, "participantes.wav")}').PlaySync()`]);
await new Promise((r) => toca.on("exit", r));
await dormir(4000);
const t0 = performance.now();
await logo.js("$('texto').value='O que ficou decidido até agora e quem ficou com o quê?';$('form').requestSubmit()");
let resp = ""; for (let i = 0; i < 80 && (!resp || resp === "…"); i++) { await dormir(250); resp = await logo.js("[...$('saida').children].at(-1).textContent"); }
console.log(`pergunta respondida em ${((performance.now() - t0) / 1000).toFixed(1)} s: ${resp}`); await foto("logo-resposta");
const t1 = performance.now(); await logo.js("$('reuniao').click()");
for (let i = 0; i < 120 && !(await logo.js("reuniao.resumo")); i++) await dormir(250);
console.log(`resumo em ${((performance.now() - t1) / 1000).toFixed(1)} s`);
const arquivo = await logo.js("reuniao.arquivo"); console.log(arquivo ? (await import("node:fs")).readFileSync(arquivo, "utf8") : "SEM ARQUIVO");
void logo.js("apolo.sair()"); console.log("saída:", await saiu); clearTimeout(teto); process.exit(0);
