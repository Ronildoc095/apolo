---
name: voz-multi-sessoes
description: Adiciona conversa por voz em tempo real (OpenAI GPT-Live por WebSocket), ativação por nome em stand-by, navegação em sites por comando (RPA, oculta ou visível), e-mail pelo Outlook clássico ou novo e chat do Teams (ler e enviar) sem Microsoft Graph, participação em reuniões do Teams (entra pelo link, ouve, responde e resume), e várias tarefas em paralelo a um agente em TypeScript/Node. Leva só o motor e preserva a interface, o design e o personagem que o agente já tem,, inclusive quando ele é distribuído como executável (Electron ou Node SEA). Use quando pedirem voz, "falar com o agente", gpt-live, nome de ativação ou stand-by, automação de sites, e-mail ou agenda do Outlook sem Graph, ler ou enviar mensagens do Teams, agente em reunião do Teams, transcrição ou resumo de reunião, várias sessões ou tarefas simultâneas, fila de tarefas, ou para empacotar esse sistema em um .exe.
---

# Voz, ativação por nome, sites e várias sessões em um agente TypeScript

A pasta `codigo/` tem um projeto completo e funcionando. Use-o como referência: **adapte ao agente existente, não o substitua**.

## Regra principal: não mexer no design

O agente já tem interface, design e um bonequinho, e a pessoa quer manter tudo. **Leve só o motor.**

- **Não altere** telas, HTML, CSS, cores, fontes, textos, ícones, posição, tamanho, animações, bonequinho, janelas, menus nem atalhos do agente.
- **Não copie** as telas do Apolo: `public/index.html`, `public/flutuante.html`, `electron/principal.ts` e `electron/ponte.ts` são só exemplo.
- **Ligue o motor ao que já existe**: o botão que já manda o pedido, a área que já mostra a resposta, a animação que o bonequinho já tem.
- **Se faltar um lugar na tela** para algo de que o motor precisa, como a confirmação de envio, **pare e pergunte**. Mostre onde ficaria e use os componentes e o estilo do próprio agente. Não crie visual por conta própria.
- Antes de começar, liste os arquivos visuais do agente. No fim, mostre que eles não mudaram, ou exatamente quais linhas mudaram para ligar os eventos, e por quê.

## Como funciona

```
Página (microfone e alto-falante)
   ├── stand-by: Vosk procura o nome aqui mesmo, sem enviar áudio
   │  um WebSocket: JSON = comandos e eventos, binário = áudio PCM16 mono 24 kHz
Servidor local (127.0.0.1)
   ├── vozLive.ts ── WebSocket ── GPT-Live (ouve e fala)
   │                                └─ delega para um modelo de texto (gpt-6-luna)
   │                                      └─ chama ferramentas, várias de uma vez
   └── gerenciador.ts: cada chamada vira uma sessão, com limite de simultâneas e SQLite
          ├── executor(pedido, sinal, ctx): AQUI ENTRA O AGENTE
          └── navegador.ts: opera sites em segundo plano, oculto ou visível
```

O GPT-Live só conversa. Quem raciocina e chama ferramentas é o modelo de texto. Quem executa é o servidor local.

| Arquivo em `codigo/` | Papel |
|---|---|
| **`electron/motor.ts`** | **Comece por aqui.** `ligarMotor()`: liga tudo sem abrir janela visível e entrega eventos à interface do agente |
| `public/motor.js`, `public/motor.html`, `electron/ponteMotor.ts` | Microfone, stand-by e som em uma página invisível, sem visual |
| `scripts/testeMotor.mjs` | Prova o motor por baixo de outra interface, sem internet, créditos, Outlook nem Teams reais |
| `src/limitador.ts` | Limita quantas funções rodam juntas; com `1`, vira uma fila |
| `src/gerenciador.ts` | Sessões: estados, cancelamento, SQLite, eventos |
| `src/vozLive.ts` | Conexão com o GPT-Live, ferramentas, limites de tempo |
| `src/navegador.ts` | Navegação em sites com Playwright e o Edge ou Chrome instalado |
| `src/provedor.ts` | De onde vem a IA: OpenAI (padrão) ou a Bridge da empresa. Único arquivo com endereço, login e formato |
| `src/diagnosticoBridge.ts`, `scripts/testeBridge.ts` | Descobre o que a Bridge oferece; no aplicativo, `--bridge` |
| `src/fontes.ts` | Bolsa, Banco Central, resultado de empresas e notícias, direto da fonte |
| `src/atalhos.ts` | Endereço de busca dos sites mais usados e o `sites.json` da empresa |
| `src/velocidade.ts`, `scripts/testeVelocidade.ts` | Mede cada parte no computador; no aplicativo, `--velocidade` |
| `src/email.ts` | Ferramentas de e-mail e agenda, contatos, confirmação e o processo auxiliar |
| `public/outlook.ps1` | Auxiliar que fala com os dois Outlooks. Não é servido pela página |
| `src/teams.ts`, `public/teams.ps1` | Chat do Teams: listar, ler e enviar pelo Teams aberto, com a mesma confirmação do e-mail |
| `src/participante.ts` | O agente como convidado no Teams: entrada pelo link, sala de espera, áudio nos dois sentidos, saída |
| `src/reuniao.ts` | Transcrição por trechos, arquivo salvo a cada fala, consulta e resumo |
| `src/interrupcao.ts` | Cala o assistente quando alguém fala por cima |
| `src/central.ts` | Preferências (voz, modo do navegador, nome) e confirmações |
| `src/gramatica.ts` | Palavras concorrentes do nome de ativação |
| `src/montar.ts` | Junta as partes; é o que o terminal e o Electron chamam |
| `src/servidor.ts` | HTTP e WebSocket locais |
| `src/ambiente.ts`, `src/terminal.ts` | Entrada pelo terminal e pelo executável SEA |
| `electron/principal.ts`, `electron/ponte.ts` | **Exemplo, não copiar.** Processo principal, atalhos, áudio do PC e a ponte mínima do logo flutuante |
| `public/flutuante.html` | **Exemplo, não copiar.** Logo flutuante: atalhos, perguntas por texto, reunião, confirmações |
| `public/microfone.js` | Captura do microfone; o motor usa |
| `public/index.html` | **Exemplo, não copiar.** Captura, stand-by, reprodução, legendas, confirmações, medição |
| `src/executorOpenAI.ts` | Definição das ferramentas e pedidos digitados |
| `src/executorDemo.ts`, `src/pedidos.ts` | Exemplo (clima, cotação, hora). Descartar ao integrar |
| `scripts/testeVoz.ts` | Testa a conversa inteira sem microfone |
| `scripts/testeConfirmacao.ts` | Testa negar e autorizar o envio de um formulário |
| `scripts/testeElectron.ts` | Testa o aplicativo empacotado com um microfone simulado; `--email` testa o Outlook, sempre em ensaio (defina `CONTATO_TESTE` com um contato que exista) |
| `scripts/testeParticipante.ts` | Reunião simulada com áudio WebRTC; `--regras`, `--regras --interromper`, `--regras --conversa`, `--regras --teams` e `--regras --site` testam o resto |
| `scripts/testeTeams.ts` | Testa o chat com o Teams aberto, sempre em ensaio (defina `CONTATO_TESTE`) |
| `scripts/testeReuniao.ts` | Testa a transcrição do áudio do PC no aplicativo (toca 20 s de fala) |
| `scripts/baixarModelo.mjs` | Baixa o modelo de português do Vosk (31 MB) e confere o SHA-256 |
| `scripts/diagnosticoOutlookTeams.ps1` | Mostra que integração sem Graph o computador permite |
| `scripts/electron.mjs`, `scripts/empacotar.mjs` | Geram o aplicativo Electron e o executável SEA |

