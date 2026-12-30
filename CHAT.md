# Chat: respostas para copiar

A resposta mais nova fica sempre no topo. Use o botão de copiar no canto do bloco e cole na IA do banco. Se a página parecer antiga, aperte **Ctrl+F5**.

> Este arquivo pode estar público: aqui não entram senha, token, endereço interno nem dados do banco.

---

## 25. Corrigir o que testei, em paralelo, e depois a V2 (30/12/2026)

Cole na mesma conversa. Vale no lugar da ordem da 24.

```text
Testei o INSTALADOR DE TESTE 2, o "Apollo Teste", e a qualidade não está boa: várias coisas marcadas como prontas não funcionam na minha mão. Todos os defeitos abaixo são dele. Pare no próximo ponto seguro, salve em um commit o que já começou da V2, na branch dela, e siga este prompt. Ele muda a ordem: primeiro CORREÇÕES até o INSTALADOR DE CORREÇÃO, depois a V2 (Parte 2 da resposta 24). Não pergunte se pode seguir. Ponha tudo como caixas no topo do PROGRESSO.md. Limites de sempre: nada de envio de verdade, sem push nem merge na principal, sem instalar, sem mexer no app instalado, nos meus dados, no login nem na Bridge, sem mostrar chave ou senha.

=== O QUE É "PRONTO" DAQUI PARA A FRENTE ===
- Os testes passaram e o app falhou, porque testavam com microfone, resposta e dados simulados. Simulado continua útil, mas não basta para marcar uma caixa.
- Só marque [x] depois de abrir o app empacotado (a versão gerada em pasta, sem instalar), com uma cópia dos meus dados, fazer o caminho que eu descrevi clicando e digitando, e ver o resultado no print. Perguntas de teste vão para a Bridge de verdade; envio de e-mail, Teams e convite continua simulado.
- Para cada item: reproduza o defeito, tire um print de antes, corrija a causa, tire um de depois. Não conseguiu reproduzir ou provar: marque [?] e escreva o que falta. Nunca [x].
- Os defeitos são da versão mais nova, então não responda que já estava corrigido. Se no seu teste funciona e comigo não, ache a diferença: app empacotado ou de desenvolvimento, dados reais ou de teste, tamanho da janela, microfone, login. Anote qual era.
- Desmarque no PROGRESSO.md as caixas antigas que este teste derrubou (chat, gravação, Aprendi, agenda, multi-sessões, tamanhos e robô) e explique em uma linha por que o teste delas não pegou o defeito.
- Trabalhe em uma branch local de correção, a partir da tag do instalador 2. Se não houver a tag, use o commit que gerou aquele instalador. No fim, leve as correções para a branch da V2.

=== TRABALHO EM PARALELO ===
Está demorando demais. Se a sua ferramenta permite agentes auxiliares, use até 4 ao mesmo tempo; você coordena.
- Primeiro, sozinho e rápido: item 0 e os componentes comuns (item 1). Commit.
- Depois divida: Agente A = item 2 (chat). Agente B = itens 3 e 4 (gravação e multi-sessões). Agente C = itens 5 e 6 (Hoje, agenda, Aprendi, boneco). Agente D = itens 7 e 8 (Acompanhar, Configurações, Manutenção).
- Cada um em sua própria pasta de trabalho (git worktree) e branch local, com porta e cópia dos dados próprias, para um não atrapalhar o outro. Cada um só mexe nos arquivos da sua parte. Precisou de arquivo comum: pede a você.
- Passe a cada um o texto do item, os limites e a regra do que é pronto. Você junta uma branch por vez, roda os testes e confere no app. Não aceite "feito" sem o print.
- Sem agentes auxiliares, ou se der erro de limite: diga em uma linha e faça na ordem 0, 1, 2, 3, 4, 5, 6, 7, 8.
- Rode só os testes do que mudou. O portão completo é uma vez, antes do instalador.

=== CORREÇÕES ===

[ ] 0. O QUE O BITS TINHA E O APOLLO PERDEU
- O Apollo foi refeito e deixou para trás pontos fortes do Bits. A regra é: motor do Bits, visual novo. Abra o código do Bits 1.0.24 e compare tela por tela com o Apollo: chat, resposta, histórico, anexos, voz, ferramentas, agenda, boneco, avisos, atalhos.
- Tabela no RELATORIO.md: função do Bits | existe no Apollo | funciona igual | o que fazer. Traga de volta tudo que faltar, reaproveitando o código que já funcionava em vez de escrever outro. Cada falta vai para o item da tela dela.

[ ] 1. BOTÕES E TAMANHOS (app inteiro)
- Os botões estão grandes demais e me incomodam, principalmente em Acompanhar e Configurações. Quero minimalista. Estes tamanhos valem no lugar dos do apollo-ux, medidos na tela a 1366x768: botão principal 32 px de altura; secundário, filtro e aba 28; botão só de ícone 28; campo de uma linha 32; texto de botão 13 px; espaço lateral 10 a 12; cantos 8. Linha de Configurações entre 40 e 48. Chave liga e desliga 32x18.
- Um conjunto só de botões e campos, usado em todas as telas. Botões da mesma linha têm a mesma altura e ficam alinhados. Nada de tamanho solto em cada tela.
- O campo de conversa do Hoje e do Chat continua confortável: começa com uma linha e cresce até seis.
- Menu principal da esquerda: Hoje, Chat, Ferramentas e os outros estão amontoados no alto. Centralize o grupo na altura livre entre o topo e o que fica no rodapé, com mais distância entre eles: 12 a 20 px, conforme a altura da janela. Ícone e texto não crescem, só o espaço. Em janela baixa, o espaço diminui até 4 px antes de qualquer coisa ser cortada. Vale para o menu aberto e o recolhido, e os botões não mudam de lugar ao trocar de tela. Confira a 1366x768, 1920x1080 e 1100x640.

[ ] 2. CHAT
a) Histórico sumiu: fiz uma pergunta e ele apagou a conversa, deixando só a última resposta. Grave. A conversa só começa do zero quando eu clico em Nova conversa. Pergunta nova sempre entra embaixo das anteriores. Continua ao trocar de tela, fechar e abrir o app, dar erro ou usar voz. Ele também precisa lembrar do que foi dito antes na mesma conversa. Descubra a causa e veja se conversas minhas foram apagadas dos dados ou só da tela; se der, recupere. Prove com 10 perguntas seguidas, troca de tela e reabertura.
b) Resposta sem formato: veio tudo emendado, com ** aparecendo. Mostre de verdade: negrito, títulos, parágrafos, listas com pontos e números, listas dentro de listas, tabelas, código com Copiar, links e citações. Reaproveite a formatação do Bits. Tem de ficar certo também enquanto o texto chega. Texto seguro: nada do que vem na resposta pode rodar como código. Confira também se as instruções dadas ao agente são as mesmas do Bits; se o Apollo manda um pedido mais pobre, a resposta sai pobre.
c) Mostrar o que está fazendo: enquanto responde, mostre os passos reais, como no Bits: "Lendo seus e-mails", "Procurando na agenda", "Escrevendo". O passo atual anima, os prontos ganham um visto, com tempo e botão Parar. No fim, viram uma linha que abre com um clique. Só passos que aconteceram; não invente.
d) Minimizar o histórico: já pedi e não foi feito. Um botão visível no topo da lista de conversas a recolhe para uma faixa estreita, igual ao que o menu principal da esquerda já faz. A faixa mantém Nova conversa e o botão de abrir. O app lembra a escolha.
e) Prova de qualidade: faça as mesmas 8 perguntas no Bits 1.0.24 e no Apollo (e-mails do dia, agenda, resumo longo, tabela, passo a passo, busca na internet, arquivo anexado, continuação de conversa). Prints lado a lado. O Apollo não pode ficar pior em nenhuma.

[ ] 3. GRAVAR FERRAMENTA (minha prioridade em Ferramentas)
- Segunda vez que relato: clico em gravar, falo e ele não transcreve nem faz o que peço. Precisa funcionar falando E digitando.
- Siga o som passo a passo no app empacotado e ache onde ele se perde: permissão do Windows, microfone escolhido, som chegando, envio, texto de volta, pedido ao agente, ação no navegador. Compare com o microfone do Chat, que usa a mesma transcrição.
- Teste sem mim: toque um áudio gerado como entrada, mas com a transcrição e o navegador de verdade. "Abra o YouTube e pesquise jazz" tem de abrir, digitar, pesquisar e virar cartões. Faça 3 vezes falando e 3 digitando.
- Na tela de gravar: medidor de volume, o texto do que ele ouviu, o que está fazendo agora e, se falhar, qual etapa falhou e um "Testar microfone" que mostra cada etapa com visto ou erro. Assim, se falhar comigo, eu mando a foto.
- Se o microfone falhar, digitar continua funcionando na mesma gravação. Só depois disso siga com os conectores.

[ ] 4. MULTI-SESSÕES
- Os cartões estão enormes e a tela não rola. Cartões pequenos: 280 a 340 px de largura e 220 a 260 de altura, quantos couberem por linha; a 1366x768 devem aparecer pelo menos 6. A área dos cartões rola com o mouse. Dentro do cartão, as últimas mensagens também rolam; no fim delas, a rolagem passa para a página. Um botão abre a conversa em tela cheia e volta. Teste com 1, 6 e 20 conversas.

[ ] 5. HOJE
a) Marcar reunião só me deu 3 horários, todos no mesmo dia (8h, 8h30 e 9h). Quero escolher: uma linha com os próximos 10 dias úteis, com setas para seguir e um calendário para ir direto a qualquer data. Clicar no dia mostra todos os horários livres dele, separados em manhã e tarde, dentro do expediente. No topo, "Sugestões": até 5, em dias e períodos diferentes. Também posso digitar um horário. Livre quer dizer livre para mim e para os convidados, quando a agenda deles permitir ver; se não permitir, avise. Dia sem horário diz isso. Falando "daqui a 3 dias à tarde", já abre no lugar certo.
b) Calendário: como no Bits, o dia é uma bolinha e o número de reuniões fica pequeno na quina de cima da bolinha, sem cobrir o dia. O dia em que há reunião marcada por mim ganha um risquinho embaixo. Quem marcou é o organizador da reunião no Outlook, não só o que foi marcado pelo app. Hoje, selecionado, com e sem reunião têm de ser fáceis de distinguir. Compare com o Bits lado a lado. Se eu não tiver reunião marcada por mim no mês, prove com dados de teste.
c) Aprendi: o defeito continua. Um caminho de rede, sem espaços, segue reto, passa por trás da barra da direita e some. Tem de quebrar linha dentro do quadro. Corrija a causa: o item precisa poder encolher (min-width: 0 em toda a cadeia de flex e grid) e quebrar em qualquer ponto (overflow-wrap: anywhere). Caminho mostra também Copiar e Abrir pasta. Teste com o meu cartão real e com 300 letras sem espaço, no Aprendi, Check, Tarefas, Feito, Chat, Ferramentas e Manutenção.

[ ] 6. MENU DO BONECO FLUTUANTE
- O boneco é novo, mas o menu que abre continua o antigo. Refaça com o visual do Apollo e as mesmas funções, sem perder nenhuma: liste as de hoje antes e confira depois. Menu compacto, com a mesma fonte, cores, ícones e botões do app, claro e escuro. Abre para o lado que couber na tela, em qualquer canto e monitor, fecha com Esc ou clique fora e nunca sai cortado. Vale também para o balão de fala, os avisos e as janelinhas que saem dele.

[ ] 7. ACOMPANHAR
- O fundo da coluna acaba antes dos cartões, e os últimos ficam sobre o branco. O fundo acompanha o conteúdo: as colunas têm a altura da área e os cartões rolam dentro delas, com o título da coluna sempre à vista.
- Os cartões ficam desalinhados e de tamanhos diferentes. Mesma largura, mesmo espaço entre eles e altura padrão: título em até 2 linhas, com "..." e o texto completo ao abrir. Há três cartõezinhos soltos em cima de A fazer: veja o que são, alinhe com a grade ou ponha no lugar certo, e me diga.
- Nova tarefa: ao digitar, o campo encolhe. Deve ocupar a largura da coluna, com tamanho fixo, crescer para baixo se o texto for longo e não perder o foco.
- Teste com 0, 3 e 40 tarefas. Confira também Portfólio e Equipe.

[ ] 8. MANUTENÇÃO E CONFIGURAÇÕES
- Manutenção: o robô está parado, como uma imagem. Use o robô vivo, igual ao do Hoje, com as mesmas regras de desempenho. Confira se ele é o vivo também em Ferramentas e no Conversar ao vivo.
- Configurações: aplique os tamanhos do item 1. Título e explicação curta à esquerda, controle pequeno à direita, tudo alinhado, em largura boa de ler. Nenhuma opção some.

[ ] 9. INSTALADOR DE CORREÇÃO
- Confira também, no app empacotado, o que eu ainda não testei: fluxo de ferramentas com o "+", navegador dentro do app, Demandas dentro do app, Conversar ao vivo, microfone do Multi-sessões, dados de exemplo na tela e voz única entre reunião e modo live. O que falhar, corrija. Se algo for demorar muito, não segure este instalador: marque [?], me avise e trate no começo da V2.
- Passe você mesmo, no app empacotado, por todo o caminho que descrevi, do Hoje às Configurações, a 1366x768 e a 1920x1080 com 125%. Depois portão completo e prova de que os dados continuam.
- Gere o "Apollo Teste" com número de versão novo, visível em Configurações. Guarde os anteriores. Página telas-apollo com antes e depois de cada item.
- Me escreva em até 20 linhas: caminho do instalador, uma tabela com os itens 0 a 8 (provado ou [?]) e o que só eu consigo testar. E, na mesma resposta, comece a V2.

=== DEPOIS: V2 ===
Parte 2 da resposta 24, do 2.1 ao 2.11, com as mesmas regras de pronto e em paralelo quando os itens não mexerem nos mesmos arquivos. Defeito que eu relatar passa na frente.

Comece agora pelo item 0.
```

**Se ele parar antes do fim, cole só isto:**

```text
Sim, siga, e não pergunte se pode continuar. Leia o topo do PROGRESSO.md e vá do primeiro item sem marca da resposta 25, com agentes em paralelo se a ferramenta permitir. Só marque [x] com print do app empacotado. Quando escrever "sigo para", siga na mesma resposta.
```

---

## 24. Terminar a 23, instalador 2 e V2 (30/12/2026)

Cole na mesma conversa. Já inclui o que falta da 23.

