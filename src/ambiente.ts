import { mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { getRawAsset, isSea } from "node:sea";
import { fileURLToPath } from "node:url";

// Dentro do executável não existe pasta do projeto: os arquivos da página vão embutidos
// e os dados ficam na pasta do usuário, onde sempre há permissão de escrita.
const empacotado = isSea();
const doProjeto = (caminho: string) => fileURLToPath(new URL(`../${caminho}`, import.meta.url));

export function lerPublico(nome: string): Buffer {
  return empacotado ? Buffer.from(getRawAsset(nome) as ArrayBuffer) : readFileSync(doProjeto(`public/${nome}`));
}

export function pastaDados(): string {
  const pasta = process.env.PASTA_DADOS
    ?? (empacotado ? join(process.env.LOCALAPPDATA ?? homedir(), "multi-sessoes") : doProjeto("dados"));
  mkdirSync(pasta, { recursive: true });
  return pasta;
}
