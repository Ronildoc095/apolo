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

## Usar só o motor

Para um agente que já tem interface, `electron/motor.ts` liga voz, tarefas, e-mail, Teams, reuniões e sites sem abrir nenhuma tela: a interface recebe eventos e manda comandos. Veja o passo 5 de `skills/voz-multi-sessoes/SKILL.md` e teste com `node scripts/testeMotor.mjs`.

## Pastas

| Pasta | O que tem |
|---|---|
| `src/` | O agente: voz, tarefas, e-mail, Teams, reuniões, sites e a ligação com a IA (`provedor.ts`) |
| `electron/`, `public/` | O motor sem telas, e o aplicativo de exemplo com painel e logo flutuante |
| `scripts/`, `test/` | Empacotamento, testes com a IA de verdade e testes automáticos |
| `skills/` | `voz-multi-sessoes` (levar o Apolo para outro agente) e `bridge-bradesco` (trocar a OpenAI pela Bridge); os `.zip` são as versões prontas para instalar |

## Não vai para o repositório

Chaves, dados de uso (`dados/`), executáveis, `node_modules/` e o modelo de voz baixado.