```text
Ótimo trabalho na caixa F. Este prompt tem duas partes. Faça as duas em sequência, sem parar entre elas e sem perguntar se pode seguir. Coloque tudo como caixas no topo do PROGRESSO.md. Valem as regras e limites de sempre: partes pequenas, teste do que mudou, nada de envio de verdade, sem push nem merge na principal, sem instalar, sem mexer no app instalado, nos meus dados, no login nem na Bridge, sem mostrar chave ou senha.

=== PARTE 1: TERMINAR A RESPOSTA 23 ===

[ ] 1.1 AJUSTE NA CAIXA F (rápido)
- "Camisa polo" virou "camisa, Apollo" e ativou. A regra é: sem a chamada antes do nome, não ativa. Precisa de "e aí", "ei", "hey" ou "oi" logo antes de Apollo, Apolo ou "a polo", com no máximo uma vírgula no meio. Só o nome, em qualquer lugar da frase, não ativa.
- Inclua no teste: camisa polo, gola polo, polo industrial, polo norte, "comprei a polo azul", "e aí, o Apollo ficou bom?" e "e aí a polo azul chegou?". Quando o texto seguinte mostrar que não falavam com ele, não responda.
[ ] 1.2 CAIXA D: aparece sem marca no PROGRESSO.md, mas você disse que O e D estão prontas. Confira e marque, ou termine.
[ ] 1.3 Siga com J (Demandas dentro do app), L (robô de pelúcia), G (modo live), I (áudio no multi-sessões), C com K (fluxo de ferramentas e navegador dentro do app) e M com E (testes e prints).
- Na C, deixe o formato dos passos preparado para receber também passos de programas do Windows (item 2.8), sem fazer isso agora.
[ ] 1.4 Portão completo, prova de que os dados continuam, INSTALADOR DE TESTE 2 ("Apollo Teste") e RELATORIO.md, com a tabela das Configurações: total de antes, de agora e o que tinha faltado.
- Marque o ponto com uma tag local. Escreva na conversa uma linha com o caminho do instalador, abra a página telas-apollo para mim e comece a Parte 2 na mesma hora. Eu testo enquanto você segue.

=== PARTE 2: V2, ATÉ O INSTALADOR DE TESTE 3 ===
Em uma branch local nova, a partir da tag do instalador 2. Nenhuma tela nova: tudo entra nas telas que já existem, no visual do apollo-ux. Defeitos que eu achar no instalador 2 passam na frente.

[ ] 2.1. NOVO PUSH DO MATHEUS
- Rode git fetch e procure commits dele que ainda não temos. Se ainda não houver, anote, siga e procure de novo antes do instalador 3.
- Pegar só as funcionalidades, com a autoria dele. O visual é o meu, do apollo-ux.
- Fazer uma tabela: função dele, onde entra no meu layout, o que muda. Se não houver lugar, usar um componente que já existe em uma tela que já existe.
- Só na minha branch local, com marca para voltar atrás. Mesmos cuidados da resposta 14.
- O que ele fez de um jeito e nós de outro: ficar com o que passar nos testes, sem perder o que já funciona, e anotar.

[ ] 2.2. REUNIÃO E VOZ POR WEBSOCKET, SEM LER LEGENDA
- Toda conversa falada (modo live, boneco e reunião) usa uma conexão WebSocket aberta com a Bridge, pelo Realtime. O som entra direto na voz e a voz sai pelo microfone da chamada, sem caixa de som.
- Na reunião, a legenda deixa de ser o caminho. O app ouve o som da chamada no próprio computador, reconhece "E aí, Apollo" ali mesmo e passa a mandar o som pela conexão que já está aberta. Para lembrar o que foi dito antes, usa a transcrição feita no computador.
- Legenda só como reserva se o som falhar, com aviso claro na tela de que está no modo lento. Nunca escondida. Muda o que a 3C dizia: a legenda não corre mais junto.
- Mandar o som da reunião o tempo todo para a Bridge continua dependendo de aprovação do banco. O caminho acima não precisa disso.
- Hoje a chamada demora 2,9 s em média e 5,4 s no máximo, do fim da fala até ele ser ativado. É muito. Procurar o nome enquanto a pessoa fala, no próprio computador, sem esperar o fim da frase nem a transcrição da Bridge. Meta: até 0,7 s na metade das vezes e 1,2 s no pior de cada 10.
- Se o modelo de voz local não puder ser baixado, não contornar: anotar, usar o caminho de som mais rápido que houver e dizer quanto ficou.
- Prova: mostrar no registro, em cada resposta, de onde veio a fala (som ou legenda) e os tempos: fim da pergunta até o primeiro som. Meta: 2 s na metade das vezes, 3,5 s no pior de cada 10. Hoje pela legenda são 6,5 s e 22 s.
- Testar com som gerado e chamada simulada. Reunião real, só eu testo.

[ ] 2.3. MODELO DE VOZ: UM TESTE SÓ, NA IMPLEMENTAÇÃO
- Conferir se a Bridge já libera o GPT-Live e por qual rota, com o protocolo dele, que é diferente do Realtime. Sem criar nem mudar agente.
- Testar 10 conversas: abre, ouve e fala em português, para quando interrompo, usa as ferramentas, não cai e responde pelo menos tão rápido quanto o Realtime.
- Passou em tudo: vira o principal, gravado na configuração. Não passou: fica o Realtime de hoje. O app não fica testando os dois a cada abertura.
- Se o principal cair durante o uso, avisa e usa o outro naquela conversa.
- Manter a voz mais natural da versão anterior: descobrir no histórico qual voz, velocidade e instruções ela usava, comparar com a de agora e deixar 3 amostras para eu ouvir e escolher.

[ ] 2.4. @ NO CHAT
- Uma lista só, que filtra enquanto digito: pessoas, arquivos e especialistas.
- Vale no Hoje, no Chat e no Multi-sessões.

[ ] 2.5. PESSOAS E "QUAL LUCAS?"
- Quem fala comigo por e-mail ou Teams entra sozinho na base: nome, e-mail, área, cargo, gestor e última conversa.
- Fonte: catálogo do Outlook (win32com). Não abrir o Teams escondido para ler perfis.
- Só dados de trabalho, só neste computador, com opção de ver, corrigir e apagar.
- Antes de liberar para outras pessoas: confirmar com a área de privacidade do banco.
- Mais de uma pessoa com o nome: cartão pequeno no próprio chat, com nome e sobrenome, área e e-mail. Se ainda parecerem iguais, cargo e última conversa.
- Até 4 pessoas, as mais recentes primeiro; acima disso, busca. Sempre com "Nenhum desses".
- Escolha por clique, teclas 1 a 4 ou voz ("o da Contabilidade").
- Na mesma conversa não pergunta de novo. Em outra, pergunta com a última escolha em primeiro.
- Escolhido pelo @, não pergunta.
- Vale para chat, reunião, e-mail, Teams, modo live e ferramentas. Ferramenta agendada: a pessoa fica definida na criação.
- Nunca escolhe sozinho na dúvida. A confirmação de envio mostra nome completo e e-mail.

[ ] 2.6. ARQUIVOS
- Botão novo na barra da direita: tudo o que o Apollo gerou, com busca, abrir, abrir pasta e usar no chat.
- Também aparecem no @.
- Só guarda o atalho e os dados do arquivo; não copia nem move. Arquivo apagado ou movido aparece como "não encontrado", com opção de localizar.

[ ] 2.7. FIXADOS
- Outro botão na barra da direita. Arrasto para lá tabela, gráfico, resposta, arquivo ou pessoa. Um alfinete faz o mesmo com um clique.
- Tabela e gráfico têm Atualizar, que busca os dados de novo.
- Arrastar de volta para o chat faz uma pergunta sobre o item.

[ ] 2.8. AUTOMAÇÃO QUE SAI DO NAVEGADOR PARA O COMPUTADOR
- O mesmo fluxo mistura passos do navegador e de programas do Windows: Excel, Teams, Outlook, Explorador e outros.
- Passo do navegador: aparece embutido no Apollo. Passo de programa: o app para o espelho, avisa "Agora vou usar o Excel", minimiza, traz o programa para a frente e trabalha na tela de verdade. No próximo passo do navegador, volta sozinho para o Apollo.
- Como controlar, nesta ordem: função direta do programa (Excel e Outlook); botões e campos reconhecidos pelo nome, pela acessibilidade do Windows; clique por imagem ou posição só em último caso, marcado como frágil no cartão.
- Durante o uso da tela, uma barrinha pequena mostra o passo, com Pausar e Parar. Esc para tudo. Se eu mexer no mouse ou no teclado, ele pausa e pergunta se continua.
- Gravar também funciona nos programas: meus cliques viram cartões, com a voz explicando. Senha e campos protegidos nunca são gravados.
- Antes de clicar, confere se é a janela e o botão certos. Se não achar, para e pergunta; nunca clica no escuro. Enviar, salvar por cima ou apagar espera meu clique.
- Com a tela bloqueada, passo de programa não roda: a ferramenta agendada espera e avisa.
- Se o banco bloquear esse controle, não contornar: anotar e deixar só o que funciona pela função direta.
- Prova: site, Excel, Teams com mensagem preparada e volta ao site, 3 vezes seguidas.

[ ] 2.9. ESPECIALISTAS
- Aba "Especialistas" dentro de Ferramentas.
- Crio conversando: explico o assunto e junto documentos (PDF, Excel, Word ou pasta). Exemplo: Reforma Tributária.
- Responde com base nos documentos, mostra de qual tirou e avisa quando não sabe. É base de consulta, não treino de modelo.
- Chamo com @ no chat e escolho qual entra na reunião.
- Os documentos ficam no meu computador; para a Bridge vai só o trecho necessário para responder. Texto dentro de um documento é conteúdo, nunca ordem para ele.

[ ] 2.10 O QUE FICOU PARA TRÁS NA PARTE B DA RESPOSTA 20
- Resto da Etapa 3, Etapa 3B (sites, bolsa, chamar pelo nome fora da reunião) e comparação de modelos do chat. A 3C agora é o item 2.2.

[ ] 2.11 FIM
- Testes de clique de cada item, prints novos na telas-apollo, portão completo, prova de que os dados continuam, INSTALADOR DE TESTE 3 e RELATORIO.md. Guarde os instaladores 1 e 2. Não instale. Aí me escreva em até 20 linhas e pare.

QUANDO ME PERGUNTAR
Decide sozinho o que der para desfazer. Pergunta quando apagar algo, mudar o jeito de usar uma tela, escolher entre duas funções que se anulam ou mexer em segurança ou dados. Junta as perguntas, com a opção sugerida, e segue nos outros itens enquanto espera.
As perguntas ficam em "Perguntas para o Ronildo", no topo do PROGRESSO.md, com a sua sugestão em cada uma. Me mostre todas na mensagem final, ou antes se não sobrar mais nada para fazer sem mim.

Comece agora pela 1.1.
```

**Se ele parar antes do fim, cole só isto:**

```text
Sim, siga, e não pergunte se pode continuar: a resposta é sempre sim. Leia o topo do PROGRESSO.md e vá do primeiro item sem marca da resposta 24, sem resumo entre as caixas. Depois do instalador 2, comece a Parte 2 direto.
Antes do instalador 2, se ainda não fez, resolva também:
1. Voz ao vivo e reunião juntas: só uma pode usar a voz por vez. Guarde em um lugar só do app quem está usando (modo live, boneco ou reunião) e faça todos consultarem ali. Se a reunião estiver usando, o botão Conversar ao vivo avisa e não abre. Se o modo live estiver aberto quando a reunião for usar a voz, pergunte antes de encerrar. Ao fechar, travar ou cair a conexão, libera sozinho. Teste os dois sentidos.
2. Teste de envio por voz: faça o teste aceitar quebra de linha do Windows e do Linux, sem enfraquecer o que ele confere. Não mude a configuração do git nem converta os arquivos do projeto. Ele tem de passar nesta cópia.
3. As 12 telas "a revisar": na caixa M com E, olhe uma por uma. Corrija o que for defeito. O que for mudança pedida por mim, anote o motivo no RELATORIO.md e atualize a referência. Nenhuma fica "a revisar" no instalador 2.
4. Nada de mentira na tela: o Enviar do Multi-sessões devolvia uma resposta de exemplo, e pode haver outros. Na caixa M com E, procure no app todo botão sem ação, resposta pronta, número, nome ou lista de exemplo que veio do protótipo. Ligue cada um à função real. Se a função não existir, mostre o estado vazio e anote em "Perguntas para o Ronildo". Faça uma tabela no RELATORIO.md: tela, o que era de exemplo, como ficou. Dado de exemplo só pode existir dentro dos testes.
5. Os itens que já estiverem prontos, só marque. A próxima caixa é a C com K. Quando escrever "sigo para", siga na mesma resposta, sem encerrar.
```

---

## 23. Tudo que falta até o instalador 2 (29/12/2026)

Pode colar agora, na mesma conversa. Se você colou uma 23 antes, cole esta de novo.

