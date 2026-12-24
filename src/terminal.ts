// Entrada para o terminal e para o executável do Node (SEA).
import { lerPublico, pastaDados } from "./ambiente.ts";
import { montar } from "./montar.ts";
import { chaveIA, provedor } from "./provedor.ts";

// O modelo pago só é usado com "npm run start:openai".
const chave = process.argv.includes("--openai") ? chaveIA() : undefined;
if (process.argv.includes("--openai") && !chave) throw new Error("Defina a variável de ambiente OPENAI_API_KEY.");

montar({ porta: Number(process.env.PORTA ?? 4310), pastaDados: pastaDados(), lerPublico, chave })
  .then(({ porta }) => console.log(`Pronto em http://localhost:${porta} (${chave ? `com ${provedor().nome}` : "sem modelo"})`));
