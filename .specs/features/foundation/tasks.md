# Fundação do Bora Jogar Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/foundation/design.md`
**Status**: In Progress
**Approved**: 2026-12-19 - user: "Aprovo, com agentes"
**Build**: `pnpm typecheck`; `pnpm lint`; `pnpm docs:check`; `pnpm build`
**Run unit**: `pnpm vitest run --project unit --reporter=verbose`
**Run structural**: `pnpm vitest run --project structural --reporter=verbose`
**Run integration**: `pnpm vitest run --project integration --reporter=verbose`
**Run e2e**: `pnpm playwright test --reporter=list`

`**Build**` tem tipos, lint e docs desde a T1; o build da web entrou na T19.

---

## Test Coverage Matrix

> O repositório não tem testes. Os tipos vêm do design aprovado. Guidelines found: `AGENTS.md`, `.specs/STATE.md` (AD-002, AD-006); sem meta de cobertura documentada, vale o padrão forte da skill.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Contratos, funções puras, config, componentes e telas | unit | Todos os ramos; um teste por critério e por caso de borda | `packages/**/*.unit.test.ts`, `apps/**/*.unit.test.ts(x)`, `scripts/**/*.unit.test.ts` | `pnpm vitest run --project unit` |
| Migrações, seed, repositories, services e rotas | integration | Caminho feliz, bordas e erros contra Postgres real | `packages/db/**/*.int.test.ts`, `apps/api/**/*.int.test.ts` | `pnpm vitest run --project integration` |
| Fronteiras e convenções do repositório | structural | Cada regra com um exemplo que a viola | `tests/structural/*.structural.test.ts` | `pnpm vitest run --project structural` |
| Layout, recarga e passo a passo do README | e2e | Três larguras e os critérios que exigem navegador | `tests/e2e/*.e2e.ts`, `tests/setup/` | `pnpm playwright test` |
| Manifestos, Docker, CI e tipos gerados | none | Só o gate | - | build gate only |

Todo teste que prova um critério começa o título com o id dele, por exemplo `FND-01.4`.

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas com teste unitário ou estrutural | `pnpm vitest run --project unit --project structural` |
| Full | Tarefas com teste de integração | `pnpm vitest run` |
| Build | Fim de fase e tarefas de configuração | `pnpm check` (antes da T2, tipos, lint e docs) |

---

## Execution Plan

### Phase 1: Base do repositório

```
T1 → T2 → T3 → T4
```

### Phase 2: Banco

```
T4 → T5 → T6 → T7 → T8 → T9 → T10
```

### Phase 3: API

```
T10 → T11 → T12 → T13 → T14 → T15 → T16 → T17 → T18
```

### Phase 4: App web

```
T18 → T19 → T20 → T21 → T22 → T23 → T24 → T25 → T26
```

### Phase 5: Prova e documentação

```
T26 → T27 → T28 → T29 → T30
```

---

## Task Breakdown

### T1: Raiz do workspace pnpm

**What**: Raiz com TypeScript, Biome e Vitest em versões exatas, projetos de teste `unit`, `structural` e `integration`, e atalhos `docs:*`
**Where**: `package.json`
**Depends on**: None
**Requirement**: FND-05

**Done when**:

- [x] `pnpm install`, tipos e lint terminam com código zero
- [x] `pnpm docs:check` funciona
- [x] Compatibilidade das ferramentas com o TypeScript escolhido registrada; versões fixadas
- [x] Gate passa: tipos, lint e `node scripts/docs/sync-docs.mjs --check`

**Tests**: none
**Gate**: build

**Commit**: `chore(foundation): cria a raiz do workspace`

---

### T2: Executor do gate

**What**: Script que roda as etapas do `pnpm check`, para na falha e devolve o código dela
**Where**: `scripts/check.mjs`
**Depends on**: T1
**Requirement**: FND-05

**Done when**:

- [x] Uma etapa que falha faz o gate falhar, provado com etapa injetada
- [x] Etapas novas entram por uma lista
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria o gate único`

---

### T3: Pacote de contratos

**What**: Schemas de cidade, quadra, tipo de quadra, sucesso e erro
**Where**: `packages/contracts/src/index.ts`
**Depends on**: T2
**Requirement**: FND-03

**Done when**:

- [x] Schemas do design exportados com os tipos
- [x] Preço fracionado e código de erro desconhecido são recusados
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria os contratos da API`

