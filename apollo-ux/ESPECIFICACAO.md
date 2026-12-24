# Apollo: especificação da nova UX e UI

Documento para a IA que vai aplicar o layout no sistema. O produto antes se chamava **Bits**; na interface, agora é **Apollo**.

## A regra principal: cópia exata

O layout está aprovado. O aplicativo deve ficar **igual ao `prototipo.html`**: mesma posição, tamanho, cor, fonte, texto, ícone, animação e fluxo. Não é inspiração, e nada deve ser "melhorado".

Se houver dúvida, siga nesta ordem: o que este documento manda não mudar; o `prototipo.html`; `FLUXO.md`; o resto deste documento.

| Preciso de… | Está em |
|---|---|
| Marcação e estilos com as partes repetidas e condicionais | `<template id="tela">`, dentro de `prototipo.html` |
| HTML final de uma tela | `estados/NOME.html` |
| Comportamento | classe `Component`, em `prototipo.html`, e `FLUXO.md` |
| x, y, largura, altura, fonte e cor de cada elemento | `medidas/NOME.json`; blocos principais em `medidas/BLOCOS.md` |
| Fonte, animações, foco e campos | `estilo.css` e `fonte/` |
| Imagem | `telas/NOME.png` (1440 × 940, em dobro de resolução) e `telas/1366/NOME.png` |

Para abrir o protótipo direto em uma tela, use `prototipo.html?inicio=` com o valor que está em `conferir/telas.json`.

### Como copiar

1. Copie a estrutura e os valores de estilo como estão, inclusive degradês, sombras, espaçamentos e raios. Pode passar estilos para classes, desde que o valor calculado seja o mesmo.
2. **Posicione com o flex e o grid do protótipo, não com x e y fixos.** As medidas servem para conferir. Com posição fixa, o layout quebra ao mudar o tamanho da janela.
3. Copie os desenhos SVG como estão, inclusive o robô e a órbita da home. IDs de degradê (`bd`, `ht`, `fc`, `missao`) não podem se repetir com desenhos diferentes na mesma página.
4. Copie os textos da interface letra por letra. Só mudam os dados: nomes, números, datas, mensagens.
5. Não acrescente biblioteca de componentes, sombra, borda, ícone, dica ou texto que não esteja no protótipo.
6. **Não leve para o sistema** o mini-runtime (`walk`, `draw`, `DCLogic`), os dados de exemplo, as respostas simuladas nem os tempos de espera fictícios. Em seu lugar entram as funções reais que o aplicativo já tem.
7. A tela não pode perder o foco, o texto digitado nem a rolagem quando os dados atualizam.

### Electron

- **Fonte:** inclua `fonte/Figtree.woff2` no pacote do aplicativo e carregue por caminho local. Sem ela, todas as larguras mudam. Nada vem da internet.
- **Medidas:** todas em px de CSS, com zoom de 100%. A altura útil é a da página, sem a barra de título do Windows. Mantenha a moldura e os botões de janela que o aplicativo usa hoje.
- **Altura:** o bloco principal ocupa `min-height: 100vh`. O `940px` que aparece no HTML é só da prancheta; `estilo.css` já o substitui se a raiz for `#app`.
- **Tela pequena ou Windows em 125% e 150%:** nesses casos a página tem menos de 1366 px de CSS. Para manter o mesmo desenho, ao abrir, ao redimensionar e ao trocar de monitor, aplique `webContents.setZoomFactor(Math.max(0.8, Math.min(1, larguraUtil / 1366)))`, com `larguraUtil = janela.getContentSize()[0]`. Com 1366 ou mais, o zoom fica em 1. Se o aplicativo já deixa a pessoa escolher o zoom, respeite a escolha dela.
- **Tamanho mínimo da janela:** 1100 × 640. Se faltar altura, a página rola; nada pode ser cortado. Várias telas já rolam em 1366 × 768 (veja "Altura da página" em `medidas/BLOCOS.md`).
- **Segurança:** não afrouxe a política de conteúdo (CSP) nem ligue `nodeIntegration`. Se a CSP bloquear estilos no atributo `style`, passe-os para classes com os mesmos valores.
- **Um aplicativo só:** troque a interface que existe. Não abra o `prototipo.html` dentro do aplicativo como se fosse a tela.

