/**
 * Cala o assistente assim que alguém fala por cima. O GPT-Live não tem comando para isso: ele mesmo decide parar, às
 * vezes tarde. Aqui o som é cortado no código, e o resto da frase interrompida é descartado.
 */
export function criarInterrupcao(op: { limiar: number; aoCalar: () => void; aoVoltar: () => void; agora?: () => number }) {
  const agora = op.agora ?? (() => performance.now());
  const VOZ_MS = 280, JANELA_MS = 400, PAUSA_MS = 350, MAXIMO_MS = 8000;
  const ms = (b: Buffer) => b.length / 48;
  const volume = (b: Buffer) => { let q = 0, n = 0; for (let i = 0; i + 1 < b.length; i += 2, n++) q += (b.readInt16LE(i) / 32768) ** 2; return Math.sqrt(q / Math.max(1, n)); };
  // O chão de ruído acompanha o ambiente: ventilador, conversa ao fundo ou eco baixo não contam como interrupção.
  let chao = 0;
  let janela: Array<{ ms: number; voz: boolean }> = [], falouEm = -1e9, calado = false, desde = 0, quieto = 0, ultimaSaida = 0;
  const voltar = () => { calado = false; janela = []; op.aoVoltar(); };

  return {
    /** Som de quem conversa com o assistente. */
    entrada(b: Buffer): void {
      const v = volume(b);
      chao = v < chao ? chao * 0.8 + v * 0.2 : chao + Math.min(v - chao, 0.02) * 0.01;
      janela.push({ ms: ms(b), voz: v > Math.max(op.limiar, chao * 3) });
      let total = janela.reduce((s, x) => s + x.ms, 0);
      while (janela.length > 1 && total - janela[0]!.ms >= JANELA_MS) total -= janela.shift()!.ms;
      // Um estalo ou um "hum" curto não interrompe: precisa de voz em boa parte da janela.
      if (!calado && agora() - falouEm < 250 && janela.reduce((s, x) => s + (x.voz ? x.ms : 0), 0) >= VOZ_MS) { calado = true; desde = agora(); quieto = 0; op.aoCalar(); }
    },
    /** Som do assistente. Devolve false se deve ser descartado. */
    saida(b: Buffer): boolean {
      const t = agora(), som = volume(b) > 0.004;
      if (calado) {
        // A frase interrompida acabou quando há uma pausa; o que vier depois é a resposta nova.
        if (t - ultimaSaida > PAUSA_MS + 150) quieto = PAUSA_MS;
        quieto = som && quieto < PAUSA_MS ? 0 : quieto + ms(b);
        if (quieto >= PAUSA_MS || t - desde > MAXIMO_MS) voltar();
      }
      ultimaSaida = t;
      if (!calado && som) falouEm = t;
      return !calado;
    },
  };
}
