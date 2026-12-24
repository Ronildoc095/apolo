# Comando para a IA

Copie o bloco abaixo.

```text
Você vai trocar toda a interface do meu aplicativo Electron pelo layout da pasta apollo-ux. O layout já está aprovado. Seu trabalho é COPIAR, não redesenhar: no fim, o aplicativo tem de ficar igual ao apollo-ux/prototipo.html em posição, tamanho, cor, fonte, texto, ícone, animação e fluxo.

Esta tarefa substitui, só para a interface, a regra antiga de "não altere telas, HTML, CSS, cores, textos nem ícones" do PROMPT.md e do CHAT.md da raiz. O resto daquelas regras continua valendo: envios só com o meu clique, ensaio de e-mail e Teams nos testes, nada de chave ou token no código, não contornar bloqueios.
Faça no aplicativo que eu uso, não no aplicativo de exemplo (public/index.html) do repositório apolo.

LEIA POR INTEIRO, NESTA ORDEM
1. apollo-ux/ESPECIFICACAO.md
2. apollo-ux/FLUXO.md
3. apollo-ux/prototipo.html (abra e clique em tudo; depois leia o código)
4. apollo-ux/medidas/BLOCOS.md

COMO COPIAR
- Parta do HTML de apollo-ux/estados/ e do <template id="tela"> do protótipo. Copie a marcação e os valores de estilo como estão. Não arredonde, não troque por "parecido", não use biblioteca de componentes, não substitua ícones nem a fonte.
- Se o aplicativo usa React ou outro framework, converta a sintaxe e mantenha a estrutura, os valores e os textos.
- Copie o comportamento da classe Component do protótipo. Troque só os dados de exemplo e as respostas simuladas pelas funções reais que o aplicativo já tem.
- Se algo do protótipo não tiver função real no aplicativo, não invente nem esconda: me pergunte.

NÃO MUDE
- A tela Demandas: continua o mesmo HTML, com a escolha de pasta.
- O boneco flutuante: só troque "Bits" por "Apollo" nos textos.
- Integrações, permissões, automações, voz, dados salvos, nomes de chaves e pastas.
- Nenhuma função atual pode sumir.

TRABALHE EM FASES. No fim de cada uma, mostre as imagens e o resultado da conferência, faça um commit e PARE até eu dizer "ok".
Fase 0 - Só leitura: diga a tecnologia da interface atual e os arquivos que vai mudar; faça uma tabela "função atual -> lugar no layout novo", com o que ficou sem lugar; diga como voltar atrás. Trabalhe em uma branch nova.
Fase 1 - Base: janela, zoom, fonte, estilo.css, menu, área central e botões da direita. Crie o modo de demonstração (veja a especificação).
Fase 2 - Hoje, Chat e Multi-sessões.
Fase 3 - Painéis Check, Agenda, Marcar reunião, Tarefas, Aprendi e Feito.
Fase 4 - Ferramentas e gravação.
Fase 5 - Manutenção.
Fase 6 - Acompanhar.
Fase 7 - Configurações, retirada da tela Agenda do menu e revisão geral.

CONFERÊNCIA OBRIGATÓRIA EM CADA FASE
- Capture as telas da fase no modo de demonstração e rode apollo-ux/conferir/conferir.cjs. Uma tela só está pronta com "OK". Se der "REVISAR", abra a imagem em conferir/saida/diferenca, corrija e repita. Não mude a tolerância nem o protótipo para passar.
- Percorra as linhas do FLUXO.md daquela tela e marque uma a uma.
- Não diga que ficou igual sem mostrar esse resultado.

Comece pela Fase 0 e pare.
```