### Modo de demonstração e conferência

Com dados reais, os textos mudam e a comparação por imagem não funciona. Por isso:

1. Crie um modo só de desenvolvimento (por exemplo, `APOLLO_DEMO=1`) que carregue os mesmos dados de exemplo do protótipo e abra cada tela no estado listado em `conferir/telas.json`. Nesse modo, nada é enviado, nada é gravado e nenhuma integração é chamada. Ele não entra no instalador.
2. Capture cada tela com `webContents.capturePage()` em uma janela criada como a de `conferir/conferir.cjs`: 1440 × 940 de conteúdo, `offscreen: true`, `setContentSize`, escala 1, zoom 1, animações paradas. Salve em PNG com o nome da tela.
3. Rode `npx electron apollo-ux/conferir/conferir.cjs PASTA_DAS_IMAGENS`. Para olhar só as telas da fase, ignore as linhas "FALTA A IMAGEM" das outras.
4. "OK" quer dizer até 0,5% de pixels diferentes. Em "REVISAR", a imagem em `conferir/saida/diferenca` mostra em vermelho onde corrigir. Compare o elemento com `medidas/`.
5. Confira também em 1366 × 768, com `telas/1366/`.

Demandas fica fora da comparação, porque não muda.

## Regras para a implementação

1. Mude só a interface. Integrações, permissões, automações e formatos de arquivo continuam como estão.
2. **A tela Demandas não muda.** Veja a seção dela.
3. Nenhuma função atual pode sumir. Se não achar lugar para uma, pare e pergunte.
4. Troque "Bits" por "Apollo" nos textos visíveis. Não renomeie chaves de configuração, pastas, tabelas ou a palavra de ativação por voz sem confirmar.
5. Implemente uma tela por vez, na ordem do fim deste documento, com o sistema funcionando a cada etapa.
6. Um número tem uma única fonte. Atrasadas em Hoje, em Tarefas e em Acompanhar leem a mesma lista.
7. "Central", no protótipo, é um nome de exemplo: use o nome do sistema de demandas que o aplicativo já tem.

## Princípios

- **Pouco texto.** Cada item é uma linha. O detalhe aparece ao clicar.
- **Uma coisa aberta por vez.** Só um painel lateral, só um item expandido por lista.
- **Um botão principal por cartão ou painel.** Sempre em vermelho.
- **O chat abre o que cita.** Perguntar sobre tarefas abre Tarefas ao lado.
- **Sem parágrafos de explicação.** Se um controle precisa de ajuda, uma frase curta.

## Estrutura

Três partes fixas, com 20 px de espaço entre elas:

1. **Menu à esquerda** (92 px, com o nome embaixo do ícone; 212 px expandido, com o nome ao lado): Hoje, Chat, Ferramentas, Manutenção, Acompanhar, Demandas, Configurações. **Agenda saiu do menu.**
2. **Área central:** a tela atual.
3. **Botões à direita** (96 px): Check, Agenda, Tarefas, Aprendi, Feito, cada um com seu número. Ficam em todas as telas. Clicar abre o painel (340 px); clicar de novo, ou no X, fecha.

A lista de conversas e o painel da direita não ficam abertos juntos: abrir um fecha o outro.

## Visual