---

### T4: Postgres local

**What**: Serviço `imresamu/postgis:17-3.5` com verificação de saúde e portas vindas do `.env`
**Where**: `docker-compose.yml`
**Depends on**: T3
**Requirement**: FND-05

**Done when**:

- [x] `pnpm db:up` só termina com o banco pronto
- [x] `.env.example` lista todas as variáveis
- [x] Gate passa: `pnpm check`

**Tests**: none
**Gate**: build

**Commit**: `chore(foundation): sobe o Postgres com PostGIS`

---

### T5: Conexão com o banco

**What**: `createDb`, `pingDb` e `sql` em `packages/db`
**Where**: `packages/db/src/client.ts`
**Depends on**: T4
**Requirement**: FND-04

**Done when**:

- [x] `pingDb` passa com o banco no ar e falha com URL errada
- [x] Testes usam um banco separado do de desenvolvimento
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): conecta ao Postgres com Kysely`

---

### T6: Comando de migração

**What**: `pnpm db:migrate` com o `Migrator` do Kysely
**Where**: `packages/db/src/migrate.ts`
**Depends on**: T5
**Requirement**: FND-04

**Done when**:

- [x] Rodar de novo não altera nada
- [x] Migração com erro é desfeita e o comando falha
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): cria o comando de migração`

---

### T7: Migração de cidades

**What**: Extensão PostGIS, tabela `cities` e as 10 cidades com código do IBGE conferido na fonte oficial
**Where**: `packages/db/src/migrations/0001_cities.ts`
**Depends on**: T6
**Requirement**: FND-04

**Done when**:

- [x] 10 cidades, uma só marcada como piloto
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): cria a tabela de cidades`

---

### T8: Migração de quadras

**What**: Tipos, tabela `courts`, restrições e índices do design
**Where**: `packages/db/src/migrations/0002_courts.ts`
**Depends on**: T7
**Requirement**: FND-04

**Done when**:

- [x] Preço zero e fechamento antes da abertura são recusados pelo banco
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): cria a tabela de quadras`

---

### T9: Tipos gerados do banco

**What**: `pnpm db:codegen` e a verificação de divergência no gate
**Where**: `packages/db/src/generated.ts`
**Depends on**: T8
**Requirement**: FND-04

**Done when**:

- [x] O gate falha quando os tipos divergem do banco
- [x] Gate passa: `pnpm check`

**Tests**: none
**Gate**: build

**Commit**: `feat(foundation): gera os tipos do banco`

---

### T10: Dados de exemplo

**What**: `pnpm db:seed` com as 8 quadras do protótipo, ids fixos e sem telefone
**Where**: `packages/db/src/seed.ts`
**Depends on**: T9
**Requirement**: FND-04

**Done when**:

- [x] Rodar duas vezes mantém 8 quadras
- [x] Recusa rodar em produção
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): cria os dados de exemplo`

---

### T11: Configuração da API

**What**: Leitura e validação das variáveis de ambiente
**Where**: `apps/api/src/config/env.ts`
**Depends on**: T10
**Requirement**: FND-03

**Done when**:

- [x] Variável ausente ou inválida encerra a partida e aparece na mensagem
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): valida a configuração da API`

---

### T12: Montagem da API e erros

**What**: `buildApp` com validação Zod e o formato único de erro
**Where**: `apps/api/src/app.ts`
**Depends on**: T11
**Requirement**: FND-03

**Done when**:

- [x] 400, 404 e 500 saem no formato do contrato
- [x] O 500 não vaza mensagem, SQL nem pilha
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): monta a API com erros padronizados`

---

### T13: Log e id da requisição

**What**: Uma linha JSON por requisição e id no cabeçalho da resposta
**Where**: `apps/api/src/http/request-log.ts`
**Depends on**: T12
**Requirement**: FND-03

**Done when**:

- [x] A linha tem id, método, rota, status e duração
- [x] O id do cabeçalho é o do log
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): registra cada requisição`

