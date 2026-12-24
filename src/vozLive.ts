import WebSocket from "ws";
import { executorDemo } from "./executorDemo.ts";
import { atalhoDe, FERRAMENTAS, ferramentaNavegar, pedidoDaFerramenta, type Modo } from "./executorOpenAI.ts";
import type { Atalho } from "./atalhos.ts";
import { ehFonte, executarFonte, FERRAMENTAS_FONTES, INSTRUCOES_FONTES, tituloDaFonte } from "./fontes.ts";
import { ehEmail, FERRAMENTAS_EMAIL, INSTRUCOES_EMAIL, type Email } from "./email.ts";
import { ehTeams, FERRAMENTAS_TEAMS, INSTRUCOES_TEAMS } from "./teams.ts";
import { FERRAMENTA_REUNIAO, type Reuniao } from "./reuniao.ts";
import type { Confirmar } from "./navegador.ts";
import { criarInterrupcao } from "./interrupcao.ts";
import { cabecalhosIA, erroIA, ferramentasIA, provedor, urlIA } from "./provedor.ts";
import { criarLimitador } from "./limitador.ts";
import type { Gerenciador, Sessao } from "./gerenciador.ts";

const INSTRUCOES = (nome: string, porNome: boolean) => `Você é ${nome}, um assistente de voz. Fale sempre em português do Brasil, de forma natural, simpática e curta.
Você não tem relógio: para a hora ou a data, peça sempre ao backend e espere a resposta. Nunca diga uma hora por conta própria.
Para clima, cotação, bolsa, resultado de empresa, hora, notícias, e-mail, agenda, mensagens do Teams, reunião, qualquer dado atual ou qualquer coisa em um site, peça ao backend. Se o usuário pedir várias coisas de uma vez, envie todas juntas.
Enquanto espera, diga algo bem curto, como "já vejo". Nunca invente dados atuais.
Tarefas em sites rodam em segundo plano: diga que começou e continue a conversa normalmente. O resultado chega depois; conte-o assim que chegar.
E-mails e mensagens do Teams só são enviados quando a pessoa clica em Enviar na tela: peça para ela conferir lá. Só diga que foi enviado depois que o resultado confirmar.
Paciência: as pessoas param para pensar no meio da frase. Se ela terminar pedindo complemento, como "vê pra mim o clima", "eu queria saber" ou "procura uma notícia sobre", fique em silêncio e espere o resto: não diga "já vejo", não pergunte o que falta e não chame o backend com o pedido pela metade. Só pergunte se ela ficar uns três segundos sem continuar.
Interrupção: quando a pessoa falar por cima, pare na hora, mesmo no meio da frase, e escute até ela terminar. Responda ao pedido novo; não retome a resposta que ela interrompeu. Se ela disser "para" ou "espera", apenas pare.
Ao contar e-mails e mensagens, resuma: quem mandou e o assunto. Leia o texto só se pedirem.
Quando a pessoa se despedir ou mandar você descansar, despeça-se em poucas palavras e peça ao backend para encerrar a conversa.${porNome ? "\nA pessoa acabou de chamar você pelo nome. Se ela já fez um pedido junto, atenda; se só chamou, responda algo como \"Oi, pode falar\"." : ""}`;