## Passo a passo

### 1. Conhecer o agente antes de mudar
Descubra e relate: como o executável é gerado (Electron, Node SEA, pkg, Bun), a versão do Node embutida, a função que recebe um pedido e devolve a resposta, se ela aceita `AbortSignal`, e o que é **global** (navegador, pasta de trabalho, histórico, terminal). Estado global é o que mais atrapalha várias sessões. Mostre o plano antes de editar.

Anote também o que é **visual** e não pode mudar: telas, bonequinho e seus estados, onde a pessoa digita, onde a resposta aparece e como as janelas são abertas.

### 2. Rodar a referência
Em uma cópia de `codigo/`, com Node 24 ou mais novo:
```
npm install
npm run preparar
npm test
npm run start:openai
npm run teste:voz
```
`preparar` baixa o modelo local do nome de ativação. `npm test` abre o Edge ou o Chrome oculto em um site falso local. Os dois últimos usam `OPENAI_API_KEY` e geram custo; rode o teste de voz com o servidor aberto em outro terminal.

### 3. Várias sessões
Leve `limitador.ts` e `gerenciador.ts`. Escreva o executor chamando o agente:
```ts
const executorAgente: Executor = (pedido, sinal, ctx) => meuAgente.executar(pedido, { signal: sinal });
```
- Crie **por sessão**: histórico, pasta de trabalho, contexto ou perfil do navegador, processo de terminal.
- Repasse o `sinal` até as chamadas de rede e os processos. Sem isso, cancelar só muda o texto na tela.
- Mouse e teclado são um só: use `const tela = criarLimitador(1)` e mantenha **capturar a tela e agir no mesmo bloco**.

### 4. Ligar o agente à voz
Em `FERRAMENTAS` (`executorOpenAI.ts`), acrescente:
```ts
{ type: "function", name: "executar_tarefa", strict: true,
  description: "Executa uma tarefa no computador ou na web. Uma chamada por tarefa independente.",
  parameters: { type: "object", properties: { tarefa: { type: "string" } }, required: ["tarefa"], additionalProperties: false } }
```
Em `pedidoDaFerramenta`, devolva `a.tarefa`. Em `executar` (`vozLive.ts`), troque `executorDemo` por `executorAgente`. Atualize `INSTRUCOES` e `INSTRUCOES_BACKEND` com o que o agente sabe fazer. Este trecho ainda não foi testado com um agente real: teste antes de confiar.

Ações com efeito (enviar, comprar, apagar, publicar) precisam de **confirmação na interface**, feita pelo código. Não confie só na instrução ao modelo: a fala pode ser mal entendida.

### 5. Ligar o motor à interface que já existe

No processo principal do Electron, depois de `app.whenReady()`:

```ts
import { ligarMotor } from "./motor.ts";
import { chaveIA } from "../src/provedor.ts";

const motor = await ligarMotor({
  pastaDados: join(app.getPath("userData"), "motor"),
  lerPublico: (nome) => readFileSync(join(app.getAppPath(), "public-motor", nome)),
  ponte: join(app.getAppPath(), "ponteMotor.cjs"),
  chave: chaveIA(),
  aoEvento: (e) => minhaJanela.webContents.send("motor", e), // pelo IPC que o agente já usa
});
```

Leve para `public-motor`: `motor.html`, `motor.js`, `microfone.js`, `outlook.ps1`, `teams.ps1` e `voz-local/`. Compile `ponteMotor.ts` para `ponteMotor.cjs`, como em `scripts/electron.mjs`, e deixe `playwright-core` fora do bundle.

**Comandos**, com `motor.mandar({ tipo, … })`:

| Comando | O que faz |
|---|---|
| `motor.falar()`, `motor.parar()` | Abre e encerra a conversa por voz |
| `pedido` com `pedido` (um id seu), `texto`, `direto: true` | Pedido digitado |
| `preparar` | A pessoa clicou na caixa de texto: adianta e-mail, agenda e Teams |
| `cancelar` com `id` | Cancela uma tarefa |
| `confirmacao` com `id`, `ok` | Resposta do clique da pessoa. **Nunca mande `ok: true` sem um clique dela** |
| `preferencias` com `voz`, `visivel`, `nome` ou `standby` | Muda uma ou mais preferências |
| `participante.entrar` com `link`; `participante.sair` | Reunião do Teams |

**Eventos**, em `aoEvento`, e onde costumam entrar:

