// Mede as partes do Apolo neste computador. No aplicativo pronto: MultiSessoes.exe --velocidade
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chaveIA } from "../src/provedor.ts";
import { medirVelocidade } from "../src/velocidade.ts";
mkdirSync("dados", { recursive: true });
const texto = await medirVelocidade({ pastaDados: "dados", chave: chaveIA(), lerPublico: (n) => readFileSync(new URL(`../public/${n}`, import.meta.url)), aoAndar: (t) => console.log("medindo:", t) });
writeFileSync("dados/velocidade.txt", "\ufeff" + texto);
console.log("\n" + texto + "\nGravado em dados/velocidade.txt");
setTimeout(() => process.exit(0), 3000); // tempo de o Outlook voltar ao estado em que estava
