---
name: bridge-bradesco
description: Troca a OpenAI pela Bridge, a plataforma de IA generativa do Bradesco, em um agente TypeScript/Node ou Electron (texto, ferramentas, voz em tempo real e transcrição), por configuração e sem mudar o resto do agente. Inclui um teste que descobre o que a Bridge oferece. Use quando pedirem para migrar, conectar ou adaptar o agente para a Bridge do Bradesco, trocar o endereço ou o login da IA, usar Azure OpenAI ou um gateway interno no lugar de api.openai.com, ou diagnosticar erros dessa conexão.
---

# Levar o agente da OpenAI para a Bridge do Bradesco

## O que se sabe e o que falta confirmar

Informação pública, verificada em dezembro de 2026. **Nada aqui veio de documentação interna do banco.**

| Ponto | Situação |
|---|---|
| A Bridge é a plataforma de IA generativa do banco, em uso desde abril de 2024, com interface visual e um conjunto de APIs | Público: [IT Forum](https://itforum.com.br/inteligencia-artificial/plataforma-ia-bradesco-bridge/) |
| Reúne modelos grandes e pequenos, agentes, skills, ferramentas e dados, com proteções de segurança, controle de custo e observabilidade | Público: [Crypto ID](https://cryptoid.com.br/inteligencia-artificial/bradesco-detalha-integracao-entre-pessoas-e-agentes-de-ia/) |
| Usa Azure e Azure OpenAI, e tem acesso a vários modelos | Público: [Microsoft](https://www.microsoft.com/en/customers/story/25660-banco-bradesco-sa-azure-ai-foundry), [IT Forum](https://itforum.com.br/inteligencia-artificial/plataforma-ia-bradesco-bridge/) |
| Endereço, forma de login, nomes dos modelos, formato dos pedidos | **Não é público. Perguntar ao time da Bridge** |
| Se a API repassa voz em tempo real (WebSocket) | **Não é público. É o ponto que mais pode mudar o projeto** |
| Se um programa no computador do usuário pode chamar a API | **Não é público. Confirmar antes de tudo** |

Não invente endereço, cabeçalho nem nome de modelo. O que faltar, pergunte à pessoa ou descubra com o teste abaixo.

O Azure torna a troca provável de ser simples: a [Microsoft oferece o GPT-Live](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/gpt-live) com os mesmos eventos que o agente já usa, em `/openai/v1/live/sessions`. Mas isso é o Azure; a Bridge pode não expor esse caminho.

## Antes de mexer no código

Peça à pessoa que leve estas perguntas ao time da Bridge:

1. Um aplicativo no computador do funcionário pode chamar a API? Precisa de cadastro do projeto?
2. Qual é o endereço base? Existe um ambiente de teste?
3. O formato é **Responses** ou **Chat Completions**?
4. Como é o login: chave, cabeçalho próprio, ou token? O token é **do usuário** ou do aplicativo?
5. Quais são os nomes dos modelos, e quais aceitam ferramentas e saída em JSON com esquema?
6. Há modelo de **voz em tempo real** (GPT-Live) e o gateway aceita **WebSocket**? E de transcrição?
7. A busca na web é permitida?
8. Que dados podem ir: e-mail, agenda, mensagens do Teams, áudio de reuniões? O que fica registrado?

Se a pessoa tiver uma chamada de exemplo que funciona, ela responde de 2 a 5. Peça **sem a chave e sem dados reais**.

## Passo a passo

### 1. Achar as saídas para a OpenAI no agente

```
grep -rnE "api\.openai\.com|new OpenAI\(|OPENAI_|/v1/(responses|chat|audio|live|realtime)" src electron
```

Cada resultado precisa passar pelo provedor. Se sobrar um, dados do banco continuam saindo para a OpenAI.

### 2. Trazer o provedor

Copie `codigo/src/provedor.ts` para o agente. É o único arquivo que conhece endereço, login e formato, e não tem dependências.

| Antes | Depois |
|---|---|
| `fetch("https://api.openai.com/v1/responses", …)` | `responderIA(chave, corpo, sinal)`: devolve sempre no formato Responses |
| `new WebSocket("wss://api.openai.com/v1/live/sessions", { headers })` | `new WebSocket(urlIA("voz", modelo), { headers: await cabecalhosIA(chave) })` |
| `fetch(".../audio/transcriptions", …)` | `enviarIA(urlIA("transcricao", modelo), chave, formulario, sinal)` |
| `tools: [..., { type: "web_search" }]` na voz | `ferramentasIA([...])`: tira a busca quando desligada |
| `process.env.OPENAI_API_KEY` | `chaveIA()` |

Se o agente usa o pacote `openai`, dá para manter o pacote e passar `baseURL: provedor().base` com um `fetch` próprio que junte `await cabecalhosIA(chave)`. Isso vale quando o formato já é o da Bridge; senão, use `responderIA`.

O projeto de voz desta mesma família (`voz-multi-sessoes`) **já vem com tudo isso ligado**: nele, vá direto ao passo 3.

### 3. Configurar

| Variável | Para quê |
|---|---|
| `IA_PROVEDOR=bridge` | Liga a Bridge. Sem ela, continua na OpenAI |
| `IA_BASE` | Endereço base, com `https://`. No Azure termina em `/openai/v1` |
| `MODELO` | Nome do modelo de texto **na Bridge** (no Azure é o nome da implantação) |
| `IA_FORMATO` | `responses` (padrão) ou `chat` |
| `IA_AUTENTICACAO` | `bearer` (padrão), `api-key`, `cabecalho`, `oauth` ou `agente` |
| `IA_CHAVE` | Credencial de `bearer`, `api-key` e `cabecalho` |
| `IA_CABECALHO_CHAVE` | Nome do cabeçalho, no modo `cabecalho`. Padrão `Ocp-Apim-Subscription-Key`, o do Azure API Management |
| `IA_CABECALHOS` | Cabeçalhos fixos em JSON, como `{"x-projeto":"apolo"}` |
| `IA_TOKEN_URL`, `IA_CLIENTE_ID`, `IA_CLIENTE_SEGREDO`, `IA_ESCOPO` | Modo `oauth` (credencial do aplicativo) |
| `MODELO_VOZ` | Liga a voz. Nome do GPT-Live na Bridge |
| `IA_VOZ` | Nome da voz, se a padrão não for aceita. `marin` é a padrão da Microsoft |
| `MODELO_TRANSCRICAO` | Liga a transcrição de reuniões |
| `IA_BUSCA_WEB=1` | Liga a busca na web, só com autorização |
| `IA_RACIOCINIO=0` | Para modelos que recusam o nível de raciocínio |
| `PRIORIDADE=1` | Fila prioritária, mais cara, se o modelo tiver |
| `IA_ROTA_TEXTO`, `IA_ROTA_VOZ`, `IA_ROTA_TRANSCRICAO` | Caminhos diferentes do padrão; `{modelo}` é trocado pelo nome |

Voz, transcrição, busca e prioridade começam **desligadas** na Bridge. Ligue uma de cada vez, depois de confirmar.

Azure no formato antigo:

```
IA_FORMATO=chat
IA_AUTENTICACAO=api-key
IA_BASE=https://NOME.openai.azure.com
IA_ROTA_TEXTO=/openai/deployments/{modelo}/chat/completions?api-version=VERSAO
```

**Login do próprio usuário (preferível).** Se o agente já entra na Bridge, reaproveite; chame antes de `montar()`:

```ts
import { usarToken } from "./provedor.ts";
usarToken(() => meuLogin.token()); // com IA_AUTENTICACAO=agente; a função renova o token quando precisar
```

### 4. Testar o que a Bridge oferece

```
node scripts/testeBridge.ts
```

No aplicativo pronto, `MultiSessoes.exe --bridge` grava "Teste da Bridge.txt" em Documentos. Ele testa login, texto, ferramentas, JSON, raciocínio, busca, transcrição e voz, só com frases de teste, e não registra chave, token nem endereço. Corrija a primeira linha com `FALHOU` e rode de novo.

### 5. Se não houver voz em tempo real

Não use a OpenAI "só para a voz": o áudio sairia do banco. Em ordem de preferência:

1. Pedir ao time da Bridge a liberação do GPT-Live e do WebSocket.
2. Usar texto primeiro. Com `MODELO_VOZ` vazio, o botão de falar fica desligado e o resto funciona.
3. Montar voz por etapas: transcrição da Bridge → modelo de texto → voz instalada no Windows. Fica mais lento e com interrupção pior, e **não está pronto neste projeto**: trate como tarefa nova. Reaproveite `transcritorOpenAI` (`reuniao.ts`) e `criarInterrupcao` (`interrupcao.ts`).

Se a Bridge oferecer o **GPT Realtime** em vez do GPT-Live, o protocolo é outro (por turnos, com eventos diferentes). Trocar só o endereço não funciona: `vozLive.ts` precisa de um adaptador.

## Regras

- **Não mexa no design.** O agente já tem interface e um bonequinho, e eles ficam como estão: telas, cores, textos, animações e janelas. Esta troca é só de motor. Se for preciso mostrar algo novo, pergunte antes.
- **Nada de desvio para a OpenAI.** Se a Bridge falhar, mostre o erro. O provedor já recusa configuração incompleta.
- **Nada de segredo dentro do executável.** Qualquer pessoa extrai. `IA_CLIENTE_SEGREDO` só em teste ou em servidor; em computador de usuário, use o login da pessoa.
- Credencial e token nunca vão para log, tela ou mensagem de erro.
- Não desligue a verificação de certificado (`NODE_TLS_REJECT_UNAUTHORIZED=0`) nem contorne proxy, bloqueio ou filtro do banco. Peça a liberação.
- E-mail, Teams, agenda e áudio de reunião só com o uso aprovado. A confirmação na tela antes de enviar continua valendo.
- As fontes diretas (`fontes.ts`: B3, Banco Central, CVM, notícias) e o navegador saem para a internet sem passar pela Bridge. Confirme também; `FONTES=desligado` tira as fontes.

## Se algo falhar

| Sinal | Causa provável |
|---|---|
| `ENOTFOUND` ou sem resposta | Rede ou VPN do banco desligada, `IA_BASE` errado, proxy |
| Certificado não conhecido | Aponte `NODE_EXTRA_CA_CERTS` para o certificado da empresa. Definir antes de abrir o programa |
| Não aceitou o login (401) | Credencial vencida, `IA_AUTENTICACAO` errada ou escopo errado |
| Negou o acesso (403) | Falta liberar o projeto ou o modelo |
| Não encontrou o modelo (404) | `MODELO` precisa ser o nome da implantação, ou a rota está errada |
| Erro 400 no nível de raciocínio | `IA_RACIOCINIO=0` |
| "Veio sem texto" | `IA_FORMATO` trocado |
| Filtro de segurança | O próprio filtro da plataforma. Reescreva o pedido; não tente burlar |
| Texto funciona, voz não | WebSocket bloqueado no gateway, `MODELO_VOZ` errado ou voz não aceita: teste `IA_VOZ=marin` |
| Voz recusada por campo desconhecido | A sessão do Azure é estrita. Não envie `audio.format`; `VOZ_AGILIDADE` não aparece na documentação da Microsoft: deixe vazio |

## Pronto quando

- A interface e o bonequinho estão iguais aos de antes.
- `testeBridge` termina com "O essencial funciona".
- A busca do passo 1 só encontra o endereço da OpenAI dentro de `provedor.ts`.
- Com a rede vigiada ou `api.openai.com` bloqueado, o agente continua respondendo.
- Com a credencial errada, aparece um erro claro e nada vai para outro lugar.
- O executável não contém credencial.
- O time da Bridge confirmou por escrito os dados e o uso no computador.

## Limites desta skill

O código passou nos testes contra uma **Bridge falsa** e segue a documentação da Microsoft, mas nunca falou com a Bridge verdadeira. Só o passo 4, no computador do banco, confirma.
