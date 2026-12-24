# Apolo

Agente por voz para Windows, em TypeScript e Electron: conversa em tempo real, ativação pelo nome, sites, Outlook e Teams sem Microsoft Graph, participação em reuniões e várias tarefas ao mesmo tempo.

## Rodar

Precisa de Node 24 ou mais novo e do Edge ou Chrome.

```powershell
npm install
npm run preparar          # baixa o modelo local da ativação pelo nome (31 MB)
npm test
npm run electron          # abre o aplicativo
npm run electron:empacotar  # gera dist-electron/MultiSessoes-win32-x64
```

A IA usa a chave da variável de ambiente `OPENAI_API_KEY`. Para usar a Bridge, veja `skills/bridge-bradesco/SKILL.md`.

## Pastas

| Pasta | O que tem |
|---|---|
| `src/` | O agente: voz, tarefas, e-mail, Teams, reuniões, sites e a ligação com a IA (`provedor.ts`) |
| `electron/`, `public/` | Aplicativo, painel e logo flutuante |
| `scripts/`, `test/` | Empacotamento, testes com a IA de verdade e testes automáticos |
| `skills/` | `voz-multi-sessoes` (levar o Apolo para outro agente) e `bridge-bradesco` (trocar a OpenAI pela Bridge); os `.zip` são as versões prontas para instalar |

## Não vai para o repositório

Chaves, dados de uso (`dados/`), executáveis, `node_modules/` e o modelo de voz baixado.
