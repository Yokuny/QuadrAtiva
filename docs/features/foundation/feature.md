---
feature: Fundação do Bora Jogar
slug: foundation
descricao: Base do projeto, com monorepo e gate, banco, API e app web que lista as quadras da cidade escolhida
data: 2026-12-19
status: concluido
areas: [harness, docs, infra, tests, apps/api, apps/web, packages/contracts, packages/db]
decisoes: [AD-001, AD-002, AD-003, AD-004, AD-005, AD-006, AD-008, AD-009, AD-010]
spec: [.specs/features/foundation]
---

# Fundação do Bora Jogar

**Status**: concluido · **Atualizado**: 2026-12-19 · **Áreas**: `harness`, `docs`, `infra`, `tests`, `apps/api`, `apps/web`, `packages/contracts`, `packages/db`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='foundation'`.

## O que foi feito

- `docs/roadmap.md` guarda os próximos passos e tudo que ficou para trás, separado por quem faz, com "Resolvidos" datado.
- Cada funcionalidade tem um registro vivo em `docs/features/<slug>/feature.md`, criado a partir de `docs/templates/feature-doc.md`.
- `docs/index.md` e `docs/index.json` são gerados a partir desses registros, das decisões e dos planos; o gerador valida o frontmatter e as seções.
- Toda sessão do Claude Code começa com o resumo do índice (hook `SessionStart`) e grava os planos em `.specs/plans/`.
- `AGENTS.md` descreve o protocolo (descoberta, plano, registro) para qualquer agente; `CLAUDE.md` aponta para ele.

- `pnpm check` verifica tipos, lint, formatação, fronteiras, índice de docs, build da web, tipos do banco, testes e o app no navegador. O CI roda o mesmo gate a cada push na `main`.
- O Postgres local sobe por Docker, é criado por migrações com as 10 cidades e recebe 8 quadras de exemplo, que o comando só grava em desenvolvimento e teste.
- `packages/contracts` define o formato das respostas e dos erros da API.
- A API lista as cidades com a contagem de quadras publicadas (`GET /cities`) e as quadras de uma cidade, com filtro por tipo (`GET /cities/:cityId/courts?type=`). `GET /health` diz se o banco responde.
- Todo erro da API sai no mesmo formato, sem detalhe interno. Cada requisição gera uma linha JSON no log, com o id que volta no cabeçalho `x-request-id`.
- As fronteiras da arquitetura (AD-002) são verificadas no gate, e cada regra tem um exemplo que a viola.

- O app web abre em Quadras: a pessoa escolhe a cidade, com busca sem acento, e vê as quadras dela, com filtro por tipo e preço da hora. A cidade fica salva no aparelho; o filtro volta para Todas ao recarregar.
- O app mostra o que fazer quando a cidade não tem quadra, quando o filtro não encontra nada e quando a API falha ou passa de 10 segundos.
- As seis abas abrem pelo endereço. As cinco sem conteúdo e os controles sem função avisam "Em breve".

- O `README.md` leva do clone ao app com quadras em 5 comandos, e um script prova isso em um clone novo.
- A skill `quadrativa-architecture` diz onde cada código mora e como criar módulo, tabela e tela.

As 30 tarefas de `.specs/features/foundation/tasks.md` estão feitas e verificadas (`.specs/features/foundation/verification.md`).

## Por que

O repositório é a memória do projeto: uma sessão nova, de qualquer agente, precisa retomar de onde a anterior parou sem depender de conversa. O AD-005 escolheu trazer do Ethica só três peças (registro vivo, roadmap por dono e índice gerado com hook) e manter a skill `tlc-spec-driven` para spec, design, tasks e verificação.

O processo foi montado antes do resto da fundação porque já havia pendências espalhadas (perguntas abertas do modelo de dados, provas no sandbox do Asaas) sem um lugar único. O AD-008 separa os dois checklists: o `## Handoff` da tlc diz onde retomar uma funcionalidade em execução; o `docs/roadmap.md` guarda a ação que ficou para trás, com o dono, entre funcionalidades.

## Como

### `harness`

- `AGENTS.md` — protocolo de documentação e regras gerais; `CLAUDE.md` só o importa.
- `.claude/settings.json` — hook `SessionStart` que roda o gerador com `--context` e `plansDirectory` em `.specs/plans`.
- `.claude/skills/quadrativa-docs/SKILL.md` — detalhe da descoberta e do registro, com as regras do roadmap.
- `scripts/docs/sync-docs.mjs` — gerador e validador do índice, Node puro, sem dependências.
- `.claude/skills/quadrativa-architecture/SKILL.md` — mapa de pastas, direção das dependências e roteiros. `tests/structural/architecture-skill.structural.test.ts` falha se ela citar um caminho que não existe: ao mover ou apagar arquivo citado, atualize a skill.

### `infra`

