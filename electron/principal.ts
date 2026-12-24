// Processo principal do Electron: sobe o servidor local, abre o painel e o logo flutuante.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { app, BrowserWindow, desktopCapturer, dialog, globalShortcut, ipcMain, screen, session, shell } from "electron";
import { montar } from "../src/montar.ts";
import { medirVelocidade } from "../src/velocidade.ts";
import { chaveIA } from "../src/provedor.ts";
import { diagnosticarBridge } from "../src/diagnosticoBridge.ts";

let painel: BrowserWindow | null = null, logo: BrowserWindow | null = null;
let fechar = async () => {};
let encerrando = false;
const FECHADO = { width: 72, height: 72 }, ABERTO = { width: 360, height: 600 };
const ATALHOS = { "Control+Alt+F": "falar", "Control+Alt+P": "perguntar", "Control+Alt+G": "reuniao" };

async function abrir(): Promise<void> {
  // Porta fixa: a página guarda o modelo local por endereço, e uma porta nova a cada vez o duplicaria no disco.
  const opcoes = {
    pastaDados: app.getPath("userData"),
    pastaReunioes: process.env.PASTA_REUNIOES ?? join(app.getPath("documents"), "Reuniões do Apolo"),
    chave: chaveIA(), // troque pela forma como o seu agente guarda a chave
    lerPublico: (nome: string) => readFileSync(join(app.getAppPath(), "public", nome)),
  };
  const servidor = await montar({ ...opcoes, porta: 47310 }).catch(() => montar({ ...opcoes, porta: 0 }));
  fechar = servidor.fechar;
  const origem = `http://localhost:${servidor.porta}`;

  // Microfone liberado só para as nossas páginas; câmera e o resto continuam negados.
  const nossa = (url: string) => { try { return new URL(url).origin === origem; } catch { return false; } };
  session.defaultSession.setPermissionRequestHandler((wc, permissao, responder, d) => {
    if (permissao === "display-capture") return responder(wc === logo?.webContents && nossa(d.requestingUrl));
    const tipos = "mediaTypes" in d ? d.mediaTypes : undefined;
    responder(permissao === "media" && nossa(d.requestingUrl) && Boolean(tipos?.length) && tipos!.every((t) => t === "audio"));
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permissao, de, d) => permissao === "media" && nossa(de) && d.mediaType !== "video");
  // Áudio do PC: só para o logo flutuante, e só depois do clique em "Já avisei, começar".
  session.defaultSession.setDisplayMediaRequestHandler((pedido, responder) => {
    if (!logo || pedido.frame !== logo.webContents.mainFrame || !pedido.userGesture) return responder({});
    desktopCapturer.getSources({ types: ["screen"], thumbnailSize: { width: 0, height: 0 } })
      .then((telas) => responder(telas[0] ? { video: telas[0], audio: "loopback" } : {}), () => responder({}));
  });

  const seguro = { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, autoplayPolicy: "no-user-gesture-required" as const };
  const proteger = (j: BrowserWindow) => {
    j.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith("https://")) void shell.openExternal(url); return { action: "deny" }; });
    j.webContents.on("will-navigate", (e) => { if (!nossa(e.url)) e.preventDefault(); });
  };

  painel = new BrowserWindow({ width: 820, height: 860, autoHideMenuBar: true, webPreferences: seguro });
  proteger(painel);
  // Fechar o painel só o esconde: o Apolo continua no logo. Para encerrar, use Sair.
  painel.on("close", (e) => { if (!encerrando && logo) { e.preventDefault(); painel?.hide(); } });
  await painel.loadURL(origem);

  const area = screen.getPrimaryDisplay().workArea;
  logo = new BrowserWindow({
    ...FECHADO, x: area.x + area.width - FECHADO.width - 24, y: area.y + area.height - FECHADO.height - 24,
    frame: false, transparent: true, hasShadow: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    skipTaskbar: true, alwaysOnTop: true, show: false, title: "Apolo", webPreferences: { ...seguro, preload: join(app.getAppPath(), "ponte.cjs") },
  });
  proteger(logo);
  logo.setAlwaysOnTop(true, "floating");
  logo.setContentProtection(true); // respostas e e-mails não aparecem se você compartilhar a tela
  logo.on("closed", () => { logo = null; });
  await logo.loadURL(`${origem}/flutuante.html`);
  logo.showInactive();

  let pega = { x: 0, y: 0 };
  ipcMain.on("apolo", (e, acao, valor) => {
    if (!logo || e.senderFrame !== logo.webContents.mainFrame) return;
    const b = logo.getBounds();
    if (acao === "arrastar") {
      const c = screen.getCursorScreenPoint();
      if (valor) pega = { x: c.x - b.x, y: c.y - b.y };
      else logo.setBounds({ x: c.x - pega.x, y: c.y - pega.y, width: b.width, height: b.height });
    }
    if (acao === "tamanho") {
      // Cresce para cima e para a esquerda, com o logo parado; ajusta se faltar tela.
      const t = valor ? ABERTO : FECHADO, w = screen.getDisplayMatching(b).workArea;
      const x = Math.min(Math.max(b.x + b.width - t.width, w.x), w.x + w.width - t.width);
      const y = Math.min(Math.max(b.y + b.height - t.height, w.y), w.y + w.height - t.height);
      logo.setBounds({ x, y, ...t });
    }
    if (acao === "painel") { painel?.show(); painel?.focus(); }
    if (acao === "transcricao" && servidor.reuniao?.estado.arquivo) void shell.openPath(servidor.reuniao.estado.arquivo);
    if (acao === "sair") app.quit();
  });

  for (const [teclas, acao] of Object.entries(ATALHOS)) {
    const ok = globalShortcut.register(teclas, () => { if (acao !== "falar") logo?.show(); logo?.webContents.send("atalho", acao); });
    if (!ok) { console.error(`Atalho ocupado por outro programa: ${teclas}`); logo.webContents.send("atalho", `ocupado ${teclas}`); }
  }
}

