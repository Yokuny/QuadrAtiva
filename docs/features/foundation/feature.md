---
feature: Fundação do Bora Jogar
slug: foundation
descricao: Base do projeto; hoje a documentação, o monorepo com gate, o banco e a API de cidades e quadras. Faltam app web e CI
data: 2026-12-19
status: em-andamento
areas: [harness, docs, infra, tests, apps/api, apps/web, packages/contracts, packages/db]
decisoes: [AD-001, AD-002, AD-003, AD-004, AD-005, AD-006, AD-008, AD-009, AD-010]
spec: [.specs/features/foundation]
---

# Fundação do Bora Jogar

**Status**: em-andamento · **Atualizado**: 2026-12-19 · **Áreas**: `harness`, `docs`, `infra`, `tests`, `apps/api`, `packages/contracts`, `packages/db`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='foundation'`.

## O que foi feito

- `docs/roadmap.md` guarda os próximos passos e tudo que ficou para trás, separado por quem faz, com "Resolvidos" datado.
- Cada funcionalidade tem um registro vivo em `docs/features/<slug>/feature.md`, criado a partir de `docs/templates/feature-doc.md`.
- `docs/index.md` e `docs/index.json` são gerados a partir desses registros, das decisões e dos planos; o gerador valida o frontmatter e as seções.
- Toda sessão do Claude Code começa com o resumo do índice (hook `SessionStart`) e grava os planos em `.specs/plans/`.
- `AGENTS.md` descreve o protocolo (descoberta, plano, registro) para qualquer agente; `CLAUDE.md` aponta para ele.

- `pnpm check` verifica tipos, lint, formatação, fronteiras, índice de docs, tipos do banco e testes.
- O Postgres local sobe por Docker, é criado por migrações com as 10 cidades e recebe 8 quadras de exemplo, que o comando recusa gravar em produção.
- `packages/contracts` define o formato das respostas e dos erros da API.
- A API lista as cidades com a contagem de quadras publicadas (`GET /cities`) e as quadras de uma cidade, com filtro por tipo (`GET /cities/:cityId/courts?type=`). `GET /health` diz se o banco responde.
- Todo erro da API sai no mesmo formato, sem detalhe interno. Cada requisição gera uma linha JSON no log, com o id que volta no cabeçalho `x-request-id`.
- As fronteiras da arquitetura (AD-002) são verificadas no gate, e cada regra tem um exemplo que a viola.

O resto da fundação (app web, CI, skill de arquitetura) tem spec em `.specs/features/foundation/spec.md`, aprovada, design aprovado em `.specs/features/foundation/design.md` e 30 tarefas em `.specs/features/foundation/tasks.md`, em execução.

## Por que

O repositório é a memória do projeto: uma sessão nova, de qualquer agente, precisa retomar de onde a anterior parou sem depender de conversa. O AD-005 escolheu trazer do Ethica só três peças (registro vivo, roadmap por dono e índice gerado com hook) e manter a skill `tlc-spec-driven` para spec, design, tasks e verificação.

O processo foi montado antes do resto da fundação porque já havia pendências espalhadas (perguntas abertas do modelo de dados, provas no sandbox do Asaas) sem um lugar único. O AD-008 separa os dois checklists: o `## Handoff` da tlc diz onde retomar uma funcionalidade em execução; o `docs/roadmap.md` guarda a ação que ficou para trás, com o dono, entre funcionalidades.

## Como

### `harness`

- `AGENTS.md` — protocolo de documentação e regras gerais; `CLAUDE.md` só o importa.
- `.claude/settings.json` — hook `SessionStart` que roda o gerador com `--context` e `plansDirectory` em `.specs/plans`.
- `.claude/skills/quadrativa-docs/SKILL.md` — detalhe da descoberta e do registro, com as regras do roadmap.
- `scripts/docs/sync-docs.mjs` — gerador e validador do índice, Node puro, sem dependências.

### `infra`

