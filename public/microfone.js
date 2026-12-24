// Roda na thread de áudio: junta 40 ms do microfone e entrega em PCM de 16 bits.
class Microfone extends AudioWorkletProcessor {
  constructor() { super(); this.bloco = new Int16Array(960); this.n = 0; }
  process(entradas) {
    const canal = entradas[0]?.[0];
    if (canal) for (const x of canal) {
      this.bloco[this.n++] = Math.max(-1, Math.min(1, x)) * 32767;
      if (this.n === this.bloco.length) { this.port.postMessage(this.bloco.slice().buffer); this.n = 0; }
    }
    return true;
  }
}
registerProcessor("microfone", Microfone);
