// Descobre o que a Bridge oferece a este programa. Rode no PC do banco, já com as variáveis IA_* e MODELO definidas:
//   node scripts/testeBridge.ts        (ou, no aplicativo pronto: MultiSessoes.exe --bridge)
// Usa só frases de teste. Não mostra chave, token nem endereço completo.
import { diagnosticarBridge } from "../src/diagnosticoBridge.ts";
const { texto, tudoCerto } = await diagnosticarBridge((t) => console.log("testando:", t));
console.log("\n" + texto);
process.exit(tudoCerto ? 0 : 1);