- `package.json`, `pnpm-workspace.yaml` — raiz do workspace pnpm, com versões exatas e os atalhos do repositório.
- `scripts/check.mjs` — o gate, `pnpm check`. Etapa nova é uma entrada na lista `steps`; etapas do mesmo `group` rodam em sequência e as outras ao mesmo tempo.
- `.github/workflows/ci.yml` — o CI: cria o `.env` a partir do exemplo, sobe o Postgres do `docker-compose.yml` e roda `pnpm check`. As actions são fixadas pelo SHA.
- `pnpm bootstrap` (`package.json`) — a primeira vez: cria o `.env` se não existe, sobe o banco, migra e grava os dados de exemplo.
- `scripts/dev.mjs` — `pnpm dev`: sobe a API e a web juntas; Ctrl-C para as duas, e se uma termina sozinha a outra também para.
- `docker-compose.yml` — Postgres 17 com PostGIS, só na máquina local; `pnpm db:up` termina com o banco pronto.
- `.dependency-cruiser.cjs` — as regras de fronteira, rodadas por `pnpm boundaries`: entre módulos só o service ou o schema, sem ciclo entre módulos, banco só no repository, pacote não importa app, web não importa o banco, `kysely` e `pg` só em `packages/db`.
- `.env.example` — todas as variáveis, com valores de desenvolvimento; copie para `.env`.
- `tsconfig.base.json` — base de todo workspace. O Node 24 executa `.ts` direto, sem build nem `tsx`; por isso os imports relativos levam a extensão `.ts` e só entra sintaxe apagável (`erasableSyntaxOnly`).
- `biome.json` — lint e formatação, só sobre código e configuração da raiz.
- TypeScript 7.1.2 conferido com Vitest 5.1.2, Biome 2.6.11, dependency-cruiser 18.9.1, Kysely 0.29.10, kysely-codegen 0.20.0, `pg` 8.23.1 e Zod 4.6.7: nenhuma ferramenta pediu versão anterior.

### `tests`

- `vitest.config.ts` — projetos `unit`, `structural` e `integration`, separados pelo sufixo do arquivo de teste.
- `playwright.config.ts`, `tests/e2e/` — o app publicado, a API e o banco reais, em 360, 390 e 1280 px. Usam portas próprias (15274 e 18181) e o banco `<banco>_test_e2e`, recriado a cada execução por `tests/e2e/api.ts`; rodam com o `pnpm dev` aberto.
- `tests/setup/readme-clone.sh` — roda os comandos do `README.md` em um clone do HEAD, com portas e projeto Docker próprios, e apaga tudo no fim. Fica fora do `pnpm check`: rode ao mudar o `README.md`, o `pnpm bootstrap` ou o `pnpm dev`.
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

### `apps/web`

- `apps/web/vite.config.ts` — porta fixa (`WEB_PORT`), `.env` da raiz e geração das rotas. Sem `VITE_API_URL` o dev e o build falham na partida.
- `apps/web/package.json` — o build força `NODE_ENV=production`: o Vite lê o `.env` da raiz, que tem `development`, e sem isso empacotaria o React de desenvolvimento, com o dobro do tamanho.
- `apps/web/src/routes/` — uma tela por arquivo. `apps/web/src/routeTree.gen.ts` é gerado a partir delas pelo Vite e vai no commit. Arquivo que começa com `-` (os testes) não vira rota.
- `apps/web/src/routes/__root.tsx` — a moldura: abas, aviso "Em breve" e página não encontrada.
- `apps/web/src/routes/quadras.tsx` — a tela de quadras. O filtro e a cidade vivem no estado dela.
- `apps/web/src/lib/request.ts` — o único `fetch` do app: limite de 10 segundos, cancelamento e conferência pelo contrato. Tudo que não é a resposta certa vira erro.
- `apps/web/src/query/` — as consultas. Sem nova tentativa automática, e sem conexão a consulta falha na hora em vez de esperar. A chave de `courts.ts` tem cidade e tipo, por isso resposta atrasada não aparece na cidade errada. O filtro por tipo roda no SQL, como no design.
- `apps/web/src/lib/use-selected-city.ts` — a cidade salva no aparelho (`quadrativa.cityId`), com volta à piloto quando não há escolha, a cidade saiu da lista ou o armazenamento está bloqueado. Se a API responde `city_not_found`, a tela recarrega a lista e cai na mesma regra.
- `apps/web/src/components/` — `city-sheet.tsx` (a folha, em `<dialog>` nativo), `court-card.tsx`, `coming-soon-toast.tsx` (`useComingSoon()` para todo controle sem função), `tab-bar.tsx`, `floor-header.tsx`, `empty-state.tsx`, `load-error.tsx` e `loading.tsx`.
- `apps/web/src/index.css` — o tema, em variáveis do Tailwind 4. Visual próprio: o topo é o piso de uma quadra poliesportiva, com as linhas de cada esporte em uma cor, e o cartão mostra a quadra vista de cima, com tábuas no futsal e grama no society. Fonte Archivo, servida pelo app.
- `apps/web/tests/` — `renderApp` monta o app inteiro em um endereço e `api.ts` faz o papel da API. Teste de tela começa com `// @vitest-environment jsdom`, para os outros não pagarem pelo DOM.

### `packages/contracts`