- `package.json`, `pnpm-workspace.yaml` — raiz do workspace pnpm, com versões exatas e os atalhos do repositório.
- `scripts/check.mjs` — o gate, `pnpm check`. Etapa nova é uma entrada na lista `steps`; etapas do mesmo `group` rodam em sequência e as outras ao mesmo tempo.
- `docker-compose.yml` — Postgres 17 com PostGIS, só na máquina local; `pnpm db:up` termina com o banco pronto.
- `.dependency-cruiser.cjs` — as regras de fronteira, rodadas por `pnpm boundaries`: entre módulos só o service ou o schema, sem ciclo entre módulos, banco só no repository, pacote não importa app, web não importa o banco, `kysely` e `pg` só em `packages/db`.
- `.env.example` — todas as variáveis, com valores de desenvolvimento; copie para `.env`.
- `tsconfig.base.json` — base de todo workspace. O Node 24 executa `.ts` direto, sem build nem `tsx`; por isso os imports relativos levam a extensão `.ts` e só entra sintaxe apagável (`erasableSyntaxOnly`).
- `biome.json` — lint e formatação, só sobre código e configuração da raiz.
- TypeScript 7.1.2 conferido com Vitest 5.1.2, Biome 2.6.11, dependency-cruiser 18.9.1, Kysely 0.29.10, kysely-codegen 0.20.0, `pg` 8.23.1 e Zod 4.6.7: nenhuma ferramenta pediu versão anterior.

### `tests`

- `vitest.config.ts` — projetos `unit`, `structural` e `integration`, separados pelo sufixo do arquivo de teste.
- `tests/structural/boundaries.structural.test.ts` — roda as regras de fronteira sobre exemplos que violam cada uma. Os exemplos são gravados em pasta temporária (`tests/structural/fixture.ts`), fora do repositório.
- `tests/structural/table-ownership.structural.test.ts` — cada repository só toca as tabelas do próprio módulo. Os donos são lidos da tabela de `docs/architecture/data-model.md` §2: tabela nova entra lá primeiro.

### `apps/api`

- `apps/api/src/server.ts` — o processo: lê o ambiente, abre a porta e encerra limpo com SIGTERM ou SIGINT. `pnpm dev:api` roda com o `.env` da raiz e reinicia a cada alteração.
- `apps/api/src/config/env.ts` — valida as variáveis; a que falta ou é inválida encerra a partida e é citada pelo nome, nunca pelo valor.
- `apps/api/src/app.ts` — `buildApp`, a montagem sem abrir porta. Cria repository e service de cada módulo e registra as rotas; é o que os testes usam, com `app.inject`.
- `apps/api/src/http/errors.ts` — `ApiError` e o formato único de erro. O service lança `ApiError` com um código do contrato; o status vem do código. O que não é esperado vira 500, e o detalhe vai só para o log.
- `apps/api/src/http/request-log.ts` — a linha por requisição: id, método, rota, status e duração. A rota é o padrão (`/cities/:cityId/courts`), nunca a URL, e fica `null` quando nenhuma casou.
- `apps/api/src/http/health.routes.ts` — 200 com o banco no ar; 503 em até 3 segundos sem ele.
- `apps/api/src/modules/geo/` — cidades: a lista, com a piloto primeiro, e a busca por id.
- `apps/api/src/modules/courts/` — quadras, e também `GET /cities`: a contagem vem da tabela dele, e `geo` importar `courts` fecharia um ciclo.
- `apps/api/tests/` — a API de teste com o log em memória e a gravação de quadras. Os testes ficam ao lado do código.

### `packages/contracts`

- `packages/contracts/src/index.ts` — schemas Zod e tipos que a API e o app dividem: cidade, quadra, tipo, corpo de sucesso (`{ data }`) e corpo de erro (`{ error: { code, field? } }`).

### `packages/db`

