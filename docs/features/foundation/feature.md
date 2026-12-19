---
feature: Fundação do Bora Jogar
slug: foundation
descricao: Base do projeto; hoje a documentação, o monorepo com gate, os contratos e o banco com dados de exemplo. Faltam API, app web e CI
data: 2026-12-19
status: em-andamento
areas: [harness, docs, infra, tests, packages/contracts, packages/db]
decisoes: [AD-001, AD-002, AD-003, AD-004, AD-005, AD-006, AD-008, AD-009, AD-010]
spec: [.specs/features/foundation]
---

# Fundação do Bora Jogar

**Status**: em-andamento · **Atualizado**: 2026-12-19 · **Áreas**: `harness`, `docs`, `infra`, `tests`, `packages/contracts`, `packages/db`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='foundation'`.

## O que foi feito

- `docs/roadmap.md` guarda os próximos passos e tudo que ficou para trás, separado por quem faz, com "Resolvidos" datado.
- Cada funcionalidade tem um registro vivo em `docs/features/<slug>/feature.md`, criado a partir de `docs/templates/feature-doc.md`.
- `docs/index.md` e `docs/index.json` são gerados a partir desses registros, das decisões e dos planos; o gerador valida o frontmatter e as seções.
- Toda sessão do Claude Code começa com o resumo do índice (hook `SessionStart`) e grava os planos em `.specs/plans/`.
- `AGENTS.md` descreve o protocolo (descoberta, plano, registro) para qualquer agente; `CLAUDE.md` aponta para ele.

- `pnpm check` verifica tipos, lint, formatação, índice de docs, tipos do banco e testes.
- O Postgres local sobe por Docker, é criado por migrações com as 10 cidades e recebe 8 quadras de exemplo, que o comando recusa gravar em produção.
- `packages/contracts` define o formato das respostas e dos erros da API.

O resto da fundação (API, app web, fronteiras, CI) tem spec em `.specs/features/foundation/spec.md`, aprovada, design aprovado em `.specs/features/foundation/design.md` e 30 tarefas em `.specs/features/foundation/tasks.md`, em execução.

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
- `.env.example` — todas as variáveis, com valores de desenvolvimento; copie para `.env`.
- `tsconfig.base.json` — base de todo workspace. O Node 24 executa `.ts` direto, sem build nem `tsx`; por isso os imports relativos levam a extensão `.ts` e só entra sintaxe apagável (`erasableSyntaxOnly`).
- `biome.json` — lint e formatação, só sobre código e configuração da raiz.
- TypeScript 7.1.2 conferido com Vitest 5.1.2, Biome 2.6.11, dependency-cruiser 18.9.1, Kysely 0.29.10, kysely-codegen 0.20.0, `pg` 8.23.1 e Zod 4.6.7: nenhuma ferramenta pediu versão anterior.

### `tests`

- `vitest.config.ts` — projetos `unit`, `structural` e `integration`, separados pelo sufixo do arquivo de teste.

### `packages/contracts`

- `packages/contracts/src/index.ts` — schemas Zod e tipos que a API e o app dividem: cidade, quadra, tipo, corpo de sucesso (`{ data }`) e corpo de erro (`{ error: { code, field? } }`).

### `packages/db`

- `packages/db/src/client.ts` — `createDb`, `pingDb` e `sql`. `bigint` chega como número; fora do limite seguro é erro.
- `packages/db/src/generated.ts` — tipos das tabelas, gerados por `pnpm db:codegen` depois de cada migração; o gate falha se divergirem. O comando (`packages/db/scripts/codegen.ts`) migra um banco descartável, então não depende do de desenvolvimento.
- `packages/db/src/migrate.ts` — `pnpm db:migrate`. Aplica as pendentes de `packages/db/src/migrations`, na ordem do nome e em uma transação só: se uma falha, nada fica.
- `packages/db/src/seed.ts` — `pnpm db:seed`. Grava as 8 quadras do protótipo, sem telefone e com ids fixos; rodar de novo as restaura.
- `packages/db/src/migrations/` — uma migração por arquivo, em SQL; os testes delas ficam em `packages/db/tests/`, porque o comando carrega todo `.ts` da pasta. As 10 cidades são dado do produto e entram na migração, com o código do IBGE.
- `packages/db/tests/databases.ts` — banco de teste: `<banco>_test`, derivado da `DATABASE_URL` e recriado e migrado a cada execução por `packages/db/tests/global-setup.ts`, e bancos descartáveis.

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
```

- Conferência manual: abrir uma sessão nova do Claude Code e ver as linhas `[docs]` no contexto inicial.

## Pendências

- [ ] Executar as tarefas restantes da fundação pela `tlc-spec-driven`; o andamento está em `.specs/features/foundation/tasks.md`.
- [ ] `docs:check` no CI; os atalhos `pnpm docs:*` já existem.
- Limitação aceita: `areas:` só aceita `apps/<x>` e `packages/<y>` que existam; até o monorepo existir, os registros usam `docs` e `harness`.
- O acesso ao banco é feito com Kysely (AD-009). A spec deixa a fila de jobs (`docs/architecture/data-model.md` Q23) para a primeira funcionalidade com prazo e o fornecedor do Postgres (AD-004) para a publicação.
- [ ] Skill de arquitetura do projeto e regras de fronteira no CI (AD-002).

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-19 — Raiz do monorepo, gate, contratos, Postgres local, migrações e dados de exemplo (T1 a T10).
- 2026-12-19 — Design aprovado e tarefas escritas, com um check para cada critério da spec.
- 2026-12-19 — Spec aprovada, Kysely escolhido (AD-009) e design escrito. Os dados mock das seis abas foram para a funcionalidade `demonstracao`.
- 2026-12-19 — Spec da fundação escrita: cidades e quadras de ponta a ponta, só web, local e CI. Login, apps nativos e publicação ficaram fora por escolha do usuário.
- 2026-12-06 — Processo de documentação trazido do Ethica e adaptado: sem `package.json` (comando `node`), áreas `docs` e `harness`, spec pela tlc (AD-005, AD-008).

## Referências

- Origem do processo: repositório Ethica (`docs/`, `AGENTS.md`, skill `ethica-docs`), que não está mais na máquina do projeto; a skill `monorepo-architecture` foi lida no repositório FieldDesk.
- Decisões: `.specs/STATE.md`.
