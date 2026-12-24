import { EventEmitter } from "node:events";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { criarLimitador, type Limitador } from "./limitador.ts";

export type Estado = "na_fila" | "executando" | "concluida" | "falhou" | "cancelada" | "interrompida";

export interface Sessao {
  id: string;
  lote: string;
  pedido: string;
  estado: Estado;
  resposta: string | null;
  esperaMs: number | null;
  duracaoMs: number | null;
}

export interface Contexto {
  id: string;
  progresso: (texto: string) => void;
  /** A resposta aparece na tela, mas não é gravada no banco. Para conteúdo de e-mails e reuniões. */
  naoGravar: () => void;
}

/** Ponto de encaixe do seu agente: recebe o pedido e devolve a resposta. */
export type Executor = (pedido: string, sinal: AbortSignal, ctx: Contexto) => Promise<string>;

export class Gerenciador extends EventEmitter {
  #db: DatabaseSync;
  #executor: Executor;
  #limitar: Limitador;
  #sigilosas = new Set<string>();
  #ativas = new Map<string, { sessao: Sessao; controle: AbortController }>();

  constructor(opcoes: { banco: string; executor: Executor; simultaneas: number }) {
    super();
    this.#executor = opcoes.executor;
    this.#limitar = criarLimitador(opcoes.simultaneas);
    this.#db = new DatabaseSync(opcoes.banco);
    this.#db.exec(`CREATE TABLE IF NOT EXISTS sessoes (
      id TEXT PRIMARY KEY, lote TEXT NOT NULL, pedido TEXT NOT NULL, estado TEXT NOT NULL,
      resposta TEXT, esperaMs REAL, duracaoMs REAL, criadaEm TEXT DEFAULT CURRENT_TIMESTAMP)`);
    // O que estava em andamento quando o programa fechou não terminou.
    this.#db.exec(`UPDATE sessoes SET estado='interrompida' WHERE estado IN ('na_fila','executando')`);
  }

  /** Cria uma sessão por pedido e começa a executar sem bloquear quem chamou. */
  iniciar(pedidos: string[], opcoes: { executor?: Executor; limitar?: Limitador } = {}): { lote: string; sessoes: Sessao[]; fim: Promise<Sessao[]> } {
    const lote = randomUUID();
    const sessoes = pedidos.map((pedido): Sessao => ({
      id: randomUUID(), lote, pedido, estado: "na_fila", resposta: null, esperaMs: null, duracaoMs: null,
    }));
    const copias = sessoes.map((s) => ({ ...s }));
    const fim = Promise.all(sessoes.map((s) => this.#rodar(s, opcoes.executor ?? this.#executor, opcoes.limitar ?? this.#limitar)));
    return { lote, sessoes: copias, fim };
  }

  cancelar(id: string): boolean {
    const ativa = this.#ativas.get(id);
    if (!ativa) return false;
    ativa.controle.abort();
    return true;
  }

  listar(limite = 50): Sessao[] {
    return this.#db.prepare(
      `SELECT id, lote, pedido, estado, resposta, esperaMs, duracaoMs FROM sessoes ORDER BY rowid DESC LIMIT ?`,
    ).all(limite) as unknown as Sessao[];
  }

  fechar(): void {
    this.#db.close();
  }

  async #rodar(sessao: Sessao, executor: Executor, limitar: Limitador): Promise<Sessao> {
    const controle = new AbortController();
    this.#ativas.set(sessao.id, { sessao, controle });
    const criada = performance.now();
    this.#salvar(sessao);

    await limitar(async () => {
      const inicio = performance.now();
      sessao.esperaMs = inicio - criada;
      try {
        controle.signal.throwIfAborted();
        sessao.estado = "executando";
        this.#salvar(sessao);
        sessao.resposta = await executor(sessao.pedido, controle.signal, {
          id: sessao.id, progresso: (texto) => this.emit("progresso", { id: sessao.id, texto }),
          naoGravar: () => this.#sigilosas.add(sessao.id),
        });
        controle.signal.throwIfAborted();
        sessao.estado = "concluida";
      } catch (erro) {
        sessao.estado = controle.signal.aborted ? "cancelada" : "falhou";
        sessao.resposta = controle.signal.aborted ? null : erro instanceof Error ? erro.message : String(erro);
      }
      sessao.duracaoMs = performance.now() - inicio;
      this.#ativas.delete(sessao.id);
      this.#salvar(sessao);
      this.#sigilosas.delete(sessao.id);
    });
    return sessao;
  }

  #salvar(s: Sessao): void {
    this.#db.prepare(`INSERT INTO sessoes (id, lote, pedido, estado, resposta, esperaMs, duracaoMs)
      VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET estado=excluded.estado,
      resposta=excluded.resposta, esperaMs=excluded.esperaMs, duracaoMs=excluded.duracaoMs`)
      .run(s.id, s.lote, s.pedido, s.estado, s.resposta && this.#sigilosas.has(s.id) ? "(não gravado: conteúdo sigiloso)" : s.resposta, s.esperaMs, s.duracaoMs);
    this.emit("sessao", { ...s });
  }
}
