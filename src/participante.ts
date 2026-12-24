import { EventEmitter } from "node:events";
import type { Browser, BrowserContext, Frame, Page } from "playwright-core";
import { playwright } from "./navegador.ts";
import type { Reuniao } from "./reuniao.ts";
import type { EventoVoz } from "./vozLive.ts";

export type Fase = "fora" | "abrindo" | "espera" | "dentro" | "saindo";
export interface EstadoParticipante { fase: Fase; texto: string }
type Voz = { enviarAudio: (pcm: Buffer) => void; avisar: (t: string) => void; instruir: (t: string) => void; encerrar: (porque?: string) => void };
export type AbrirVoz = (op: { aoAudio: (pcm: Buffer) => void; aoEvento: (e: EventoVoz) => void }) => Voz;

const HOSTS = /^(teams\.microsoft\.com|teams\.live\.com|teams\.cloud\.microsoft)$/i;
export function validarLink(link: string, permitirLocal = false): string {
  const u = new URL(link.trim());
  if (permitirLocal && u.hostname === "localhost") return u.href;
  if (u.protocol !== "https:" || !HOSTS.test(u.hostname)) throw new Error("Cole o link completo de uma reunião do Teams.");
  return u.href;
}

// Roda dentro da página da reunião: o microfone do Apolo é a voz do gpt-live, e o som da chamada vai para ele.
// Tudo passa pela ponte do Playwright; a página do Teams não precisa se conectar a nada.
function naPagina(): void {
  const w = window as any;
  if (w.__apoloFalar || !navigator.mediaDevices) return;
  const TAXA = 24000;
  let ctx: AudioContext | null = null, saida: MediaStreamAudioDestinationNode, entrada: GainNode, proximo = 0;
  const emTexto = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); };
  function audio(): AudioContext {
    if (ctx) return ctx;
    ctx = new AudioContext({ sampleRate: TAXA });
    saida = ctx.createMediaStreamDestination(); entrada = ctx.createGain();
    // ScriptProcessor, e não AudioWorklet: a política de segurança do Teams impede carregar outro script.
    const no = ctx.createScriptProcessor(1024, 1, 1);
    no.onaudioprocess = (e) => {
      const f = e.inputBuffer.getChannelData(0), p = new Int16Array(f.length);
      for (let i = 0; i < f.length; i++) p[i] = Math.max(-1, Math.min(1, f[i]!)) * 32767;
      w.__apoloOuvir(emTexto(new Uint8Array(p.buffer)));
    };
    entrada.connect(no); no.connect(ctx.destination);
    void ctx.resume();
    return ctx;
  }
  const tocando = new Set<AudioBufferSourceNode>();
  let folga = 0.14; w.__apoloEngasgos = 0;
  w.__apoloFalar = (t: string) => {
    const c = audio(), s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    const p = new Int16Array(b.buffer), a = c.createBuffer(1, p.length, TAXA), d = a.getChannelData(0); for (let i = 0; i < p.length; i++) d[i] = p[i]! / 32768;
    const n = c.createBufferSource(); n.buffer = a; n.connect(saida);
    if (proximo < c.currentTime) {
      // A página do Teams trava por instantes. Se faltou som no meio da fala, aumenta a reserva para não engasgar de novo.
      if (proximo && c.currentTime - proximo < 0.4) { folga = Math.min(0.35, folga + 0.06); w.__apoloEngasgos++; }
      proximo = c.currentTime + folga;
    }
    n.start(proximo); proximo += a.duration;
    tocando.add(n); n.onended = () => tocando.delete(n);
  };
  w.__apoloCalar = () => { for (const n of tocando) n.stop(); tocando.clear(); proximo = 0; };
  // O Teams trava a entrada se a câmera falhar. No lugar dela vai o logo, que também mostra a todos quem ele é.
  let quadroLogo: MediaStream | null = null;
  function imagem(): MediaStream {
    if (quadroLogo) return quadroLogo;
    const t = document.createElement("canvas"); t.width = 640; t.height = 360;
    const g = t.getContext("2d")!;
    const desenhar = () => {
      g.fillStyle = "#20242c"; g.fillRect(0, 0, 640, 360);
      g.strokeStyle = g.fillStyle = "#e8a317"; g.lineWidth = 9; g.lineCap = "round";
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(320 + Math.cos(a) * 72, 145 + Math.sin(a) * 72); g.lineTo(320 + Math.cos(a) * 92, 145 + Math.sin(a) * 92); g.stroke(); }
      g.beginPath(); g.arc(320, 145, 54, 0, 7); g.fill();
      g.textAlign = "center"; g.fillStyle = "#20242c"; g.font = "bold 62px Segoe UI, sans-serif"; g.fillText("A", 320, 167);
      g.fillStyle = "#ecebe7"; g.font = "28px Segoe UI, sans-serif"; g.fillText("Apolo, assistente de IA", 320, 300);
    };
    desenhar(); setInterval(desenhar, 500);
    return quadroLogo = t.captureStream(5);
  }
  navigator.mediaDevices.getUserMedia = async (pedido) => {
    const faixas: MediaStreamTrack[] = [];
    if (pedido?.audio) { audio(); w.__apoloMicrofone(); faixas.push(...saida.stream.getAudioTracks().map((t) => t.clone())); }
    if (pedido?.video) faixas.push(...imagem().getVideoTracks().map((t) => t.clone()));
    return new MediaStream(faixas);
  };
  const Original = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Original {
    constructor(...a: any[]) {
      super(...a);
      this.addEventListener("track", (e) => { if (e.track.kind === "audio") audio().createMediaStreamSource(new MediaStream([e.track])).connect(entrada); });
    }
  } as any;
}