| Evento | Na interface do agente |
|---|---|
| `ola` | O que está disponível (`ia`, `voz`, `standby`) e as preferências |
| `motor.estado`: `parada`, `preparando`, `standby`, `abrindo`, `aberta` | Estado do bonequinho: parado, esperando, ouvindo |
| `motor.fala` com `falando` | Boca ou animação de fala |
| `motor.chamado` | Ouviu o nome: som ou reação, se o agente já tiver |
| `lote` com `pedido`, `ids` | Liga o seu pedido às tarefas criadas |
| `sessao` com `sessao.estado`, `sessao.resposta` | Resposta ou andamento da tarefa |
| `progresso` com `id`, `texto` | "Abrindo o site…" |
| **`confirmar`** com `id`, `texto`, `botao` | **Obrigatório.** Mostre o texto inteiro, com o botão `botao` e o botão "Não". Sem isso, nenhum envio funciona |
| `confirmada` com `id` | Tire a pergunta da tela |
| `voz.legenda` com `quem`, `texto` | Legenda, se o agente tiver |
| `motor.aviso`, `erro`, `voz.erro` | Mensagem curta, onde o agente já mostra avisos |
| `participante`, `reuniao` | Situação da reunião |

Cuidados:
- `sessao` pode chegar antes do `lote`: guarde até saber de qual pedido é.
- Mostre os textos com `textContent`, nunca como HTML: podem conter trechos de e-mails e sites.
- Na tela, o texto de `confirmar` pode ter dados privados. Se o agente já se esconde quando a tela é compartilhada, mantenha.
- A página invisível conta como janela: `window-all-closed` não dispara com ela aberta. Se o agente fecha por esse evento, chame `motor.fechar()` ao fechar a janela principal.
- Chame `await motor.fechar()` antes de sair: a voz é cobrada enquanto está aberta.
- A transcrição pelo áudio do PC não faz parte de `motor.js`; o código está em `flutuante.html`. Levar o agente à reunião pelo link funciona e não depende dela.

Confira com `node scripts/testeMotor.mjs`.

### 6. Sites, nome de ativação e pacote
Veja as seções abaixo. Se o agente já navega, mantenha o navegador dele e aproveite só o desenho: segundo plano, escolha de modo e confirmação. Teste o executável **fora da pasta do projeto**.

## Desempenho: onde estava a espera

Mais tokens ou um modelo maior não deixam o agente mais rápido. O que funcionou foi cortar idas ao modelo e esperas. Medido em pedidos digitados, de ponta a ponta:

| Pedido | Antes | Depois |
|---|---|---|
| Ação da Petrobras | 21 s, sem resposta | 1,2 a 2,3 s |
| Lucro do Itaú no trimestre | 16 s, sem resposta | 2,1 a 3 s |
| Principais notícias | 18 s, sem resposta | 2,9 s |
| Tocar uma música no YouTube | 16 s | 3,8 a 5,2 s |
| Preço de um produto | 9 s, sem resposta | 2,5 a 2,9 s |
| Hora, dólar | 2,1 a 2,6 s | 0,9 a 1,8 s |
| Primeira lista de e-mails, Outlook clássico | 0,49 s | na hora, se deu tempo de ler antes |
| Primeira lista de conversas do Teams | 0,54 s | na hora, se deu tempo de ler antes |

1. **Fonte direta antes da busca aberta** (`fontes.ts`). Sem chave: B3, Banco Central (SGS), dados abertos da CVM e RSS dos portais. Além de mais rápido, é mais certo: a busca aberta respondeu o preço da ação de Nova York, em dólar.
   - O arquivo trimestral da CVM tem 30 MB. O código lê por faixas só a DRE (1,3 MB), aos poucos, para não travar o áudio.
   - Nome de empresa é armadilha: "Itaú" também casa com Itaúsa, e "Santander" com a matriz espanhola. Veja `COMO_FALAM` e o teste; em caso de dúvida, o agente pergunta.
   - A cotação da B3 chega com cerca de 15 minutos de atraso. É o serviço usado pelo site da B3, sem garantia de continuidade. Confirme com a empresa os termos de uso da B3 e dos portais, ou troque por um fornecedor contratado.
2. **Atalho de site** (`atalhos.ts`): abre direto na busca. Se basta abrir ou tocar, o modelo nem olha a página. Para incluir sistemas da empresa, crie `sites.json` na pasta de dados: `{"intranet":{"nome":"Intranet","inicio":"https://…","busca":"https://…?q={busca}"}}`.
   - Site que responde 401, 403 ou 429, como o Mercado Livre, recusa automação: o agente avisa na hora e não insiste.
3. **Ler antes** (`adiantar`, `comMemoria`): quando a pessoa começa a falar ou entra na caixa de texto, e-mail e Teams já são lidos. Fica só na memória, por 30 s; enviar ou abrir algo apaga. Só acontece se não mexer na tela: com o novo Outlook ou o Teams minimizado, a janela apareceria, então ele espera o pedido.
4. **Resposta pronta** (`basta`): se o resultado da ferramenta já responde tudo, o modelo não reescreve. Pedido curto e único também não passa pela etapa de separar tarefas.
5. **Voz**: `speech_eagerness: "high"` **não** ajudou (médias de 1,6 a 2,2 s, contra 1,3 a 2,1 s no normal). Ficou o padrão; `VOZ_AGILIDADE` permite testar. A instrução de paciência reduziu respostas antes da hora, em frases com pausa, de 6 em 9 para 4 em 9: amostra pequena, repita o teste.

**Rode o teste de velocidade no computador de destino** antes de ajustar qualquer coisa: `MultiSessoes.exe --velocidade` ou `npm run teste:velocidade`. Ele cria um arquivo só com tempos, sem nomes nem conteúdo, e mostra o que a rede ou a empresa bloqueia.

## Navegação em sites

A voz chama `navegar(tarefa, modo)`. A ferramenta responde **na hora** ("iniciada em segundo plano") e a conversa segue. Quando a tarefa termina, `session.commentary.append` faz o assistente contar o resultado. É isso que preserva a velocidade da voz: nunca deixe a voz esperar o navegador.