---

### T14: Saúde e origem permitida

**What**: `GET /health` e CORS por lista de origens
**Where**: `apps/api/src/http/health.routes.ts`
**Depends on**: T13
**Requirement**: FND-03

**Done when**:

- [x] 200 com banco, 503 sem banco
- [x] Origem não configurada não recebe autorização
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): verifica saúde e origem`

---

### T15: Módulo geo

**What**: Listar cidades e buscar uma cidade
**Where**: `apps/api/src/modules/geo/geo.service.ts`
**Depends on**: T14
**Requirement**: FND-03

**Done when**:

- [x] Cidade inexistente gera `city_not_found`
- [x] Piloto primeiro, demais em ordem alfabética
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): cria o módulo de cidades`

---

### T16: Rota de cidades

**What**: `GET /cities` com a contagem de quadras publicadas
**Where**: `apps/api/src/modules/courts/cities.routes.ts`
**Depends on**: T15
**Requirement**: FND-03

**Done when**:

- [x] Quadra não publicada fica fora da contagem
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): lista as cidades`

---

### T17: Rota de quadras

**What**: `GET /cities/:cityId/courts?type=`
**Where**: `apps/api/src/modules/courts/courts.routes.ts`
**Depends on**: T16
**Requirement**: FND-03

**Done when**:

- [x] Filtro, ordem com acento e só publicadas
- [x] 400 e 404 cobertos
- [x] Gate passa: `pnpm vitest run`

**Tests**: integration
**Gate**: full

**Commit**: `feat(foundation): lista as quadras da cidade`

---

### T18: Fronteiras da arquitetura

**What**: Regras do `dependency-cruiser`, donos de tabela e exemplos que violam cada regra
**Where**: `tests/structural/boundaries.structural.test.ts`
**Depends on**: T17
**Requirement**: FND-05

**Done when**:

- [x] Cada regra tem um exemplo que a faz falhar
- [x] O repositório real passa
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: structural
**Gate**: quick

**Commit**: `feat(foundation): trava as fronteiras da arquitetura`

---

### T19: App e navegação

**What**: React, rotas, seis abas, telas "Em breve" e página não encontrada, com o tema visual do app
**Where**: `apps/web/src/routes/__root.tsx`
**Depends on**: T18
**Requirement**: FND-06

**Done when**:

- [x] As seis abas abrem pelo endereço e marcam a atual
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria o app com as seis abas`

---

### T20: Aviso Em breve

**What**: Aviso curto anunciado a leitores de tela
**Where**: `apps/web/src/components/coming-soon-toast.tsx`
**Depends on**: T19
**Requirement**: FND-06

**Done when**:

- [x] Some sozinho em até 4 segundos
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria o aviso Em breve`

---

### T21: Cliente HTTP

**What**: Único `fetch` do app, com limite de 10 segundos e validação pelo contrato
**Where**: `apps/web/src/lib/request.ts`
**Depends on**: T20
**Requirement**: FND-02

**Done when**:

- [x] Falha, limite de tempo e resposta fora do contrato viram erro
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria o cliente HTTP`

---

### T22: Busca de cidade

**What**: Função pura sem diferença de acento nem maiúscula
**Where**: `apps/web/src/lib/search-cities.ts`
**Depends on**: T21
**Requirement**: FND-01

**Done when**:

- [x] "uniao" encontra "União da Vitória"
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): busca cidade sem acento`

---

### T23: Cidade escolhida

**What**: Guardar e ler a cidade no aparelho
**Where**: `apps/web/src/lib/use-selected-city.ts`
**Depends on**: T22
**Requirement**: FND-01

**Done when**:

- [x] Volta à piloto sem escolha, com cidade inexistente ou armazenamento bloqueado
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): guarda a cidade escolhida`

---

### T24: Escolha de cidade

**What**: Folha com busca, lista, contagem e estados de erro
**Where**: `apps/web/src/components/city-sheet.tsx`
**Depends on**: T23
**Requirement**: FND-01

**Done when**:

