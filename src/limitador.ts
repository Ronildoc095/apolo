export type Limitador = <T>(fn: () => Promise<T>) => Promise<T>;

/** Executa no máximo `max` funções ao mesmo tempo. As demais esperam em fila. */
export function criarLimitador(max: number): Limitador {
  if (!Number.isInteger(max) || max < 1) throw new Error("max deve ser um inteiro >= 1");
  let ativos = 0;
  const fila: Array<() => void> = [];

  return async function executar<T>(fn: () => Promise<T>): Promise<T> {
    if (ativos < max) ativos++;
    else await new Promise<void>((liberar) => fila.push(liberar));
    try {
      return await fn();
    } finally {
      const proximo = fila.shift();
      if (proximo) proximo(); // passa a vaga adiante
      else ativos--;
    }
  };
}