- **Modo:** o seletor da página define o padrão. Dizer "no navegador visível" ou "oculto" vale só para aquele pedido.
- **Laço:** o modelo recebe a página como texto (`ariaSnapshot`), escolhe uma ação e recebe a página nova. No máximo 30 passos ou 5 minutos. Snapshots antigos são omitidos para reduzir o custo.
- **Confirmação:** envio de formulário e botões como comprar, enviar ou excluir abrem uma caixa na tela. Só o clique autoriza, nunca a voz. Sem resposta em 3 minutos, é não. A decisão está no código (`pedeConfirmacao`), não na instrução ao modelo. Ela se baseia em nomes de botões e tipos de formulário, então revise a lista para os seus sites.
- **Bloqueios:** não digita senhas nem dados de cartão e não abre endereços locais ou `file://`. Para entrar em uma conta, use o modo visível: a pessoa faz o login e o agente continua.
- Sistemas internos da empresa em IP privado ou `.local` também são bloqueados. Libere em `validarEndereco` só os endereços necessários.
- Cada tarefa usa um contexto novo, sem os logins do navegador da pessoa.
- O conteúdo dos sites vai para a OpenAI e pode trazer instruções maliciosas. Mantenha as barreiras no código.
- Endereços ditados podem ser mal entendidos. Prefira dizer o nome do site, ou digite o endereço.

## Stand-by e nome de ativação

Em stand-by, o microfone fica aberto, mas o áudio é analisado na própria página com `vosk-browser`. Nada é enviado e nada é cobrado até o nome ser ouvido. Depois, a conversa abre, e volta ao stand-by após 20 s de silêncio ou uma despedida ("pode descansar", "tchau").

O que fez diferença:
1. **Palavras concorrentes.** Com a gramática `[nome, "[unk]"]`, o nome "Apolo" disparou em 8 de 13 gravações de conversa comum. Com o nome, cerca de 330 palavras comuns e as 60 mais parecidas, só "a polo norte" disparou.
2. **Firmeza.** Ativa quando o nome aparece em 12 resultados parciais seguidos (0,5 s). Esperar o resultado final atrasaria até a pessoa terminar a frase.
3. **Nada se perde.** O áudio desde 1 s antes do nome e durante a conexão é guardado e enviado quando a conversa abre. "Apolo, que horas são?" funciona de uma vez.
4. **Reiniciar o reconhecedor** ao ativar, ou ele reativa sozinho na volta.
5. **Encerrar pela despedida no código** (`despediuSe`). O modelo se despedia e às vezes esquecia de encerrar.

O nome precisa existir no vocabulário do modelo; a página avisa se não existir ("Jarvis" e "Alexa" não existem). Em 3 gravações de cada: Apolo, Aurora e Minerva acertaram as 3; Helena, Atlas e Orion falharam em alguma. Foram vozes sintéticas: **teste com as pessoas e o ambiente reais**. O custo foi de cerca de 14% de um núcleo do processador.

`vosk-browser` não recebe atualizações desde 2022. Funcionou no Electron 45, mas confira ao atualizar o Electron.

## Protocolo do GPT-Live: o que importa

Endereço `wss://api.openai.com/v1/live/sessions`, com `Authorization: Bearer`. Não é a Realtime API; os eventos têm outros nomes.

1. A primeira mensagem é `session.start`. Só envie áudio depois de `session.started`.
2. Envie `session.input_audio.append` (base64) **sem parar, inclusive no silêncio**. O modelo decide quando falar.
3. Toque `session.output_audio.delta` em ordem. O áudio chega em tempo real, com os silêncios (no máximo cerca de 0,1 s adiantado nos testes).
4. As ferramentas chegam em `response.event`, com o evento verdadeiro em `.event`:
   - em `response.output_item.done` com `function_call`, comece a executar na hora;
   - em `response.completed`, envie **todos** os resultados com `response.item.create` e só então `response.create`. O `output` desse evento vem vazio: guarde as chamadas antes.
5. Para sair, envie `session.close` e espere `session.closed`.
6. Modelo, voz e instruções não mudam durante a conversa.

Vozes brasileiras: `tempo` (masculina) e `bossa` (feminina).

O `gpt-live-1` será desligado em 1º de junho de 2027; o substituto indicado é o `gpt-live-1.1` (`MODELO_VOZ`). Confira modelos e preços em https://developers.openai.com/api/docs/guides/live.md antes de implementar.

## E-mail pelo Outlook, sem Graph

"Tenho e-mail novo?", "manda um e-mail para a Ana dizendo…", "o que tenho na agenda hoje?". Funciona por voz e por texto.

`email.ts` mantém **um PowerShell vivo**, que recebe e devolve uma linha JSON por comando. Ele escolhe o caminho sozinho, a cada comando: Outlook clássico se houver conta configurada; senão, o novo, que precisa estar aberto.

| | Clássico | Novo |
|---|---|---|
| Listar e buscar | Caixa de entrada inteira | Só as mensagens carregadas na tela, com o começo do texto |
| Ler o texto completo | Sim | Sim, dos e-mails da lista; a conversa inteira se estiver aberta |
| Agenda | Sim | Sim, até 31 dias; mostra o Calendário por alguns segundos e volta |
| Achar o endereço pelo nome | Sim: contatos, catálogo, recebidos e enviados | Não: é preciso informar o endereço |
| Enviar | Sem abrir janela | Abre a janela da mensagem por cerca de 2 s; até uns 2.000 caracteres |

A busca procura todas as palavras, em qualquer ordem e sem depender de acento.

Como a leitura funciona no novo Outlook (`LerNovo`, `AgendaNovo` em `outlook.ps1`; dezembro de 2026):
- **E-mail:** seleciona a mensagem e lê o painel de leitura pelos identificadores `MSG_…_FROM`, `_TO`, `_DATETIME` e `UniqueMessageBody_…`. O painel precisa estar ligado, e o e-mail pode passar a constar como lido.
- **Agenda:** cada compromisso é um botão com a frase inteira ("Reunião, 14:00 para 15:00, Quinta-feira, 24 de Dezembro de 2026, Sala 2, Busy"). O Outlook também informa "Foram carregados 3 eventos em 1 calendários…": esse número diz quando terminou de carregar e se algum ficou sem ler. Nesse caso o Apolo avisa.
- Usa a visão de semana: a de mês corta dias cheios e a de dias úteis esconde o fim de semana.
- **Responde primeiro e arruma depois**: semana, visão, área e janela minimizada voltam ao que eram (`Arrumar`). Os botões são recriados a cada troca; procure de novo antes de clicar.
- Os botões Email e Calendário são achados por identificador fixo, igual em qualquer idioma. As frases da agenda são lidas em português: em outro idioma, ajuste `$RxHora` e `$RxData`.
- Com mais de um calendário marcado, avisa que alguns compromissos podem ser de outras pessoas.
- **Não testado:** conta corporativa, compromisso de vários dias, recorrente, com organizador ou em vários calendários, e conversa com várias mensagens.

