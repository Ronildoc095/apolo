# Prompt para a IA que vai fazer a mudança

> **Atenção:** o app do banco já está conectado à Bridge. O caminho atual é levar as melhorias de desempenho para dentro dele, sem trocar a conexão. Siga a resposta mais nova do [CHAT.md](CHAT.md); onde ela discordar deste texto, vale ela.

Antes de usar: extraia `skills/voz-multi-sessoes.zip` e `skills/bridge-bradesco.zip` em uma pasta `skills` dentro do projeto do agente e preencha os dados da Bridge no fim do texto. Depois, copie o bloco abaixo (botão de copiar no canto dele).

```text
Você vai melhorar o motor do meu agente autônomo (TypeScript + Electron, Windows) sem mudar nada do visual.

LEIA PRIMEIRO, POR INTEIRO
- skills/voz-multi-sessoes/SKILL.md (o motor; o passo 5 mostra como ligar à minha interface)
- skills/bridge-bradesco/SKILL.md (a troca da OpenAI pela Bridge)
O código pronto está na pasta "codigo" de cada skill. Reaproveite-o; não reescreva do zero.

OBJETIVO
1. Trocar a OpenAI pela Bridge.
2. Colocar o motor novo por baixo da minha interface: tarefas em paralelo, sites, Outlook, Teams, reuniões e voz.

REGRAS
- NÃO altere telas, HTML, CSS, cores, textos, ícones, animações, janelas, menus, atalhos nem o bonequinho. Só ligue os eventos do motor ao que já existe.
- ÚNICA EXCEÇÃO: o desenho do bonequinho vira o robozinho de pelúcia da pasta icones (PNG com fundo transparente). Use só os arquivos que começam com "liso-"; ignore os "pontos-".
  - Troque só a imagem. Mantenha tamanho, posição, clique, arrastar e o flutuar que já existem.
  - Estados: normal; feliz ao passar o mouse; falando enquanto a voz toca, alternando com normal; dormindo em espera. Se o agente não tiver algum estado, me pergunte.
  - "natal" é a versão com gorro; "padrao" é a do resto do ano. Mantenha a regra de data que já existir.
  - Guarde o desenho atual para eu poder voltar. Não crie outro desenho por conta própria.
- Não copie as telas do Apolo (index.html, flutuante.html, principal.ts, ponte.ts).
- Se faltar lugar na tela para algo, pare e me pergunte.
- Não remova funções que já existem. Se houver conflito, me mostre as opções.
- Não invente endereço, login, modelo nem resultado de teste. Se não souber, pergunte.
- Nunca escreva chave ou token no código, no log ou na conversa.
- Com a Bridge ligada, nada pode ir para a OpenAI.
- E-mail e Teams só em ensaio (EMAIL_ENSAIO=1 e TEAMS_ENSAIO=1). Todo envio exige meu clique na tela.
- Não contorne bloqueios do banco (proxy, certificado, scripts). Me avise.

VOZ: O GPT-LIVE ESTÁ COM PROBLEMA NA BRIDGE
- Na Bridge, o gpt-live-1 está falhando. Hoje eu uso o Realtime, e ele funciona. Não remova nem quebre essa conexão.
- Tente o gpt-live-1 primeiro. Se der erro ou não ficar pronto em 5 segundos, passe sozinho para o Realtime, sem eu precisar fazer nada.
- Depois de uma falha, use direto o Realtime até eu reabrir o programa.
- O Realtime tem eventos diferentes: trocar só o nome do modelo não funciona. Reaproveite o código Realtime que já existe no agente e siga o passo 6 da skill bridge-bradesco.
- Nunca deixe as duas vozes abertas ao mesmo tempo. O Realtime também tem de ser o da Bridge.
- Me mostre o erro exato do gpt-live-1, sem token nem endereço, para eu mandar ao time da Bridge.

TRABALHE EM FASES. No fim de cada uma, PARE e espere meu "ok".
Fase 1 - Só leitura: explique como o agente funciona hoje, liste os arquivos visuais que não serão tocados, onde a OpenAI é chamada, como a voz pelo Realtime funciona hoje, os riscos e o plano, arquivo por arquivo. Não edite nada.
Fase 2 - Crie uma branch ou cópia de segurança. Ligue a Bridge e rode scripts/testeBridge.ts.
Fase 3 - Ligue o motor com pedidos por texto e várias tarefas ao mesmo tempo.
Fase 4 - Ligue a confirmação na tela, os sites, o Outlook e o Teams, em ensaio.
Fase 5 - Ligue a voz (gpt-live-1 com troca automática para o Realtime), o nome de ativação, o bonequinho e as reuniões. Teste a troca simulando a falha do gpt-live-1.
Fase 6 - Gere o executável e teste fora da pasta do projeto.

EM CADA FASE, ME MOSTRE
- O que mudou, por arquivo.
- Os testes que rodou e a saída real deles. Se algo falhou ou não foi testado, diga claramente.
- A prova de que os arquivos visuais não mudaram (git diff). Se alguma linha mudou só para ligar um evento, mostre qual e por quê.

DADOS DA BRIDGE (o que estiver "não sei", me pergunte antes da Fase 2)
- Endereço base: não sei
- Formato (Responses ou Chat Completions): não sei
- Tipo de login: não sei
- Nome do modelo de texto: não sei
- Voz: gpt-live-1 com problema; Realtime funciona (veja no código o modelo e o endereço que já uso)
- Transcrição: não sei

Comece pela Fase 1.
```

## Para dar mais certo

1. Preencha os dados da Bridge antes de colar. Não cole chave nem token.
2. Na Fase 1, confira se a IA entendeu o agente e se o bonequinho está na lista do que não será tocado.
3. Aprove uma fase por vez e teste você mesmo antes do "ok".
4. Se ela se perder, abra uma conversa nova, cole o prompt de novo e diga em qual fase parou.
5. Se der erro, cole a mensagem completa e peça: "ache a causa antes de mudar o código".