const S = {
  noNavegador: '[data-tid="joinOnWeb"], button:has-text("Continuar neste navegador"), button:has-text("Continue on this browser"), a:has-text("Continue on this browser")',
  nome: '[data-tid="prejoin-display-name-input"], input[placeholder*="nome" i], input[placeholder*="name" i]',
  entrar: '[data-tid="prejoin-join-button"], #prejoin-join-button, button:has-text("Ingressar agora"), button:has-text("Join now")',
  desligar: '#hangup-button, [data-tid="hangup-main-btn"], [data-tid="call-hangup"]',
  pessoas: '#roster-button',
  mudo: '#microphone-button, #mic-button, [data-tid="toggle-mute"]',
};
const ESPERA = /sala de espera|permitirá sua entrada|(alguém|organizador|pessoas).{0,60}(deixar|permitir).{0,30}entrar|let you in|in the lobby|waiting for/i;
const RECUSADO = /não (foi|pode ser) admitid|negou|recusad|foi removid|denied|weren't admitted|removed from/i;
const VERIFICACAO = /captcha|digite os caracteres|enter the characters|código de verificação|verification code|(entre|faça logon) para ingressar|sign in to join/i;

/** O Apolo como convidado visível em uma reunião do Teams. Não esconde que é um assistente nem contorna bloqueios. */
export function criarParticipante(op: { nome: string; abrirVoz: AbrirVoz; reuniao: Reuniao; permitirLocal?: boolean; silencioMinutos?: number; maxHoras?: number }) {
  const eventos = new EventEmitter();
  let estado: EstadoParticipante = { fase: "fora", texto: "" };
  let navegador: Promise<Browser> | null = null, contexto: BrowserContext | null = null, pagina: Page | null = null, quadro: Frame | null = null;
  let voz: Voz | null = null, vigia: NodeJS.Timeout | undefined, minhaReuniao = false, abertas = 0, saida: Promise<void> | null = null;
  const mudar = (fase: Fase, texto = "") => { estado = { fase, texto }; eventos.emit("estado", estado); };
  const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

  /** Abre o navegador antes da hora, para a entrada ser rápida. */
  function preparar(): Promise<Browser> {
    if (navegador) return navegador;
    const args = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--mute-audio",
      "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"];
    const n: Promise<Browser> = playwright().then(({ chromium }) => chromium.launch({ channel: "msedge", headless: false, args }).catch(() => chromium.launch({ channel: "chrome", headless: false, args })));
    navegador = n;
    n.then((b) => b.on("disconnected", () => { navegador = null; if (estado.fase !== "fora" && estado.fase !== "saindo") void sair("A janela da reunião foi fechada."); }), () => { navegador = null; });
    return n;
  }

  function ligarVoz(): void {
    let fala = "", inicio = 0, cortado = false, pausa: NodeJS.Timeout | undefined;
    // O que as pessoas dizem vem do próprio GPT-Live: com som ruim, ele errou muito menos do que os modelos de transcrição.
    let deles = "", inicioDeles = 0, pausaDeles: NodeJS.Timeout | undefined;
    const registrarDeles = () => { clearTimeout(pausaDeles); const t = deles.replace(/\s+/g, " ").replace(/^[\s.,;!?]+/, "").trim(); deles = ""; if (/[\p{L}\d]/u.test(t) && minhaReuniao) op.reuniao.adicionarTexto("participantes", inicioDeles, op.reuniao.agora(), t); };
    const registrar = () => { if (fala.trim() && minhaReuniao) op.reuniao.adicionarTexto("apolo", inicio, op.reuniao.agora(), fala.trim()); fala = ""; };
    const aberta = Date.now(); abertas++;
    const v: Voz = op.abrirVoz({
      aoAudio: (pcm) => { quadro?.evaluate((t) => (window as any).__apoloFalar(t), pcm.toString("base64")).catch(() => {}); },
      aoEvento: (e) => {
        if (e.tipo === "voz.pronta" && abertas === 1) v.avisar(`Você acabou de entrar na reunião. Cumprimente em no máximo duas frases: diga que é ${op.nome}, um assistente de inteligência artificial, que está transcrevendo a reunião e que basta chamar pelo seu nome.`);
        if (e.tipo === "voz.calar") { eventos.emit("calar"); quadro?.evaluate(() => (window as any).__apoloCalar()).catch(() => {}); cortado = true; if (fala) fala += " (interrompido)"; registrar(); }
        if (e.tipo === "voz.voltar") cortado = false;
        if (e.tipo === "voz.sair") void sair("Saí porque me pediram.");
        if (e.tipo === "voz.legenda" && e.quem === "usuario") {
          ultimoSom = Date.now(); if (!deles.trim()) inicioDeles = op.reuniao.agora();
          deles += e.texto; clearTimeout(pausaDeles); pausaDeles = setTimeout(registrarDeles, 1300);
          if (deles.length > 400 && /[.?!]\s*$/.test(deles)) registrarDeles();
        }
        if (e.tipo === "voz.legenda" && e.quem === "assistente") ultimaDele = Date.now();
        if (e.tipo === "voz.legenda" && e.quem === "assistente" && !cortado) { if (!fala) inicio = op.reuniao.agora(); fala += e.texto; clearTimeout(pausa); pausa = setTimeout(registrar, 1500); }
        if (e.tipo === "voz.erro") eventos.emit("aviso", e.erro);
        if (e.tipo === "voz.fim") {
          registrar(); registrarDeles(); if (voz === v) voz = null;
          // Se a conexão cair no meio da reunião, abre outra; se cair logo ao abrir, desiste.
          if (estado.fase !== "dentro") return;
          if (Date.now() - aberta > 20_000) ligarVoz(); else void sair(`A voz não ficou aberta: ${e.motivo}`);
        }
      },
    });
    voz = v;
  }

  async function entrar(link: string): Promise<void> {
    if (estado.fase !== "fora") throw new Error("O Apolo já está em uma reunião.");
    const url = validarLink(link, op.permitirLocal);
    if (op.reuniao.estado.ativa) throw new Error("Encerre a transcrição atual antes.");
    mudar("abrindo", "Abrindo a reunião…");
    try {
      contexto = await (await preparar()).newContext({ locale: "pt-BR", viewport: { width: 1100, height: 720 } });
      await contexto.exposeBinding("__apoloMicrofone", ({ frame }) => { quadro = frame; });
      await contexto.exposeBinding("__apoloOuvir", ({ frame }, t: string) => {
        if (frame !== quadro || estado.fase !== "dentro") return;
        voz?.enviarAudio(Buffer.from(t, "base64"));
      });
      await contexto.addInitScript(naPagina);
      pagina = await contexto.newPage();
      pagina.on("crash", () => void sair("A página da reunião travou."));
      // A tela "Continuar neste navegador" pede para abrir o aplicativo do Teams, e esse aviso do navegador fica na
      // frente e engole os cliques. O endereço da reunião na web já vem no redirecionamento: vai direto a ele.
      const final = new URL(await contexto.request.get(url, { timeout: 15_000 }).then((r) => r.url(), () => url));
      const destino = final.pathname.includes("/launcher/") && final.searchParams.get("url");
      await pagina.goto(destino ? validarLink(new URL(destino, final).href) : url, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await passarPelaEntrada(pagina);
      await esperarAdmissao(pagina);
    } catch (e) {
      const m = saida ? estado.texto || "Entrada cancelada." : (e as Error).message.split("\n")[0]!;
      await sair(m); throw new Error(m);
    }
    ultimoSom = Date.now(); ultimaDele = 0; abertas = 0;
    op.reuniao.iniciar(); minhaReuniao = true;
    mudar("dentro", "Na reunião. Chame o Apolo pelo nome.");
    ligarVoz(); vigiar(pagina!);
  }

  const visivel = (p: Page, seletor: string) => p.locator(seletor).first().isVisible().catch(() => false);
  const textoDe = (p: Page) => p.locator("body").innerText({ timeout: 2000 }).catch(() => "");
  function continuar(): void { if (estado.fase === "saindo" || estado.fase === "fora") throw new Error("Entrada cancelada."); }

  async function passarPelaEntrada(p: Page): Promise<void> {
    let assentar = 0;
    for (const fim = Date.now() + 75_000; Date.now() < fim; await dormir(300)) {
      continuar();
      if (await visivel(p, S.entrar)) {
        const nome = p.locator(S.nome).first();
        if (await nome.isVisible().catch(() => false)) await nome.fill(op.nome.replace(/[^\p{L}\p{N} '._@-]/gu, "")); // só o que o Teams aceita
        await dormir(assentar); continuar();
        const b = p.locator(S.entrar).first();
        if (!await b.isEnabled().catch(() => false)) continue;
        await b.click({ timeout: 5000 });
        // Na sala de espera o botão continua na tela: vale o aviso ou o sumiço do botão.
        for (const ate = Date.now() + 9000; Date.now() < ate; await dormir(250)) if (ESPERA.test(await textoDe(p)) || !await visivel(p, S.entrar)) return;
        // Nada aconteceu: recarrega e tenta com mais calma.
        assentar = 4000; await p.reload({ waitUntil: "domcontentloaded", timeout: 30_000 });
      } else if (await visivel(p, S.noNavegador)) await p.locator(S.noNavegador).first().click({ timeout: 5000 }).catch(() => {});
      else if (VERIFICACAO.test(await textoDe(p))) throw new Error("O Teams pediu verificação ou conta para entrar. O Apolo não passa por isso: peça ao organizador para liberar.");
    }
    throw new Error("Não consegui passar da tela de entrada. A tela do Teams pode ter mudado, ou o link não vale mais.");
  }
  async function esperarAdmissao(p: Page): Promise<void> {
    for (const fim = Date.now() + 10 * 60_000; Date.now() < fim; await dormir(400)) {
      continuar();
      const t = await textoDe(p);
      if (RECUSADO.test(t)) throw new Error("A entrada do Apolo foi recusada.");
      if (VERIFICACAO.test(t)) throw new Error("O Teams pediu verificação ou conta para entrar. O Apolo não passa por isso: peça ao organizador para liberar.");
      if (ESPERA.test(t)) { if (estado.fase !== "espera") mudar("espera", "Na sala de espera. Peça para alguém admitir o Apolo."); continue; }
      if (await visivel(p, S.desligar)) {
        const m = p.locator(S.mudo).first(), r = await m.getAttribute("aria-label", { timeout: 1000 }).catch(() => "");
        // Cuidado: "Ativar mudo" silencia; quem abre o microfone é "Desativar mudo".
        if (/^(desativar (o )?mudo|reativar|ativar (o )?(som|microfone)|unmute)/i.test(r ?? "")) await m.click({ timeout: 2000 }).catch(() => {});
        return;
      }
    }
    throw new Error("Ninguém admitiu o Apolo em 10 minutos.");
  }

  let ultimoSom = 0, ultimaDele = 0;
  function vigiar(p: Page): void {
    const comeco = Date.now(); let ausente = 0, aSos: boolean | null = null;
    vigia = setInterval(async () => {
      if (estado.fase !== "dentro") return;
      ausente = await visivel(p, S.desligar) ? 0 : ausente + 1;
      // Com uma só pessoa na sala, tudo o que ela diz é para o assistente: não precisa repetir o nome.
      const n = Number(/\d+/.exec(await p.locator(S.pessoas).first().innerText({ timeout: 500 }).catch(() => ""))?.[0] ?? 0);
      // Espera ele ficar quieto: uma instrução no meio da fala interrompe a frase.
      if (n > 1 && voz && (n === 2) !== aSos && ultimaDele && Date.now() - ultimaDele > 2500) {
        aSos = n === 2;
        voz.instruir(aSos ? "Agora há só uma pessoa na reunião com você. Converse normalmente com ela, sem esperar que diga o seu nome. Ignore apenas falas claramente dirigidas a alguém do ambiente dela. Não comente esta instrução."
          : "Agora há várias pessoas na reunião. Volte à regra principal: silêncio, a menos que chamem você pelo nome ou continuem um assunto que acabou de responder. Não comente esta instrução.");
      }
      // A barra some por instantes; só conta como fim se passar de 10 s sem ela e sem som.
      if (ausente >= 5 && Date.now() - ultimoSom > 10_000) void sair("A reunião terminou.");
      else if (Date.now() - ultimoSom > (op.silencioMinutos ?? 10) * 60_000) void sair("Saí porque ninguém falava havia um bom tempo.");
      else if (Date.now() - comeco > (op.maxHoras ?? 3) * 3_600_000) void sair("Saí por atingir o tempo máximo.");
    }, 2000);
  }

  function sair(motivo = "O Apolo saiu da reunião."): Promise<void> {
    return saida ??= (async () => {
      if (estado.fase === "fora") return;
      clearInterval(vigia); mudar("saindo", motivo);
      voz?.encerrar(); voz = null;
      if (pagina && !pagina.isClosed()) await pagina.locator(S.desligar).first().click({ timeout: 1500 }).catch(() => {});
      await dormir(500); await contexto?.close().catch(() => {});
      contexto = pagina = quadro = null;
      if (minhaReuniao) { await op.reuniao.encerrar(); minhaReuniao = false; }
      mudar("fora", motivo);
    })().finally(() => { saida = null; });
  }
  async function fechar(): Promise<void> { await sair(); await navegador?.then((b) => b.close()).catch(() => {}); }

  return { entrar, sair, preparar, fechar, eventos, pagina: () => pagina, get estado() { return estado; } };
}
export type Participante = ReturnType<typeof criarParticipante>;