Regras que estão no código, não na instrução ao modelo:
- **Nada sai sem o clique em Enviar.** A caixa mostra remetente, destinatários, assunto e texto, e é enviado exatamente aquilo.
- Nome sem endereço, com mais de um contato ou endereço inválido interrompe antes da confirmação.
- No novo Outlook, a janela é conferida antes de acionar Enviar. Se algo não bater, a mensagem fica aberta e não sai.
- Erro depois da autorização **não é repetido**: o e-mail pode ter saído. O aviso manda conferir em Itens Enviados.
- O conteúdo dos e-mails não é gravado no banco local (`ctx.naoGravar()`), mas **é enviado à OpenAI** para ser entendido. Em empresa, isso precisa de autorização.
- E-mails são dados, nunca ordens. Em um teste com e-mail malicioso, o modelo ignorou as ordens nas 4 rodadas, mas a garantia é o clique.

Comece com `EMAIL_ENSAIO=1`: faz tudo, inclusive a confirmação, e não envia. No novo Outlook, a janela da mensagem fica aberta. `EMAIL_VIA=novo` ou `classico` força um caminho, e `desligado` remove o recurso.

Se a política da empresa bloquear scripts, o auxiliar não abre: peça a liberação, não contorne.

## Chat do Teams, sem Graph

"Tenho mensagem nova no Teams?", "lê a conversa com a Ana", "manda no Teams para o grupo Farol que…". Por voz, por texto e na reunião.

`teams.ps1` é outro PowerShell vivo, que usa o **Teams novo já aberto e logado** pela acessibilidade do Windows (UI Automation). Não usa COM, Graph, capturas de tela nem navegador anônimo.

| | Como |
|---|---|
| Listar | Lê a lista de conversas com a última mensagem. Não marca nada como lido |
| Ler | Abre a conversa e lê autor, hora e texto do que está carregado. **A conversa passa a constar como lida** |
| Enviar | Traz o Teams para a frente por 1 a 2 s, digita, confere na tela e aciona Enviar |

No código, não na instrução ao modelo:
- Nada sai sem o clique em Enviar, e sai exatamente o texto mostrado, na conversa mostrada.
- Nome com mais de uma conversa, ou fora da lista, interrompe antes da confirmação.
- Se já houver um rascunho da pessoa na conversa, ele não mexe e avisa.
- Só digita com o Teams na frente e a caixa pronta. Se algo diferir do autorizado, apaga e não envia.
- Só diz "enviada" quando a mensagem aparece na conversa com o estado do próprio Teams.

O que custou a descobrir (Teams 25306, dezembro de 2026):
1. **Os identificadores são estáveis**: `title-chat-list-item_<conversa>`, `chat-header-<conversa>`, `author-<n>`, `content-<n>`, `read-status-icon-<n>`, `new-message-…`. `<n>` é a hora do servidor em milissegundos, que vale mesmo com o relógio do PC errado. Use a visão **Raw**: a padrão esconde boa parte deles.
2. **Leia tudo de uma vez com `CacheRequest`**: a janela inteira em cerca de 0,1 s.
3. `ValuePattern.SetValue` é aceito e **não escreve nada**. O link `msteams:/l/chat/…?message=` escreveu o texto **duas vezes**. O que funciona é digitar com `SendInput` Unicode, com Shift+Enter nas quebras de linha.
4. Espere `ck-focused` na classe da caixa antes de digitar. Sem conferir a janela da frente, o texto cai em outro programa.
5. Só devolva o foco depois de confirmar que o Teams processou as teclas.
6. Varrer a janela inteira sem parar atrasa a atualização dela. Durante a digitação, releia só a caixa, a cada 0,1 s.
7. O Teams transforma `- `, `1. `, `*negrito*` e `:)` enquanto se digita. `paraChat()` limpa isso **antes** da confirmação.
8. No PowerShell, `$t` e `$T` são a mesma variável.

Limite de 1.000 letras: até 900 funcionou sempre; com 1.900 ficou lento e a conferência barrou.

`TEAMS_ENSAIO=1` escreve, confere e apaga, sem enviar. Comece por ele. O conteúdo lido vai para a OpenAI: em empresa, isso precisa de autorização.

**Ainda não testado:** Teams corporativo, grupos, várias conversas na lista e a marca de "não lida". Rode `scripts/testeTeams.ts` lá antes de usar.

## Reuniões do Teams

Há dois modos. Os dois salvam a transcrição a cada fala, aceitam perguntas durante a reunião e geram o resumo no fim (decisões, pendências com responsável e prazo, pontos em aberto).

| | Participante | Áudio do PC |
|---|---|---|
| Como | Entra pelo link, como convidado visível | A pessoa entra com o próprio Teams; o aplicativo ouve o som do computador |
| Responde em voz alta para todos | Sim | Não; responde só para a pessoa |
| Depende de alguém admitir | Sim, em geral | Não |
| Custo | Cerca de US$ 3 por hora | Só a transcrição, menos de US$ 1 por hora |

### Participante: por que é rápido
Se o agente lê a legenda do Teams para depois responder, um nome transcrito errado impede a ativação. Aqui **não há legenda no caminho**: o som da chamada vai direto para o GPT-Live por WebSocket, e a voz dele volta como microfone. O modelo ouve "Apollo", "Polo" ou "Paulo" e entende pelo contexto. Em uma reunião real, os pedidos com o nome ouvido como "Paulo" foram atendidos.

`naPagina()` faz a ligação, antes de o Teams carregar:
- troca `getUserMedia` por uma faixa de áudio alimentada pela voz do GPT-Live;
- acrescenta um ouvinte em `RTCPeerConnection` para receber o som dos participantes;
- passa o áudio pela ponte do Playwright (`exposeBinding`). A página do Teams não se conecta a nada nosso, então a política de segurança dela não interfere.

