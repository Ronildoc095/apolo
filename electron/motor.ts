// Só o motor, para um agente que já tem interface. Não cria janela visível, menu, atalho nem logo,
// e não mexe na sessão nem nas permissões das janelas do seu aplicativo.
import { BrowserWindow, ipcMain, session, type IpcMainEvent } from "electron";
import { montar } from "../src/montar.ts";

export interface Motor {
  /** Manda um comando ao motor. Veja a lista na skill. */
  mandar(m: { tipo: string; [campo: string]: unknown }): void;
  falar(): void;
  parar(): void;
  fechar(): Promise<void>;
}

/** Chame depois de `app.whenReady()`. `ponte` é o caminho do ponteMotor.cjs compilado. */
export async function ligarMotor(op: {
  pastaDados: string; pastaReunioes?: string; lerPublico: (nome: string) => Buffer; chave?: string; ponte: string; porta?: number;
  aoEvento: (e: any) => void;
}): Promise<Motor> {
  // Porta fixa: o modelo local do nome de ativação fica guardado por endereço.
  const partes = { pastaDados: op.pastaDados, pastaReunioes: op.pastaReunioes, lerPublico: op.lerPublico, chave: op.chave };
  const servidor = await montar({ ...partes, porta: op.porta ?? 47310 }).catch((e) => { if (e?.code !== "EADDRINUSE") throw e; return montar({ ...partes, porta: 0 }); });
  const origem = `http://localhost:${servidor.porta}`;
  const nossa = (url: string) => { try { return new URL(url).origin === origem; } catch { return false; } };

  // Sessão própria: o microfone é liberado só para esta página, sem trocar as regras do seu aplicativo.
  const sessao = session.fromPartition("persist:motor-apolo");
  sessao.setPermissionRequestHandler((_wc, permissao, responder, d) => {
    const tipos = "mediaTypes" in d ? d.mediaTypes : undefined;
    responder(permissao === "media" && nossa(d.requestingUrl) && Boolean(tipos?.length) && tipos!.every((t) => t === "audio"));
  });
  sessao.setPermissionCheckHandler((_wc, permissao, de, d) => permissao === "media" && nossa(de) && d.mediaType !== "video");

  const janela = new BrowserWindow({ show: false, skipTaskbar: true, focusable: false, title: "Motor", webPreferences: {
    session: sessao, preload: op.ponte, contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, autoplayPolicy: "no-user-gesture-required" } });
  janela.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  janela.webContents.on("will-navigate", (e) => e.preventDefault());

  let ligado!: () => void; const pronto = new Promise<void>((ok) => { ligado = ok; });
  const aoReceber = (e: IpcMainEvent, m: any) => {
    if (janela.isDestroyed() || e.senderFrame !== janela.webContents.mainFrame) return;
    m?.tipo === "motor.ligado" ? ligado() : op.aoEvento(m);
  };
  ipcMain.on("motor-apolo", aoReceber);

  let fechado = false;
  const mandar: Motor["mandar"] = (m) => { if (!janela.isDestroyed()) janela.webContents.send("motor-apolo", m); };
  async function fechar(): Promise<void> {
    if (fechado) return; fechado = true;
    ipcMain.off("motor-apolo", aoReceber);
    if (!janela.isDestroyed()) janela.destroy(); // fecha a conexão, e o servidor encerra a voz
    await servidor.fechar();
  }
  try { await janela.loadURL(`${origem}/motor.html`); await Promise.race([pronto, new Promise((_, erro) => setTimeout(() => erro(new Error("O motor não ligou: confira o caminho do ponteMotor.cjs.")), 10_000))]); }
  catch (e) { await fechar(); throw e; }
  return { mandar, falar: () => mandar({ tipo: "motor.falar" }), parar: () => mandar({ tipo: "motor.parar" }), fechar };
}