- [x] Escolher fecha e troca; fechar mantém a anterior
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria a escolha de cidade`

---

### T25: Cartão da quadra

**What**: Nome, tipo, bairro, piso e preço
**Where**: `apps/web/src/components/court-card.tsx`
**Depends on**: T24
**Requirement**: FND-02

**Done when**:

- [x] 14000 centavos aparecem como R$ 140,00/h
- [x] Sem nota nem horários livres
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria o cartão da quadra`

---

### T26: Tela de quadras

**What**: Lista, filtro por tipo e estados de carregando, vazio e erro
**Where**: `apps/web/src/routes/quadras.tsx`
**Depends on**: T25
**Requirement**: FND-02

**Done when**:

- [x] Troca rápida de cidade mostra só a última
- [x] Controles sem função avisam "Em breve"
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: unit
**Gate**: quick

**Commit**: `feat(foundation): cria a tela de quadras`

---

### T27: Testes no navegador

**What**: Playwright em 360, 390 e 1280 px com API e banco reais
**Where**: `tests/e2e/quadras.e2e.ts`
**Depends on**: T26
**Requirement**: FND-02

**Done when**:

- [x] Sem rolagem horizontal nas três larguras
- [x] Nome de 80 caracteres não corta preço nem tipo
- [x] Gate passa: `pnpm check`

**Tests**: e2e
**Gate**: build

**Commit**: `test(foundation): prova o app no navegador`

---

### T28: CI

**What**: O mesmo gate a cada push na `main`, com PostGIS
**Where**: `.github/workflows/ci.yml`
**Depends on**: T27
**Requirement**: FND-05

**Done when**:

- [x] Execução verde no GitHub para o commit
- [x] Gate passa: `pnpm check`

**Tests**: none
**Gate**: build

**Commit**: `ci(foundation): roda o gate na main`

---

### T29: Passo a passo do README

**What**: Até 5 comandos do clone ao app, provados em um clone temporário com portas próprias
**Where**: `README.md`
**Depends on**: T28
**Requirement**: FND-05

**Done when**:

- [x] `tests/setup/readme-clone.sh` executa os comandos do README e encontra o app com quadras
- [x] Gate passa: `pnpm check`

**Tests**: e2e
**Gate**: build

**Commit**: `docs(foundation): documenta como rodar o projeto`

---

### T30: Skill de arquitetura

**What**: Mapa, dependências e roteiro de módulo, tabela e tela
**Where**: `.claude/skills/quadrativa-architecture/SKILL.md`
**Depends on**: T29
**Requirement**: FND-07

**Done when**:

- [x] Citada no `AGENTS.md`
- [x] Todo caminho citado existe, provado por teste
- [x] Gate passa: `pnpm vitest run --project unit --project structural`

**Tests**: structural
**Gate**: quick

**Commit**: `docs(foundation): cria a skill de arquitetura`

---

## Checks

**C1** - Sem cidade salva, o topo mostra São Mateus do Sul (FND-01, AC 1)
Proof: run unit | ✓ FND-01.1 sem cidade salva, o topo mostra São Mateus do Sul

**C2** - A escolha lista 10 cidades, piloto primeiro e demais em ordem alfabética (FND-01, AC 2)
Proof: run unit | ✓ FND-01.2 a escolha lista 10 cidades, piloto primeiro e demais em ordem alfabética

**C3** - Cada cidade mostra a contagem ou "Nenhuma quadra cadastrada ainda" (FND-01, AC 3)
Proof: run unit | ✓ FND-01.3 cada cidade mostra a contagem ou "Nenhuma quadra cadastrada ainda"

**C4** - "uniao" encontra União da Vitória (FND-01, AC 4)
Proof: run unit | ✓ FND-01.4 "uniao" encontra União da Vitória

**C5** - Busca sem resultado mostra "Nenhuma cidade encontrada." (FND-01, AC 5)
Proof: run unit | ✓ FND-01.5 busca sem resultado mostra "Nenhuma cidade encontrada."

**C6** - Tocar em uma cidade fecha a escolha e mostra as quadras dela (FND-01, AC 6)
Proof: run unit | ✓ FND-01.6 tocar em uma cidade fecha a escolha e mostra as quadras dela

