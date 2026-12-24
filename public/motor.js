// O motor de voz do lado da página, sem nenhum elemento visual: conexão com o servidor local, microfone, stand-by e som.
// Tudo o que acontece sai por `aoEvento`; quem desenha é a interface do seu agente.
const LIMIAR = 0.015, RECENTES = 200, FIRMEZA = 12; // blocos de 40 ms: 8 s guardados; 0,5 s seguidos com o nome para ativar
const volume = (pcm) => { let s = 0; for (const x of pcm) s += (x / 32768) ** 2; return Math.sqrt(s / pcm.length); };
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);

export function criarMotor({ aoEvento }) {
  let ws = null, estado = "parada", prefs = { standby: false, nome: "" }, podeVoz = false, podeStandby = false, encerrado = false;
  let ctx = null, mic = null, proximo = 0, reconhecedor = null, modeloLocal = null, nomeAtual = "";
  let atrasados = [], recentes = [], ouvidas = 0, lidos = 0, seguidos = 0, desde = 0, falando = false, fimDaFala = 0;
  const tocando = new Set();

  const avisar = (texto) => aoEvento({ tipo: "motor.aviso", texto });
  const mudar = (novo) => { if (novo !== estado) { estado = novo; aoEvento({ tipo: "motor.estado", estado }); } };
  const mandar = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); else avisar("Sem conexão com o servidor."); };
  const falhaDeAudio = (e) => avisar({ NotAllowedError: "O microfone está bloqueado.", NotFoundError: "Nenhum microfone encontrado." }[e.name] ?? "Não foi possível abrir o áudio: " + e.message);

  function conectar() {
    ws = new WebSocket(`ws://${location.host}/ws`); ws.binaryType = "arraybuffer";
    ws.onmessage = ({ data }) => typeof data === "string" ? receber(JSON.parse(data)) : tocar(data);
    ws.onclose = () => { if (encerrado) return; pararAudio(); avisar("Conexão com o servidor perdida. Tentando de novo…"); setTimeout(conectar, 1500); };
  }
  function receber(m) {
    aoEvento(m); // a interface recebe tudo, na ordem
    if (m.tipo === "ola") { podeVoz = m.voz; podeStandby = m.standby; aplicar(m.preferencias); }
    if (m.tipo === "preferencias") aplicar(m.preferencias);
    if (m.tipo === "voz.pronta") { mudar("aberta"); for (const b of atrasados.splice(0)) ws.send(b); }
    if (m.tipo === "voz.calar") calar();
    if (m.tipo === "voz.fim" || (m.tipo === "erro" && estado === "abrindo")) fimDaConversa();
  }

  // ---- Microfone: um só para o stand-by e a conversa ----
  async function abrirMicrofone() {
    if (ctx) return;
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    ctx = new AudioContext({ sampleRate: 24000, latencyHint: "interactive" });
    await ctx.resume(); await ctx.audioWorklet.addModule("/microfone.js");
    const no = new AudioWorkletNode(ctx, "microfone", { numberOfOutputs: 0 });
    no.port.onmessage = ({ data }) => ouvir(data);
    ctx.createMediaStreamSource(mic).connect(no);
  }
  function ouvir(data) {
    if (estado === "standby") { // analisado aqui: não sai do computador
      recentes.push(data); if (recentes.length > RECENTES) recentes.shift();
      ouvidas++; reconhecedor?.acceptWaveformFloat(Float32Array.from(new Int16Array(data), (x) => x / 32768), 24000);
    } else if (estado === "abrindo") atrasados.push(data); // o que for dito enquanto conecta
    else if (estado === "aberta" && ws.readyState === 1) ws.send(data);
  }
  function pararAudio() {
    calar(); reconhecedor?.remove(); reconhecedor = null; recentes = []; atrasados = [];
    mic?.getTracks().forEach((t) => t.stop()); mic = null; ctx?.close(); ctx = null; mudar("parada");
  }

  // ---- Conversa ----
  async function falar(porNome = false) {
    if (estado === "aberta" || estado === "abrindo") return;
    if (!podeVoz) return avisar("A voz não está disponível.");
    if (!porNome) atrasados = [];
    reconhecedor?.retrieveFinalResult(); // esquece o que ouviu, para não reativar na volta
    mudar("abrindo");
    try { await abrirMicrofone(); proximo = 0; mandar({ tipo: "voz.iniciar", porNome }); } catch (e) { pararAudio(); falhaDeAudio(e); }
  }
  function fimDaConversa() { atrasados = []; if (prefs.standby && podeStandby && ctx) { mudar("parada"); void esperarNome(); } else pararAudio(); }

  // ---- Som ----
  const dizerSeFala = (sim) => { if (sim !== falando) { falando = sim; aoEvento({ tipo: "motor.fala", falando }); } };
  function calar() { for (const n of tocando) n.stop(); tocando.clear(); proximo = 0; clearTimeout(fimDaFala); dizerSeFala(false); }
  function tocar(dados) {
    if (estado !== "aberta") return;
    const pcm = new Int16Array(dados), b = ctx.createBuffer(1, pcm.length, 24000), canal = b.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) canal[i] = pcm[i] / 32768;
    const n = ctx.createBufferSource(); n.buffer = b; n.connect(ctx.destination);
    if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.06; // folga contra oscilação da rede
    n.start(proximo); tocando.add(n); n.onended = () => tocando.delete(n); proximo += b.duration;
    if (volume(pcm) > LIMIAR) { dizerSeFala(true); clearTimeout(fimDaFala); fimDaFala = setTimeout(() => dizerSeFala(false), (proximo - ctx.currentTime) * 1000 + 250); }
  }

  // ---- Stand-by: espera o nome ----
  function carregarModelo() {
    modeloLocal ??= (async () => {
      await new Promise((ok, erro) => { const s = document.createElement("script"); s.src = "/voz-local/vosk.js"; s.onload = ok; s.onerror = () => erro(new Error("reconhecimento local não instalado")); document.head.append(s); });
      return window.Vosk.createModel("/voz-local/modelo.tar.gz", -1);
    })();
    modeloLocal.catch(() => { modeloLocal = null; });
    return modeloLocal;
  }
  async function criarReconhecedor() {
    const modelo = await carregarModelo(), nome = nomeAtual, gramatica = await (await fetch("/voz-local/gramatica.json")).text();
    reconhecedor?.remove();
    const r = reconhecedor = new modelo.KaldiRecognizer(24000, gramatica);
    r.setWords(true); reiniciarEscuta();
    const conferir = (tem, certeza) => {
      if (r !== reconhecedor || estado !== "standby") return;
      lidos++;
      if (!tem) { seguidos = 0; return; }
      if (!seguidos++) desde = lidos;
      if (certeza || seguidos >= FIRMEZA) ativar();
    };
    r.on("partialresult", (e) => conferir(e.result.partial.split(" ").includes(nome), false));
    r.on("result", (e) => { const w = (e.result.result ?? []).find((w) => w.word === nome); conferir(w?.conf >= 0.8, true); if (estado === "standby") seguidos = 0; });
  }
  function reiniciarEscuta() { ouvidas = lidos = seguidos = 0; recentes = []; }
  function ativar() {
    // Leva junto o que foi dito desde o nome: "Apolo, vê o clima" não perde o pedido.
    atrasados = recentes.slice(recentes.length - Math.min(recentes.length, ouvidas - desde + 25));
    aoEvento({ tipo: "motor.chamado" }); void falar(true); // a interface decide se toca um som ou anima
  }
  async function esperarNome() {
    if (estado !== "parada") return;
    mudar("preparando");
    try {
      await abrirMicrofone(); if (!reconhecedor) await criarReconhecedor();
      if (estado !== "preparando") return;
      if (!prefs.standby) return pararAudio();
      reiniciarEscuta(); mudar("standby"); avisar(`Em stand-by. Diga “${maiuscula(nomeAtual)}” para começar.`);
    } catch (e) { pararAudio(); falhaDeAudio(e); }
  }
  function aplicar(p) {
    prefs = p;
    if (nomeAtual !== p.nome) { nomeAtual = p.nome; if (reconhecedor) criarReconhecedor().catch(falhaDeAudio); }
    if (p.standby && podeStandby) void esperarNome(); else if (!p.standby && estado === "standby") pararAudio();
  }

  conectar();
  return {
    comando(m) { if (m?.tipo === "motor.falar") return void falar(); if (m?.tipo === "motor.parar") return mandar({ tipo: "voz.parar" }); mandar(m); },
    fechar() { encerrado = true; pararAudio(); ws?.close(); },
  };
}
