# Fluxo: o que acontece em cada clique

Vale para o aplicativo inteiro. Use como lista de conferência. "Painel" é a coluna que abre à direita da área central.

## Regras gerais

- Só um painel aberto por vez. Abrir outro troca o conteúdo.
- Em cada lista, só um item expandido por vez. Clicar de novo recolhe. A exceção são os arquivos de Manutenção, que abrem juntos.
- Conversas (coluna da esquerda) e painel nunca ficam abertos juntos. Abrir um fecha o outro.
- Trocar de tela pelo menu fecha painel, lista e menus abertos.
- Painel entra da direita em 320 ms. Trocar só o conteúdo do mesmo painel não repete a animação.
- Item selecionado: fundo `#FBE9E4` e, nos cartões, borda `#D9765F`. Aba ou filtro ativo: fundo `#4A1524`, texto branco.

## Menu à esquerda

| Clique | Resultado |
|---|---|
| Hoje | Home vazia, sem conversa aberta |
| Chat | Abre com a lista de conversas e a última conversa usada (ou a primeira da lista) |
| Ferramentas, Manutenção, Acompanhar, Configurações | Abre a tela, sem painel. Se havia gravação aberta, sai dela |
| Demandas | Abre o HTML atual, sem mudança |
| Seta no rodapé | Alterna o menu entre 92 px (nome embaixo do ícone) e 212 px (nome ao lado) |

## Botões à direita (todas as telas)

| Clique | Resultado |
|---|---|
| Check, Agenda, Tarefas, Aprendi, Feito | Abre o painel. Clicar no que está ativo fecha |
| X do painel | Fecha |

O número é a contagem real: respostas pendentes, dia de hoje (Agenda), atrasadas, aprendizados e itens feitos. O ponto laranja em Aprendi aparece enquanto há novidade sem confirmar.

## Hoje

| Clique | Resultado |
|---|---|
| "9 respostas", "5 atrasadas", "almoço às 12h" | Abre Check, Tarefas ou Agenda |
| O que é urgente? | Vira conversa. A resposta traz os pedidos urgentes, que podem ser respondidos ali mesmo |
| O que está atrasado? | Vira conversa e abre Tarefas |
| Como está meu dia? | Vira conversa e abre Agenda |
| O que você aprendeu? | Vira conversa e abre Aprendi |
| Escrever e Enter (ou seta) | Vira conversa, com o texto como título, no topo do histórico. Campo vazio não envia |

## Chat

| Clique | Resultado |
|---|---|
| Ícone de coluna, no topo | Mostra ou oculta as conversas |
| + | Nova conversa vazia |
| Pasta com + | Cria "Nova pasta" |
| Pasta | Abre ou fecha. Várias podem ficar abertas |
| Buscar | Filtra pelo nome enquanto digita e abre as pastas com resultado |
| Conversa | Abre na área central |
| Pasta, no topo da conversa | Menu para mover. Escolher move e fecha |
| Uma / Multi-sessões | Alterna entre uma conversa e o quadro |
| Agente | Menu de escolha única. Fecha ao escolher |
| Skills | Menu de escolha múltipla. Fica aberto; o botão mostra quantas estão ligadas |
| Ajustes | Modelo, Permissão, Modo e Pasta. Cada clique passa ao próximo valor |
| Sugestões acima do campo | Somem depois de usadas naquela conversa |

Pedidos que o chat entende e o que ele abre:

| A pessoa escreve | Resultado |
|---|---|
| "anota…", "cria tarefa…" | Cria a tarefa em Hoje, abre Tarefas nessa aba e responde "Anotei em Hoje: …" |
| "marca com o Heitor" | Abre Marcar reunião com a pessoa já escolhida e duração de 1 hora |
| "concluí…", "terminei…", "já enviei…" | Conclui a tarefa mais parecida, abre Tarefas e responde "Marquei como concluída: …" |

### Multi-sessões

| Clique | Resultado |
|---|---|
| Todas ou uma pasta | Filtra os cartões |
| Nova sessão | Cria um cartão vazio, na pasta filtrada. O nome vira a primeira mensagem |
| Responder e Enter (ou seta) | Mostra "Respondendo", giro no título e borda `#EBA793` só naquele cartão. Os outros continuam livres |
| Setas de expandir | Abre a conversa inteira |

O quadro mostra até seis sessões, em 3 × 2.

## Painel Check

| Clique | Resultado |
|---|---|
| Pessoa | Expande com a resposta sugerida, editável |
| Enviar | Envia, tira da lista e reduz os números |
| Já resolvi | Tira da lista **sem enviar nada** |
| Mais 3 / Ver menos | Mostra todos ou só os seis primeiros |

## Painel Agenda

| Clique | Resultado |
|---|---|
| Dia | Seleciona e mostra o dia embaixo. Dias de outro mês não respondem |
| Ver só a semana / Ver o mês | Reduz o calendário à semana do dia escolhido, ou volta |
| Tarde livre ou Marcar reunião | Abre o formulário no mesmo painel |