O que custou a descobrir (testado em dezembro de 2026, em `teams.live.com`):
1. **Não abra a tela "Continuar neste navegador".** Ela pede para abrir o aplicativo do Teams, e esse aviso do navegador engole todos os cliques seguintes sem dar erro. O endereço da reunião na web vem no parâmetro `url` do redirecionamento: vá direto a ele.
2. O nome não aceita parênteses, só letras, números, espaços e `- ' . _ @`.
3. **Se a câmera falhar, o botão de entrar não funciona.** Entregue uma imagem: aqui, o logo com "assistente de IA".
4. Na sala de espera o botão "Ingressar agora" continua na tela. Reconheça o texto "permitirá sua entrada".
5. "Ativar mudo" **silencia**; "Desativar mudo" abre o microfone.
6. **Transcreva com o texto que o próprio GPT-Live devolve** (`session.input_transcript.delta`), sem pagar outro modelo. Com som ruim, ele errou 9 de 46 palavras; os modelos de transcrição erraram de 39 a 46 e chegaram a escrever em outros idiomas.
7. A página do Teams trava por instantes (medimos 0,16 s). Sem uma reserva de áudio maior do que isso, a voz engasga. A reserva começa em 0,14 s e cresce se faltar som.
8. `session.instructions.append` no meio da fala interrompe a frase. Espere ele ficar quieto.
9. Com só uma pessoa na sala, ele conversa sem exigir o nome; com mais gente, volta a esperar ser chamado. A contagem vem do botão Pessoas.

Medido: 11 a 13 s do link até a sala de espera; quase tudo é o Teams carregando. O navegador é aberto antes, quando a pessoa clica no botão. As respostas simples começaram em 1,2 a 2 s na simulação; as que pesquisam na web levaram 10 a 25 s na reunião real.

### Interrupção
O GPT-Live não tem comando para calar. `interrupcao.ts` corta o som quando há 280 ms de voz por cima, acima do ruído do ambiente, avisa a página para descartar o que já estava na fila e ignora o resto daquela frase. Na simulação, quem ouve notou o silêncio entre 0,55 e 0,77 s, contra 1,63 s sem o corte (poucas medições). Se ele parar com ruído do ambiente, aumente `limiar` em `vozLive.ts`.

### Quem pode pedir o quê
Todos na reunião falam com ele, e **a voz não prova quem falou**. As travas estão no código:
- **E-mail e agenda são só os do dono.** O dono vê na própria tela o pedido ouvido e o conteúdo, e nada é dito nem enviado ao modelo antes do clique em "Pode falar".
- Pergunta sobre a agenda ou os e-mails de outra pessoa é recusada.
- E-mail ditado na reunião, inclusive com o resumo, só sai com o clique em Enviar.
- "Apolo, pode sair da reunião" faz ele se despedir, sair e gerar o resumo.
- Sites: abrem no computador do dono, em um navegador sem os logins dele, com as confirmações de sempre.
- `REUNIAO_EMAIL=0` e `REUNIAO_SITES=0` retiram esses recursos só das reuniões.

### Limites e regras
- O organizador ou a empresa podem **bloquear convidados anônimos e robôs**, exigir login ou CAPTCHA. O código para e avisa. Não contorne: peça à TI ou ao organizador para liberar, ou use o áudio do PC.
- O agente se identifica no nome, na imagem e na apresentação. Mantenha assim: gravar ou transcrever sem avisar pode ser ilegal ou contra a política da empresa.
- O áudio vai para a OpenAI. Em empresa, isso precisa de autorização.
- A transcrição não separa os participantes por nome.
- Só foi testado em uma reunião pessoal, com uma pessoa. **O Teams corporativo ainda não foi testado** e a tela dele pode ser diferente: ajuste os seletores em `S`.
- Ele sai se todos saírem, após 10 minutos sem ninguém falar ou em 3 horas (`REUNIAO_MAX_HORAS`).

### Áudio do PC
Funciona no Electron: `setDisplayMediaRequestHandler` com `audio: "loopback"` entrega o som do sistema. Só é liberado para o logo flutuante e depois do aviso "Já avisei, começar". O microfone é captado **mesmo com o Teams no mudo**, por isso é opcional. Sem fone, ele também ouve os participantes; `ehEco` descarta a repetição.

## Logo flutuante (só exemplo)

É o visual do Apolo. **Não leve para um agente que já tem o seu.** Fica aqui para mostrar como uma interface usa o motor.

Fica sempre visível, no canto da tela. Clique abre os atalhos; arrastar move. `Ctrl+Alt+F` fala, `Ctrl+Alt+P` pergunta por texto e `Ctrl+Alt+G` transcreve a reunião. Se outro programa já usa um atalho, o painel avisa.

- `setContentProtection(true)` esconde o logo quando a tela é compartilhada: respostas e e-mails não aparecem para os outros.
- Fechar o painel completo só o esconde. Para encerrar, use Sair no logo.
- A página só recebe funções fixas pela ponte (`contextIsolation`, `sandbox`), e o processo principal confere quem chamou.

## Caminhos sem Graph: comparação e Teams

Rode `scripts/diagnosticoOutlookTeams.ps1` em cada tipo de computador: ele só lê e diz qual caminho existe. Escolha o caminho por computador, nesta ordem:

1. **Outlook clássico com conta configurada:** automação nativa (COM) para e-mail e agenda, sem abrir telas. O novo Outlook não tem COM. Os dois podem conviver no mesmo computador.
2. **Novo Outlook aberto e logado:** ler pela interface de acessibilidade do Windows (UI Automation), sem mouse. Alcança os e-mails carregados na lista e a agenda.
3. **Sem nenhum dos dois:** fluxo do Power Automate, se a TI liberar.
4. **Último recurso:** uma sessão web oculta, aberta e logada uma vez e reaproveitada. Nunca abra o navegador do zero a cada ação.

