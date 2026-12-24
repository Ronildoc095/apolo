import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { WebSocket, WebSocketServer } from "ws";
import type { Gerenciador, Sessao } from "./gerenciador.ts";
import type { Central, Pergunta } from "./central.ts";
import type { Email } from "./email.ts";
import type { EstadoParticipante, Participante } from "./participante.ts";
import type { EstadoReuniao, Reuniao } from "./reuniao.ts";
import type { criarOpenAI, Modo } from "./executorOpenAI.ts";
import type { Atalho } from "./atalhos.ts";
import { separarTarefas } from "./pedidos.ts";
import { iniciarVoz } from "./vozLive.ts";
import { provedor } from "./provedor.ts";

export interface OpcoesServidor {
  porta: number; // 0 = o sistema escolhe uma livre
  gerenciador: Gerenciador;
  central: Central;
  navegar?: (tarefa: string, modo: Modo, atalho?: Atalho) => Promise<Sessao>;
  sites?: string[];
  fontes?: boolean;
  email?: Email;
  teams?: Email;
  reuniao?: Reuniao;
  participante?: Participante;
  lerPublico: (nome: string) => Buffer;
  openai: ReturnType<typeof criarOpenAI> | null;
  chave?: string;
  modeloBackend: string;
  gramatica?: () => string[]; // ausente = sem ativação pelo nome
}

const arquivos: Record<string, [string, string]> = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/flutuante.html": ["flutuante.html", "text/html; charset=utf-8"],
  "/motor.html": ["motor.html", "text/html; charset=utf-8"],
  "/motor.js": ["motor.js", "text/javascript; charset=utf-8"],
  "/microfone.js": ["microfone.js", "text/javascript; charset=utf-8"],
  "/voz-local/vosk.js": ["voz-local/vosk.js", "text/javascript; charset=utf-8"],
  "/voz-local/modelo.tar.gz": ["voz-local/modelo.tar.gz", "application/gzip"],
};

