# Chat: respostas para copiar

A resposta mais nova fica sempre no topo. Use o botão de copiar no canto do bloco e cole na IA do banco. Se a página parecer antiga, aperte **Ctrl+F5**.

> Este arquivo pode estar público: aqui não entram senha, token, endereço interno nem dados do banco.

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
