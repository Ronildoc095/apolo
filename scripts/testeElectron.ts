// Abre o aplicativo empacotado com um arquivo de áudio no lugar do microfone e conversa com ele.
// Uso: npm run electron:empacotar && npm run teste:electron. Custa alguns centavos.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";

const exe = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? `dist-electron/MultiSessoes-${process.platform}-${process.arch}/MultiSessoes.exe`;
const pasta = mkdtempSync(join(tmpdir(), "voz-electron-"));
const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));
const silencio = (s: number) => Buffer.alloc(Math.round(s * 24000) * 2);

async function fala(texto: string): Promise<Buffer> {
  const r = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST", headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts-2025-12-15", voice: "cedar", input: texto, response_format: "pcm", instructions: "Português do Brasil, conversa casual." }),
  });
  if (!r.ok) throw new Error(`Geração da fala: ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
// Roteiro: [silêncio antes, em segundos, e a fala].
const VISIVEL = process.argv.includes("--visivel");
const EMAIL = process.argv.includes("--email"); // testa o Outlook; o envio é sempre só um ensaio
const roteiro: Array<[number, string]> = EMAIL ? [
  [5, "Apolo, procura nos meus e-mails os que falam em teste do agente."],
  [11, `Manda um e-mail para ${process.env.CONTATO_TESTE ?? "Ana Lima"} dizendo que o relatório fica pronto amanhã às dez.`],
  [18, "Obrigado, pode descansar."],
] : [
  [14, "Ontem eu fui no mercado com a minha irmã e a gente comprou arroz e feijão."], // não pode ativar
  [3, "Apolo, abre o site books.toscrape.com e descobre qual é o livro mais barato da categoria Travel."],
  [5, "Enquanto isso, me diz que horas são."],
  [18, "Obrigado, pode descansar."],
  [14, "Apolo, que horas são agora?"], // precisa ativar de novo
];
const partes = await Promise.all(roteiro.map(async ([s, t]) => Buffer.concat([silencio(s), await fala(t)])));
const pcm = Buffer.concat([...partes, silencio(30)]);
const DURACAO = partes.reduce((n, p) => n + p.length / 48000, 0) + 12;
const cab = Buffer.alloc(44);
cab.write("RIFF", 0); cab.writeUInt32LE(36 + pcm.length, 4); cab.write("WAVEfmt ", 8); cab.writeUInt32LE(16, 16); cab.writeUInt16LE(1, 20); cab.writeUInt16LE(1, 22);
cab.writeUInt32LE(24000, 24); cab.writeUInt32LE(48000, 28); cab.writeUInt16LE(2, 32); cab.writeUInt16LE(16, 34); cab.write("data", 36); cab.writeUInt32LE(pcm.length, 40);
const wav = join(pasta, "mic.wav");
writeFileSync(wav, Buffer.concat([cab, pcm]));

mkdirSync(join(pasta, "perfil"));
writeFileSync(join(pasta, "perfil", "preferencias.json"), JSON.stringify({ standby: true, nome: "apolo", visivel: VISIVEL }));
const app = spawn(exe, ["--remote-debugging-port=9333", `--user-data-dir=${join(pasta, "perfil")}`, "--mute-audio",
  "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${wav}%noloop`], { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, EMAIL_ENSAIO: "1" } });
const saiu = new Promise<number | null>((r) => app.on("exit", r));
const teto = setTimeout(() => { console.log("TEMPO ESGOTADO"); app.kill(); process.exit(1); }, 130_000);

let alvo: any;
for (let i = 0; i < 60 && !alvo; i++) {
  await dormir(500);
  alvo = await fetch("http://127.0.0.1:9333/json").then((r) => r.json()).then((l: any) => l.find((x: any) => x.type === "page" && x.url.startsWith("http") && !x.url.endsWith("flutuante.html"))).catch(() => null);
}
if (!alvo) { console.log("A janela não abriu"); app.kill(); process.exit(1); }
const cdp = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => cdp.on("open", r));
let n = 0;
const js = (expression: string) => new Promise<any>((ok) => {
  const id = ++n;
  const ouvir = (d: Buffer) => { const m = JSON.parse(d.toString()); if (m.id === id) { cdp.off("message", ouvir); ok(m.result?.result?.value ?? m.result?.exceptionDetails?.text); } };
  cdp.on("message", ouvir);
  cdp.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true, userGesture: true } }));
});

console.log("página:", alvo.url, "| Node exposto na página:", await js("typeof require !== 'undefined' || typeof process !== 'undefined'"));
console.log("câmera:", await js("navigator.mediaDevices.getUserMedia({video:true}).then(()=>'LIBERADA (errado)',e=>'negada, '+e.name)"));
await dormir(500);
const inicio = performance.now();
let antes = "", clicou = false;
while (performance.now() - inicio < DURACAO * 1000) {
  await dormir(400);
  const agora = await js("estado + ' | ' + document.getElementById('aviso').textContent + ' | ' + [...document.querySelectorAll('#lista li')].map(l=>l.innerText.replace(/\\s+/g,' ').slice(0,110)).join(' ; ') + ' | ' + [...document.querySelectorAll('#conversa p')].slice(-2).map(p=>p.textContent).join(' || ')");
  const pergunta = EMAIL && !clicou ? await js("document.querySelector('.pergunta p')?.textContent ?? ''") : "";
  if (pergunta) {
    clicou = true;
    console.log("CONFIRMAÇÃO NA TELA:\n" + pergunta);
    await dormir(1500); await js("document.querySelector('.pergunta button.principal').click()"); console.log("(cliquei em Enviar, em modo de ensaio)");
  }
  if (agora !== antes) { console.log(`${((performance.now() - inicio) / 1000).toFixed(1).padStart(5)} s  ${String(agora).slice(0, 60)} … ${String(agora).slice(-160)}`); antes = agora; }
}
console.log("tarefas:", await js("[...document.querySelectorAll('#lista li')].map(l=>l.innerText.replace(/\\n+/g,' ')).join(' / ')"));
console.log("tempos:", await js("$('mFala').textContent+' última, '+$('mMedia').textContent+' média'"));
// Fecha a janela no meio da conversa: o aplicativo precisa encerrar a voz e sair.
// Fechar o painel só o esconde; quem encerra é "Sair", no logo flutuante.
const logo: any = await fetch("http://127.0.0.1:9333/json").then((r) => r.json()).then((l: any) => l.find((x: any) => x.url.endsWith("flutuante.html")));
const wsLogo = new WebSocket(logo.webSocketDebuggerUrl); await new Promise((r) => wsLogo.on("open", r));
wsLogo.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: "apolo.sair()" } }));
console.log("saída do aplicativo:", await saiu);
clearTimeout(teto);
process.exit(0);