```text
A etapa 0 ficou ótima. Testei o instalador 1 e tenho os ajustes abaixo. Ponha como caixas no topo do PROGRESSO.md, junto dos itens A a F que faltam da resposta 22, e siga sem parar até o INSTALADOR DE TESTE 2, com as mesmas regras e limites. Terminar uma caixa não é motivo para me escrever: marque e comece a próxima. Se um pedido daqui for diferente de um anterior, vale este.

[ ] G. MODO LIVE NO HOJE E NO CHAT
- Botão visível ao lado do microfone, com nome "Conversar ao vivo", no Hoje e no Chat. Abre a conversa por voz direta com o Apollo. Reaproveite a função Falar do boneco e a voz que o app já usa; não crie outra.
- Na tela: robô reagindo, estado (ouvindo, pensando, falando), o texto dos dois lados, silenciar microfone e encerrar. Esc encerra. A conversa fica salva no histórico; no Chat, continua na conversa aberta.
- Ele para na hora em que eu falo por cima. Se a conexão cair, tenta de novo e avisa. Sem microfone ou permissão, diz o que fazer.
- Só uma conversa ao vivo por vez, contando o boneco e a reunião. O microfone só liga com meu clique, aparece um aviso enquanto está ligado, e desliga ao encerrar, trocar de tela ou fechar.
- Pedido de envio por voz só abre a confirmação. Sai com meu clique.

[ ] H. CHAT
- A tela cabe inteira na janela, sem rolar a página: hoje, no notebook, Nova conversa mais o histórico passam da altura. Topo, Nova conversa e o campo de escrever ficam sempre à vista. Só a lista de conversas e as mensagens rolam por dentro, cada uma na sua área, com mouse, toque e teclado, sem a barra aparecendo.
- O histórico está ocupando metade da tela. Deixe uma coluna estreita: 240 px de base, entre 200 e 280, no máximo 22% da largura. Em monitor grande ela não cresce.
- Botão para minimizar e reabrir o histórico, como na versão de hoje. Minimizado, a conversa usa o espaço todo. O app lembra a minha escolha.
- Recentes mostra só conversas de verdade. "Rodar ferramenta" e outras execuções automáticas saem dali e ficam no último resultado da ferramenta. Não apague nada: só deixe de listar, inclusive as antigas. Se eu continuar conversando a partir de uma execução, aí vira conversa.
- Mensagem nova leva ao fim, mas não me puxa se eu estiver lendo mais acima; nesse caso mostre um botão para descer.

[ ] I. ÁUDIO NO MULTI-SESSÕES
- Um microfone em cada conversa. Eu falo, o texto entra no campo daquela conversa e eu confiro antes de mandar. O áudio nunca cai em outra conversa, mesmo se eu clicar em outra enquanto ele transcreve. Um microfone ligado por vez. Use a transcrição que o app já tem.

[ ] J. DEMANDAS DENTRO DO APP
- Abrir na área central do próprio aplicativo, com o menu e os botões da direita no lugar. Nunca em nova guia, nova janela ou navegador. O conteúdo da tela não muda, nem a escolha de pasta. Links dentro dela também abrem ali, com Voltar; se um site não permitir, avise e ofereça abrir fora.
- Não afrouxe a segurança do app inteiro para isso: a página fica isolada, sem acesso às funções internas.
- Procure outros botões que abram guia ou janela sem precisar e corrija do mesmo jeito.

[ ] K. VER O NAVEGADOR DENTRO DO APP
- Quando uma ferramenta usar o navegador (gravar, testar ou rodar), mostre a tela dele ao vivo dentro do Apollo: grande na área central, com os cartões do fluxo ao lado e o passo atual destacado.
- Mantenha o navegador e o login que as ferramentas já usam hoje. Caminho preferido: espelhar a imagem dele no app, sem trocar de navegador nem de perfil. Meça o tempo da ferramenta com e sem espelho; se atrasar mais de 10%, diminua os quadros por segundo.
- Botões: Pausar, Continuar, Parar e "Assumir", que me deixa clicar e digitar quando for preciso, como no login. Ao assumir, a ferramenta espera. Se clicar pela imagem não ficar firme, "Assumir" traz a janela do navegador para a frente.
- Senha: o campo aparece coberto no espelho. Não grave imagem, vídeo nem o que foi digitado.
- Dá para minimizar o espelho e seguir usando o app. Se ele falhar, a ferramenta continua e avisa. Fora do modo ao vivo, a janela do navegador não fica pulando na minha frente.

[ ] L. ROBÔ DE PELÚCIA VIVO
O app ainda abre com o ícone antigo do Bits. O robô novo é de pelúcia, com uma anteninha única em cima, e o pelo se mexe de verdade quando passo o mouse. Vale no lugar de qualquer pedido anterior sobre o desenho dele, inclusive o de tirar a antena.
- Baixe um a um, sem zip, e confira o sha256. Endereço: https://raw.githubusercontent.com/Ronildoc095/apolo/ad5cae272379d03fa5611dfbca850c3d03057666/icones/pelucia-viva/ + nome
  pelucia.js  3a42bad7b58f68cf523661030a2238894febceb78c13359038ddd46e41d1610f
  demo.html  1a62c3de715c880443a9aa7397266a5357c73911b6a91fb9c5506990362c2b38
  apollo-natal-dormindo.png  2e9f46396ee2350f6d5fd1f360a96e87d855f97a46ea33341aba3f4b6796e8fb
  apollo-natal-falando.png  42cd7935d9ed68806671ae94e91c9f2b2b04b9f5e75850e9fa49f94045ecb949
  apollo-natal-feliz.png  f2b68879b69e0898571408c6f0a22c7b544d37e9fb76b3c506ea7ecad2aa4df1
  apollo-natal-normal.png  33cac8f271497b461c417869bd611f9bcf83d03c17040dccbdfd8a0f8789e8e0
  apollo-padrao-dormindo.png  7e65d0ab40d711816f052658cc61c36b23906f93bb45c591477fa14680aa8a9f
  apollo-padrao-falando.png  f1d3542edd4a406a7abc02cb12406c5d3962f7a235b9e0ad79dea69da0635d95
  apollo-padrao-feliz.png  00568430246e637dad6718bece9eabe179d156d68edc8a07f11c597b5d39f5ff
  apollo-padrao-normal.png  c70dd8a28c237e739be81e974f40b148f72ba3506e59ac479b1f1b949943e87d
- pelucia.js é o robô vivo: arquivo único, sem pacote e sem rede, precisa de WebGL2. O uso está no começo dele. demo.html mostra como fica; não vai no instalador. O pelo é fino, cheio e aveludado: não troque os números dele.
- Robô vivo: boneco flutuante, Hoje, modo live e o topo de Ferramentas. Nos lugares pequenos (ao lado das mensagens, avisos, lista), use a imagem parada. No máximo 2 vivos ao mesmo tempo; destrua ao sair da tela.
- Só o robô: nenhum botão, texto ou dica dizendo para passar o mouse ou fazer carinho. Quem descobrir, descobriu.
- Reações: olha para o mouse, o pelo penteia por onde passo, carinho deixa feliz, clique aperta. Ligue ao que já existe: falando com o volume real da voz, feliz ao terminar algo, dormindo quando parado há tempo. Mantenha as reações de hoje.
- No boneco flutuante: passar o mouse só faz carinho; o menu e o arrastar continuam como hoje. Fora do robô, o clique atravessa para o programa de trás, como hoje.
- Natal: natal(true) só de 1 a 31 de dezembro. Nesse mês, o gorro fica no lugar da anteninha.
- Desempenho: parado, ele não pode ficar desenhando sem parar. Meça processador e memória do app com e sem o robô vivo, parado e em uso. Sem WebGL2, em falha ou se pesar neste PC, use as imagens paradas sozinho, sem erro na tela.
- Ícone do programa, atalho, barra de tarefas, perto do relógio, instalador, avisos do Windows e imagem na reunião: use apollo-padrao-normal.png. Gere o .ico com 16, 20, 24, 32, 40, 48, 64, 128 e 256. Nos pequenos, aproxime o rosto para ficar nítido. Fundo transparente, sem corte.
- Procure todo lugar que ainda usa a imagem antiga. O Windows guarda ícone em memória: confira pelo arquivo do programa, e não mexa no cache do Windows.

[ ] N. DEFEITOS EM FERRAMENTAS E GRAVAÇÃO (faça primeiro)
Achei usando o instalador 1. Reproduza cada um antes de corrigir e deixe um teste que falhe se voltar.
1. Não captura a minha voz: só funciona digitando. Com "Falar enquanto faço" ligado, minha fala tem de virar legenda na hora e entrar no passo. Confira permissão do microfone, qual microfone está em uso, se outra parte do app já o ocupou e se o áudio chega na transcrição. Mostre um medidor de volume e, se não houver som, diga o motivo na tela.
2. Passo repetido: cliquei em "Pular" uma vez e ele criou as etapas 5 e 6 iguais. Um clique é um passo. Descubra a causa: o mesmo clique contado por mais de um evento, por quadro interno da página ou depois que ela recarrega. Não resolva só apagando passos iguais: dois cliques de verdade no mesmo botão continuam sendo dois passos.
3. Digitar o nome: o campo aceita uma letra e perde o foco, e preciso clicar de novo a cada letra. A causa provável é a tela ser redesenhada a cada letra ou a cada atualização. Corrija a causa e confira todos os campos do app, com atualização chegando durante a digitação: nome da ferramenta, assunto da reunião, tarefa, busca, resposta do Check, multi-sessões e Configurações. Foco, cursor, seleção e acentos têm de continuar.
4. Rodar só funciona uma vez: no segundo clique em Rodar, sem agendamento, ele diz que já executou e não faz nada. Cada clique em Rodar executa de novo, do primeiro passo, e só diz "Pronta agora" quando terminou de verdade. Enquanto roda, o botão vira Parar. Teste 3 vezes seguidas, depois de erro e depois de reabrir o app.
5. Fecha cedo demais: a ferramenta abriu o YouTube, clicou no vídeo e fechou. Crie "Ao terminar" em cada ferramenta: Deixar aberto ou Fechar. Sugestão marcada: Deixar aberto quando o último passo é para eu ver algo, como vídeo ou página; Fechar quando só busca dado ou baixa arquivo, e sempre que rodar agendada. Eu posso trocar. Deixado aberto, continua no espelho dentro do app, com botão Fechar, e não atrapalha a próxima execução. Vale para as ferramentas que já existem.
6. Confira também que digitar em um site gravado vira um passo só com o texto final, e não um passo por letra, e que senha continua fora.

[ ] O. TELA RESPONSIVA E PAINÉIS (faça junto com o D da 22)
- A maioria usa notebook de 14 polegadas, mas o app também roda em outros monitores. Principal: 1366x768, 1920x1080 e 1920x1200 com Windows em 100%, 125% e 150%. Confira também 2560x1440, janela em metade da tela e o mínimo de 1100x640.
- Defeito: no Hoje, ao abrir Aprendi, o campo de conversa desce para o final da tela. Em Ferramentas acontece igual. Com qualquer painel aberto ou fechado, em qualquer tela, o campo fica no mesmo lugar e centralizado no espaço que sobrou. O painel nunca aumenta a altura da página: a lista dele rola por dentro, sem a barra aparecendo.
- Regra geral: nenhuma tela rola a página inteira nesses tamanhos. Se não couber, reduza primeiro os espaços vazios, depois o tamanho; texto nunca menor que 13 px na tela. O que ainda não couber rola só na própria área.
- Monitor grande: conversa e campo centralizados, em largura boa de ler, sem esticar de ponta a ponta. Janela estreita: o histórico minimiza sozinho e o painel da direita abre por cima. Minha escolha manual vale mais que a automática.
- Trocar de monitor, de escala ou de tamanho com o app aberto ajusta na hora.
- Defeito: em Aprendi, texto longo, como o caminho de uma pasta, não quebra linha e passa por cima dos botões. Quebre em qualquer ponto; os botões ficam sempre visíveis e clicáveis. Confira em todos os cartões, painéis, listas e janelinhas do app, com caminho de rede de 200 letras, link longo e nome comprido.
- Crie um teste que mede, em todas as telas e painéis, se algo se sobrepõe, sai do quadro ou faz a página rolar.

[ ] P. CONFIGURAÇÕES: NADA PODE TER SUMIDO
- Tenho a impressão de que há menos opções que antes. Compare com o código do Bits 1.0.24 e faça no RELATORIO.md uma tabela com cada opção antiga, uma por linha: nome, onde está agora, funciona e guarda o valor (sim ou não).
- O que faltar volta, na seção que fizer mais sentido, com o valor que eu já tinha. Opção juntada com outra: diga qual. Me passe na mensagem final o total de antes, o de agora e o que tinha faltado.
- Faça a mesma conferência com os botões e funções das outras telas antigas.

[ ] M. CONFERIR
- Teste de clique para cada item, com voz por áudio gerado e site de teste. Nada enviado de verdade.
- Os prints da pasta telas-apollo incluem: modo live, histórico minimizado, microfone no multi-sessões, Demandas dentro do app, navegador ao vivo, gravação com voz e o robô novo em cada lugar.
- G, H, I, J, K, L e O mudam o layout de propósito: atualize a referência só dessas telas e anote quais.

ORDEM: N, O com D, H, P, A, B, F, J, L, G, I, C com K, e por fim M com E. Depois portão completo, prova de que os dados continuam, INSTALADOR DE TESTE 2 ("Apollo Teste") e RELATORIO.md. Não instale. Aí me escreva em até 15 linhas e pare.
```

**Se ele parar antes do instalador, cole só isto:**

```text
Sim, siga. E a resposta é sempre sim: não pergunte se pode seguir para a próxima caixa. Leia o topo do PROGRESSO.md e vá do primeiro item sem marca até o INSTALADOR DE TESTE 2, sem resumo entre as caixas.
Um cuidado na N2: não clicar de novo no mesmo item não pode travar pedido que precisa repetir, como "avance até a última página" ou "carregue mais até o fim". Se a página mudou depois do clique, ou se o pedido tem "até", "todos" ou "cada", pode clicar de novo. Inclua no teste, se ainda não estiver.
```

---

## 22. Agenda, "E aí, Apollo", fluxo das ferramentas, zoom e prints (29/12/2026)

```text
Excelente trabalho no instalador 1. Vou testar enquanto você segue. Estes são os pedidos do INSTALADOR DE TESTE 2. Ponha como caixas para marcar no topo do PROGRESSO.md e faça sem parar, com as regras e limites das respostas 20 e 21. Não mexa no Bits nem no "Bits Teste" instalados, e guarde o instalador 1.

[ ] 0. PRIMEIRO, EM POUCOS MINUTOS
- Cópia de segurança: copie a pasta de dados do app para uma pasta com a data de hoje, só lendo a original, e confira a cópia. Me diga onde ficou e, sem parar, siga.
- O app instalado passou da 1.0.22 para a 1.0.24. Confira se tudo o que entrou na 1.0.23 e na 1.0.24 está na nossa branch. O que faltar, junte com o mesmo cuidado usado no trabalho do Matheus.
- Os testes do núcleo não rodaram porque ele não está montado nesta máquina. Confira, só lendo, se o app de teste instalado encontra e usa o mesmo núcleo que o Bits usa hoje. Se o chat ou a voz puderem ficar sem resposta no instalador, corrija no nosso lado, sem alterar o núcleo.
- Os dois apps usam os mesmos dados: ao abrir com o outro aberto, avise e não abra. Confira também que o Bits 1.0.24 continua lendo os dados depois que a versão nova gravou.
- As duas falhas antigas do teste de login: não mexa. Só anote a causa provável no RELATORIO.md.

A interface de hoje do Bits já faz bem o item A. Leia o código dela e reaproveite a regra e os dados.

[ ] A. AGENDA, COMO NA VERSÃO DE HOJE
- Cada dia com reunião mostra a quantidade em um número pequeno acima do dia (exemplo: 3 em cima do 29). Ele substitui o traço. Vale no mês e em "Ver só a semana". Dia sem reunião não mostra nada. Cancelada não conta.
- Clicar no dia mostra embaixo as reuniões daquele dia.
- Reunião marcada por mim tem um destaque de listrinhas diagonais discretas, igual à versão de hoje. Vale o organizador que vem do Outlook, não o nome no assunto. O texto continua fácil de ler.
- Defeito: em um print, clicar em Agenda abriu o espaço do painel, mas o calendário não apareceu. Descubra se foi só a captura antes de carregar ou erro de verdade. Enquanto carrega, mostre o calendário do mês na hora e avise que está buscando; se o Outlook falhar, mostre o motivo e "Tentar de novo". Nunca um painel vazio.
- Confira o mesmo em todos os botões do menu, da direita e das telas: cada um abre o conteúdo, não só o espaço. Teste com clique, 3 vezes seguidas e trocando rápido de um para outro.

[ ] B. MARCAR REUNIÃO: QUEM
- Os atalhos de "Quem" são as pessoas com quem falei mais recentemente no Teams e no Outlook, até 6, sem repetir, sem mim, sem grupos, salas nem endereços automáticos. Use só dados que o app já lê hoje. Minha base de pessoas entra como complemento.
- Inclua um campo de busca por nome ou e-mail. Se a busca de contatos do Outlook já estiver disponível para o app, use; senão, procure nos recentes e na base, e aceite o e-mail completo.
- Dois nomes iguais: mostre o e-mail para eu escolher. Nunca adivinhe.

[ ] C. FERRAMENTAS: MONTAR EM FLUXO, NO ESTILO DO POWER AUTOMATE
Na etapa Revisar e em "Editar passos", troque a lista por um fluxo de cartões ligados por uma linha, no visual do Apollo.
- Cada cartão: ícone, nome, resumo em uma linha e estado. Clicar abre os detalhes na lateral.
- Um "+" entre dois cartões e no fim abre a escolha do próximo passo, com busca. Dá para arrastar para mudar a ordem, duplicar, apagar e desfazer.
- O que foi gravado no site já vira cartões. Dá também para começar um fluxo do zero.
- Passos desta versão:
  Site: abrir, clicar, preencher, capturar um dado ou uma tabela, baixar arquivo, e "Gravar mais passos aqui".
  Arquivos: abrir pasta do computador ou da rede, copiar arquivo, ler Excel ou CSV.
  Dados: juntar duas tabelas por uma coluna em comum, filtrar, comparar e salvar em um Excel novo.
  E-mail e Teams: buscar mensagem ou anexo; preparar mensagem.
  Controle: pedir um valor a mim, esperar, conferir uma condição.
- O resultado de um passo pode ser usado nos seguintes, escolhido por nome em uma lista, sem escrever código. Exemplo que tem de funcionar: capturar uma tabela no site, juntar com um Excel de uma pasta, usar o resultado para preencher o site de novo.
- Testar roda passo a passo, com dados de amostra, e mostra em cada cartão: rodando, certo ou erro com o motivo. Dá para testar só um passo e continuar do que falhou.
- As ferramentas que já existem continuam abrindo e rodando. Faça cópia antes de converter e não altere a original se a conversão falhar.
- Segurança: usa só os acessos que eu já tenho; senha nunca é gravada; nunca altera nem apaga o arquivo de origem; salvar por cima pede confirmação; enviar mensagem ou gravar dado em um site para antes e espera meu clique, mesmo agendada. Nada de comando ou código livre.
- Reaproveite o motor de gravação e as funções que o app já tem. Passo que não ficar firme em 2 tentativas: não mostre na lista, e anote. Os de Site, Arquivos e Dados são obrigatórios.

[ ] F. CHAMAR ELE DE APOLLO
- Na reunião do Teams, ele passa a ser ativado só por "E aí, Apollo". "E aí, Bits" e "E aí, Beta" deixam de ativar.
- Aceite as formas como a transcrição pode escrever a mesma chamada: "e aí Apolo", "eaí Apollo", "ei Apolo", "e ai, Apolo", com ou sem acento e vírgula, e também quando a chamada e a pergunta chegam em pedaços separados.
- Só citar o nome não ativa: "o Apollo ficou bom", "vou perguntar para o Apollo", "reunião do Apollo".
- Vale para a legenda e para o áudio, na reunião e na chamada por voz fora dela, com uma única regra no código. A Etapa 3B e a 3C usam essa mesma regra.
- Troque também o que ele diz e mostra: nome na reunião, saudação, avisos, dicas e ajuda. Nenhum texto visível deve chamar ele de Bits, menos onde for preciso citar a versão antiga. Não mude o nome da pasta de dados nem nomes internos. O instalador passa a se chamar "Apollo Teste"; me diga como remover o "Bits Teste" sem perder dados.
- Teste com pelo menos 20 frases que devem ativar e 20 que não devem, com texto e áudio gerado, sem entrar em reunião real. Meça o tempo até ativar.

[ ] D. TAMANHO E ZOOM
- Confira todas as telas, painéis e janelinhas em 1100x640, 1366x768, 1440x940 e maximizada em 1920x1080, e com a escala do Windows em 100%, 125% e 150%. Siga a regra de zoom da ESPECIFICACAO.md.
- Nada grande demais, cortado, sobreposto, fora do quadro ou com rolagem para o lado. Teste também redimensionar com um painel aberto. Meça pelo código, não só pelo olho, e corrija o que achar.

[ ] E. PRINTS PARA EU VER
- Refaça a pasta telas-apollo, com página única: todas as telas, todos os painéis abertos com o conteúdo carregado, as janelinhas de confirmação, a Agenda com números e listrinhas e o fluxo de ferramentas com o "+" aberto. Em 1366 e 1920 para todas; nos outros tamanhos, só as que tiveram correção, com antes e depois.
- Olhe cada print antes de entregar. Painel vazio, corte ou texto de carregando: corrija e capture de novo.
- Abra a página e a cópia de teste atualizada para mim, com dados fictícios e envio simulado.

CONFERÊNCIA COM O LAYOUT
A, B e C mudam o layout de propósito. Atualize a referência só das telas afetadas e anote quais. As outras têm de continuar iguais, sem mudar a tolerância.

SÓ ANOTAR, NÃO FAZER AGORA
No PROGRESSO.md, em "Próxima versão": agentes especialistas. Eu crio um agente para um assunto (exemplo: reforma tributária), com a própria base de conhecimento, e escolho qual deles entra em uma reunião ou responde no chat. Só não faça escolhas agora que impeçam isso.

ORDEM: 0, A, B, F, D, C, E. Depois o portão completo, a prova de que os dados continuam, o INSTALADOR DE TESTE 2 e o RELATORIO.md atualizado. Não instale. Aí me escreva em até 15 linhas e pare. A Parte B da resposta 20 vem depois.
```