- `packages/db/src/client.ts` — `createDb`, `pingDb` e `sql`. `bigint` chega como número; fora do limite seguro é erro.
- `packages/db/src/generated.ts` — tipos das tabelas, gerados por `pnpm db:codegen` depois de cada migração; o gate falha se divergirem. O comando (`packages/db/scripts/codegen.ts`) migra um banco descartável, então não depende do de desenvolvimento.
- `packages/db/src/migrate.ts` — `pnpm db:migrate`. Aplica as pendentes de `packages/db/src/migrations`, na ordem do nome e em uma transação só: se uma falha, nada fica.
- `packages/db/src/seed.ts` — `pnpm db:seed`. Grava as 8 quadras do protótipo, sem telefone e com ids fixos; rodar de novo as restaura.
- `packages/db/src/migrations/` — uma migração por arquivo, em SQL; os testes delas ficam em `packages/db/tests/`, porque o comando carrega todo `.ts` da pasta. As 10 cidades são dado do produto e entram na migração, com o código do IBGE.
- `packages/db/tests/databases.ts` — banco de teste: `<banco>_test`, derivado da `DATABASE_URL` e recriado e migrado a cada execução por `packages/db/tests/global-setup.ts`, e bancos descartáveis. Eles ordenam por byte (`LC_COLLATE 'C'`), para que uma consulta sem a collation em português falhe no teste.

### `docs`

- `docs/roadmap.md` — vivo, editado à mão a cada tarefa.
- `docs/templates/feature-doc.md` — modelo do registro vivo.
- `docs/index.md`, `docs/index.json` — gerados; nunca editar à mão.

## Como testar

```
pnpm db:up
pnpm db:migrate
pnpm db:seed
pnpm check
pnpm dev:api
```

- A API responde em `http://localhost:18180` (`API_PORT`): `/health`, `/cities`, `/cities/<id>/courts?type=futsal`.
- Conferência manual: abrir uma sessão nova do Claude Code e ver as linhas `[docs]` no contexto inicial.

## Pendências

- [ ] Executar as tarefas restantes da fundação pela `tlc-spec-driven`; o andamento está em `.specs/features/foundation/tasks.md`.
- [ ] `docs:check` no CI; os atalhos `pnpm docs:*` já existem.
- Limitação aceita: `areas:` só aceita `apps/<x>` e `packages/<y>` que existam; até o monorepo existir, os registros usam `docs` e `harness`.
- O acesso ao banco é feito com Kysely (AD-009). A spec deixa a fila de jobs (`docs/architecture/data-model.md` Q23) para a primeira funcionalidade com prazo e o fornecedor do Postgres (AD-004) para a publicação.
- [ ] Skill de arquitetura do projeto, e o gate com as regras de fronteira no CI (AD-002). As regras já rodam no `pnpm check`.

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-19 — API de cidades e quadras, com erros, log, saúde e CORS, e fronteiras da arquitetura no gate (T11 a T18).
- 2026-12-19 — Raiz do monorepo, gate, contratos, Postgres local, migrações e dados de exemplo (T1 a T10).
- 2026-12-19 — Design aprovado e tarefas escritas, com um check para cada critério da spec.
- 2026-12-19 — Spec aprovada, Kysely escolhido (AD-009) e design escrito. Os dados mock das seis abas foram para a funcionalidade `demonstracao`.
- 2026-12-19 — Spec da fundação escrita: cidades e quadras de ponta a ponta, só web, local e CI. Login, apps nativos e publicação ficaram fora por escolha do usuário.
- 2026-12-06 — Processo de documentação trazido do Ethica e adaptado: sem `package.json` (comando `node`), áreas `docs` e `harness`, spec pela tlc (AD-005, AD-008).

## Referências

- Origem do processo: repositório Ethica (`docs/`, `AGENTS.md`, skill `ethica-docs`), que não está mais na máquina do projeto; a skill `monorepo-architecture` foi lida no repositório FieldDesk.
- Decisões: `.specs/STATE.md`.
