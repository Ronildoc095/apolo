// Prova que o motor funciona por baixo de OUTRA interface, sem alterar nada nela. Não usa a internet, créditos, Outlook nem Teams reais.
//   node scripts/testeMotor.mjs
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "esbuild";

const pasta = mkdtempSync(join(tmpdir(), "motor-")); mkdirSync(join(pasta, "dados"));
// O microfone falso repete esta frase, dita por uma voz do próprio Windows.
const arqFala = join(pasta, "fala.wav");
spawnSync("powershell", ["-NoProfile", "-Command", `Add-Type -AssemblyName System.Speech; $v = New-Object System.Speech.Synthesis.SpeechSynthesizer; $pt = $v.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -eq 'pt-BR' } | Select-Object -First 1; if ($pt) { $v.SelectVoice($pt.VoiceInfo.Name); $v.SetOutputToWaveFile('${arqFala}'); $v.Speak('Apolo, que horas são agora?'); $v.Dispose() }`], { timeout: 15_000 });
const fala = existsSync(arqFala) ? arqFala : "";
const raiz = resolve("."), json = JSON.stringify;
writeFileSync(join(pasta, "agente.ts"), `
import { readFileSync } from "node:fs"; import { createServer } from "node:http"; import { join } from "node:path";
import { app, BrowserWindow, session } from "electron"; import { WebSocketServer } from "ws";
import { ligarMotor } from ${json(join(raiz, "electron/motor.ts"))};
app.setPath("userData", ${json(join(pasta, "perfil"))}); app.commandLine.appendSwitch("use-fake-device-for-media-stream"); const NOME = ${json(fala)}; if (NOME) app.commandLine.appendSwitch("use-file-for-fake-audio-capture", NOME);
const vistos: any[] = [], ok: string[] = [], ruins: string[] = []; let audio = 0, voz: any = null, enviados = 0;
const conferir = (certo: boolean, t: string) => { (certo ? ok : ruins).push(t); console.log(certo ? "OK    " : "FALHOU", t); };
const esperar = async (f: () => any, s = 10) => { for (let i = 0; i < s * 20; i++) { const r = f(); if (r) return r; await new Promise((x) => setTimeout(x, 50)); } };
const HTML = "<body style='background:rgb(1,2,3)'><div id=boneco class=parado>meu boneco</div></body>";
// Uma IA falsa: pede um e-mail quando o texto fala em e-mail, e toca um som na voz.
const ia = createServer(async (q, r) => { if (q.method === "GET") { r.writeHead(200, { "content-type": "text/html" }); return r.end(HTML); }
  let t = ""; for await (const p of q) t += p; const b = JSON.parse(t), itens = JSON.stringify(b.input);
  const chamar = /manda um e-mail/.test(itens) && !/function_call_output/.test(itens);
  r.writeHead(200, { "content-type": "application/json" }); r.end(JSON.stringify({ status: "completed", output: chamar ? [{ type: "function_call", call_id: "c", name: "enviar_email", arguments: JSON.stringify({ para: ["ana@exemplo.com"], assunto: "Oi", texto: "Tudo certo", basta: true }) }] : [{ type: "message", content: [{ type: "output_text", text: "resposta do motor" }] }] })); });
new WebSocketServer({ server: ia }).on("connection", (c) => { c.on("message", (d) => { const e = JSON.parse(d.toString()); if (e.type === "session.start") { voz = c; c.send(JSON.stringify({ type: "session.started" })); }
  if (e.type === "session.input_audio.append" && ++audio === 15) { c.send(JSON.stringify({ type: "session.output_transcript.delta", delta: "oi" })); const som = Buffer.alloc(24000); for (let i = 0; i < 12000; i++) som.writeInt16LE(Math.sin(i / 9) * 9000, i * 2); c.send(JSON.stringify({ type: "session.output_audio.delta", delta: som.toString("base64") })); }
  if (e.type === "session.close") c.send(JSON.stringify({ type: "session.closed" })); }); });
const OUTLOOK = "param([string]$Via,[switch]$Ensaio)\\n[Console]::Out.WriteLine('{\\"pronto\\":true}')\\nwhile ($null -ne ($l=[Console]::In.ReadLine())) { $r=$l|ConvertFrom-Json\\n $d=switch($r.acao){'conta'{@{via='classico';conta='dono@exemplo.com'}} 'enviar'{@{confirmado=$true;ensaio=$false}} default{@{itens=@()}}}\\n [Console]::Out.WriteLine((ConvertTo-Json @{n=$r.n;ok=$true;dados=$d} -Depth 6 -Compress)) }";
app.on("window-all-closed", () => {});
app.whenReady().then(async () => {
  await new Promise<void>((x) => ia.listen(0, "127.0.0.1", x));
  Object.assign(process.env, { IA_PROVEDOR: "bridge", IA_BASE: "http://127.0.0.1:" + (ia.address() as any).port, IA_CHAVE: "k", MODELO: "m", MODELO_VOZ: "v", TEAMS: "desligado", ADIANTAR: "0" });
  // A interface do agente: página, permissões e bonequinho dele.
  let minhas = 0; session.defaultSession.setPermissionRequestHandler((_w, _p, r) => { minhas++; r(false); });
  const tela = new BrowserWindow({ show: false, width: 500, height: 400 }); await tela.loadURL(process.env.IA_BASE!);
  const antes = await tela.webContents.executeJavaScript("document.documentElement.outerHTML");
  const motor = await ligarMotor({ pastaDados: ${json(join(pasta, "dados"))}, chave: "k", porta: 0, ponte: ${json(join(pasta, "ponteMotor.cjs"))}, aoEvento: (e) => vistos.push(e),
    lerPublico: (n) => n === "outlook.ps1" ? Buffer.from(OUTLOOK) : readFileSync(join(${json(join(raiz, "public"))}, n)) });
  const tem = (f: (e: any) => boolean) => vistos.find(f);
  conferir(Boolean(await esperar(() => tem((e) => e.tipo === "ola"))) && tem((e) => e.tipo === "ola").voz === true, "ligou e avisou o que está disponível");
  conferir(BrowserWindow.getAllWindows().every((j) => !j.isVisible()) && BrowserWindow.getAllWindows().length === 2, "não abriu nenhuma janela visível");
  motor.mandar({ tipo: "pedido", pedido: "p1", texto: "me conta algo", direto: true });
  conferir(Boolean(await esperar(() => tem((e) => e.tipo === "sessao" && e.sessao.resposta === "resposta do motor"))) && Boolean(tem((e) => e.tipo === "lote" && e.pedido === "p1")), "pedido por texto respondido por evento");
  for (const autoriza of [false, true]) {
    vistos.length = 0; motor.mandar({ tipo: "pedido", pedido: "e", texto: "manda um e-mail para a Ana", direto: true });
    const p = await esperar(() => tem((e) => e.tipo === "confirmar"), 15); if (!p) { conferir(false, "pergunta de confirmação"); break; }
    const parado = !tem((e) => e.tipo === "sessao" && e.sessao.estado === "concluida"); motor.mandar({ tipo: "confirmacao", id: p.id, ok: autoriza });
    const fim: any = await esperar(() => tem((e) => e.tipo === "sessao" && ["concluida", "falhou"].includes(e.sessao.estado)));
    conferir(parado && p.texto.includes("ana@exemplo.com") && /enviad/i.test(fim?.sessao.resposta ?? "") === autoriza || (!autoriza && /não foi autorizado/i.test(fim?.sessao.resposta ?? "")), autoriza ? "e-mail só sai depois do sim da interface" : "e-mail recusado não sai: " + fim?.sessao.resposta);
  }
  vistos.length = 0; motor.falar();
  conferir(Boolean(await esperar(() => tem((e) => e.tipo === "motor.estado" && e.estado === "aberta"))), "voz aberta");
  conferir(Boolean(await esperar(() => audio >= 15)), "áudio do microfone chegou à IA");
  conferir(Boolean(await esperar(() => tem((e) => e.tipo === "motor.fala" && e.falando))) && Boolean(await esperar(() => tem((e) => e.tipo === "motor.fala" && !e.falando))) && Boolean(tem((e) => e.tipo === "voz.legenda")), "avisou quando começou e parou de falar, com legenda");
  motor.parar(); conferir(Boolean(await esperar(() => vistos.findLast((e) => e.tipo === "motor.estado")?.estado === "parada")), "voz encerrada");
  conferir(await tela.webContents.executeJavaScript("document.documentElement.outerHTML") === antes, "a interface do agente ficou igual");
  const negado = await tela.webContents.executeJavaScript("navigator.mediaDevices.getUserMedia({ audio: true }).then(() => 'liberou', (e) => e.name)", true);
  conferir(minhas === 1 && negado === "NotAllowedError", "as permissões do agente continuam sendo as dele");
  if (${json(existsSync('public/voz-local/modelo.tar.gz'))} && NOME) {
    vistos.length = 0; motor.mandar({ tipo: "preferencias", standby: true });
    conferir(Boolean(await esperar(() => tem((e) => e.tipo === "motor.estado" && e.estado === "standby"), 20)), "stand-by ligado");
    conferir(Boolean(await esperar(() => tem((e) => e.tipo === "motor.chamado"), 15)) && Boolean(await esperar(() => tem((e) => e.tipo === "voz.pronta"))), "ativou ao ouvir o nome");
  } else console.log("pulado  stand-by: falta npm run preparar ou uma voz em português no Windows");
  await motor.fechar(); conferir(BrowserWindow.getAllWindows().length === 1 && !tela.isDestroyed(), "motor desligado, interface continua");
  console.log(ruins.length ? "FALHAS: " + ruins.length : "Tudo certo: " + ok.length + " verificações"); app.exit(ruins.length ? 1 : 0);
}).catch((e) => { console.error(e); app.exit(1); });
`);
const comum = { bundle: true, platform: "node", format: "cjs", target: "node24", external: ["electron", "playwright-core", "bufferutil", "utf-8-validate"], nodePaths: [join(raiz, "node_modules")] };
await build({ ...comum, entryPoints: [join(pasta, "agente.ts")], outfile: join(pasta, "agente.cjs") });
await build({ ...comum, entryPoints: ["electron/ponteMotor.ts"], outfile: join(pasta, "ponteMotor.cjs") });
const electron = createRequire(import.meta.url)("electron");
const r = spawnSync(electron, [join(pasta, "agente.cjs")], { stdio: "inherit", timeout: 75_000 });
process.exit(r.status ?? 1);