| Item | Valor |
|---|---|
| Fonte | Figtree (400 a 800) |
| Fundo | `#F4F1F3` |
| Superfície | `#FFFFFF`; interna `#F7F3F5`; selecionada `#FBE9E4` com borda `#D9765F` |
| Texto | `#2A1218`; secundário `#6D565D` |
| Vinho | `#4A1524`; degradê escuro `#4F1927` a `#2C0E17` |
| Vermelho (ação) | `#CE4231` a `#B8321F`; em texto `#A92A1C` |
| Coral (detalhe) | `#F07A54` |
| Verde (concluído) | `#1F6B4A`; fundo `#DDEFE6` |
| Âmbar (atenção) | `#F3C76A`; em texto `#7A4506` |
| Cantos | 34 px em superfícies, 28 px em cartões, 22 px em linhas, pílula em botões |
| Título de tela | 28 px, peso 800, espaçamento -0,03em |
| Texto | 16 a 17 px; mínimo 14 px no conteúdo |
| Alvo de clique | mínimo 44 px |
| Abertura de painel | 320 ms, desliza da direita; sem animação quando o sistema pede menos movimento |

### Ícones do menu

| Item | Arquivo | Desenho |
|---|---|---|
| Hoje | `hoje.svg` | planeta |
| Chat | `chat.svg` | balão |
| Ferramentas | `ferramentas.svg` | foguete |
| Manutenção | `manutencao.svg` | chave |
| Acompanhar | `acompanhar.svg` | binóculo |
| Demandas | `demandas.svg` | bandeira |
| Configurações | `configuracoes.svg` | engrenagem |

27 px, preenchidos com degradê de `#FFF1EA` a `#FF9A78`; brancos no item ativo. O nome fica sempre visível.

**Apollo no espaço, com moderação:** os ícones do menu, a órbita em volta do robô na home, estrelas pequenas nas áreas escuras e o foguete em "Aprovar e lançar". Não acrescente outros. O robô das telas é o do protótipo. O gorro e as luzes são de Natal: siga a regra de data que o aplicativo já tem. A versão sem gorro deste desenho ainda não existe; pergunte antes de criar.

## Telas

### Hoje
- Abre com o chat vazio: robô, "Bom dia, {nome}", uma frase com os números do dia e quatro sugestões.
- Os trechos destacados da frase abrem o painel correspondente.
- A primeira mensagem cria uma conversa, que entra no histórico do Chat.

### Chat
- À esquerda, conversas: busca, pastas (criar, abrir, fechar), recentes, nova conversa.
- No topo: mostrar ou ocultar conversas, mover para pasta, **Uma | Multi-sessões**.
- Embaixo do campo: Agente, Skills (liga e desliga) e Ajustes (modelo, permissão, modo, pasta).
- **Multi-sessões:** várias conversas rodando em paralelo. Cada cartão tem campo e estado próprios; enviar em uma não bloqueia as outras. Filtro por pasta, "Nova sessão" e botão para abrir em tela cheia.

### Painéis da direita
- **Check** ("Para seu check"): pessoa e pedido em uma linha. Ao abrir: resposta editável, Enviar, Já resolvi. **Mensagem para outra pessoa só sai com o Enviar do usuário**, como já é hoje no Piloto automático.
- **Agenda:** mês (ou só a semana). O traço sob o dia cresce com o número de reuniões. Reunião cancelada fica riscada e sem destaque.
- **Marcar reunião:** assunto, quem, duração, horários livres, enviar. Também pelo chat ("marca com o Heitor"), que abre o formulário já preenchido. Evitar o almoço é o padrão. Data, formato e pauta ainda precisam entrar no formulário.
- **Tarefas:** Atrasadas, Hoje, Amanhã. Digitar uma nova, concluir no círculo ou pelo chat ("concluí a tabela"). **Pedir ao Apollo executa direto, sem aprovação**; mostra "Apollo fazendo", depois "Feito pelo Apollo", e registra em Feito.
- **Aprendi:** total, novos do dia e a lista. Cada item mostra a origem e permite confirmar, corrigir ou esquecer.
- **Feito:** o que o Apollo fez, com Desfazer, e as conversas lidas.

