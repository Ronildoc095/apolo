// Gera dist/multi-sessoes.exe (Node SEA). Exige Node 25.5 ou mais novo na máquina que empacota.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("dist", { recursive: true });
await build({
  entryPoints: ["src/terminal.ts"], outfile: "dist/servidor.cjs", bundle: true, platform: "node", format: "cjs", target: "node24",
  external: ["playwright-core", "bufferutil", "utf-8-validate"], // opcionais do ws
  logOverride: { "empty-import-meta": "silent" }, // import.meta só é usado fora do executável
});
writeFileSync("dist/sea.json", JSON.stringify({
  main: "dist/servidor.cjs", output: process.platform === "win32" ? "dist/multi-sessoes.exe" : "dist/multi-sessoes",
  disableExperimentalSEAWarning: true,
  assets: { "index.html": "public/index.html", "microfone.js": "public/microfone.js", "outlook.ps1": "public/outlook.ps1", "teams.ps1": "public/teams.ps1", "flutuante.html": "public/flutuante.html", "motor.html": "public/motor.html", "motor.js": "public/motor.js",
    ...Object.fromEntries(["vosk.js", "modelo.tar.gz", "vocabulario.txt"].map((n) => [`voz-local/${n}`, `public/voz-local/${n}`]).filter(([, c]) => existsSync(c))) },
}));
execFileSync(process.execPath, ["--build-sea", "dist/sea.json"], { stdio: "inherit" });

// O Playwright não cabe dentro do .exe: distribua a pasta dist/node_modules junto dele.
cpSync("node_modules/playwright-core", "dist/node_modules/playwright-core", { recursive: true });
