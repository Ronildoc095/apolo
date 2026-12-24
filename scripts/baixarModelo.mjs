// Prepara o reconhecimento local do nome em public/voz-local (cerca de 38 MB, uma vez só).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NOME = "vosk-model-small-pt-0.3";
const SHA256 = "6e1ce909032e1afa7a88e68a3d628ecafff302bdf195befab308826c395e93b7";
const destino = "public/voz-local";
// O tar do Windows (bsdtar) também abre zip; o do Git Bash não.
const tar = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:/Windows", "System32", "tar.exe") : "tar";

mkdirSync(destino, { recursive: true });
copyFileSync("node_modules/vosk-browser/dist/vosk.js", `${destino}/vosk.js`);
if (existsSync(`${destino}/modelo.tar.gz`) && existsSync(`${destino}/vocabulario.txt`)) { console.log("Modelo já preparado."); process.exit(0); }

console.log("Baixando o modelo de português (31 MB)…");
const r = await fetch(`https://alphacephei.com/vosk/models/${NOME}.zip`);
if (!r.ok) throw new Error(`Download falhou: ${r.status}`);
const zip = Buffer.from(await r.arrayBuffer());
const soma = createHash("sha256").update(zip).digest("hex");
if (soma !== SHA256) throw new Error("O arquivo baixado não é o esperado. Nada foi instalado.");

const pasta = mkdtempSync(join(tmpdir(), "vosk-"));
writeFileSync(join(pasta, "m.zip"), zip);
execFileSync(tar, ["-xf", "m.zip"], { cwd: pasta });
renameSync(join(pasta, NOME), join(pasta, "model"));

// Lista de palavras que o modelo conhece: só elas podem ser nome de ativação.
const b = readFileSync(join(pasta, "model", "Gr.fst")), palavras = [];
for (let i = b.indexOf("<eps>") - 4; i >= 0 && i + 4 < b.length;) {
  const n = b.readInt32LE(i);
  if (n <= 0 || n > 80) break;
  palavras.push(b.toString("utf8", i + 4, i + 4 + n));
  i += 4 + n + 8;
}
if (palavras.length < 50_000) throw new Error("Não consegui ler o vocabulário do modelo.");
execFileSync(tar, ["-czf", "modelo.tar.gz", "model"], { cwd: pasta });
copyFileSync(join(pasta, "modelo.tar.gz"), `${destino}/modelo.tar.gz`);
writeFileSync(`${destino}/vocabulario.txt`, palavras.filter((p) => /^\p{L}+$/u.test(p)).join("\n"));
rmSync(pasta, { recursive: true, force: true });
console.log(`Pronto: ${palavras.length} palavras.`);
