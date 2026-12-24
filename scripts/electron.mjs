// Compila o processo principal. Com --pacote, gera também o aplicativo em dist-electron/.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("dist-electron", { recursive: true });
await build({
  entryPoints: ["electron/principal.ts"], outfile: "dist-electron/principal.cjs", bundle: true,
  platform: "node", format: "cjs", target: "node24", external: ["electron", "playwright-core", "bufferutil", "utf-8-validate"],
});

for (const ponte of ["ponte", "ponteMotor"]) await build({ entryPoints: [`electron/${ponte}.ts`], outfile: `dist-electron/${ponte}.cjs`, bundle: true, platform: "node", format: "cjs", target: "node24", external: ["electron"] });

if (process.argv.includes("--pacote")) {
  const { packager } = await import("@electron/packager");
  // Só entra o necessário: código compilado e a página.
  const base = "dist-electron/app";
  rmSync(base, { recursive: true, force: true });
  mkdirSync(base, { recursive: true });
  cpSync("dist-electron/principal.cjs", `${base}/principal.cjs`);
  cpSync("dist-electron/ponte.cjs", `${base}/ponte.cjs`);
  cpSync("public", `${base}/public`, { recursive: true });
  cpSync("node_modules/playwright-core", `${base}/node_modules/playwright-core`, { recursive: true });
  writeFileSync(`${base}/package.json`, JSON.stringify({ name: "multi-sessoes", version: "0.1.0", main: "principal.cjs" }));
  console.log(await packager({ dir: base, out: "dist-electron", name: "MultiSessoes", asar: true, overwrite: true, prune: false }));
}
