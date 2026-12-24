// Ponte da página invisível do motor. Nada do Node chega à página.
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("ponteMotor", {
  evento: (e: object) => ipcRenderer.send("motor-apolo", e),
  aoComando: (f: (m: object) => void) => { ipcRenderer.on("motor-apolo", (_e, m) => f(m)); ipcRenderer.send("motor-apolo", { tipo: "motor.ligado" }); },
});