/** MultiSessoes.exe --velocidade: mede este computador, abre o resultado e sai. Só tempos, nenhum conteúdo. */
async function velocidade(): Promise<void> {
  const arquivo = process.env.ARQUIVO_VELOCIDADE ?? join(app.getPath("documents"), "Velocidade do Apolo.txt");
  writeFileSync(arquivo, "\ufeff" + await medirVelocidade({ pastaDados: app.getPath("userData"), chave: chaveIA(), lerPublico: (n) => readFileSync(join(app.getAppPath(), "public", n)), aoAndar: (t) => console.log("medindo:", t) }));
  if (!process.env.ARQUIVO_VELOCIDADE) await shell.openPath(arquivo);
  setTimeout(() => app.exit(0), 4000); // tempo de o Outlook voltar ao estado em que estava
}

/** MultiSessoes.exe --bridge: testa o que a Bridge oferece, abre o resultado e sai. */
async function testarBridge(): Promise<void> {
  const arquivo = process.env.ARQUIVO_BRIDGE ?? join(app.getPath("documents"), "Teste da Bridge.txt");
  const { texto } = await diagnosticarBridge((t) => console.log("testando:", t)).catch((e: Error) => ({ texto: `TESTE DA BRIDGE\r\nNão começou: ${e.message}\r\n` }));
  writeFileSync(arquivo, "\ufeff" + texto);
  if (!process.env.ARQUIVO_BRIDGE) await shell.openPath(arquivo);
  app.exit(0);
}

if (process.argv.includes("--bridge")) app.whenReady().then(testarBridge).catch((erro) => { console.error(erro); app.exit(1); });
else if (process.argv.includes("--velocidade")) app.whenReady().then(velocidade).catch((erro) => { console.error(erro); app.exit(1); });
else if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { painel?.show(); painel?.restore(); painel?.focus(); });
  app.on("window-all-closed", () => app.quit());
  app.on("will-quit", () => globalShortcut.unregisterAll());
  // Dá tempo de encerrar a conversa de voz, que é cobrada enquanto está aberta.
  app.on("before-quit", (e) => {
    if (encerrando) return;
    encerrando = true; e.preventDefault();
    void Promise.race([fechar().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]).then(() => setTimeout(() => app.quit(), 1000));
  });
  app.whenReady().then(abrir).catch((erro) => { console.error(erro); dialog.showErrorBox("O Apolo não abriu", String(erro?.message ?? erro)); app.exit(1); }); // por exemplo, falta configurar a Bridge
}