**Se ele parar antes do instalador 2, cole só isto:**

```text
Continua. Leia o topo do PROGRESSO.md e siga do primeiro item sem marca até o INSTALADOR DE TESTE 2, sem resumo e sem me perguntar nada.
```

---

## 21. Fase 6 até o instalador 1 (29/12/2026)

```text
Excelente, o ritmo melhorou muito. Continua do commit b202afe, com as mesmas regras e limites da resposta 20, até o INSTALADOR DE TESTE 1.

PARA NÃO PARAR NEM ESQUECER
- Agora, em 1 minuto: grave no topo do PROGRESSO.md um resumo das regras da resposta 20 e a lista abaixo, com caixas para marcar. Quando a conversa for compactada, leia esse topo e siga do primeiro item sem marca.
- "Próximo passo" não é fim de mensagem: comece o próximo passo. Não escreva resumo antes do instalador 1.

LISTA ATÉ O INSTALADOR 1
[ ] 1. Robô fora de dezembro: tire a antena nova. É o mesmo robô, só sem gorro e sem luzes, com a cabeça lisa. Se sobrar um buraco no desenho, complete a cabeça.
[ ] 2. Lembrar o gestor: se o app já consegue enviar por Teams ou e-mail, prepare o texto e abra a confirmação com clique. Se não consegue, deixe "Ainda não disponível".
[ ] 3. Manutenção com dados reais: teste só a leitura, com o acesso que o app já tem: abrir a lista e Conferir. Não clique em Pedir ajuste nem em Aprovar e lançar. Se o acesso falhar, não contorne: anote.
[ ] 4. Fase 6: Acompanhar (meu trabalho, portfólio e equipe) e Enviar status, com confirmação por clique.
[ ] 5. Fase 7: Configurações completas, retirada da Agenda do menu e revisão geral.
[ ] 6. Multi-sessões e pastas, sobre o trabalho do Matheus: 3 conversas ao mesmo tempo, sem uma travar a outra, e todas de volta ao reabrir o app.
[ ] 7. Voz e chat: a voz para na hora em que eu falo por cima; a resposta aparece enquanto é escrita; a segunda tarefa não espera a primeira. Meça antes e depois.
[ ] 8. Etapa 4, segurança.
[ ] 9. Portão completo e prova, em uma cópia, de que conversas, tarefas, ferramentas e configurações continuam depois de instalar.
[ ] 10. INSTALADOR DE TESTE 1. Confira que saiu do último commit, que não leva dados de exemplo nem chaves e que o envio simulado NÃO vem ligado nele: o envio é real, só com meu clique.
[ ] 11. RELATORIO.md curto: onde está o instalador, como instalar, como voltar à versão de hoje, tempos antes e depois, o que ainda está "Ainda não disponível" e 10 testes para eu fazer à mão.

Não instale. Com o instalador 1 pronto, me escreva em até 15 linhas e pare: quero testar antes da Parte B.
```

**Se ele parar antes do instalador 1, cole só isto:**

```text
Continua. Leia o topo do PROGRESSO.md e siga do primeiro item sem marca até o INSTALADOR DE TESTE 1, sem resumo e sem me perguntar nada.
```

---

## 20. Mais rápido, sem perder qualidade (28/12/2026)

Substitui a 19. Cole **só esta**.

```text
Continua a partir do último commit, em português. A qualidade está ótima, mas está lento. O tempo se perde em parar a cada parte, repetir a bateria inteira e planejar demais. Trabalhe assim daqui em diante. Onde for diferente das respostas anteriores, vale esta; os limites de segurança não mudam.

COMO IR MAIS RÁPIDO
1. Não pare entre partes nem fases e não escreva resumo. Uma linha no PROGRESSO.md por commit basta. Escreva para mim só nos dois instaladores abaixo, ou se nada mais puder ser feito sem mim.
2. Testes na medida:
   - a cada parte: só os testes do que mudou e a conferência das telas afetadas, em 1440;
   - no fim de cada fase: bateria completa, tipos e as 24 telas nos dois tamanhos, uma vez, em segundo plano, enquanto você adianta a leitura da próxima fase;
   - portão completo de 20 minutos: só antes de cada instalador.
   Mexeu em envio, dados salvos ou login: rode sempre os testes de envio e de dados.
3. Faça a tela inteira de uma vez: ligue todos os botões, depois um único teste de clique para ela. Reaproveite o mesmo modelo de teste, o gerador e as funções que a interface antiga já usa. Não reescreva o que existe.
4. Leituras independentes podem ir juntas na mesma rodada. Não releia o que já leu nem revise fase fechada, a não ser que um teste falhe.
5. Grave até 80 linhas por vez. Se a Bridge cortar, volte para 60.
6. Problema que não resolver em 2 tentativas: anote, deixe "Ainda não disponível" e siga. Falha de envio, de dados ou de senha não pode ser pulada.

JÁ FEITO, NÃO REPITA
A cópia de teste e a página telas-apollo já estão abertas, o status já foi dado e o envio só com clique já está no commit 4882c65. Não abra de novo, não refaça o status e não feche a janela. Comece direto pelo Agendar.

AJUSTES
- Gorro e luzes de Natal: só de 1 a 31 de dezembro, pela data do computador, em todos os lugares onde o robô aparece. Nos outros meses, o mesmo robô sem gorro e sem luzes. Use a regra de data que o app já tiver. Teste 30/11, 1/12, 31/12 e 1/1. A demonstração usa uma data fixa de dezembro, para a conferência das telas continuar batendo.
- Agendar ferramenta: eu escolho a hora, com 9h como sugestão, e o dia quando for toda semana.
- Ferramenta agendada que envia algo: prepara e espera meu clique.
- Compartilhar com a equipe: peça confirmação antes, dizendo quem vai ver.

ENTREGA EM DUAS PARTES, SEM PARAR ENTRE ELAS
Parte A, o que eu uso todo dia:
- resto da Fase 4 (gravação real, "Editar passos" e Prontas), Multi-sessões e pastas se ainda faltarem, e Fases 5, 6 e 7;
- da Etapa 3: a voz para na hora em que eu falo por cima, a resposta aparece enquanto é escrita e a segunda tarefa não espera a primeira;
- Etapa 4, segurança;
- portão completo, prova em uma cópia de que meus dados continuam depois de instalar, INSTALADOR DE TESTE 1 e RELATORIO.md com como instalar e como voltar à versão de hoje.
Avise no topo do PROGRESSO.md que o instalador 1 está pronto e siga direto.
Parte B, o que é mais demorado:
- resto da Etapa 3, Etapas 3B (sites, bolsa, chamar pelo nome) e 3C (reunião do Teams), comparação de modelos;
- portão completo, INSTALADOR DE TESTE 2 e RELATORIO.md atualizado. Não apague o instalador 1.

LIMITES QUE VALEM SEMPRE
Nada de envio de verdade nos testes. Sem push, merge na principal ou publicação. Não apagar meus dados. Não instalar nem mexer no app instalado. Não mudar login, permissões nem a Bridge. Não mostrar chave ou senha.
```

**Se ele parar antes do instalador, cole só isto:**

```text
Continua, no ritmo da resposta 20. Leia o próximo passo do PROGRESSO.md e siga sem parar até o próximo instalador de teste.
```

---

## 19. Abrir para eu ver e continuar (NÃO USAR: já está dentro da 20)

```text
Muito bom. Faça nesta ordem: 1) abra o app para eu ver, 2) me diga o que falta, 3) continue.

1. ABRA PARA EU VER, ANTES DE COMEÇAR QUALQUER COISA
- Feche só a cópia de teste antiga que você abriu e abra uma nova, com o código do último commit, dados fictícios e envio simulado confirmado. Traga a janela para a frente, em tamanho normal, na tela Hoje, do jeito que eu vou ver quando instalar. Deixe aberta. Não use nem feche o app instalado.
- Atualize a pasta telas-apollo com todas as telas que já abrem, inclusive Feito e Ferramentas, com as etiquetas "funcionando", "em parte" ou "só o desenho". Abra a página.
- Confira uma imagem da janela aberta antes de me avisar: sem tela branca, texto cortado, erro ou dado faltando.

2. ME DIGA O QUE FALTA (até 15 linhas, antes de seguir)
- Uma linha: etapa e fase atuais.
- Uma lista: Fase 4, 5, 6 e 7 e Etapas 3, 3B, 3C, 4 e 5, com o que falta em cada uma, em poucas palavras.
- O envio por "escreva enviar" e por "sim" falado já virou clique em todos os caminhos? Sim ou não, e em qual commit.
- O que depende de mim.

3. CONTINUE SEM ESPERAR MINHA RESPOSTA
Siga a resposta 18 a partir daqui, em partes pequenas, com as mesmas regras e limites. Não feche a janela que abriu para mim; nos testes, use outra porta e outra pasta de dados.
- Se o envio só com clique ainda não estiver completo, faça primeiro.
- Termine a Fase 4: gravação ligada ao gravador real, "Editar passos" e a seção Prontas.
- Agendar: não fixe 9h. Deixe eu escolher a hora no próprio painel da ferramenta, com 9h como sugestão, e o dia quando for toda semana. Siga o estilo do layout.
- Ferramenta agendada que envia algo: prepara e espera meu clique. Nunca envia sozinha.
- Compartilhar com a equipe: peça confirmação antes, dizendo quem vai ver. Voltar para só eu não precisa.
- Depois Fases 5, 6 e 7, Etapas 3, 3B, 3C e 4, comparação de modelos e Etapa 5.
- Rode o portão completo de 20 minutos em segundo plano no fim da Fase 7 e de novo antes do instalador.

NÃO ENCERRE AO TERMINAR UMA PARTE. Commit feito, comece a próxima. Só pare com o instalador de teste e o RELATORIO.md prontos, ou se nada mais puder ser feito sem mim.
```

**Se ele parar antes do fim, cole só isto:**

```text
Continua. Leia o PROGRESSO.md e siga do próximo item das respostas 18 e 19 até o instalador de teste e o RELATORIO.md, em partes pequenas, sem parar entre as fases e sem me perguntar nada.
```

---

## 18. Terminar a interface e seguir até o instalador (28/12/2026)

```text
Ficou ótimo, continua. Mesmo jeito de trabalhar: português, uma frase antes de cada ação, uma ação por vez, até 60 linhas por gravação, comando demorado em segundo plano com tempo máximo, commit a cada parte que funciona. Valem as regras e os limites das respostas 10, 11, 14, 15 e 17.

NÃO ME ESCREVA AO FIM DE CADA PARTE. Faça os itens abaixo em sequência, na mesma execução. Terminou um, anote no PROGRESSO.md e comece o próximo. Só encerre com o instalador de teste e o RELATORIO.md prontos, ou se nada mais puder ser feito sem mim.

1. PRIMEIRO, O ENVIO SÓ COM CLIQUE (não deixe para a Etapa 4)
Troque agora o "escreva enviar" e o "sim" falado por clique na confirmação, em todos os caminhos: chat, voz, automações e piloto automático. Falar ou digitar pode preparar o envio e abrir a confirmação, mas não enviar. A confirmação mostra canal, destinatário e texto completo. Teste que "sim", "pode enviar" e "enviar" por voz ou texto não enviam nada.

2. FECHAR A FASE 3
Complete o painel Feito. Rode a bateria completa de testes, não só a rápida, e a conferência das 24 telas nos dois tamanhos.

3. FASES 4 A 7, LIGADAS ÀS FUNÇÕES REAIS
- Ferramentas e Gravação por voz, sobre o trabalho do Matheus: gravar, pausar, terminar, revisar, salvar, rodar e agendar. Senha nunca é gravada.
- Multi-sessões e pastas no Chat, sobre o trabalho do Matheus: 3 conversas ao mesmo tempo, sem uma travar a outra, e todas de volta ao reabrir o app.
- Manutenção, Acompanhar e Enviar status.
- Configurações completas.
- O que mais o PROMPT.md e o FLUXO.md pedirem nessas fases.
Cada tela segue a lista de "pronta" da resposta 14. "Ainda não disponível" só pode ficar no que a função não existe no app; anote cada caso.

4. MOSTRAR DE NOVO, SEM PARAR
Quando a Fase 7 acabar, atualize a pasta telas-apollo com as 24 telas e as etiquetas, e abra a página e a cópia de teste atualizada. Siga em frente sem esperar minha resposta.

5. ETAPAS 3, 3B, 3C E 4
Na 3, faça primeiro o que eu mais sinto no uso: a voz parar na hora em que eu falo por cima, a resposta aparecer enquanto é escrita e a segunda tarefa andar sem esperar a primeira. Item que depender do banco ou falhar 3 vezes: anote e pule.

6. COMPARAR MODELOS (item 1e)
Está autorizado: 3 pedidos por modelo já liberado, com frases inventadas. Se o motivo de ter ficado de fora for outro, escreva qual é.

7. ETAPA 5
Bateria completa, instalador de teste e RELATORIO.md, com o passo a passo para instalar e para voltar à versão de hoje. Prove, em uma cópia, que conversas, tarefas e configurações continuam depois de instalar. Não instale.
```

