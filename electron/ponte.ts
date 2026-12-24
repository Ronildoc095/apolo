// Ponte mínima entre o logo flutuante e o processo principal. Nada do Node chega à página.
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("apolo", {
  arrastar: (comeco: boolean) => ipcRenderer.send("apolo", "arrastar", comeco === true),
  tamanho: (aberto: boolean) => ipcRenderer.send("apolo", "tamanho", aberto === true),
  painel: () => ipcRenderer.send("apolo", "painel"),
  sair: () => ipcRenderer.send("apolo", "sair"),
  abrirTranscricao: () => ipcRenderer.send("apolo", "transcricao"),
  aoAtalho: (f: (acao: string) => void) => { ipcRenderer.on("atalho", (_e, acao) => f(String(acao))); },
});