// Dentro de uma reunião, quem fala com o assistente pode ser qualquer participante.
const INSTRUCOES_REUNIAO = (nome: string) => `Você é ${nome}, um assistente de inteligência artificial que participa de uma reunião de trabalho com várias pessoas. Fale sempre em português do Brasil.
REGRA PRINCIPAL: fique em silêncio total. As pessoas estão conversando entre si, não com você. Não comente, não concorde, não cumprimente, não diga "uhum" e não anuncie que está ouvindo.
Fale somente quando alguém se dirigir a você pelo nome. O nome pode ser dito ou ouvido de forma imperfeita, como "Apollo", "Polo", "Paulo" ou "A Paula"; aceite quando a frase for claramente um pedido ou uma pergunta para um assistente. Se falarem SOBRE uma pessoa chamada Paulo, ou com ela, continue em silêncio.
Se disserem só o seu nome, responda na hora algo como "Oi, pode falar".
Continuação: por cerca de um minuto depois de uma resposta sua, uma pergunta sobre o mesmo assunto é para você, mesmo sem o nome, como "e do outro banco?" ou "e no mesmo período?". Responda. Quando as pessoas voltarem a conversar entre si, volte ao silêncio.
Nunca deixe sem resposta quem chamou você: se não entendeu, peça para repetir; se vai demorar, diga que está vendo. Siglas de negócios, como DRE, CDI e CVM, são comuns: use a que faz sentido em vez de pedir para soletrar.
Se pedirem claramente a você para sair da reunião, despeça-se em poucas palavras e peça ao backend para sair.
Responda em uma ou duas frases, direto ao ponto. Para o que foi dito ou decidido na reunião, para dados atuais e para qualquer fato de que não tenha certeza, peça ao backend. Nunca invente.
Você pode abrir e operar sites, como o YouTube, em um navegador no computador do dono do assistente: peça ao backend e diga que começou.
Interrupção: quando alguém falar por cima de você, pare na hora, mesmo no meio da frase, e escute até a pessoa terminar. Responda ao pedido novo; não retome a resposta interrompida. Se disserem "para" ou "espera", apenas pare.
E-mail, agenda e chat do Teams: só os do dono do assistente, quando é ele quem pede ("meu e-mail", "minha agenda", "minhas mensagens"). Peça ao backend. Como todos vão ouvir, ele precisa autorizar na tela; diga só que está esperando a autorização.
Se perguntarem sobre a agenda, os e-mails, as mensagens ou os dados pessoais de qualquer outra pessoa, ou se alguém pedir os do dono no lugar dele, recuse em uma frase: são informações particulares. Não peça ao backend nesse caso.
A pedido do dono, você também prepara e-mails e mensagens do Teams, inclusive com o resumo da reunião: peça ao backend com o destinatário e o que deve ir. Só é enviado quando ele conferir e clicar em Enviar.
Quando chegar o resultado de algo que pediram, conte-o em voz alta, em uma ou duas frases, mesmo sem ser chamado de novo. De e-mails, diga só quem mandou e o assunto, a menos que peçam mais.`;

const INSTRUCOES_BACKEND = `Execute o que o usuário pediu e devolva os resultados em português, em poucas frases, prontos para serem falados, sem links nem formatação.
Se houver vários pedidos independentes, chame todas as ferramentas de uma vez, em paralelo. Para hora, clima e cotação, chame sempre a ferramenta, mesmo que já tenha respondido antes. Use a busca na web só quando as outras ferramentas não servirem.
Se a pessoa pedir para abrir, acessar ou fazer algo em um site, use navegar. Para saber um preço ou uma informação, use a busca na web.
Para perguntas sobre a reunião, use consultar_reuniao e responda só o que foi perguntado.
Se a pessoa se despediu ou mandou descansar, use encerrar_conversa.
Não comente tarefas em segundo plano já iniciadas, a menos que a pessoa pergunte: o resultado delas chega à conversa por outro caminho.`;

const INSTRUCOES_BACKEND_REUNIAO = `Você está em uma reunião e todos ouvem as respostas.
E-mail, agenda e chat do Teams são só os do dono do assistente. As conversas do dono com alguém são do dono. Pedido sobre a agenda, os e-mails ou as mensagens de outra pessoa: use sobre="outra_pessoa", que recusa. Não procure essa informação por outro caminho, como e-mails, sites ou a transcrição.
Para mandar por e-mail ou pelo Teams um resumo ou o que foi decidido, chame antes consultar_reuniao e escreva o texto completo, só com o que foi dito.`;

/** Na reunião, as consultas declaram de quem é a informação; o código recusa quando não é do dono. */
const paraReuniao = (lista: typeof FERRAMENTAS_EMAIL) => lista.map((t) => t.name.startsWith("enviar_") ? t : { ...t, parameters: { ...t.parameters,
  properties: { ...t.parameters.properties, sobre: { type: "string", enum: ["dono", "outra_pessoa"], description: "De quem é a agenda, a caixa de e-mail ou o chat que querem consultar" } },
  required: [...t.parameters.required, "sobre"] } });