- **Teams, ler e enviar:** veja "Chat do Teams".
- **Teams, enviar sem o programa aberto:** fluxo com o gatilho "When a Teams webhook request is received". Os conectores antigos do Office 365 foram desligados em maio de 2026. Confirme a licença.
- **Teams, reuniões:** veja "Reuniões do Teams".
- A API local do Teams (porta 8124) foi descontinuada em 30 de junho de 2026.

Medido em um PC com Windows 11 (um envio por caminho, de uma conta pessoal Hotmail para ela mesma):

| Operação | Tempo mediano |
|---|---|
| Clássico, COM: listar 50 mensagens | 4 ms |
| Clássico, COM: ler o corpo de 10 | 26 ms |
| Clássico, COM: procurar por assunto em 305 | 5 ms |
| Clássico, COM: salvar um rascunho | 13 ms |
| Clássico: abrir o programa do zero | 5,7 s, uma vez |
| Clássico, COM: montar e enviar | 0,28 s |
| Novo Outlook: abrir a mensagem já preenchida | 1,5 s |
| Novo Outlook, UI Automation: acionar Enviar | 0,04 s |
| Novo Outlook, UI Automation: ler as 11 mensagens da tela | 40 a 55 ms |
| Novo Outlook: buscar na lista, com a janela minimizada | 0,5 a 0,6 s |
| Novo Outlook: abrir e ler um e-mail | 1,3 a 2 s |
| Novo Outlook: agenda de hoje | 2,3 a 2,5 s |
| Novo Outlook: agenda de 7, 14 e 31 dias | 2,4 a 3,4 s, 3,2 s e 4,4 s |
| Teams, UI Automation: listar conversas | 0,11 a 0,18 s |
| Teams, UI Automation: ler uma conversa aberta | 0,18 a 0,3 s |
| Teams minimizado: listar ou ler (volta a minimizar) | 0,6 a 0,7 s |
| Teams: escrever e conferir até 100 letras | 1,4 a 1,9 s |
| Teams: escrever e conferir de 440 a 900 letras | 3,9 a 6,4 s |

Os tempos do clássico são de um arquivo local com mensagens de teste; uma caixa corporativa grande pode ser mais lenta.

Cuidados descobertos nos testes:
- **UI Automation:** a primeira leitura vem quase vazia, porque ela liga a acessibilidade da janela. Leia de novo após cerca de 0,7 s. Funciona atrás de outras janelas. O novo Outlook **minimizado devolve zero itens**: `outlook.ps1` mostra a janela por um instante, sem tomar o foco, lê e minimiza de novo. Depende do idioma e do layout, que mudam com atualizações.
- **COM:** `GetTable()` lista muito mais rápido do que percorrer `Items`. Um e-mail novo salvo vai para Rascunhos, mesmo criado com `Items.Add` em outra pasta. Confira `Session.CurrentProfileName` e a conta antes de agir.
- **COM, enviar:** crie a mensagem com `Items.Add(0)` nos Rascunhos da **própria conta**, preencha, use `Recipients.ResolveAll()` e `Send()`. Definir `SendUsingAccount` pelo PowerShell falhou. Depois de adicionar uma conta, `Session.Accounts` só a mostrou após reiniciar o Outlook.
- **Novo Outlook, enviar:** abra `mailto:` com `Launcher.LaunchUriAsync` e `TargetApplicationPackageFamilyName` do pacote `Microsoft.OutlookForWindows`, para não cair em outro programa. Abre uma janela visível. Antes de acionar "Enviar", confira pela UI Automation o remetente, o único destinatário, o assunto e o texto.
- **Confirme o envio** procurando a mensagem em Enviados, não pelo retorno do clique.
- **Não confie no relógio do PC** para saber se a mensagem saiu: compare com o que já havia em Enviados.
- `OUTLOOK.EXE /PIM Nome` cria um perfil sem conta para testes. Ele também pode criar um perfil "Outlook" e torná-lo padrão.

## Executável

### Electron

`npm run electron` abre; `npm run electron:empacotar` gera `dist-electron/MultiSessoes-win32-x64` (cerca de 410 MB). `npm run teste:electron` testa o pacote. Testado no Windows com Electron 45.

- O servidor roda no processo principal. O `node:sqlite` depende do Node embutido; confira `process.versions.node`.
- A página é carregada por `http://localhost:PORTA`, não por `file://`, que a checagem de origem recusa. A porta é fixa (47310) para o modelo local não ser guardado de novo a cada abertura.
- `setPermissionRequestHandler` libera só o microfone e só para a própria origem. A câmera é negada.
- `backgroundThrottling: false` mantém o stand-by com a janela minimizada; `autoplayPolicy` permite falar sem clique.
- `playwright-core` fica fora do bundle e é copiado para `node_modules` do aplicativo.
- Ao fechar, encerre a voz e os navegadores antes de sair.

### Node SEA

Testado no Windows com Node 26: `npm run empacotar` gera um `.exe` que não exige Node instalado. Distribua a pasta `dist/node_modules` junto; sem ela, só a navegação falha.


| Problema | Solução usada |
|---|---|
| `import.meta.url` fica vazio no pacote CommonJS | Só usar fora do executável (`ambiente.ts`) |
| `index.html` e `microfone.js` não existem no disco | Embutir como *assets* e ler com `getRawAsset` |
| Pasta do programa pode ser só leitura | Gravar em `%LOCALAPPDATA%` |
| O Node executa `.ts`, mas o empacotador não | Compilar com esbuild antes |
| `bufferutil` e `utf-8-validate` ausentes | São opcionais do `ws`; marcar como externos |

O SEA gerado abre um servidor e a pessoa acessa pelo navegador. Ele não abre a página sozinho e não é assinado, então o Windows pode exibir um alerta.

## Segurança e custo

- **Nunca embuta a chave da API no executável**: qualquer pessoa consegue extraí-la. Leia do ambiente ou do cofre do sistema. Se for distribuir para outras pessoas, use um servidor seu que guarde a chave.
- Mantenha o servidor em `127.0.0.1` e a checagem de `Origin` e `Host`. Sem ela, qualquer site aberto poderia dar ordens ao agente.
- A voz custa US$ 0,05 por minuto de conversa aberta, mesmo em silêncio (dezembro de 2026). Mantenha o encerramento por silêncio (60 s, ou 20 s quando ativada pelo nome), o tempo máximo (10 min) e o encerramento quando a página fecha.
- Durante a conversa, o áudio vai para a OpenAI. Avise o usuário e confirme se a empresa permite.