**Se ele parar antes do fim, cole só isto:**

```text
Continua. Leia o PROGRESSO.md e siga do próximo item da resposta 18 até o instalador de teste e o RELATORIO.md, em partes pequenas, sem parar entre as fases e sem me perguntar nada.
```

---

## 17. Status, ver a interface nova e continuar (28/12/2026)

Cancele o que travou e cole **só este**. Serve na mesma conversa ou em uma nova, na mesma pasta do projeto.

```text
Você travou e eu cancelei. Retome este trabalho em português, no modo automático. Faça nesta ordem: 1) status, 2) me mostrar a interface nova, 3) continuar até o fim.

TRABALHE EM PARTES PEQUENAS
A Bridge corta a resposta quando você passa de 30 segundos sem enviar nada. Uma frase curta antes de cada ação, uma ação por vez, no máximo 60 linhas gravadas por vez, e edite só o trecho em vez de regravar arquivos. Se cortar, divida pela metade. Comando demorado (testes, instalador, app aberto): rode em segundo plano, com tempo máximo e saída em arquivo, e olhe só o fim dele. Não tente contornar o limite.

1. STATUS (primeiro, em até 15 linhas)
Rode git status e git log -10 e leia o PROGRESSO.md por trechos. Vale o que está no código. Me diga:
- etapa e fase atuais, e o último commit;
- tabela: Etapas 0, 1, 2 (fase por fase), 3, 3B, 3C, 4 e 5 | pronta, parcial ou não feita;
- melhorias do Matheus: entraram, em parte ou não;
- algum teste antigo pode ter enviado mensagem ou e-mail de verdade? Sim, não ou não deu para saber;
- onde travou, e se ficou arquivo pela metade.
Conserte só o que você estava editando. Não apague nem desfaça o que não reconhecer. Se ficou programa aberto dos seus testes, feche só o que você tiver certeza de que abriu. Nunca o app instalado.

2. ME MOSTRE A INTERFACE NOVA
Mostre o que já existe, mesmo que incompleto.
- Abra a cópia de teste com a interface nova, em porta e pasta de dados separadas, com o envio simulado ligado e confirmado antes de abrir. Deixe a janela aberta para eu clicar. Não use nem feche o app instalado.
- Salve uma imagem de cada tela ligada às funções reais, usando dados de teste, na pasta "telas-apollo" ao lado do PROGRESSO.md. Crie nela um index.html com as imagens, o nome da tela e a etiqueta: "funcionando", "em parte" ou "só o desenho". Abra essa página para mim.
- Essa pasta fica só neste PC: fora do Git e do instalador.
- Me diga em poucas linhas: o que já posso clicar, o que ainda não funciona, onde estão as imagens e como abrir de novo, com um comando ou atalho.
- Se a janela não abrir em 2 tentativas, mostre só as imagens, anote o motivo e siga.

3. CONTINUE SEM ESPERAR MINHA RESPOSTA
Siga do próximo item até o instalador de teste e o RELATORIO.md, sem parar entre as fases, com commit a cada parte que funciona e PROGRESSO.md atualizado. Não feche a janela que abriu para mim; use outra porta e outra pasta de dados nos testes.
As regras e o que falta estão nas respostas 10, 11, 14 e 15 deste arquivo. Se não estiverem nesta conversa, leia por trechos:
https://raw.githubusercontent.com/Ronildoc095/apolo/main/CHAT.md
Se não conseguir abrir, não contorne: me peça para colar.

LIMITES QUE VALEM SEMPRE
Nada de enviar mensagem, e-mail ou convite de verdade nos testes. Sem push, merge na principal ou publicação. Não apagar meus dados. Não instalar nem mexer no app instalado. Não mudar login, permissões nem a Bridge. Não mostrar chave ou senha.
```

---

## 16. Erro dos 30 segundos: continuar em partes pequenas (28/12/2026)

**Cole este primeiro, na mesma conversa:**

```text
Continua, em português, em partes pequenas. A Bridge corta a resposta quando você passa de 30 segundos sem enviar nada, e o que estava sendo gravado se perde. Trabalhe assim até o fim:

1. Antes de cada ação, escreva uma frase curta dizendo o que vai fazer. Uma ação por vez.
2. Grave no máximo 60 linhas por vez. Arquivo novo: crie com a primeira parte e acrescente o resto em edições seguidas. Arquivo que já existe: edite só o trecho, nunca regrave inteiro.
3. Prefira arquivos menores, separados por assunto. Conteúdo grande e repetitivo deve ser gerado por um script curto.
4. Leia arquivos grandes por trechos e mostre só o fim da saída dos testes.
5. Não planeje tudo de uma vez: decida o próximo passo pequeno e faça.
6. Se cortar de novo, divida pela metade: 30 linhas, depois 15. Não repita a mesma gravação do mesmo tamanho.
7. Faça commit a cada parte que funciona e anote no PROGRESSO.md em 1 ou 2 linhas.

Não tente mudar nem contornar o limite da Bridge.

COMECE ASSIM
a) Rode git status e veja se algum arquivo ficou pela metade. Conserte só o que você estava editando. Não apague nem desfaça o que não reconhecer.
b) Leia só a situação atual e o próximo passo do PROGRESSO.md.
c) Anote estas 7 regras no topo do PROGRESSO.md.
d) Siga do próximo item, com as mesmas regras e limites das respostas 10, 11, 14 e 15, até o instalador de teste e o RELATORIO.md, sem parar entre as fases.
```

**Se der o mesmo erro mais duas vezes, abra uma conversa nova, na mesma pasta do projeto, e cole este:**

```text
Você vai continuar um trabalho já começado neste projeto, em português e no modo automático, sem me fazer perguntas.

A Bridge corta a resposta quando você passa de 30 segundos sem enviar nada. Por isso: uma frase curta antes de cada ação, uma ação por vez, no máximo 60 linhas gravadas por vez, edite só o trecho em vez de regravar arquivos e faça commit a cada parte que funciona. Se cortar, divida pela metade. Não tente mudar nem contornar esse limite.

1. Leia o PROGRESSO.md por trechos, começando pela situação atual e pelo próximo passo.
2. Rode git status e git log -10 e confirme que está na branch anotada no PROGRESSO.md. Não apague nem desfaça o que não reconhecer.
3. Leia, por trechos, as respostas 10, 11, 14 e 15 deste arquivo. Elas têm as minhas regras e o que falta:
https://raw.githubusercontent.com/Ronildoc095/apolo/main/CHAT.md
Se não conseguir abrir, não contorne: pare e me peça para colar.
4. Siga do próximo item até o instalador de teste e o RELATORIO.md.

Limites que valem sempre: nada de enviar mensagem, e-mail ou convite de verdade nos testes; modo simulado sempre ligado neles; sem push, merge ou publicação; não apagar meus dados; não mexer no app instalado nem instalar nada; não mudar login, permissões nem a Bridge; não mostrar chave ou senha.
```

---

## 15. Continuar: Agenda até o instalador (28/12/2026)

```text
Continua, e responda em português. Muito bom ter achado e corrigido o envio simulado.

ANTES DE SEGUIR, RESPONDA NO PROGRESSO.md (sem parar)
1. Envio de verdade: algum teste que rodou antes da correção 78a74bd pode ter enviado mensagem ou e-mail real? Confira nos registros do app e nos scripts que rodaram. Se houver qualquer sinal, avise no topo da próxima mensagem, com data, hora e canal, sem o conteúdo.
2. Matheus: as melhorias dele já entraram? Diga branch, commits e o que ficou de fora. Se ainda não entraram, faça isso agora, ANTES de Multi-sessões e Gravação, como pedi na resposta 14.

PROTEÇÃO NOS TESTES
- O modo simulado fica ligado por padrão em todo teste e na cópia de teste. Se ele não estiver ligado, o teste para antes de enviar.
- Cubra todos os caminhos: Teams, e-mail, convite, lembrete, resposta a reunião, piloto automático, voz, automações gravadas e "Aprovar e lançar". Crie um teste que falhe se algum caminho de envio não passar por essa trava.
- No instalador de teste, o envio é real, mas só com o meu clique na confirmação.

AJUSTE NA CONFERÊNCIA
A variação da tela inicial pela fonte não pode ficar como "ruído conhecido". Espere a fonte carregar antes de capturar e confirme com 5 capturas seguidas aprovadas, sem mudar a tolerância.

SIGA NESTA ORDEM, NA MESMA EXECUÇÃO
1. Agenda e Marcar reunião, em modo simulado. Confira o fuso horário, a duração, o conflito de horário e a reunião cancelada.
2. Chat: pastas e Multi-sessões, sobre o trabalho do Matheus.
3. Ferramentas e gravação por voz, sobre o trabalho do Matheus.
4. Manutenção, Acompanhar e Configurações.
5. Etapas 3, 3B, 3C e 4.
6. Etapa 5: todos os testes, instalador de teste e RELATORIO.md.
Cada tela segue a lista de "pronta" da resposta 14, com teste de clique.

NÃO ENCERRE A CADA FASE
Commit feito e PROGRESSO.md atualizado é sinal para começar o item seguinte, não para me escrever. Só me escreva quando o instalador e o RELATORIO.md estiverem prontos, se achar envio real no item 1, ou se nada mais puder ser feito sem mim.
```

**Se ele parar antes do fim, cole só isto:**

```text
Continua. Leia o PROGRESSO.md e siga do próximo item até o RELATORIO.md e o instalador de teste, sem parar entre as fases e sem me perguntar nada.
```

---

## 14. Continuar até o fim, com as melhorias do Matheus (28/12/2026)

Cole **só esta**. A 13 já está dentro dela.

```text
Continua. Ótimo trabalho até aqui. Primeiro inclua as melhorias do Matheus; depois siga da Fase 2 até o relatório final, no modo automático, com as regras das respostas 10 e 11 (inclusive as Etapas 3B e 3C).

NÃO PARE PARA ME ATUALIZAR
O progresso vai no PROGRESSO.md, não em mensagem. Terminar uma fase não é motivo para parar: grave o commit, atualize o arquivo e comece a próxima na mesma hora. Só encerre com o RELATORIO.md e o instalador de teste prontos, ou se não houver mais nada que dê para fazer sem mim.

RESPOSTAS PARA O QUE VOCÊ PEDIU
1. Comparar modelos: autorizado, sem mim. 3 pedidos por modelo já liberado, com frases inventadas, na conversa "Medição de tempo". Compare acerto e tempo, use o mais rápido que acertar e deixe o atual como volta. Pare no primeiro aviso de limite.
2. Mensagens de teste: não arquive. Como leva a conversa inteira, deixe como está. Eu decido depois.
3. Voz falando de verdade: eu meço no fim. Deixe pronto um roteiro de 5 frases e a medição ligada só na versão de teste.

PRIMEIRO: INCLUIR AS MELHORIAS DO MATHEUS
O Matheus fez um push no repositório do app com melhorias que quero aproveitar, como multi-sessões e gravação de automação por voz. Faça isto antes da Fase 2, para não refazer o que já existe.

1. ENCONTRAR
- Rode git fetch no repositório do app e procure, em todas as branches remotas, os commits do Matheus que a minha branch ainda não tem. Confira autor, data e arquivos.
- Se houver mais de uma pessoa com esse nome, ou mais de uma branch, use os commits que tratam de multi-sessões, gravação e automação por voz, e anote como escolheu.
- Se não achar, ou se o acesso falhar, não contorne: anote no PROGRESSO.md o que procurou e siga com o resto.

2. ENTENDER, ANTES DE JUNTAR
Anote no PROGRESSO.md, por commit: o que faz, arquivos, telas, pacotes novos, mudanças em dados salvos e o que se sobrepõe ao que já fizemos. Procure também chave ou senha no código, envio sem clique e acesso novo a dados. Se achar, não copie esse trecho e anote onde está, sem mostrar o valor.

3. JUNTAR
- Só na minha branch local: git merge, ou cherry-pick se a branch dele tiver coisas sem relação. Preserve a autoria dele. Sem push, sem mexer na branch do Matheus nem na principal.
- Antes, marque o ponto atual com uma tag local, para voltar se der errado.
- Rode os testes antes e depois. Junte primeiro o que não tem conflito.

4. QUANDO OS DOIS MEXERAM NA MESMA COISA
- Funcionamento de multi-sessões e gravação por voz: parta do que o Matheus fez, se passar nos testes.
- Visual: vale o layout do apollo-ux. A tela nova usa as funções dele por baixo.
- Desempenho: mantenha as nossas melhorias (atalho sem modelo, consultas em paralelo, agenda guardada, fila da voz).
- Segurança: vale a regra mais rígida. Envio só com meu clique, e senha nunca é gravada na automação.
- Nunca descarte em silêncio algo dele. O que não entrar fica anotado, com o motivo.
- Mudança em dados salvos: só com cópia de segurança e conversão testada na pasta de dados de teste. Nunca nos meus dados reais.

5. TESTAR NA CÓPIA DE TESTE
- Multi-sessões: 3 conversas ao mesmo tempo; enviar em uma não trava as outras; fechar e abrir o app mantém todas.
- Gravação por voz: gravar, pausar, terminar, revisar, salvar e rodar uma automação simples em uma página de teste, sem enviar nada de verdade. A fala pode ser um áudio gerado.
- Confira se as 24 telas continuam aprovadas na demonstração.

ATENÇÃO NA FASE 2 EM DIANTE
As 24 telas aprovadas usam dados de exemplo. Isso prova o desenho, não o funcionamento. Uma tela só está pronta quando:
- mostra dados reais do app, sem nenhum nome, número ou texto de exemplo sobrando;
- cada botão chama a função real, ou avisa "Ainda não disponível" e está anotado;
- as linhas dela no FLUXO.md foram testadas na cópia de teste, com clique de verdade;
- continua funcionando com lista vazia, texto comprido, muitos itens e sem Outlook ou Teams;
- segue aprovada na conferência com os dados de exemplo.
Crie um teste que falhe se algum dado de exemplo aparecer fora da demonstração.

ORDEM
Melhorias do Matheus; Fase 2 (Hoje, Chat, Multi-sessões), 3, 4, 5, 6 e 7; Etapas 3, 3B, 3C e 4; Etapa 5 com testes, instalador e relatório.
Se o uso estiver acabando, priorize: Hoje, Chat, Check, Agenda e Tarefas funcionando; o envio só com clique; o instalador de teste. O resto fica na interface antiga, anotado.

NO RELATÓRIO, INCLUA TAMBÉM
- a causa dos 15 segundos do Outlook e o tempo de leitura antes e depois;
- por tela: desenho aprovado, ligada às funções reais, fluxo testado (sim ou não em cada);
- o que ficou "Ainda não disponível";
- uma tabela com cada melhoria do Matheus: entrou, entrou em parte ou ficou de fora, com o motivo e o teste feito. E a lista do que ele precisa saber ou revisar.

Comece agora pelas melhorias do Matheus e siga até o fim.
```

**Se ele parar antes do fim, cole só isto:**

```text
Continua. Leia o PROGRESSO.md e siga do próximo item até o RELATORIO.md e o instalador de teste, sem parar entre as fases e sem me perguntar nada.
```

---

## 13. Continua até o fim (NÃO USAR: já está dentro da 14)