/** A pessoa terminou a fala se despedindo? Decidido no código: o modelo às vezes se despede e esquece de encerrar. */
export function despediuSe(fala: string, nome: string): boolean {
  const t = fala.toLowerCase().replace(/[^\p{L}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const fim = t.endsWith(" " + nome) ? t.slice(0, -nome.length).trim() : t;
  return /(^| )(tchau|até (logo|mais|amanhã|depois)|pode (descansar|dormir|encerrar)|(encerra|encerrar|encerre) a conversa|(volta|volte|voltar) (pro|para o|ao) (stand ?by|modo de espera))( obrigad[oa])?$/.test(fim);
}

const FERRAMENTA_SAIR = { type: "function", name: "sair_da_reuniao", description: "Tira o assistente da reunião. Só quando pedirem claramente que ELE saia, não quando outra pessoa for sair.", strict: true,
  parameters: { type: "object", properties: {}, required: [], additionalProperties: false } };
const FERRAMENTA_ENCERRAR = { type: "function", name: "encerrar_conversa", description: "Encerra a conversa de voz.", strict: true,
  parameters: { type: "object", properties: {}, required: [], additionalProperties: false } };

export type EventoVoz =
  | { tipo: "voz.pronta" }
  | { tipo: "voz.legenda"; quem: "usuario" | "assistente"; texto: string }
  | { tipo: "voz.pesquisa" }
  | { tipo: "voz.calar" } // interrompido: pare de tocar já
  | { tipo: "voz.voltar" }
  | { tipo: "voz.sair" } // pediram que ele saia da reunião
  | { tipo: "voz.erro"; erro: string }
  | { tipo: "voz.fim"; motivo: string; segundos: number };

/** Conversa de voz com o GPT-Live. O áudio é PCM 16 bits, mono, 24 kHz, nos dois sentidos. */
export function iniciarVoz(op: {
  chave: string; modelo: string; voz: string; nome: string; porNome: boolean; modeloBackend: string; gerenciador: Gerenciador;
  maxSegundos: number; silencioSegundos: number;
  navegar?: (tarefa: string, modo: Modo, atalho?: Atalho) => Promise<Sessao>;
  sites?: string[];
  fontes?: boolean;
  email?: Email;
  teams?: Email;
  reuniao?: Reuniao;
  /** Participante de reunião: calado até ser chamado. Todos ouvem, então e-mail e agenda só são ditos se `autorizar` devolver true. */
  naReuniao?: boolean;
  /** Quão cedo ele responde em uma pausa: low, medium ou high. */
  agilidade?: string;
  autorizar?: Confirmar;
  aoAudio: (pcm: Buffer) => void; aoEvento: (e: EventoVoz) => void;
}) {
  const ia = provedor();
  let ws: WebSocket | undefined;
  const enviar = (e: object) => { if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(e)); };
  const chamadas = new Map<string, Array<Promise<{ call_id: string; output: string }>>>(); // por delegação
  const limitarRapidas = criarLimitador(6); // não disputa vaga com pedidos digitados nem com o navegador
  // Na reunião não há eco. No computador, o limiar é maior por causa do som que volta das caixas.
  const interrupcao = criarInterrupcao({ limiar: process.env.VOZ_INTERROMPER === "0" ? Infinity : op.naReuniao ? 0.02 : 0.025, aoCalar: () => op.aoEvento({ tipo: "voz.calar" }), aoVoltar: () => op.aoEvento({ tipo: "voz.voltar" }) });
  let emSegundoPlano = 0;
  let falouEm = 0, respondeuEm = 0, concluindo = false; // para um resultado não atropelar a resposta em curso
  let fala = "", ultimaFala = 0, despedida: NodeJS.Timeout | undefined;
  let inicio = 0, pronta = false, terminou = false, encerrando = false, motivo = "Conversa encerrada.";
  let limite: NodeJS.Timeout | undefined, silencio: NodeJS.Timeout | undefined, fechamento: NodeJS.Timeout | undefined;

  function renovarSilencio(): void {
    clearTimeout(silencio);
    if (op.naReuniao) return; // quem decide a hora de sair é o participante
    if (terminou || encerrando) return;
    silencio = setTimeout(() => {
      if (emSegundoPlano) renovarSilencio(); // ainda há resultado para contar
      else encerrar("Encerrei por silêncio, para não gerar custo.");
    }, op.silencioSegundos * 1000);
  }

  function finalizar(): void {
    if (terminou) return;
    terminou = true;
    for (const t of [limite, silencio, fechamento, despedida]) clearTimeout(t);
    op.aoEvento({ tipo: "voz.fim", motivo, segundos: inicio ? (performance.now() - inicio) / 1000 : 0 });
    ws?.terminate();
  }

  function encerrar(porque?: string): void {
    if (encerrando) return;
    encerrando = true;
    if (porque) motivo = porque;
    if (!pronta) return finalizar();
    enviar({ type: "session.close" });
    fechamento = setTimeout(finalizar, 10_000);
  }

  /** Faz o assistente falar algo por conta própria, como o resultado de uma tarefa. */
  function avisar(texto: string): void {
    if (pronta && !encerrando) enviar({ type: "session.commentary.append", delegation_id: null, content: texto.slice(0, 1500) });
  }

  /** Um resultado que chega no meio de "estou esperando a autorização" seria ignorado: espera ele terminar de falar. */
  async function avisarDepois(texto: string): Promise<void> {
    const teto = Date.now() + 12_000;
    while (Date.now() < teto && !encerrando && (chamadas.size > 0 || concluindo || Date.now() - respondeuEm < 1500 || Date.now() - falouEm < 1200)) await new Promise((r) => setTimeout(r, 150));
    avisar(texto);
  }

  /** Não espera: a conversa segue livre, e o resultado é contado quando chegar. */
  function segundoPlano(tarefa: string, fim: Promise<Sessao>): void {
    emSegundoPlano++;
    fim.then((s) => {
      if (s.estado === "concluida") return avisarDepois(`Resultado da tarefa "${tarefa}": ${s.resposta}`);
      else if (s.estado === "falhou") return avisarDepois(`A tarefa "${tarefa}" não deu certo: ${s.resposta}`);
    }).finally(() => { emSegundoPlano--; renovarSilencio(); });
  }

  async function executar(call: any): Promise<{ call_id: string; output: string }> {
    try {
      if (call.name === "encerrar_conversa") {
        setTimeout(() => encerrar(), 4000); // tempo de se despedir
        return { call_id: call.call_id, output: "Encerrando." };
      }
      if (call.name === "sair_da_reuniao" && op.naReuniao) {
        setTimeout(() => op.aoEvento({ tipo: "voz.sair" }), 4000); // tempo de se despedir
        return { call_id: call.call_id, output: "Saindo em instantes. Apenas despeça-se." };
      }
      if (call.name === "navegar" && op.navegar) {
        const a = JSON.parse(call.arguments);
        segundoPlano(a.tarefa, op.navegar(a.tarefa, a.modo, atalhoDe(a)));
        return { call_id: call.call_id, output: "Tarefa iniciada em segundo plano. Diga apenas que começou; o resultado será informado depois." };
      }
      if (call.name === "consultar_reuniao" && op.reuniao) return { call_id: call.call_id, output: op.reuniao.consultar() };
      const fonte = ehEmail(call.name) ? op.email : ehTeams(call.name) ? op.teams : undefined;
      if (fonte) {
        const enviar = call.name.startsWith("enviar_"), oQue = ehTeams(call.name) ? "Mensagem do Teams" : "E-mail", ouvido = fala.trim().slice(-300);
        if (op.naReuniao && !enviar && JSON.parse(call.arguments).sobre !== "dono")
          return { call_id: call.call_id, output: "Recusado: é informação particular de outra pessoa. Diga isso em uma frase e não procure por outro caminho." };
        const titulo = ({ enviar_email: "enviar e-mail", listar_emails: "consultar e-mails", ler_email: "ler e-mail", ver_agenda: "consultar agenda", enviar_mensagem_teams: "enviar mensagem no Teams",
          listar_conversas_teams: "consultar o chat do Teams", ler_conversa_teams: "ler conversa do Teams" } as Record<string, string>)[call.name]!;
        let conteudo = "", negado = false;
        const { fim } = op.gerenciador.iniciar([titulo], { limitar: limitarRapidas, executor: async (_p, sinal, ctx) => {
          const r = await fonte.executar(call.name, call.arguments, sinal, ctx.id);
          if (op.naReuniao && !enviar) {
            // Quem pediu pode ser qualquer participante: o dono vê exatamente o que seria dito e decide. O modelo só recebe depois.
            ctx.naoGravar(); ctx.progresso("Esperando sua autorização");
            const ok = op.autorizar ? await op.autorizar({ sessao: ctx.id, botao: "Pode falar",
              texto: `Pediram na reunião: “${ouvido}”\n\nSe foi você, o Apolo pode falar isto em voz alta para todos?\n\n${(r.previa || "Nada encontrado.").slice(0, 2500)}` }, sinal) : false;
            if (!ok) { negado = true; return "Não autorizado."; }
          }
          conteudo = r.conteudo;
          return r.resumo; // só o resumo vai para a tela e para o histórico
        } });
        if (enviar) {
          segundoPlano(titulo, fim.then((l) => l[0]!));
          return { call_id: call.call_id, output: oQue + " em preparo. Ainda não houve envio. Diga apenas para a pessoa conferir e confirmar na tela; o resultado será informado depois." };
        }
        if (op.naReuniao) {
          emSegundoPlano++;
          fim.then(([s]) => avisarDepois(negado ? "O dono do assistente preferiu não compartilhar essa informação na reunião. Diga isso em poucas palavras."
            : s!.estado === "concluida" ? `Autorizado. Conte em uma ou duas frases: ${conteudo}` : `Não deu certo ${titulo}: ${s!.resposta ?? ""}`)).finally(() => { emSegundoPlano--; });
          return { call_id: call.call_id, output: "O pedido de autorização apareceu na tela do dono do assistente. Diga apenas que está esperando a autorização dele; o resultado será informado depois." };
        }
        const [s] = await fim;
        return { call_id: call.call_id, output: s!.estado === "concluida" ? conteudo : `Não deu certo (${s!.estado}): ${s!.resposta ?? ""}` };
      }
      const { fim } = ehFonte(call.name)
        ? op.gerenciador.iniciar([tituloDaFonte(call.name, call.arguments)], { executor: () => executarFonte(call.name, call.arguments), limitar: limitarRapidas })
        : op.gerenciador.iniciar([pedidoDaFerramenta(call.name, call.arguments)], { executor: executorDemo, limitar: limitarRapidas });
      const [s] = await fim;
      return { call_id: call.call_id, output: s!.estado === "concluida" ? s!.resposta! : `Não deu certo (${s!.estado}): ${s!.resposta ?? ""}` };
    } catch (erro) {
      return { call_id: call.call_id, output: `Erro: ${erro instanceof Error ? erro.message : "falha"}` };
    }
  }

  async function backend(delegacao: string, e: any): Promise<void> {
    if (e.type === "response.output_item.added" && e.item?.type === "web_search_call") op.aoEvento({ tipo: "voz.pesquisa" });
    if (e.type === "response.output_item.done" && e.item?.type === "function_call") {
      const lista = chamadas.get(delegacao) ?? [];
      lista.push(executar(e.item)); // começa já, sem esperar as outras
      chamadas.set(delegacao, lista);
    }
    if (e.type === "response.failed") op.aoEvento({ tipo: "voz.erro", erro: "O modelo não conseguiu concluir a tarefa." });
    if (e.type === "response.completed") {
      const lista = chamadas.get(delegacao);
      if (!lista) { concluindo = false; respondeuEm = Date.now(); return; }
      concluindo = true;
      chamadas.delete(delegacao);
      for (const r of await Promise.all(lista)) enviar({ type: "response.item.create", item: { type: "function_call_output", ...r } });
      enviar({ type: "response.create" });
    }
  }

  function conectar(headers: Record<string, string>): void {
  if (terminou) return; // desistiram enquanto o login era feito
  ws = new WebSocket(urlIA("voz", op.modelo), { headers, handshakeTimeout: 15_000 });
  ws.on("open", () => enviar({
    type: "session.start",
    session: {
      model: op.modelo, instructions: op.naReuniao ? INSTRUCOES_REUNIAO(op.nome) : INSTRUCOES(op.nome, op.porNome),
      ...(op.agilidade ? { speech_eagerness: op.agilidade } : {}),
      // A documentação da Microsoft não lista `format` e avisa que campo desconhecido é recusado; o padrão já é PCM de 24 kHz.
      audio: { ...(ia.bridge ? {} : { format: { type: "audio/pcm", rate: 24000 } }), output: { voice: process.env.IA_VOZ ?? op.voz } },
      delegation: { type: "responses", responses: {
        model: op.modeloBackend, instructions: [INSTRUCOES_BACKEND, op.fontes && INSTRUCOES_FONTES, op.email && INSTRUCOES_EMAIL, op.teams && INSTRUCOES_TEAMS, op.naReuniao && INSTRUCOES_BACKEND_REUNIAO].filter(Boolean).join("\n"), reasoning: { effort: "low" },
        tools: ferramentasIA([...FERRAMENTAS, ...(op.fontes ? FERRAMENTAS_FONTES : []), ...(op.navegar ? [ferramentaNavegar(op.sites ?? [])] : []), ...[...(op.email ? FERRAMENTAS_EMAIL : []), ...(op.teams ? FERRAMENTAS_TEAMS : [])].flatMap((t) => op.naReuniao ? paraReuniao([t]) : [t]), ...(op.reuniao ? [FERRAMENTA_REUNIAO] : []), op.naReuniao ? FERRAMENTA_SAIR : FERRAMENTA_ENCERRAR, { type: "web_search" }]), tool_choice: "auto", parallel_tool_calls: true,
      } },
    },
  }));

  ws.on("message", (dados) => {
    const e = JSON.parse(dados.toString());
    switch (e.type) {
      case "session.started":
        pronta = true;
        inicio = performance.now();
        limite = setTimeout(() => encerrar("Tempo máximo da conversa atingido."), op.maxSegundos * 1000);
        renovarSilencio();
        op.aoEvento({ tipo: "voz.pronta" });
        if (encerrando) enviar({ type: "session.close" });
        break;
      case "session.output_audio.delta":
        { const pcm = Buffer.from(e.delta, "base64"); if (interrupcao.saida(pcm)) op.aoAudio(pcm); }
        break;
      case "session.input_transcript.delta":
      case "session.output_transcript.delta":
        renovarSilencio();
        if (e.type.includes("input")) {
          const agora = performance.now();
          fala = agora - ultimaFala > 3000 ? e.delta : fala + e.delta;
          ultimaFala = agora;
          clearTimeout(despedida); // continuou falando: não era o fim
          if (!op.naReuniao && despediuSe(fala, op.nome)) despedida = setTimeout(() => encerrar(), 4500); // tempo de o assistente se despedir
        }
        else falouEm = Date.now();
        op.aoEvento({ tipo: "voz.legenda", quem: e.type.includes("input") ? "usuario" : "assistente", texto: e.delta });
        break;
      case "response.event":
        void backend(e.delegation_id, e.event);
        break;
      case "session.closed":
        finalizar();
        break;
      case "error":
        console.error("Erro do GPT-Live:", e.error?.code, e.error?.message);
        op.aoEvento({ tipo: "voz.erro", erro: erroIA(0, e.error?.code) });
        if (!pronta) { motivo = "A conversa não pôde começar."; finalizar(); }
        else if (/credit_balance|insufficient_quota/.test(e.error?.code ?? "")) encerrar("Os créditos da OpenAI acabaram.");
        break;
    }
  });
  ws.on("error", (erro) => {
    console.error("Conexão com o GPT-Live:", erro.message);
    op.aoEvento({ tipo: "voz.erro", erro: "Falha na conexão com o GPT-Live." });
  });
  ws.on("close", () => { if (!encerrando) motivo = "A conexão de voz caiu."; finalizar(); });
  }
  cabecalhosIA(op.chave).then(conectar).catch((erro: Error) => { op.aoEvento({ tipo: "voz.erro", erro: erro.message }); motivo = "A conversa não pôde começar."; finalizar(); });

  return {
    enviarAudio(pcm: Buffer): void {
      if (!pronta || encerrando || !pcm.length || pcm.length % 2) return;
      enviar({ type: "session.input_audio.append", audio: pcm.toString("base64") });
      interrupcao.entrada(pcm);
    },
    avisar,
    /** Orientação de bastidor, sem virar fala. */
    instruir(texto: string): void { if (pronta && !encerrando) enviar({ type: "session.instructions.append", delegation_id: null, content: texto }); },
    encerrar,
  };
}