**C7** - Recarregar mantém a última cidade (FND-01, AC 7)
Proof: run unit | ✓ FND-01.7 recarregar mantém a última cidade

**C8** - Cidade salva que não existe volta para São Mateus do Sul (FND-01, AC 8)
Proof: run unit | ✓ FND-01.8 cidade salva que não existe volta para São Mateus do Sul

**C9** - Fechar sem escolher mantém a cidade anterior (FND-01, AC 9)
Proof: run unit | ✓ FND-01.9 fechar sem escolher mantém a cidade anterior

**C10** - Lista todas as quadras da cidade em ordem alfabética (FND-02, AC 1)
Proof: run unit | ✓ FND-02.1 lista todas as quadras da cidade em ordem alfabética

**C11** - O cartão mostra nome, tipo, bairro, piso e R$ 140,00/h (FND-02, AC 2)
Proof: run unit | ✓ FND-02.2 o cartão mostra nome, tipo, bairro, piso e R$ 140,00/h

**C12** - O cartão não mostra nota nem horários livres (FND-02, AC 3)
Proof: run unit | ✓ FND-02.3 o cartão não mostra nota nem horários livres

**C13** - Futsal e Society filtram a lista (FND-02, AC 4)
Proof: run unit | ✓ FND-02.4 Futsal e Society filtram a lista

**C14** - Todas mostra os dois tipos (FND-02, AC 5)
Proof: run unit | ✓ FND-02.5 Todas mostra os dois tipos

**C15** - Trocar de cidade mantém o filtro (FND-02, AC 6)
Proof: run unit | ✓ FND-02.6 trocar de cidade mantém o filtro

**C16** - Cidade sem quadra mostra o aviso e "Cadastrar minha quadra" (FND-02, AC 7)
Proof: run unit | ✓ FND-02.7 cidade sem quadra mostra o aviso e "Cadastrar minha quadra"

**C17** - Filtro sem resultado mostra "Nenhuma quadra de <tipo> em <cidade>." (FND-02, AC 8)
Proof: run unit | ✓ FND-02.8 filtro sem resultado mostra "Nenhuma quadra de <tipo> em <cidade>."

**C18** - Mostra carregamento no lugar da lista (FND-02, AC 9)
Proof: run unit | ✓ FND-02.9 mostra carregamento no lugar da lista

**C19** - Falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo" (FND-02, AC 10)
Proof: run unit | ✓ FND-02.10 falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo"

**C20** - Tentar de novo repete a consulta (FND-02, AC 11)
Proof: run unit | ✓ FND-02.11 Tentar de novo repete a consulta

**C21** - Resposta atrasada da cidade anterior não aparece (FND-02, AC 12)
Proof: run unit | ✓ FND-02.12 resposta atrasada da cidade anterior não aparece

**C22** - Sem rolagem horizontal em 360, 390 e 1280 px (FND-02, AC 13)
Proof: run e2e | ✓ FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px

**C23** - GET /cities responde 200 com id, nome, UF e contagem (FND-03, AC 1)
Proof: run integration | ✓ FND-03.1 GET /cities responde 200 com id, nome, UF e contagem

**C24** - Quadras da cidade trazem só as publicadas (FND-03, AC 2)
Proof: run integration | ✓ FND-03.2 quadras da cidade trazem só as publicadas

**C25** - O tipo filtra as quadras (FND-03, AC 3)
Proof: run integration | ✓ FND-03.3 o tipo filtra as quadras

**C26** - O preço sai em centavos inteiros (FND-03, AC 4)
Proof: run integration | ✓ FND-03.4 o preço sai em centavos inteiros

**C27** - Cidade inexistente responde 404 city_not_found (FND-03, AC 5)
Proof: run integration | ✓ FND-03.5 cidade inexistente responde 404 city_not_found

**C28** - Id ou tipo inválido responde 400 invalid_request com o campo (FND-03, AC 6)
Proof: run integration | ✓ FND-03.6 id ou tipo inválido responde 400 invalid_request com o campo

**C29** - Rota inexistente responde 404 route_not_found (FND-03, AC 7)
Proof: run integration | ✓ FND-03.7 rota inexistente responde 404 route_not_found