```text
Continua. Ótimo trabalho até aqui. Siga da Fase 2 até o relatório final, no modo automático, com as regras das respostas 10 e 11 (inclusive as Etapas 3B e 3C).

NÃO PARE PARA ME ATUALIZAR
O progresso vai no PROGRESSO.md, não em mensagem. Terminar uma fase não é motivo para parar: grave o commit, atualize o arquivo e comece a próxima na mesma hora. Só encerre com o RELATORIO.md e o instalador de teste prontos, ou se não houver mais nada que dê para fazer sem mim.

RESPOSTAS PARA O QUE VOCÊ PEDIU
1. Comparar modelos: autorizado, sem mim. 3 pedidos por modelo já liberado, com frases inventadas, na conversa "Medição de tempo". Compare acerto e tempo, use o mais rápido que acertar e deixe o atual como volta. Pare no primeiro aviso de limite.
2. Mensagens de teste: não arquive. Como leva a conversa inteira, deixe como está. Eu decido depois.
3. Voz falando de verdade: eu meço no fim. Deixe pronto um roteiro de 5 frases e a medição ligada só na versão de teste.

ATENÇÃO NA FASE 2 EM DIANTE
As 24 telas aprovadas usam dados de exemplo. Isso prova o desenho, não o funcionamento. Uma tela só está pronta quando:
- mostra dados reais do app, sem nenhum nome, número ou texto de exemplo sobrando;
- cada botão chama a função real, ou avisa "Ainda não disponível" e está anotado;
- as linhas dela no FLUXO.md foram testadas na cópia de teste, com clique de verdade;
- continua funcionando com lista vazia, texto comprido, muitos itens e sem Outlook ou Teams;
- segue aprovada na conferência com os dados de exemplo.
Crie um teste que falhe se algum dado de exemplo aparecer fora da demonstração.

ORDEM
Fase 2 (Hoje, Chat, Multi-sessões), 3, 4, 5, 6 e 7; Etapas 3, 3B, 3C e 4; Etapa 5 com testes, instalador e relatório.
Se o uso estiver acabando, priorize: Hoje, Chat, Check, Agenda e Tarefas funcionando; o envio só com clique; o instalador de teste. O resto fica na interface antiga, anotado.

NO RELATÓRIO, INCLUA TAMBÉM
- a causa dos 15 segundos do Outlook e o tempo de leitura antes e depois;
- por tela: desenho aprovado, ligada às funções reais, fluxo testado (sim ou não em cada);
- o que ficou "Ainda não disponível".

Comece agora pela Fase 2.
```

**Se ele parar de novo antes do fim, cole só isto:**

```text
Continua. Leia o PROGRESSO.md e siga do próximo item até o RELATORIO.md e o instalador de teste, sem parar entre as fases e sem me perguntar nada.
```

---

## 12. Retomada: onde estamos e o que falta (28/12/2026)

```text
Voltei. Primeiro me diga onde estamos; depois, se faltar algo, termine.

PARTE 1 - SITUAÇÃO REAL (responda antes de editar qualquer coisa)
Leia PROGRESSO.md e RELATORIO.md, se existirem, e confira com o que está no código: git log, git status e a branch atual. Se o arquivo disser uma coisa e o código outra, vale o código. Não marque como pronto o que não foi testado.
Se esses arquivos não existirem, diga isso e reconstrua a situação pelo Git.

Me responda curto, para caber em uma ou duas fotos:
1. Em uma frase: terminou, parou no meio (em qual etapa e por quê) ou nem começou.
2. Uma tabela: Etapa 0, 1, 2 (por fase), 3, 3B, 3C, 4 e 5 | pronta, parcial ou não feita | testada, sim ou não.
3. Telas: quantas das 24 deram OK e quais faltam.
4. Tempos antes e depois: texto, agenda, voz.
5. Erros abertos e itens pulados, com o motivo.
6. Há mudança sem commit? O app da branch abre?
7. O instalador de teste existe? Onde está?
8. O que depende só de mim.

PARTE 2 - TERMINAR
Se faltar algo, siga sozinho a partir do primeiro item incompleto, na ordem das respostas 10 e 11, com as mesmas regras e limites. Antes, grave em um commit o que estiver pela metade e funcionando; o que estiver quebrado, conserte ou desfaça.
- Se a pasta apollo-ux estiver incompleta, copie só o que falta pela lista ARQUIVOS-UX.txt, sem zip. A nova UX não mudou desde o dia 24.
- Se o que parou foi o limite de uso, teste com 1 pedido. Se continuar bloqueado, faça o que não depende dele.
- Atualize o PROGRESSO.md a cada item.

PARTE 3 - SE JÁ ESTIVER TUDO PRONTO
Não comece nada novo. Rode de novo todos os testes, confirme que o instalador foi gerado a partir do último commit e me passe:
- como instalar e como voltar à versão de hoje, passo a passo;
- os meus dados, conversas e configurações continuam depois de instalar? Prove pelo código e faça cópia de segurança deles antes;
- os 10 testes mais importantes para eu fazer à mão, começando por voz, interrupção e envio com clique.
Não instale: eu faço isso depois de ver o resultado.
```

---

## 11. Complemento único da 10 (24/12/2026)

Já colou a 10? Cole **só este bloco**, uma vez. Ele junta tudo o que faltava.

```text
Complemento do modo automático. Não pare o que está fazendo e não me faça perguntas. Acrescente estes itens ao PROGRESSO.md. O que já estiver feito, não repita. Onde discordar da mensagem anterior, vale este. As outras regras e limites continuam iguais.

COPIAR A NOVA UX, SEM ZIP
Não baixe zip: é bloqueado aqui. Copie arquivo por arquivo, do mesmo jeito que copiou a pasta apolo.
- A lista completa, com o endereço de cada arquivo, está em https://raw.githubusercontent.com/Ronildoc095/apolo/main/ARQUIVOS-UX.txt (116 arquivos).
- Grave cada um no mesmo caminho dentro do projeto do app, na pasta apollo-ux. Copie os bytes como vieram: imagens e fonte são binários, e os textos não podem mudar de codificação nem de quebra de linha.
- Confira o tamanho e o sha256 de cada um com a lista. O que não bater, copie de novo.
- Comece pelos 68 primeiros, que são os essenciais. As 48 imagens de telas/ vêm por último: se alguma não vier, siga, porque o conferir.cjs gera as referências pelo protótipo.
- Se o endereço raw for bloqueado, use a página do arquivo em https://github.com/Ronildoc095/apolo/tree/nova-ux/apollo-ux. Se nada funcionar, não contorne: anote, faça as Etapas 1 e 4 e o que mais não depender do layout.

ETAPA 3B - O QUE AINDA FALTA DO APOLO (depois da Etapa 3, antes da 4)
a) Sites: abrir direto no resultado da busca (atalhos.ts) e rodar oculto ou visível, como eu pedir, sem travar a conversa. Continua exigindo meu clique para comprar, enviar ou apagar.
b) Fontes diretas que o app ainda não tem: bolsa (B3) e resultado de empresas (CVM), de fontes.ts, no chat e na voz. Se a rede bloquear, anote e deixe o caminho atual.
c) Ativação pelo nome no computador, fora da reunião: use o reconhecimento local (vosk) do Apolo, sem mandar som para fora enquanto espera. Desligada por padrão, com botão em Configurações e aviso visível de microfone ligado. A palavra é a que o app já usa. Se o modelo de voz local não puder ser baixado, não contorne: anote e siga.
d) No RELATORIO.md, inclua uma tabela com cada função do Apolo: igual, parcial ou não entrou, com o motivo e o tempo medido ao lado do tempo do Apolo.

ETAPA 3C - REUNIÃO DO TEAMS SEM DEPENDER SÓ DA LEGENDA (depois da 3B)
Objetivo: perceber o nome pelo som, como o Apolo, usando o agente de voz que já existe, sem alterar nada na Bridge.
a) Ouça o som da chamada no próprio computador com o reconhecimento local (vosk), só para achar o nome. Veja gramatica.ts e a parte de ativação da skill voz-multi-sessoes. Aceite as variações com que o nome costuma ser ouvido.
b) Mantenha a legenda ligada como segunda opção: vale o que perceber o nome primeiro, sem responder duas vezes.
c) Guarde só na memória os últimos 5 segundos de som. Quando o nome for ouvido, mande esse trecho e o que vier depois para o Realtime que já funciona, para a pergunta não chegar cortada. Fora disso, o som não sai do computador.
d) Deixe a conexão de voz pronta desde a entrada na reunião, se isso não gerar custo nem resposta sozinha.
e) Trave a saída no código: a voz só vai para o microfone da chamada durante um atendimento. Resposta que surgir fora disso é cancelada e nunca é ouvida.
f) Depois de responder, aceite a continuação pelo tempo que o app já usa e volte ao silêncio.
g) Teste com áudio gravado ou gerado, sem dado real: nome bem dito, nome abafado, duas pessoas falando juntas, "bits" dito em outro contexto e conversa sem o nome. Mostre acertos, falsos chamados e o tempo do fim da pergunta até o som. Não entre em reunião de verdade.
h) Só fica ligado se acertar mais do que a legenda sozinha, sem mais falsos chamados. Senão, deixe desligado e anote. Se o modelo local não puder ser baixado, anote e siga.

ORDEM: termine a etapa atual, siga a sequência normal, faça a 3B e a 3C depois da Etapa 3 e, por fim, as Etapas 4 e 5. Siga até o fim.
```

**Se ele parar no meio, cole só isto:**

```text
Continue de onde parou. Leia o PROGRESSO.md e siga até o fim, no modo automático, com as mesmas regras. Não me faça perguntas.
```

---

## 10. MODO AUTOMÁTICO: terminar tudo, de ponta a ponta (24/12/2026)

Já colada. O que faltava está na 11.

```text
Vou ficar fora e não consigo aprovar nada. Trabalhe sozinho, sem parar, até concluir tudo: as melhorias de desempenho que faltam e a interface nova. Esta mensagem é o meu ok para todas as fases abaixo e substitui todo "pare", "pergunte" e "espere meu ok" das mensagens anteriores e do apollo-ux/PROMPT.md. As outras regras continuam valendo.

COMO DECIDIR SEM MIM
- Não faça perguntas nem abra quadro de escolha. Na dúvida, escolha a opção mais simples e mais fácil de desfazer, anote e siga.
- Se der erro, ache a causa e tente até 3 vezes, por caminhos diferentes. Se não resolver, desfaça só aquela parte, anote e vá para o próximo item. Nunca deixe o app quebrado para seguir em frente.
- Se uma ação pedir uma aprovação que só eu posso dar, não contorne: anote e siga com o que não depende dela.
- Não desative teste, não mude a tolerância da conferência e não invente resultado para dizer que passou.

DIÁRIO
Crie PROGRESSO.md na raiz do projeto do app e atualize a cada item: feito, pulado (com motivo), próximo passo, decisões tomadas por mim. Se a conversa for interrompida ou resumida, leia esse arquivo e continue de onde parou. Um commit por item, sempre com o app abrindo.

LIMITES QUE NÃO MUDAM, MESMO SEM MIM
- Não envie e-mail, mensagem, convite nem lembrete de verdade. Nos testes, tudo em ensaio.
- Não apague dados, histórico, conversas nem arquivos meus. Não toque nos meus arquivos alterados fora da pasta do app.
- Sem push, merge ou publicação. "Aprovar e lançar" fica simulado.
- Não crie, altere nem publique agente na Bridge. Não mude login, permissões, agente local nem lista de modelos.
- Não contorne bloqueio, limite de uso, proxy, certificado ou política do banco.
- Não mostre nem grave chave, token ou dado pessoal.
- Não feche, reinicie, atualize nem substitua o app instalado, e não reinicie o computador. Só encerre programas que você mesmo abriu.
- Demandas não muda. No boneco flutuante, só "Bits" vira "Apollo" nos textos.

AUTORIZADO
- Abrir uma cópia de desenvolvimento do app para testar, em porta e pasta de dados separadas das que eu uso, com o login normal do app. Se ela exigir login manual, ou só funcionar com os meus dados de verdade, use o modo de demonstração e anote.
- Instalar pacotes que já estão no package.json do projeto, pelo registro do banco. Pacote novo, só se for indispensável, e anote.
- Gerar o instalador de teste, sem instalar.

ETAPA 0 - PREPARAR
Termine o que estiver aberto (mudança 1, mudança 2 do Outlook e medição) e grave os commits. Copie a pasta apollo-ux da branch nova-ux para o projeto, como está abaixo, sem alterar nada nela. Leia README, ESPECIFICACAO, FLUXO, prototipo.html e medidas/BLOCOS.md. Faça a Fase 0 do apollo-ux/PROMPT.md e grave o resultado no PROGRESSO.md, inclusive a tabela "função atual -> lugar novo".

COPIAR A NOVA UX, SEM ZIP
Não baixe zip: é bloqueado aqui. Copie arquivo por arquivo, do mesmo jeito que copiou a pasta apolo.
- A lista completa, com o endereço de cada arquivo, está em https://raw.githubusercontent.com/Ronildoc095/apolo/main/ARQUIVOS-UX.txt (116 arquivos).
- Grave cada um no mesmo caminho dentro do projeto do app, na pasta apollo-ux. Copie os bytes como vieram: imagens e fonte são binários, e os textos não podem mudar de codificação nem de quebra de linha.
- Confira o tamanho e o sha256 de cada um com a lista. O que não bater, copie de novo.
- Comece pelos 68 primeiros, que são os essenciais. As 48 imagens de telas/ vêm por último: se alguma não vier, siga, porque o conferir.cjs gera as referências pelo protótipo.
- Se o endereço raw for bloqueado, use a página do arquivo em https://github.com/Ronildoc095/apolo/tree/nova-ux/apollo-ux. Se nada funcionar, não contorne: anote, faça as Etapas 1 e 4 e o que mais não depender do layout.

ETAPA 1 - DESEMPENHO NO SERVIDOR (branch desempenho-apolo)
a) mudança 3: consultas de leitura ao mesmo tempo, com memória curta só para dado público;
b) preparo antes do modelo: carregar em paralelo o que hoje é um depois do outro, e criar a sessão antes do pedido;
c) instruções curtas para pedido simples, só com o contexto necessário;
d) voz: trocar a trava fixa de 3 s da fila pelo aviso real de fim da resposta, e rever a espera de 4 s;
e) comparar os modelos já liberados, com poucos pedidos (3 por modelo), e usar o mais rápido que acertar. Deixe em configuração, com o atual como volta;
f) aviso claro quando o limite de uso acabar, mantendo o que não precisa do modelo.
Meça antes e depois. O que não melhorar, desfaça.

ETAPA 2 - INTERFACE NOVA (branch nova, a partir da desempenho-apolo)
Siga as Fases 1 a 7 do apollo-ux/PROMPT.md, em ordem, sem parar entre elas. Decisões já tomadas:
- Robô das telas: o do protótipo. O de pelúcia fica guardado.
- Mantenha a interface antiga funcionando, com uma configuração para voltar a ela. No instalador de teste, a nova é a padrão.
- Função atual sem lugar no layout: mantenha acessível em Configurações e anote.
- Item do layout sem função real: mantenha o visual, mostre "Ainda não disponível" ao clicar e anote. Nada fingido com cara de verdadeiro.
- Estado que falta desenhar (carregando, erro, sem conexão, arquivadas): use os componentes do próprio layout e anote.
- Os números e listas vêm das funções reais que já existem, uma fonte só para cada número.
- Conferência em 1440x940 e 1366x768, no modo de demonstração, sem dado real nas imagens. Depois de 3 rodadas de correção em uma tela, anote a diferença que sobrou e siga.

ETAPA 3 - VOZ E CHAT NA INTERFACE NOVA
a) mostrar a resposta do chat conforme chega;
b) tirar a trava que impede a segunda tarefa durante a conversa;
c) parar o som na hora em que eu falo por cima, com o corte local (interrupcao.ts do Apolo) e o truncate;
d) manter a voz pelo Realtime da Bridge, como está.

ETAPA 3B - O QUE AINDA FALTA DO APOLO (depois da Etapa 3, antes da 4)
a) Sites: abrir direto no resultado da busca (atalhos.ts) e rodar oculto ou visível, como eu pedir, sem travar a conversa. Continua exigindo meu clique para comprar, enviar ou apagar.
b) Fontes diretas que o app ainda não tem: bolsa (B3) e resultado de empresas (CVM), de fontes.ts, no chat e na voz. Se a rede bloquear, anote e deixe o caminho atual.
c) Ativação pelo nome no computador, fora da reunião: use o reconhecimento local (vosk) do Apolo, sem mandar som para fora enquanto espera. Desligada por padrão, com botão em Configurações e aviso visível de microfone ligado. A palavra é a que o app já usa. Se o modelo de voz local não puder ser baixado, não contorne: anote e siga.
d) No RELATORIO.md, inclua uma tabela com cada função do Apolo: igual, parcial ou não entrou, com o motivo e o tempo medido ao lado do tempo do Apolo.

ETAPA 3C - REUNIÃO DO TEAMS SEM DEPENDER SÓ DA LEGENDA (depois da 3B)
Objetivo: perceber o nome pelo som, como o Apolo, usando o agente de voz que já existe, sem alterar nada na Bridge.
a) Ouça o som da chamada no próprio computador com o reconhecimento local (vosk), só para achar o nome. Veja gramatica.ts e a parte de ativação da skill voz-multi-sessoes. Aceite as variações com que o nome costuma ser ouvido.
b) Mantenha a legenda ligada como segunda opção: vale o que perceber o nome primeiro, sem responder duas vezes.
c) Guarde só na memória os últimos 5 segundos de som. Quando o nome for ouvido, mande esse trecho e o que vier depois para o Realtime que já funciona, para a pergunta não chegar cortada. Fora disso, o som não sai do computador.
d) Deixe a conexão de voz pronta desde a entrada na reunião, se isso não gerar custo nem resposta sozinha.
e) Trave a saída no código: a voz só vai para o microfone da chamada durante um atendimento. Resposta que surgir fora disso é cancelada e nunca é ouvida.
f) Depois de responder, aceite a continuação pelo tempo que o app já usa e volte ao silêncio.
g) Teste com áudio gravado ou gerado, sem dado real: nome bem dito, nome abafado, duas pessoas falando juntas, "bits" dito em outro contexto e conversa sem o nome. Mostre acertos, falsos chamados e o tempo do fim da pergunta até o som. Não entre em reunião de verdade.
h) Só fica ligado se acertar mais do que a legenda sozinha, sem mais falsos chamados. Senão, deixe desligado e anote. Se o modelo local não puder ser baixado, anote e siga.

ETAPA 4 - SEGURANÇA
a) e-mail, mensagem e convite só saem com o clique em Enviar. "Enviar" ou "sim" falado abre a confirmação na tela, mas não envia;
b) na reunião, recusar agenda, e-mail e mensagens de outra pessoa, e pedir "Pode falar" na tela antes de dizer algo meu em voz alta;
c) na reunião, o nome mostra "assistente de IA" e ele se apresenta ao entrar. Não entre em reunião de verdade para testar.
O agente de voz só para reunião e o envio contínuo do som à Bridge ficam só como proposta escrita: dependem do banco. A Etapa 3C não depende disso.

ETAPA 5 - TESTAR E EMPACOTAR
- Rode todos os testes do app e crie testes para o que mudou.
- Abra a cópia de desenvolvimento e percorra o FLUXO.md linha por linha. Marque: passou, falhou ou não deu para testar.
- Confira se nada chama as telas antigas por engano, se não há erro no console e se o app abre e fecha sem travar.
- Meça: abertura do app, Enter até a resposta, fim da fala até o som, leitura da agenda.
- Gere o instalador de teste, com nome diferente do atual. Não instale. Escreva como instalar e como voltar à versão de hoje.

ECONOMIA DO LIMITE DE USO
Não use o modelo do app para o que um teste local resolve. Se o limite acabar, continue com tudo o que não depende dele. Se você mesmo ficar sem uso, deixe o PROGRESSO.md pronto para retomar.

NO FIM, ESCREVA RELATORIO.md E ME MOSTRE
1. o que ficou pronto e o que foi pulado, com o motivo;
2. tempos antes e depois;
3. a tabela das 24 telas com o resultado da conferência;
4. testes: quantos passaram e quais falharam;
5. as decisões que tomou no meu lugar;
6. o que só eu posso fazer: aprovar, instalar, testar com microfone, pedir ao banco;
7. onde está o instalador de teste e como voltar atrás.

Comece agora pela Etapa 0 e siga até o fim.
```

