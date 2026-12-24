import { EventEmitter } from "node:events";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { Confirmar } from "./navegador.ts";

export interface Preferencias { visivel: boolean; voz: "tempo" | "bossa"; nome: string; standby: boolean }
export interface Pergunta { id: string; sessao: string; texto: string; botao: string; fala?: string }

/** Escolhas da pessoa e confirmações pendentes, compartilhadas entre página, voz e navegador. */
export class Central extends EventEmitter {
  #arquivo: string;
  #pendentes = new Map<string, { pergunta: Pergunta; responder: (ok: boolean) => void }>();
  preferencias: Preferencias = { visivel: false, voz: "tempo", nome: "apolo", standby: false };
  #conhecida: (palavra: string) => boolean;

  constructor(arquivo: string, conhecida: (palavra: string) => boolean = () => true) {
    super();
    this.#arquivo = arquivo;
    this.#conhecida = conhecida;
    try { this.mudar(JSON.parse(readFileSync(arquivo, "utf8"))); } catch { /* primeira vez */ }
  }

  /** Aceita só valores conhecidos: o objeto vem da página ou do disco. */
  mudar(p: any): void {
    if (typeof p?.visivel === "boolean") this.preferencias.visivel = p.visivel;
    if (p?.voz === "tempo" || p?.voz === "bossa") this.preferencias.voz = p.voz;
    if (typeof p?.standby === "boolean") this.preferencias.standby = p.standby;
    if (typeof p?.nome === "string") {
      const nome = p.nome.trim().toLowerCase();
      if (!/^\p{L}{4,20}$/u.test(nome)) throw new Error("Use um nome de uma palavra só, com pelo menos 4 letras.");
      if (!this.#conhecida(nome)) throw new Error(`O reconhecimento local não conhece “${nome}”. Escolha outro, como Apolo, Aurora ou Minerva.`);
      this.preferencias.nome = nome;
    }
    writeFileSync(this.#arquivo, JSON.stringify(this.preferencias));
  }

  /** Só devolve true se a pessoa clicar em autorizar. Sem resposta em 3 minutos, é não. */
  confirmar: Confirmar = (p, sinal) => new Promise((ok) => {
    const pergunta: Pergunta = { id: randomUUID(), ...p };
    const responder = (sim: boolean) => {
      if (!this.#pendentes.delete(pergunta.id)) return;
      clearTimeout(prazo); sinal.removeEventListener("abort", negar);
      this.emit("respondida", pergunta.id);
      ok(sim);
    };
    const negar = () => responder(false);
    const prazo = setTimeout(negar, 3 * 60_000);
    this.#pendentes.set(pergunta.id, { pergunta, responder });
    sinal.addEventListener("abort", negar);
    if (sinal.aborted) return negar();
    this.emit("pergunta", pergunta);
  });

  responder(id: string, ok: boolean): void { this.#pendentes.get(id)?.responder(ok); }
  pendentes(): Pergunta[] { return [...this.#pendentes.values()].map((x) => x.pergunta); }
}