**C30** - Erro inesperado responde 500 internal_error sem detalhe interno (FND-03, AC 8)
Proof: run integration | ✓ FND-03.8 erro inesperado responde 500 internal_error sem detalhe interno

**C31** - Todo erro segue o formato do contrato (FND-03, AC 9)
Proof: run integration | ✓ FND-03.9 todo erro segue o formato do contrato

**C32** - Health responde 200 com o banco no ar (FND-03, AC 10)
Proof: run integration | ✓ FND-03.10 health responde 200 com o banco no ar

**C33** - Health responde 503 sem o banco (FND-03, AC 11)
Proof: run integration | ✓ FND-03.11 health responde 503 sem o banco

**C34** - Cada requisição gera uma linha JSON com os cinco campos (FND-03, AC 12)
Proof: run integration | ✓ FND-03.12 cada requisição gera uma linha JSON com os cinco campos

**C35** - O id da requisição volta no cabeçalho (FND-03, AC 13)
Proof: run integration | ✓ FND-03.13 o id da requisição volta no cabeçalho

**C36** - Variável ausente encerra com código diferente de zero e o nome (FND-03, AC 14)
Proof: run unit | ✓ FND-03.14 variável ausente encerra com código diferente de zero e o nome

**C37** - Origem não configurada não é autorizada (FND-03, AC 15)
Proof: run integration | ✓ FND-03.15 origem não configurada não é autorizada

**C38** - Banco vazio migrado tem cities, courts, PostGIS e 10 cidades (FND-04, AC 1)
Proof: run integration | ✓ FND-04.1 banco vazio migrado tem cities, courts, PostGIS e 10 cidades

**C39** - Migrar de novo não altera nada (FND-04, AC 2)
Proof: run integration | ✓ FND-04.2 migrar de novo não altera nada

**C40** - Migração com erro é desfeita e o comando falha (FND-04, AC 3)
Proof: run integration | ✓ FND-04.3 migração com erro é desfeita e o comando falha

**C41** - O seed cria 5, 2 e 1 quadras publicadas nas três cidades (FND-04, AC 4)
Proof: run integration | ✓ FND-04.4 o seed cria 5, 2 e 1 quadras publicadas nas três cidades

**C42** - Seed duas vezes mantém 8 quadras (FND-04, AC 5)
Proof: run integration | ✓ FND-04.5 seed duas vezes mantém 8 quadras

**C43** - Seed em produção falha sem gravar (FND-04, AC 6)
Proof: run integration | ✓ FND-04.6 seed em produção falha sem gravar

**C44** - Preço menor ou igual a zero é recusado (FND-04, AC 7)
Proof: run integration | ✓ FND-04.7 preço menor ou igual a zero é recusado

**C45** - Fechamento menor ou igual à abertura é recusado (FND-04, AC 8)
Proof: run integration | ✓ FND-04.8 fechamento menor ou igual à abertura é recusado

**C46** - O gate completo termina com código zero (FND-05, AC 1)
Proof: `pnpm check`

**C47** - Uma etapa que falha derruba o gate (FND-05, AC 2)
Proof: run unit | ✓ FND-05.2 uma etapa que falha derruba o gate

**C48** - Import interno de outro módulo é barrado com os dois arquivos (FND-05, AC 3)
Proof: run structural | ✓ FND-05.3 import interno de outro módulo é barrado com os dois arquivos

**C49** - Ciclo entre módulos é barrado (FND-05, AC 4)
Proof: run structural | ✓ FND-05.4 ciclo entre módulos é barrado

**C50** - Pacote que importa app é barrado (FND-05, AC 5)
Proof: run structural | ✓ FND-05.5 pacote que importa app é barrado

**C51** - Web que importa o banco é barrado (FND-05, AC 6)
Proof: run structural | ✓ FND-05.6 web que importa o banco é barrado

**C52** - Kysely ou pg fora de packages/db é barrado (FND-05, AC 7)
Proof: run structural | ✓ FND-05.7 kysely ou pg fora de packages/db é barrado

**C53** - O CI passa no commit atual da main (FND-05, AC 8)
Proof: `test "$(gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)" --json conclusion --jq '.[0].conclusion')" = success`