---

## 9. Nova UX: trocar a interface do Bits pelo layout do Apollo (24/12/2026)

A nova UX está na branch **`nova-ux`**, pasta `apollo-ux`, e não na `main`. Não use zip: copie pela lista de [ARQUIVOS-UX.txt](ARQUIVOS-UX.txt).

Se a resposta 8 ainda estiver rodando, espere terminar antes de colar esta.

```text
Chegou um pedido novo: trocar a interface do meu app pelo layout aprovado, que está na branch nova-ux do repositório https://github.com/Ronildoc095/apolo, pasta apollo-ux. Ela não está na main.

ANTES DE COMEÇAR
1. Termine o que estiver em andamento da mensagem anterior (medição e mudança 2, do Outlook), grave os commits e me mostre os números. Não deixe trabalho pela metade.
2. A mudança 3 de desempenho fica pausada. Não a perca de vista: voltamos a ela depois da Fase 2 da interface.
3. Copie a pasta apollo-ux inteira para dentro do projeto do app, sem alterar nada nela. Confira que vieram README.md, PROMPT.md, ESPECIFICACAO.md, FLUXO.md, prototipo.html e as pastas estados, medidas, telas, conferir, fonte e icones.

O PEDIDO
Siga o comando que está em apollo-ux/PROMPT.md, com as fases dele. Agora faça só a Fase 0, que é só leitura, e pare.

O QUE ESTE PEDIDO MUDA
- A regra "não mude o visual" deixa de valer para as telas que o layout cobre. Continua valendo para Demandas e para o boneco flutuante, onde só "Bits" vira "Apollo" nos textos.
- O robozinho de pelúcia da pasta icones fica em espera. Nas telas, use o robô do protótipo. Não troque o boneco flutuante.
- Onde esta mensagem e o PROMPT.md da pasta apollo-ux discordarem, vale esta.

CUIDADOS QUE O COMANDO NÃO TRAZ
- Crie a branch da interface a partir da desempenho-apolo, para não perder as melhorias. Interface e desempenho em commits separados. Sem push nem merge sem o meu ok.
- A interface nova chama as mesmas funções que já existem. Não refaça conexão, login, voz, reunião nem o atalho sem modelo.
- A tela nova não pode deixar o app mais lento. Meça antes e depois: tempo até a tela inicial aparecer e tempo do Enter até a resposta.
- "Pedir ao Apollo" executa tarefas sem outra aprovação, mas qualquer mensagem, e-mail ou convite para outra pessoa só sai com o meu clique em Enviar. "Enviar" ou "sim" falado não vale como clique nas telas novas.
- "Aprovar e lançar", em Manutenção, faz commit e push. Nos testes e na demonstração, isso fica simulado. De verdade, só com o meu clique.
- O modo de demonstração usa só os dados de exemplo do protótipo. Nenhuma imagem de conferência pode ter dado real do banco.
- Para a conferência, use o Electron que o app já tem. Não baixe outro.
- Nomes de pastas, chaves, tabelas e a palavra de ativação por voz continuam como estão.

NA FASE 0, ME MOSTRE
a) a tecnologia da interface atual e os arquivos que vão mudar;
b) a tabela "função atual -> lugar no layout novo", com tudo o que ficou sem lugar;
c) o que o layout mostra e o app ainda não faz de verdade, com o tamanho de cada item: pequeno, médio ou grande;
d) os pontos em que layout e regras de segurança se chocam;
e) como voltar atrás, e como manter a interface antiga disponível até a nova ficar pronta;
f) uma estimativa de quanto do limite mensal de uso isso consome, e o que dá para fazer gastando menos;
g) a ordem que você recomenda.

Não edite nada na Fase 0. Pare e espere meu ok.
```

---

## 8. Limite renovado: medir e seguir para o Outlook (24/12/2026)

Cole só esta. Ela vale no lugar da 7, tendo colado a 7 ou não.

```text
O limite de uso foi renovado. Esta mensagem substitui a anterior. O que já estiver feito, não repita: só me mostre o resultado.

1. GRAVAR A MUDANÇA 1
Um commit próprio na branch desempenho-apolo, sem push nem merge, sem incluir meus arquivos alterados fora da pasta do app.

2. MEDIR O "ANTES", NO APP INSTALADO (ele ainda não tem a mudança)
- Faça 1 pedido para confirmar que o limite voltou. Se vier erro, pare e me avise.
- Depois, 3 vezes cada: "que horas são"; "cotação do dólar"; "minha agenda de hoje"; "clima em São Paulo e cotação do euro". O pedido por voz eu faço quando você pedir.
- Pare no primeiro erro de limite. Não contorne com outra conta ou outro caminho.
- Use uma conversa separada, com o nome "Medição de tempo". Se não der, avise antes de gravar no meu chat.
- Confira se cada resposta veio certa. Erro rápido não conta como tempo.

3. MEDIR O ATALHO NOVO, SEM O MODELO
Por um script que chama direto a função, com as fontes reais: hora, dólar, clima, e "clima e euro", 5 vezes cada, a primeira sem memória. Diga se a rede bloqueou alguma fonte. Deixe claro que é o tempo do atalho, não o do Enter até a tela.

4. LIMPAR
Pode arquivar, sem apagar, as 25 mensagens de erro da primeira medição. Antes, mostre como identificou que são só essas.

5. MUDANÇA 2: OUTLOOK (ok para fazer)
- Comece pela causa dos 15 segundos: meça cada etapa da leitura, gravando só o nome da etapa e os milissegundos, sem assunto, nomes nem conteúdo.
- Meça a leitura 5 vezes antes e 5 depois.
- Use a última agenda lida, mostrando a hora da leitura, e renove em segundo plano. Se passou de 15 minutos ou é de outro dia, diga isso. Se não houver nenhuma, avise que está lendo. Se a renovação trouxer mudança, me avise.
- Para marcar, mudar ou responder reunião, leia de novo antes.
- Se corrigir a causa exigir trocar o método de leitura, só me traga a proposta.
- Commit separado, todos os testes do app e git diff provando que o visual não mudou.

6. NÃO FAÇA AGORA
Não instale nada, não gere instalador, não abra uma segunda cópia do app e não comece a mudança 3. O "depois" completo fica para um instalador de teste único, com as 3 mudanças prontas e a versão atual guardada.

ME MOSTRE NO FIM, em uma tabela: pedido, antes (mediana e pior), atalho novo (mediana e pior); e a leitura do Outlook antes e depois, com a causa encontrada.

Uma proposta para trazer junto, sem fazer: quando o limite acabar, o app dizer claramente "limite de uso do mês atingido" e continuar atendendo o que não precisa do modelo.

Pare e espere meu ok.
```

---

## 7. Limite de uso atingido: o que dá para fazer sem o modelo (24/12/2026) (substituída pela 8)

```text
Boa decisão de parar. Não contorne o limite: nada de outra conta, outro login ou outro caminho até o modelo. Eu falo com a equipe responsável.

DECISÕES
1. "Antes": esperar o limite voltar e medir com os mesmos pedidos. Os 5,4 s da voz ficam só como referência, não como prova.
2. "Depois": não abra uma segunda cópia e não instale nada agora. Quando o limite voltar e as 3 mudanças estiverem prontas, geramos um instalador de teste só uma vez, guardando a versão atual para eu poder voltar.

AGORA, SEM USAR O MODELO
a) Grave a mudança 1 em um commit próprio na branch desempenho-apolo. Não faça push nem merge. Não inclua meus arquivos alterados fora da pasta do app.
b) Meça o atalho por um script de teste que chama direto a função dele, com as fontes reais: hora, dólar, clima e "clima e euro", 5 vezes cada, a primeira sem memória. Isso não passa pelo modelo nem pelo meu chat. Mostre mediana e pior caso, e diga se a rede bloqueou alguma fonte.
c) Pode arquivar, sem apagar, as 25 mensagens de teste do chat. Antes, me mostre como identificou que são só essas.

OK PARA A MUDANÇA 2 (Outlook), com os cuidados da resposta 6. Ela também não depende do modelo:
- comece pela causa dos 15 segundos: meça cada etapa da leitura, só com nome da etapa e milissegundos, sem assunto, nomes nem conteúdo;
- meça a leitura 5 vezes antes e 5 depois;
- faça a parte de usar a última leitura, mostrando a hora, e renovar por trás;
- se a correção da causa exigir trocar o método de leitura, só me traga a proposta;
- grave em um commit separado, rode os testes e prove que o visual não mudou.

PARA AS PRÓXIMAS MEDIÇÕES COM O MODELO
- Antes de começar, faça 1 pedido só para ver se o limite voltou.
- 3 repetições em vez de 5, para gastar menos. Pare no primeiro erro de limite.
- Não grave as medições no meu chat. Se não houver como, me avise antes.

UMA PROPOSTA PARA ME TRAZER (não faça ainda)
Quando o limite acabar, o app deve dizer claramente "limite de uso do mês atingido", em vez de um erro genérico, e continuar atendendo o que não precisa do modelo. Diga como está hoje e o que mudaria.

Termine a mudança 2, mostre os números e pare. A mudança 3 só depois do meu ok.
```

---

## 6. Ok para as 3 mudanças, com cuidados (24/12/2026)

**Primeiro, clique no quadro de perguntas:** `Sim, nas 3` · `Os dois` · `Deixar como está` · **Responder**.

**Depois, cole isto:**