### Ferramentas
- Destaque "Ensine o Apollo": **Gravar** ou **Descrever no chat**.
- **Minhas:** nome, estado e botão de rodar. Agendar, editar passos, compartilhar, excluir e último resultado ficam no painel.
- **Prontas:** por categoria e com busca, só ícone e nome. A descrição fica no painel; "Começar no chat" abre uma conversa.
- **Gravação por voz, em três etapas:**
  1. *Preparar:* nome, onde acontece (Site, Outlook, Excel, Programa), falar enquanto faz.
  2. *Gravar:* os passos aparecem na lista conforme a pessoa navega, com a fala transcrita, pausar e terminar.
  3. *Revisar:* apagar passos, marcar valor fixo ou que muda a cada vez, nome, quando rodar, testar, salvar.
- **Senha nunca é gravada.** O passo existe, e a pessoa digita na hora.

### Manutenção
- Lista de demandas à esquerda, com de quem é a vez: Sua vez, Com o gestor, Apollo trabalhando.
- Trilha de cinco etapas clicáveis: Pedido (gestor), Plano (Apollo), Aprovação (gestor), Ajuste (Apollo), Conferir (desenvolvedor).
- Em Conferir: o que mudou por arquivo, **Aprovar e lançar** (commit, push da branch, geração liberada, solicitante avisado) ou **Pedir ajuste**, que devolve ao Apollo.
- Sem demandas: "Tudo em dia" e a mesma trilha, que substitui o texto "Como funciona".
- Os dois históricos atuais viram um. Pasta e perfil ficam em "Projeto conectado".

### Acompanhar
- **Meu trabalho:** quatro números que filtram e um quadro: Fazer, Fazendo, Travado, Feito. Arrastar muda o estado; o painel da tarefa oferece o mesmo por clique e teclado. Sai a rosca e saem os números repetidos.
- "Excluir" deixa de ser coluna e vira **Arquivar** no painel. Falta desenhar o acesso às arquivadas, com Recuperar.
- **Portfólio:** farol em blocos que filtram os projetos. Cada projeto mostra percentual e um motivo só.
- **Equipe:** projetos por pessoa, críticos em destaque.
- "Status para o PMO" e "Briefing da semana" abrem a mensagem pronta para revisar e enviar.

### Boneco flutuante
- **Fica como está hoje:** Falar, Ingressar na reunião, Abrir, Esconder o boneco e o campo por escrito. Troque apenas "Bits" por "Apollo" nos textos.

### Demandas
- **Não alterar.** O botão continua no menu e abre o HTML fixo que já existe, com a escolha de pasta como é hoje.
- Não aplique cores, fonte, componentes nem textos novos dentro dessa tela, nem troque o nome do produto nela.

### Configurações
- Nove seções viraram sete: Perfil, Piloto automático, Reuniões e avisos, PMO e portfólio, Aparência, Uso de IA, Conexões.
- Tudo salva na hora. Sai o botão "Salvar alterações".
- Antes de remover a tela antiga, confira se toda opção atual tem lugar aqui.

## Estados que toda tela precisa ter

Vazio, carregando, erro com "Tentar de novo" e sem conexão com Outlook, Teams ou o sistema de demandas. O protótipo mostra o vazio de Hoje e de Manutenção. Para os que faltam, use os mesmos componentes e mostre a proposta antes de aplicar.

## Só visual no protótipo

Anexar, microfone, Compartilhar, "Ver todos" em Aprendi, mudar de mês e tema escuro.

## Ordem sugerida

1. Cores, fonte, botões, cartões, menu e painéis da direita.
2. Hoje e Chat, com Multi-sessões.
3. Tarefas e Acompanhar, na mesma fonte de dados.
4. Ferramentas e gravação.
5. Manutenção.
6. Configurações e retirada da tela Agenda.

## Pronto quando

- Toda função da versão anterior foi localizada na nova.
- Os números batem entre Hoje, Tarefas e Acompanhar.
- Dá para usar tudo só com o teclado, e o texto tem contraste mínimo de 4,5:1.
- Nenhuma tela corta conteúdo em 1366 × 768.
- As 24 telas dão "OK" em `conferir/conferir.cjs`.
- Todas as linhas de `FLUXO.md` foram testadas no aplicativo instalado.
