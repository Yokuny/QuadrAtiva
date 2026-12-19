# Bora Jogar

App para marcar jogo na sua cidade: liga times, quadras, árbitros e jogadores de aluguel, com reserva e pagamento no mesmo lugar. Feito primeiro para celular, para web, Android e iOS.

Hoje ele mostra as quadras da cidade escolhida, com filtro por tipo e preço da hora. As outras seções avisam "Em breve". O que vem a seguir está em `docs/roadmap.md`.

## Como rodar

Você precisa de [Node](https://nodejs.org) 24.2 ou mais novo, [pnpm](https://pnpm.io/installation) e [Docker](https://docs.docker.com/get-started/get-docker/) aberto.

```bash
git clone https://github.com/Yokuny/QuadrAtiva.git
cd QuadrAtiva
pnpm install
pnpm bootstrap
pnpm dev
```

O app abre em <http://localhost:15273>, com quadras de exemplo, e a API responde em <http://localhost:18180>. `pnpm bootstrap` cria o `.env`, sobe o Postgres e grava os dados; só é preciso na primeira vez. Ctrl-C encerra o `pnpm dev`.

## Comandos

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Sobe a API e o app, e atualiza a cada alteração |
| `pnpm check` | Verifica tudo, igual ao CI. Antes da primeira vez, rode `pnpm playwright install chromium` |
| `pnpm db:up` | Sobe o Postgres |
| `pnpm db:migrate` | Aplica as migrações pendentes |
| `pnpm db:seed` | Grava ou restaura as quadras de exemplo |
| `pnpm db:codegen` | Gera os tipos do banco, depois de uma migração nova |
| `pnpm format` | Corrige a formatação |

## Documentação

- `docs/index.md`: índice de tudo que já foi feito e decidido.
- `docs/features/`: o estado de cada funcionalidade e onde mexer.
- `briefing.md`: produto e regras de negócio.
- `.specs/STATE.md`: decisões do projeto.
- `AGENTS.md`: como trabalhar no repositório, para pessoas e agentes.