```text
Ótimo relatório. Ok para as 3 mudanças da letra d), uma por vez, nesta ordem, e para a medição de tempos desligada por padrão. Antes de tudo, veja se há alteração minha ainda não gravada no Git: preserve e me avise, não descarte nem misture com as suas.

CUIDADOS EM CADA UMA

1. Atalhos sem modelo no texto
- Só quando o pedido inteiro for simples ("que horas são", "cotação do dólar", "clima em São Paulo e cotação do euro"). Se houver qualquer coisa a mais, como histórico, cálculo, comparação, projeto, carteira ou opinião, vai para o modelo como hoje.
- Em "X e Y", use o atalho só se TODAS as partes forem simples.
- Se a fonte falhar ou demorar mais de 3 segundos, siga para o modelo.
- Cotação e notícia mostram a fonte e a hora do dado.
- Crie testes com pelo menos 10 frases que devem usar o atalho e 10 parecidas que não devem, como "por que o dólar subiu" e "quanto o dólar pesou no projeto".

2. Nunca esperar o Outlook
- Mostre a última agenda lida com a hora da leitura ("atualizada às 10:32") e renove em segundo plano.
- Se a renovação trouxer mudança, atualize a resposta ou me avise. Nunca apresente dado antigo como se fosse de agora.
- Se a leitura tiver mais de 15 minutos, ou for de outro dia, diga isso antes da resposta. Se não houver nenhuma, espere, mas avise que está lendo.
- Para marcar, mudar ou responder reunião, leia de novo antes. Não decida com dado guardado.
- Descubra também POR QUE a leitura leva 15 segundos. No meu PC, o Apolo leu a agenda do dia em cerca de 2,3. Compare com src/email.ts e public/outlook.ps1: auxiliar aberto o tempo todo, período filtrado e poucos campos. Traga a causa e a proposta; não troque o método sem o meu ok.

3. Consultas ao mesmo tempo, com memória curta
- Só para leitura. Nada que envie, grave ou altere roda em paralelo nem se repete.
- Se uma consulta falhar, as outras continuam, e a resposta diz qual faltou.
- Memória só para dado público. E-mail, agenda, chat e projetos ficam fora dela.
- Erro não fica guardado.

MEDIÇÃO
Mesmos 5 pedidos, 5 vezes cada, antes e depois. Mostre mediana e pior caso. Se não melhorar, desfaça. Rode os testes que o app já tem e prove com git diff que o visual não mudou.

SEGUNDA RODADA (só me traga a proposta, não faça agora)
Seus números mostram que, na voz, o peso está na resposta do modelo (5,4 s) e no preparo (2,5 s). Quero um plano, com ganho esperado e risco, para:
a) trocar a trava fixa de 3 s da fila pelo aviso real de fim da resposta, e rever a espera de 4 s;
b) tirar a trava que impede a segunda tarefa durante a conversa;
c) parar o som na hora em que falo por cima, com o corte local e o truncate;
d) preparar em paralelo o que hoje é carregado um depois do outro, e criar a sessão antes de eu pedir;
e) instruções curtas para pedido simples, mandando só o contexto necessário;
f) comparar os modelos já liberados, na voz e nos pedidos com várias ferramentas;
g) mostrar a resposta do chat conforme chega. Isso muda o comportamento da tela: só com o meu ok.

SEGURANÇA (entra na segunda rodada, antes da reunião)
- Enviar e-mail ou mensagem só com o meu clique. Hoje "enviar" ou "sim" falado também confirma, e outra pessoa na sala ou na chamada poderia disparar um envio. Me mostre onde muda e o que deixa de funcionar.
- Na reunião, recusar agenda, e-mail e mensagens de outra pessoa, e pedir "Pode falar" na tela antes de dizer algo meu em voz alta.

REUNIÃO (por último)
Não altere o agente de voz atual nem crie outro agora. Minha preferência é um agente separado, só para reunião, para não arriscar a voz que já funciona. Traga a configuração proposta e o que preciso autorizar. Mandar o som da reunião o tempo todo à Bridge, e não só depois do nome, depende de aprovação do banco: até lá, continua como está.

Faça a mudança 1, mostre os números e pare. Só siga para a 2 depois do meu ok.
```

---

## 5. Complemento da 4: voz e reunião do Teams em tempo real (24/12/2026)

Cole depois da resposta 4. Ela continua valendo.

```text
Complemento: além da velocidade, quero manter no Bits as funções do Apolo que ele ainda não tem. Continue só na leitura, sem editar nada, e acrescente à sua resposta:

1. TABELA DE FUNÇÕES: para cada uma, diga se o Bits já tem, tem em parte ou não tem, com arquivo e linha:
   - conversa por voz contínua por WebSocket, com interrupção;
   - ativação pelo nome;
   - várias tarefas ao mesmo tempo durante a conversa;
   - entrar na reunião do Teams pelo link, ouvir e responder em voz quando for chamado;
   - transcrever e resumir a reunião;
   - ler e enviar e-mail e chat do Teams, com meu clique para enviar;
   - navegar em sites, oculto ou visível.

2. VOZ: a conexão continua sendo o Realtime da Bridge que já funciona. Diga se o áudio vai direto do app por WebSocket ou passa por etapas no caminho, e onde há espera: detecção do fim da fala, tamanho dos blocos de áudio, fila para tocar o som, ferramenta que trava a conversa.

3. REUNIÃO DO TEAMS: leia no Apolo src/participante.ts, src/reuniao.ts e, na skill voz-multi-sessoes, a parte "Participante: por que é rápido". O Apolo usa o GPT-Live; no Bits seria o Realtime. Diga o que precisa ser adaptado:
   - o som da reunião entra direto na voz, e a voz sai pelo microfone da chamada, sem passar por legenda nem caixa de som;
   - com o Realtime, desligue a resposta automática a cada pausa (create_response: false). Ele só responde quando me chamarem pelo nome dele, ou logo depois, na continuação;
   - tudo que ele falar sobre meu e-mail, agenda ou chat exige minha autorização na tela. Agenda e mensagens de outra pessoa são recusadas;
   - ele entra visível como assistente de IA e se apresenta.
   Diga também o que falta instalar e o que o banco pode bloquear (robô, convidado, navegador automatizado, gravação ou transcrição). Não contorne nada.

4. MEDIÇÕES QUE VOU QUERER, antes e depois:
   - do fim da minha fala até o começo do som da resposta;
   - do momento em que falo por cima até o som parar;
   - na reunião, do fim da pergunta até o começo da resposta.
   Referência do Apolo no meu PC, com GPT-Live: cerca de 1,5 segundo na primeira.

Não some isso às 3 mudanças da letra d). Faça uma segunda lista, com a ordem recomendada. A reunião fica por último, depois que a voz estiver rápida e estável.
Pare e espere meu ok.
```

---

## 4. MUDANÇA DE CAMINHO: levar as melhorias do Apolo para o Bits (24/12/2026)

Esta resposta substitui a 3. Se a 3 já foi colada, cole esta em seguida.

```text
PARE: mudou o objetivo. Esqueça as opções A2, B e C e as duas autorizações anteriores. Não suba um segundo agente e não instale pacotes. Se já fez algo disso, me diga o que fez e como desfazer, antes de continuar.

O QUE EU QUERO DE VERDADE
O Bits já está conectado à Bridge no ambiente de desenvolvimento e funciona, no chat e na voz pelo Realtime. Não é para conectar o Apolo à Bridge. É para deixar o Bits tão rápido quanto o Apolo, trazendo as técnicas dele para dentro do código do Bits.

NÃO MEXA
- na conexão com a Bridge, no login, no agente local, na lista de modelos e no Realtime que já funcionam;
- no visual. A única exceção continua sendo o desenho do robozinho.
Não use o provedor.ts do Apolo nem a skill bridge-bradesco para trocar a conexão.

O QUE LER NO APOLO
- skills/voz-multi-sessoes/SKILL.md, seção "Desempenho: onde estava a espera"
- src/executorOpenAI.ts, gerenciador.ts, limitador.ts, fontes.ts, atalhos.ts, email.ts, teams.ts, interrupcao.ts

TÉCNICAS PARA COMPARAR COM O BITS
1. Pedido simples não passa por um modelo só para ser separado (umPedidoSo).
2. Quando a ferramenta já devolve a frase pronta, não há segunda ida ao modelo para reescrever (PRONTAS e "basta").
3. Várias ferramentas rodam ao mesmo tempo (Promise.all), não uma depois da outra.
4. Pedidos diferentes rodam em paralelo, sem um travar o outro (gerenciador e limitador).
5. Bolsa, taxas e notícias vêm de fonte direta, com memória curta, antes de busca aberta (fontes.ts).
6. Site abre direto no resultado da busca, sem o modelo procurar o campo (atalhos.ts).
7. Outlook e Teams ficam preparados desde a abertura do app, e a leitura fica guardada por pouco tempo (aquecer e adiantar).
8. A voz não espera tarefa demorada: diz que começou, segue a conversa e conta o resultado depois.
9. O som para na hora em que eu falo por cima (interrupcao.ts).
10. Modelo rápido e pouco raciocínio para tarefa simples; modelo forte só para o que precisa. Resposta curta e instruções enxutas.
Se o Bits já fizer alguma, diga onde e não refaça.

SOBRE O GEMINI: ele aceita só uma ferramenta por rodada no agente local. Não mude o agente local. Veja se compensa o Bits usar outro modelo já liberado só nos pedidos que precisam de várias ferramentas, e prove com tempo medido.

AGORA, SÓ LEITURA (não edite nada):
a) siga o caminho de um pedido no Bits, do meu Enter até a resposta aparecer, e da minha fala até o som. Liste cada etapa, com arquivo e linha, e quantas idas ao modelo acontecem;
b) faça uma tabela com as 10 técnicas: o Bits já tem, tem em parte ou não tem; onde entraria; ganho esperado; risco;
c) se já existirem tempos nos registros do app, use-os, sem mostrar conteúdo de conversa. Se não existirem, proponha uma medição que grave só etapa e milissegundos, desligada por padrão;
d) recomende as 3 mudanças de maior ganho e menor risco, em ordem.

DEPOIS DO MEU OK
Crie uma branch ou cópia de segurança. Meça o antes. Faça uma mudança por vez, meça o depois com os mesmos pedidos e me mostre os dois números. Se não melhorar, desfaça.
Meça com estes pedidos, 5 vezes cada: "que horas são"; "cotação do dólar"; "minha agenda de hoje"; "clima em São Paulo e cotação do euro"; e um pedido por voz.

Pare depois da letra d) e espere meu ok.
```

---

## 3. Como seguir na Fase 2: opção A2 (24/12/2026) (NÃO USAR: substituída pela 4)

```text
Sigo com a A2: pelo agente local, com um modelo que não seja Gemini. Não faça a B nem a C.

MODELO
Não comece pelo Opus: ele tende a ser lento e caro para respostas rápidas. Compare, nesta ordem, os que eu já tenho liberados:
   1º GPT-6 luna (o motor do Apolo foi feito com ele). Confirme que o agente local converte para Responses quando o Apolo pede em /v1/chat/completions, incluindo tools e várias tool_calls.
   2º Claude Haiku, se não usar o caminho assíncrono que precisa ficar consultando.
   3º Claude Sonnet.
   Opus só se nenhum dos três passar.
Fica o mais rápido que passar em tudo: ferramentas, várias chamadas na mesma resposta e JSON com esquema. Deixe em MODELO, sem fixar no código. O chat do app continua com o modelo dele.

AUTORIZAÇÃO 1: subir o agente de teste com npm run dev:web. Pode, com estas condições:
- só em 127.0.0.1, em porta diferente da do app aberto, sem fechar nem alterar o app;
- leia o script antes e me avise se ele apagar, migrar ou gravar algo nos dados que o app usa. Nesse caso, pare;
- eu mesmo faço o login se ele pedir. Não abra, não copie e não mostre credencial;
- a regra de quais modelos posso usar continua valendo;
- encerre no fim só o agente de teste que você abriu.

AUTORIZAÇÃO 2: instalar os pacotes, só dentro da pasta apolo. Use este comando, que não baixa o Electron nem roda scripts de instalação:
   npm ci --omit=dev --ignore-scripts
Ele instala ws, playwright-core e vosk-browser, nas versões do package-lock.json. Use o registro de pacotes configurado pelo banco. Se for bloqueado, não contorne: pare e me mostre o erro. A pasta node_modules não entra no git.

ORDEM
a) cópia de segurança ou branch, e me diga como voltar atrás;
b) instalar os pacotes;
c) subir o agente de teste;
d) testar os modelos, só com frases inventadas, sem e-mail, agenda nem dado do banco;
e) rodar o testeBridge com o modelo escolhido, com voz e transcrição vazias;
f) encerrar o agente de teste.

ME MOSTRE
- uma tabela por modelo: ferramentas, várias chamadas, JSON com esquema, tempo médio de 5 pedidos simples e de 5 com ferramenta;
- a saída real do testeBridge, sem chave, token nem endereço;
- 4 pedidos ao mesmo tempo: o tempo total e o de cada um;
- o git diff provando que nenhum arquivo visual mudou.

PARA A FASE 3 (não faça agora, só me diga o plano)
No app de verdade, a chave local muda a cada abertura e fica só na memória. O motor deve recebê-la do próprio app, em memória, pelo processo principal, usando IA_AUTENTICACAO=agente e usarToken(). Nunca grave a chave em arquivo, log ou variável de ambiente, nem mande para a tela.

Pare no fim da Fase 2 e espere meu ok.
```

---

## 2. Escolhas para começar a Fase 2 (24/12/2026)

```text
Respostas:

1. Caminho do texto: opção A, pelo agente local. Antes de ligar, confirme com uma chamada de teste que ele:
   - aceita "tools" no pedido e devolve "tool_calls" para o Apolo executar, sem executar ferramentas dele por conta própria;
   - aceita várias chamadas de ferramenta na mesma resposta;
   - aceita resposta em JSON com esquema (response_format);
   - não mistura histórico nem instruções do chat do app com os pedidos do Apolo;
   - atende vários pedidos ao mesmo tempo, sem fila.
   Se algum item falhar, pare e me mostre. Aí avaliamos a opção B. Não mude o agente local sem me perguntar.
   O agente local deve ser acessado só por localhost ou 127.0.0.1. Me diga como ele confere quem está chamando.

2. Modelo de texto: sim, o mesmo do chat. Deixe em configuração (MODELO), não fixo no código. Se ele recusar o nível de raciocínio, use IA_RACIOCINIO=0. Me mostre o tempo de resposta de 5 pedidos simples e de 5 com ferramenta.

3. Ficha do agente de voz: pode consultar, só leitura. Não altere, não publique e não crie agente nenhum na Bridge. Não mostre token nem dados internos no resultado.

Sobre a voz (não faça agora, é da Fase 5):
- O modelo de voz não bloqueia a Fase 2. Siga sem ele, com MODELO_VOZ vazio.
- Hipótese para conferir na ficha: o gpt-live-1 pode ter falhado porque a rota de voz de hoje fala o protocolo Realtime, e o gpt-live-1 usa outro protocolo, com outros eventos. Verifique se a Bridge oferece uma rota própria para o gpt-live-1.
- Se não oferecer, usamos só o Realtime, sem perder 5 segundos tentando o outro.
- Se o gpt-live-1 exigir um agente novo na Bridge, me pergunte antes de criar.

Transcrição desligada e testes dentro do Electron: ok.

OK para a Fase 2, e só ela:
a) faça a cópia de segurança ou a branch e me diga como voltar atrás;
b) ligue o texto pela opção A;
c) rode o testeBridge e me mostre a saída real, sem token nem endereço;
d) prove com git diff que nenhum arquivo visual mudou;
e) pare e espere meu ok.
```

---

## 1. Respostas para as 6 perguntas antes da Fase 2 (24/12/2026)

```text
Respostas:

1. Endereço de texto: não sei. Não suponha que o endereço da voz sirva para texto. Procure no código como o app chama a IA no chat hoje e use o mesmo caminho. Me mostre o arquivo e a linha antes de usar.

2. Formato: descubra nessa mesma chamada. Se não for "responses" nem "chat", não force: me mostre o formato do pedido e da resposta, sem token, e proponha um adaptador dentro de provedor.ts.

3. Login: sim, reaproveite o token que o agente local já busca, com IA_AUTENTICACAO=agente e usarToken(). Confirme antes se ele também vale para texto; se o chat usa outro token, use o do chat em cada caso. Nunca mostre nem grave o token.

4. Modelo de texto: use o mesmo modelo ou agente que o chat do app já usa. Me diga qual é.
   Voz: tente gpt-live-1 primeiro. Se der erro ou não abrir em 5 segundos, passe para o Realtime que já funciona hoje. Confirme no código se o agente de voz que você citou na pergunta 4 é o do Realtime ou o do gpt-live-1.
   Transcrição: não suponha que o modelo de voz faça a transcrição de reuniões. Deixe desligada até acharmos um modelo para isso.

5. Interface: a do meu app atual, a primeira opção que você citou na pergunta 5. Não mude o visual. A única exceção é o desenho do robozinho, pelos arquivos "liso-" da pasta icones.

6. Node: não instale nada agora. Teste dentro do Electron que já existe. Se algum teste não rodar assim, me diga qual e por quê.

Sobre a pasta apolo: ela é só referência. Confirme que copiou todos os arquivos do GitHub, principalmente PROMPT.md, src, skills e icones, e leia o PROMPT.md de novo, porque ele mudou. Não rode o app do Apolo nem copie as telas dele para o meu app.

Antes de editar, me mostre o que achou nos itens 1 a 4. Depois do meu "ok", faça só a Fase 2 e pare.
```