## Configuração

| Variável | Padrão |
|---|---|
| `OPENAI_API_KEY` | obrigatória com `--openai` |
| `IA_PROVEDOR` | `openai`; com `bridge`, use as variáveis da skill `bridge-bradesco` |
| `PORTA` | 4310 |
| `SIMULTANEAS` | 3 |
| `MODELO` | `gpt-6-luna` |
| `MODELO_VOZ` | `gpt-live-1` |
| `VOZ_SILENCIO_SEGUNDOS`, `VOZ_MAX_SEGUNDOS` | 60 (20 se ativada pelo nome), 600 |
| `VOZ_INTERROMPER` | `0` desliga o corte quando alguém fala por cima |
| `NOME_REUNIAO` | `Apolo - assistente de IA` |
| `MODELO_TRANSCRICAO` | `gpt-4o-transcribe`, só no modo "áudio do PC"; o `gpt-4o-mini-transcribe` errou mais (11 contra 6 em 124 palavras) |
| `REUNIAO_EMAIL`, `REUNIAO_TEAMS`, `REUNIAO_SITES` | `0` tira o recurso só das reuniões |
| `REUNIAO_MAX_HORAS` | 3 |
| `EMAIL_VIA` | `auto`; ou `classico`, `novo`, `desligado` |
| `EMAIL_ENSAIO` | `1` prepara e confirma, mas não envia |
| `TEAMS`, `TEAMS_ENSAIO` | `TEAMS=desligado` remove o chat; `TEAMS_ENSAIO=1` escreve e apaga, sem enviar |
| `PRIORIDADE` | Fila prioritária nos pedidos por texto e sites: 0,7 s contra 2,2 s por chamada, mais cara. `0` desliga |
| `FONTES` | `desligado` tira as fontes diretas e volta tudo para a busca na web |
| `ADIANTAR` | `0` desliga a leitura antecipada de e-mail, agenda e Teams |
| `VOZ_AGILIDADE` | vazio; `low`, `medium` ou `high` |
| `NAVEGADORES` | 2 tarefas em sites ao mesmo tempo |
| `MODELO_NAVEGADOR` | igual a `MODELO` |
| `LIMITE_CHAMADAS` | 500 por execução, somando pedidos digitados e navegação |
| `PASTA_DADOS` | `dados/`, ou `%LOCALAPPDATA%\multi-sessoes` no executável |

## Pronto quando

- [ ] A interface, o design e o bonequinho estão iguais aos de antes, conferidos por comparação dos arquivos e por imagem da tela.
- [ ] `node scripts/testeMotor.mjs` termina com "Tudo certo".
- [ ] Os testes passam e duas sessões do agente rodam juntas sem misturar histórico, abas ou arquivos.
- [ ] Cancelar interrompe o trabalho de verdade.
- [ ] `npm run teste:voz` entende a fala, executa as tarefas e responde. Referência: começou a responder entre 0,9 e 1,8 s, inclusive com um site em andamento.
- [ ] Um site abre nos dois modos, a conversa continua enquanto isso e negar a confirmação impede o envio.
- [ ] O teste de velocidade rodou no computador de destino, sem etapa em `FALHOU`.
- [ ] "Quanto está a ação da Petrobras?" e "qual foi o lucro do Itaú no trimestre?" voltam em até 3 s, com o nome certo da empresa.
- [ ] As regras da reunião foram repetidas depois das fontes diretas: `node scripts/testeParticipante.ts --regras`, também com `--interromper` e `--site`.
- [ ] O nome ativa com as vozes reais, a conversa comum não ativa e a despedida volta ao stand-by.
- [ ] Com `EMAIL_ENSAIO=1`, o e-mail é preparado nos dois Outlooks; recusar impede o envio.
- [ ] Com `TEAMS_ENSAIO=1`, a mensagem é escrita na conversa certa e apagada; recusar impede o envio.
- [ ] Na reunião, ele entra pelo link, fica calado até ser chamado, para ao ser interrompido e recusa a agenda de terceiros.
- [ ] Sem o clique em "Pode falar", nenhum e-mail, compromisso ou mensagem é dito na reunião.
- [ ] Funciona com microfone real, inclusive interrompendo a resposta.
- [ ] O executável funciona fora da pasta do projeto, em um PC sem Node.
- [ ] Uma conexão com outra `Origin` é recusada.
- [ ] A chave não aparece no executável, nos logs nem na página.

## Se algo falhar

| Sintoma | Causa provável |
|---|---|
| "Os créditos da OpenAI acabaram" | Recarregue no Billing da plataforma. Bolsa, e-mail e o resto também param, porque é o modelo que entende o pedido |
| "O microfone está bloqueado" | Permissão negada, ou painel embutido. Abra no Chrome ou no Edge |
| O WebSocket local responde 401 | A página foi aberta por outro endereço ou porta |
| Ele responde à própria voz | Eco: use fone e mantenha `echoCancellation` |
| Diz "já vejo" e não volta | Faltou enviar algum resultado ou o `response.create` |
| O nome ativa sozinho | Troque por um nome mais incomum ou aumente `FIRMEZA` em `index.html` |
| O nome não ativa | Fale pausado; confira o microfone; teste outro nome |
| "Ativar pelo nome" não aparece | Falta `npm run preparar` antes de abrir ou empacotar |
| Inventa hora ou dados | Reforce em `INSTRUCOES` que ele deve pedir ao backend |
| Não passa da tela de entrada do Teams | Mudou um botão ou texto: confira `S` e `ESPERA` em `participante.ts` |
| "O Teams não veio para a frente" | Outro programa segurou o foco: tente de novo sem usar o teclado |
| Não acha a conversa no Teams | Ela não está carregada na lista: abra-a uma vez no Teams |
| Entrou, mas ninguém o ouve | Está no mudo: confira o texto do botão do microfone |
| Para de falar sozinho | Ruído ou eco: aumente `limiar` em `vozLive.ts` |
| Voz acelerada ou grave demais | O `AudioContext` não está em 24 kHz |