**Marcar reunião:** Quem aceita várias pessoas; Duração e horário, uma opção cada. **Enviar convite** só age com pessoa e horário escolhidos. Depois volta ao calendário, no dia da reunião, com ela na lista. Assunto vazio vira "Reunião com {nome}". **Voltar** retorna sem enviar.

## Painel Tarefas

| Clique | Resultado |
|---|---|
| Atrasadas, Hoje, Amanhã | Troca a lista |
| Nova tarefa e Enter (ou +) | Entra no topo da aba. Em Atrasadas, entra em Hoje e muda para essa aba |
| Círculo | Conclui (verde, texto riscado). De novo, reabre |
| Tarefa | Expande com Pedir ao Apollo e Adiar |
| Pedir ao Apollo | Executa sem outra aprovação: giro e "Apollo fazendo"; no fim, "Feito pelo Apollo" e entra em Feito. **Mensagem para outra pessoa ainda espera o Enviar** |
| Adiar | Vai para Amanhã |

## Painel Aprendi

| Clique | Resultado |
|---|---|
| Item | Expande com o porquê |
| Está certo | Marca "Confirmado por você", ponto verde, e recolhe |
| Corrigir | Troca o porquê por um campo com o texto do aprendizado |
| Lixeira | Esquece e reduz o total |

## Painel Feito

Abas Feito e Conversas lidas. Expandir mostra **Desfazer** (em Feito; a tarefa volta a ficar aberta) ou **Arquivar** (em Conversas lidas).

## Ferramentas

| Clique | Resultado |
|---|---|
| Gravar | Abre a etapa 1 da gravação |
| Descrever no chat | Abre a conversa "Nova automação" |
| Triângulo em Minhas | Roda ali mesmo: giro e "Rodando"; no fim, "Pronta agora" |
| Nome em Minhas | Painel com Rodar, Agendar, Editar passos, Compartilhar, Excluir e o último resultado |
| Agendar | Passa por: Só quando eu pedir, Todo dia, Toda semana |
| Editar passos | Abre a etapa 3 da gravação com a ferramenta |
| Categoria | Filtra as prontas |
| Buscar | Procura em todas as categorias; nenhuma fica ativa |
| Ferramenta pronta | Painel com a descrição e Começar no chat, que abre uma conversa |

### Gravação

1. **Preparar:** nome, onde acontece (uma opção), Falar enquanto faço (ligado). **Começar a gravar** passa à etapa 2.
2. **Ao vivo:** os passos entram na lista, com o atual destacado; a onda e a legenda acompanham a voz; o tempo corre. **Pausar / Continuar** congela tudo e mostra "Pausado". **Terminar** passa à etapa 3 com os passos gravados até ali.
3. **Revisar:** lixeira apaga o passo e refaz a numeração. **Fixar / Perguntar** alterna o valor que muda a cada vez. Quando rodar, uma opção. **Testar** marca cada passo em verde e termina em "Funcionou". **Salvar ferramenta** volta a Ferramentas, com a nova em primeiro e o painel dela aberto.

A seta no topo sai da gravação em qualquer etapa.

## Manutenção

| Clique | Resultado |
|---|---|
| Ativas / Histórico | Troca a lista e seleciona o primeiro |
| Demanda | Abre à direita, na etapa atual |
| Etapa da trilha | Mostra o conteúdo daquela etapa. Etapas futuras não respondem |
| Arquivo | Abre ou fecha as linhas alteradas |
| Aprovar e lançar | Mostra Commit, Push da branch, Geração liberada e Solicitante avisado, um a um. No fim, "No ar" |
| Pedir ajuste | Troca o botão principal por um campo. **Enviar ao Apollo** devolve à etapa Ajuste; com o campo vazio, cancela |
| Lembrar o gestor | Vira "Lembrete enviado" |
| Projeto conectado | Painel com pasta e perfil |

Sem demandas ativas: "Tudo em dia".

## Acompanhar

| Clique | Resultado |
|---|---|
| Meu trabalho, Portfólio, Equipe | Troca a visão e fecha o painel |
| Atrasadas, até amanhã, travadas, sem prazo | Filtra o quadro. De novo, limpa |
| Nova tarefa e Enter | Entra em Fazer |
| Arrastar cartão | Muda a coluna. Em Feito, conclui |
| Cartão | Painel com Pedir ao Apollo, mover para cada coluna e Arquivar |
| Coluna Feito | Abre o painel Feito |
| Status para o PMO / Briefing da semana | Painel com a mensagem pronta e editável. Só sai em Enviar |
| Cor do farol | Filtra os projetos e troca o título |
| Projeto | Painel com feito, planejado, motivos, responsável, Pedir status e Perguntar ao Apollo |
| Pessoa, em Equipe | Vai para Portfólio, em críticos |

Tarefas do painel e do quadro são a mesma lista: mudar em um muda no outro.

## Configurações

Clicar na seção troca o conteúdo. Toda mudança salva na hora e mostra "Salvo" no topo; ao trocar de seção, o aviso some.