/** Sobe a página e o WebSocket em 127.0.0.1. Serve para o terminal e para o Electron. */
export async function iniciarServidor(op: OpcoesServidor): Promise<{ porta: number; fechar: () => void }> {
  const { gerenciador, central, openai, chave } = op;
  const hosts = new Set<string>();

  const servidor = createServer((req, res) => {
    const permitido = req.method === "GET" && hosts.has(req.headers.host ?? "");
    if (permitido && req.url === "/voz-local/gramatica.json" && op.gramatica) {
      return void res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }).end(JSON.stringify(op.gramatica()));
    }
    const arquivo = permitido ? arquivos[req.url ?? ""] : undefined;
    if (!arquivo) return void res.writeHead(404).end();
    let conteudo: Buffer;
    try { conteudo = op.lerPublico(arquivo[0]); } catch { return void res.writeHead(404).end(); }
    res.writeHead(200, { "content-type": arquivo[1], "cache-control": "no-store" }).end(conteudo);
  });

  // Um único WebSocket por página: JSON para comandos e eventos, binário para o áudio.
  const wss = new WebSocketServer({
    server: servidor, path: "/ws", maxPayload: 1536 * 1024, // uma fala de 20 s da reunião tem cerca de 960 KB
    // Só aceita a própria página: impede que outros sites enviem comandos ao agente.
    verifyClient: ({ origin, req }: { origin: string; req: { headers: { host?: string } } }) =>
      hosts.has(req.headers.host ?? "") && hosts.has((origin ?? "").replace("http://", "")),
  });

  let donoDaVoz: WebSocket | null = null; // uma conversa de voz por vez
  let estadoVoz = "parada";
  // Lê e-mail, agenda e Teams enquanto a pessoa ainda fala ou digita. Fica só na memória deste computador, por 30 s.
  const adiantar = () => { if (process.env.ADIANTAR === "0") return; void op.email?.adiantar?.(); void op.teams?.adiantar?.(); };
  const paraTodos = (e: object, menos?: WebSocket) => { for (const c of wss.clients) if (c !== menos && c.readyState === WebSocket.OPEN) c.send(JSON.stringify(e)); };
  op.reuniao?.on("estado", (reuniao: EstadoReuniao) => paraTodos({ tipo: "reuniao", reuniao }));
  op.participante?.eventos.on("estado", (participante: EstadoParticipante) => paraTodos({ tipo: "participante", participante }));

  wss.on("connection", (cliente) => {
    let voz: ReturnType<typeof iniciarVoz> | null = null;
    let trecho: { quem: "voce" | "participantes"; inicio: number; fim: number } | null = null;
    const enviar = (e: object) => { if (cliente.readyState === WebSocket.OPEN) cliente.send(JSON.stringify(e)); };
    const aoMudar = (sessao: Sessao) => enviar({ tipo: "sessao", sessao });
    const aoProgredir = (p: { id: string; texto: string }) => enviar({ tipo: "progresso", ...p });
    const aoPerguntar = (p: Pergunta) => {
      enviar({ tipo: "confirmar", ...p });
      voz?.avisar(p.fala ?? `Preciso da pessoa na tela: ${p.texto}`);
    };
    const aoResponder = (id: string) => enviar({ tipo: "confirmada", id });
    gerenciador.on("sessao", aoMudar).on("progresso", aoProgredir);
    central.on("pergunta", aoPerguntar).on("respondida", aoResponder);
    enviar({ tipo: "ola", ia: openai ? provedor().nome : null, voz: Boolean(openai) && provedor().voz, standby: Boolean(op.gramatica) && provedor().voz, preferencias: central.preferencias, reuniao: op.reuniao?.estado, participante: op.participante?.estado });
    enviar({ tipo: "voz.estado", estado: estadoVoz });
    for (const p of central.pendentes()) enviar({ tipo: "confirmar", ...p });

    async function tratar(m: any): Promise<void> {
      if (m.tipo === "cancelar") return void gerenciador.cancelar(String(m.id));
      if (m.tipo === "preferencias") {
        try { central.mudar(m); } finally { paraTodos({ tipo: "preferencias", preferencias: central.preferencias }); }
        return;
      }
      if (m.tipo === "confirmacao") return central.responder(String(m.id), m.ok === true);
      if (m.tipo === "pedido") {
        const texto = String(m.texto ?? "").trim();
        const tarefas = m.direto === true ? [texto].filter(Boolean) : openai && texto ? await openai.separar(texto) : separarTarefas(texto);
        if (!tarefas.length) throw new Error("Pedido vazio.");
        const { lote, sessoes } = gerenciador.iniciar(tarefas);
        return enviar({ tipo: "lote", pedido: m.pedido, lote, ids: sessoes.map((s) => s.id) });
      }
      // O logo flutuante e o painel são duas páginas: o servidor repassa os avisos entre elas.
      if (m.tipo === "atalho" && m.acao === "falar") return paraTodos({ tipo: "atalho", acao: "falar" }, cliente);
      if (m.tipo === "voz.estado") { estadoVoz = String(m.estado).slice(0, 20); return paraTodos({ tipo: "voz.estado", estado: estadoVoz }, cliente); }
      if (String(m.tipo).startsWith("participante.")) {
        if (!op.participante) throw new Error("A participação em reuniões precisa da voz e da transcrição configuradas.");
        if (m.tipo === "participante.preparar") return void op.participante.preparar().catch(() => {});
        if (m.tipo === "participante.entrar") return op.participante.entrar(String(m.link ?? ""));
        if (m.tipo === "participante.sair") return op.participante.sair();
      }
      if (String(m.tipo).startsWith("reuniao.")) {
        if (!op.reuniao) throw new Error("A transcrição ainda não está configurada.");
        if (m.tipo === "reuniao.iniciar") return op.reuniao.iniciar();
        if (m.tipo === "reuniao.encerrar") return void await op.reuniao.encerrar();
        if (m.tipo === "reuniao.trecho") { trecho = { quem: m.quem === "voce" ? "voce" : "participantes", inicio: Number(m.inicio) || 0, fim: Number(m.fim) || 0 }; return; }
      }
      if (m.tipo === "preparar") return adiantar(); // a pessoa abriu a caixa de texto
      if (m.tipo === "voz.parar") return voz?.encerrar();
      if (m.tipo === "voz.iniciar") {
        if (!openai || !chave) throw new Error('A voz precisa do modo OpenAI: configure a chave da OpenAI.');
        if (!provedor().voz) throw new Error("A voz ainda não está configurada na Bridge.");
        if (donoDaVoz) throw new Error("Já existe uma conversa de voz aberta em outra aba.");
        donoDaVoz = cliente;
        adiantar();
        voz = iniciarVoz({
          chave, gerenciador, navegar: op.navegar, sites: op.sites, fontes: op.fontes, email: op.email, teams: op.teams, reuniao: op.reuniao, modeloBackend: op.modeloBackend,
          modelo: provedor().modeloVoz, voz: central.preferencias.voz, nome: central.preferencias.nome, porNome: m.porNome === true, agilidade: process.env.VOZ_AGILIDADE,
          maxSegundos: Number(process.env.VOZ_MAX_SEGUNDOS ?? 600),
          // Ativada pelo nome, volta logo ao stand-by, que é gratuito.
          silencioSegundos: Number(process.env.VOZ_SILENCIO_SEGUNDOS ?? (m.porNome === true ? 20 : 60)),
          aoAudio: (pcm) => { if (cliente.readyState === WebSocket.OPEN) cliente.send(pcm); },
          aoEvento: (e) => {
            if (e.tipo === "voz.fim") { voz = null; donoDaVoz = null; }
            enviar(e);
          },
        });
        return;
      }
      throw new Error("Mensagem desconhecida.");
    }

    cliente.on("message", (dados, binario) => {
      if (binario && trecho) { const t = trecho; trecho = null; return void op.reuniao?.adicionar(t.quem, t.inicio, t.fim, Buffer.from(dados as Buffer)); }
      if (binario) return void voz?.enviarAudio(dados as Buffer);
      let m: any;
      try { m = JSON.parse(dados.toString()); } catch { return enviar({ tipo: "erro", erro: "Mensagem inválida." }); }
      tratar(m ?? {}).catch((erro) => enviar({ tipo: "erro", pedido: m?.pedido, erro: erro instanceof Error ? erro.message : "falha" }));
    });
    cliente.on("error", (erro) => console.error("Página:", erro.message));
    cliente.on("close", () => { gerenciador.off("sessao", aoMudar).off("progresso", aoProgredir);
      central.off("pergunta", aoPerguntar).off("respondida", aoResponder);
      voz?.encerrar(); });
  });

  await new Promise<void>((ok, erro) => {
    servidor.once("error", erro);
    servidor.listen(op.porta, "127.0.0.1", () => ok());
  });
  const { port: porta } = servidor.address() as AddressInfo;
  hosts.add(`127.0.0.1:${porta}`).add(`localhost:${porta}`);
  return {
    porta,
    fechar() {
      for (const c of wss.clients) c.close(); // encerra também a conversa de voz
      wss.close();
      servidor.close();
    },
  };
}