- `packages/contracts/src/index.ts` — schemas Zod e tipos que a API e o app dividem: cidade, quadra, tipo, corpo de sucesso (`{ data }`) e corpo de erro (`{ error: { code, field? } }`).

### `packages/db`

- `packages/db/src/client.ts` — `createDb`, `pingDb` e `sql`. `bigint` chega como número; fora do limite seguro é erro.
- `packages/db/src/generated.ts` — tipos das tabelas, gerados por `pnpm db:codegen` depois de cada migração; o gate falha se divergirem. O comando (`packages/db/scripts/codegen.ts`) migra um banco descartável, então não depende do de desenvolvimento.
- `packages/db/src/migrate.ts` — `pnpm db:migrate`. Aplica as pendentes de `packages/db/src/migrations`, na ordem do nome e em uma transação só: se uma falha, nada fica.
- `packages/db/src/seed.ts` — `pnpm db:seed`. Grava as 8 quadras do protótipo, sem telefone e com ids fixos; rodar de novo as restaura. Recusa qualquer `NODE_ENV` que não seja `development` ou `test`, inclusive ausente.
- `packages/db/src/migrations/` — uma migração por arquivo, em SQL; os testes delas ficam em `packages/db/tests/`, porque o comando carrega todo `.ts` da pasta. As 10 cidades são dado do produto e entram na migração, com o código do IBGE.
- `packages/db/tests/databases.ts` — banco de teste: `<banco>_test`, derivado da `DATABASE_URL` e recriado e migrado a cada execução por `packages/db/tests/global-setup.ts`, e bancos descartáveis. Eles ordenam por byte (`LC_COLLATE 'C'`), para que uma consulta sem a collation em português falhe no teste.

### `docs`

- `docs/roadmap.md` — vivo, editado à mão a cada tarefa.
- `docs/templates/feature-doc.md` — modelo do registro vivo.
- `docs/index.md`, `docs/index.json` — gerados; nunca editar à mão.

## Como testar

```
pnpm bootstrap
pnpm playwright install chromium
pnpm check
bash tests/setup/readme-clone.sh
pnpm dev
```

- O app abre em `http://localhost:15273` (`WEB_PORT`). Para ver o erro de carregamento, pare só a API (`pnpm dev:api` e `pnpm dev:web` em terminais separados).
- A API responde em `http://localhost:18180` (`API_PORT`): `/health`, `/cities`, `/cities/<id>/courts?type=futsal`.
- Conferência manual: abrir uma sessão nova do Claude Code e ver as linhas `[docs]` no contexto inicial.

## Pendências

- Limitação, por escolha do agente: com o armazenamento do aparelho bloqueado, a cidade escolhida dura só enquanto a tela Quadras está aberta.
- O `@tanstack/react-query` está na 5.108.8 porque o pnpm recusa versão publicada há menos de um dia, e a 5.108.9 tinha acabado de sair. Essa regra não é contornada com exceção no `pnpm-workspace.yaml`.
- Limitação aceita: `areas:` só aceita `apps/<x>` e `packages/<y>` que existam.
- O acesso ao banco é feito com Kysely (AD-009). A spec deixa a fila de jobs (`docs/architecture/data-model.md` Q23) para a primeira funcionalidade com prazo e o fornecedor do Postgres (AD-004) para a publicação.

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-19 — Verificação independente: 7 achados corrigidos. Os principais: com a API fora, uma lista já vista dá lugar ao erro; o seed só aceita desenvolvimento e teste; o gate perde o verde se uma etapa sair da lista.
- 2026-12-19 — Testes no navegador, CI, README com 5 comandos e skill de arquitetura (T27 a T30). `docs:check` e as fronteiras passam a rodar no CI, dentro do gate.
- 2026-12-19 — App web: seis abas, escolha de cidade, lista de quadras com filtro e aviso "Em breve" (T19 a T26). `pnpm dev` sobe tudo e o build da web entrou no gate.
- 2026-12-19 — API de cidades e quadras, com erros, log, saúde e CORS, e fronteiras da arquitetura no gate (T11 a T18).
- 2026-12-19 — Raiz do monorepo, gate, contratos, Postgres local, migrações e dados de exemplo (T1 a T10).
- 2026-12-19 — Design aprovado e tarefas escritas, com um check para cada critério da spec.
- 2026-12-19 — Spec aprovada, Kysely escolhido (AD-009) e design escrito. Os dados mock das seis abas foram para a funcionalidade `demonstracao`.
- 2026-12-19 — Spec da fundação escrita: cidades e quadras de ponta a ponta, só web, local e CI. Login, apps nativos e publicação ficaram fora por escolha do usuário.
- 2026-12-06 — Processo de documentação trazido do Ethica e adaptado: sem `package.json` (comando `node`), áreas `docs` e `harness`, spec pela tlc (AD-005, AD-008).

## Referências

- Origem do processo: repositório Ethica (`docs/`, `AGENTS.md`, skill `ethica-docs`), que não está mais na máquina do projeto; a skill `monorepo-architecture` foi lida no repositório FieldDesk.
- Decisões: `.specs/STATE.md`.