**C54** - Um clone novo chega ao app em até 5 comandos (FND-05, AC 9)
Proof: `bash tests/setup/readme-clone.sh`

**C55** - A raiz oferece docs:sync, docs:check e docs:context (FND-05, AC 10)
Proof: run structural | ✓ FND-05.10 a raiz oferece docs:sync, docs:check e docs:context

**C56** - As seis abas aparecem na ordem da spec (FND-06, AC 1)
Proof: run unit | ✓ FND-06.1 as seis abas aparecem na ordem da spec

**C57** - O endereço raiz abre Quadras (FND-06, AC 2)
Proof: run unit | ✓ FND-06.2 o endereço raiz abre Quadras

**C58** - As outras cinco abas mostram o nome e "Em breve" (FND-06, AC 3)
Proof: run unit | ✓ FND-06.3 as outras cinco abas mostram o nome e "Em breve"

**C59** - A aba atual é destacada e indicada a leitores de tela (FND-06, AC 4)
Proof: run unit | ✓ FND-06.4 a aba atual é destacada e indicada a leitores de tela

**C60** - Recarregar e voltar mostram a aba do endereço (FND-06, AC 5)
Proof: run e2e | ✓ FND-06.5 recarregar e voltar mostram a aba do endereço

**C61** - Os seis controles sem função avisam "Em breve" e mantêm a tela (FND-06, AC 6)
Proof: run unit | ✓ FND-06.6 os seis controles sem função avisam "Em breve" e mantêm a tela

**C62** - O aviso some em até 4 segundos e é anunciado (FND-06, AC 7)
Proof: run unit | ✓ FND-06.7 o aviso some em até 4 segundos e é anunciado

**C63** - Endereço inexistente mostra "Página não encontrada" e o link para Quadras (FND-06, AC 8)
Proof: run unit | ✓ FND-06.8 endereço inexistente mostra "Página não encontrada" e o link para Quadras

**C64** - A skill existe, está no AGENTS.md e tem as três seções (FND-07, AC 1)
Proof: run structural | ✓ FND-07.1 a skill existe, está no AGENTS.md e tem as três seções

**C65** - Todo caminho citado na skill existe (FND-07, AC 2)
Proof: run structural | ✓ FND-07.2 todo caminho citado na skill existe

**C66** - Armazenamento bloqueado mantém São Mateus do Sul (FND-08, AC 1)
Proof: run unit | ✓ FND-08.1 armazenamento bloqueado mantém São Mateus do Sul

**C67** - Falha nas cidades mostra o erro e "Tentar de novo" (FND-08, AC 2)
Proof: run unit | ✓ FND-08.2 falha nas cidades mostra o erro e "Tentar de novo"

**C68** - Nome de 80 caracteres não corta preço nem tipo (FND-08, AC 3)
Proof: run e2e | ✓ FND-08.3 nome de 80 caracteres não corta preço nem tipo

**C69** - Quadra não publicada fica fora da lista e da contagem (FND-08, AC 4)
Proof: run integration | ✓ FND-08.4 quadra não publicada fica fora da lista e da contagem

---

## Handoff

**Settled mid-build:** portas trocadas para web 15273 e API 18180, porque o FieldDesk usa 15173 e 18080 na mesma máquina
**Dispatched:** batch 1 (T1 a T10) sobre `814032f`, returned em `4492806`; batch 2 (T11 a T18) sobre `45985c7`, returned em `6d37fa2`; batch 3 (T19 a T26) sobre `4b2c079`, returned em `917381e`; batch 4 (T27 a T30) sobre `6e8adab`, returned em `1f75c5a`; Verifier sobre `f0f60db`, returned com 7 achados, todos corrigidos
**Walked:** none

---

## Phase Execution Map

```
Phase 1:  T1 → T2 → T3 → T4
Phase 2:  T5 → T6 → T7 → T8 → T9 → T10
Phase 3:  T11 → T12 → T13 → T14 → T15 → T16 → T17 → T18
Phase 4:  T19 → T20 → T21 → T22 → T23 → T24 → T25 → T26
Phase 5:  T27 → T28 → T29 → T30
```
