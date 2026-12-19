# Fundação do Bora Jogar Design

**Spec**: `.specs/features/foundation/spec.md`
**Status**: Approved
**Approved**: 2026-12-19 - user: "Aprovo os dois"

---

## Architecture Overview

Monorepo pnpm com dois apps (`api`, `web`) e dois pacotes (`contracts`, `db`). A API é um monólito modular em Fastify: cada módulo tem rotas, service e repository, e só o service é porta para outro módulo. O app web é React com rotas por arquivo. A base é a skill `monorepo-architecture` (AD-005), trocando Express por Fastify, Mongoose por Kysely e tirando o multi-tenant.

```
contracts ◀── db ◀── api
    ▲
    └──────── web
```

```mermaid
sequenceDiagram
    participant W as apps/web
    participant R as courts.routes
    participant S as courts.service
    participant G as geo.service
    participant D as courts.repository
    W->>R: GET /cities/:cityId/courts?type=futsal
    R->>R: valida com o schema de contracts (400)
    R->>S: listByCity(cityId, type)
    S->>G: getCity(cityId)
    G-->>S: cidade ou city_not_found (404)
    S->>D: listPublished(cityId, type)
    D-->>W: 200 { data: Court[] }
```

**Onde as regras rodam.** Filtro por tipo, ordem e contagem rodam no SQL do repository, com teste de integração contra o Postgres. A busca de cidade sem acento roda no web como função pura, com teste unitário.

**Alternativas.** Estrutura e framework já estão decididos no AD-002 e no AD-005. A única escolha em aberto era o acesso ao banco: Kysely, Drizzle ou SQL puro. O usuário escolheu Kysely (AD-009).

---

## Code Reuse Analysis

| Component | Location | How to Use |
| --- | --- | --- |
| Gerador de documentação | `scripts/docs/sync-docs.mjs` | Ganha os atalhos `docs:*` e entra no gate |
| Esqueletos da arquitetura | Skill `monorepo-architecture` do FieldDesk | Copiar o molde e adaptar; nada é importado de lá |
| Colunas de `cities` e `courts` | `docs/architecture/data-model.md` §3 | Base das migrações |
| Dados de exemplo | `Bora Jogar · protótipo.html`, `CIDADES` e `SEED_Q` | Transcritos na migração e no seed |

---

## Components

### `packages/contracts`

- **Purpose**: Schemas Zod e tipos que API e web dividem.
- **Interfaces**:
  - `citySchema`: `{ id, name, state, isPilot, publishedCourtCount }`
  - `courtSchema`: `{ id, name, courtType, neighborhood, surface, hourlyPriceCents }`
  - `courtTypeSchema`: `'futsal' | 'society'`
  - `errorBodySchema`: `{ error: { code, field? } }`, com `code` em `city_not_found`, `invalid_request`, `route_not_found`, `internal_error`, `service_unavailable`
  - Resposta de sucesso: `{ data }`
- **Dependencies**: só `zod`.

### `packages/db`

- **Purpose**: Conexão, tipos das tabelas, migrações e dados de exemplo. Único lugar que importa `kysely` e `pg`.
- **Interfaces**:
  - `createDb(url): Db`, `pingDb(db): Promise<void>`, `sql` reexportado
  - comandos `migrate`, `seed` e `codegen`
- **Notas**: migrações em TypeScript com SQL escrito à mão, aplicadas pelo `Migrator`. Tipos gerados por `kysely-codegen` e commitados; o gate falha se divergirem do banco.

### `apps/api`

- **Purpose**: Servir cidades, quadras e a verificação de saúde.
- **Location**: `apps/api/src/{app,server,config,http}` e `apps/api/src/modules/{geo,courts}`
- **Interfaces**:
  - `buildApp({ db, corsOrigins }): FastifyInstance`, sem abrir porta; os testes usam `app.inject`
  - `geo.service`: `listCities()`, `getCity(id)`
  - `courts.service`: `listByCity(cityId, type?)`, `listCitiesWithCourtCount()`
  - `GET /cities`, `GET /cities/:cityId/courts?type=`, `GET /health`
- **Módulo**: `<entidade>.routes.ts`, `.service.ts`, `.repository.ts` e testes ao lado. Sem controller: a rota do Fastify já valida e responde.
- **Dependencies**: `fastify`, `@fastify/cors`, `@fastify/type-provider-zod`.

`GET /cities` fica no módulo `courts`. A contagem usa a tabela dele, e `geo` não pode importar `courts` sem criar ciclo.

### `apps/web`

- **Purpose**: App mobile-first com as seis abas, o seletor de cidade e a lista de quadras.
- **Location**: `apps/web/src/{routes,components,query,lib}`
- **Interfaces**:
  - rotas `/quadras`, `/inicio`, `/contratar`, `/ranking`, `/jogos`, `/perfil`; `/` redireciona para `/quadras`
  - `request<T>(path, schema, signal)`: único `fetch` do app, com limite de 10 s
  - `citiesQuery()`, `courtsQuery(cityId, type)`: a chave da consulta tem cidade e tipo, então resposta atrasada nunca aparece na cidade errada
  - `useSelectedCity()`: lê e grava no aparelho, com retorno à cidade piloto
  - `searchCities(cities, text)`: função pura, sem acento nem maiúscula
  - `CourtCard`, `CitySheet`, `TabBar`, `ComingSoonToast`, `EmptyState`, `LoadError`
- **Dependencies**: React, Vite, TanStack Router, TanStack Query, Tailwind.

O filtro de tipo vive no estado da tela Quadras, não na URL: a spec pede a volta para Todas ao recarregar.

### Gate e CI

- **Purpose**: Um comando, `pnpm check`, igual na máquina e no CI.
- **Etapas**: tipos, Biome, fronteiras (`dependency-cruiser`), índice de docs, tipos do banco, testes (unitário, estrutural, integração), build da web e Playwright.
- **Location**: `package.json`, `.dependency-cruiser.cjs`, `tests/structural/`, `.github/workflows/ci.yml`
- **Teste das fronteiras**: `tests/structural/` roda o `dependency-cruiser` sobre exemplos que violam cada regra e exige a falha.

---

## Data Models

```sql
CREATE TYPE court_type AS ENUM ('futsal', 'society');
CREATE TYPE profile_status AS ENUM ('draft', 'published', 'hidden');

cities (id, name, state, ibge_code, timezone, is_pilot, created_at)
  UNIQUE (ibge_code), UNIQUE (name, state)

courts (id, city_id -> cities, name, court_type, surface, description, address, neighborhood,
        location geography(Point,4326), hourly_price_cents, opens_at, closes_at, amenities,
        whatsapp, status, created_at)
  CHECK (hourly_price_cents > 0), CHECK (closes_at > opens_at)
  INDEX (city_id, court_type, status), GIST (location)
```

`owner_user_id` e `payee_id` entram com login e pagamentos. As quadras de exemplo têm ids fixos, para o seed ser repetível e a demonstração poder apontar para elas. O ponto no mapa delas é o centro da cidade.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Entrada inválida | 400 `invalid_request` com `field` | Não acontece pelo app; protege a API |
| Cidade inexistente | 404 `city_not_found` | App volta para a cidade piloto |
| Banco fora do ar | `/health` responde 503 `service_unavailable`; as outras rotas, 500 `internal_error` | "Não foi possível carregar as quadras." e "Tentar de novo" |
| Erro inesperado | 500 `internal_error`; o detalhe vai só para o log, com o id da requisição | Igual ao anterior |
| API sem resposta em 10 s | O app cancela a consulta, sem nova tentativa automática | Igual ao anterior |
| Variável de ambiente ausente | A API encerra na partida e cita o nome | Nenhum |
| Armazenamento do aparelho bloqueado | Segue com a cidade piloto em memória | A escolha não é lembrada |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| A imagem oficial do PostGIS não tem versão arm64 | `docker-compose.yml` (novo) | Banco lento ou sem subir neste Mac | Usar `imresamu/postgis:17-3.5`, que tem amd64 e arm64, no Docker e no CI |
| TypeScript 7 é recente e alguma ferramenta pode não aceitar | `package.json` (novo) | Gate quebrado | `dependency-cruiser` 18.9.1 já foi testado com TypeScript 7.1.2. A primeira tarefa testa o resto e fixa versões exatas |
| A ordem alfabética depende da collation do Postgres | `courts.repository.ts` (novo) | "Óculos" depois de "Zé" | Collation ICU em português na consulta, com teste de nome acentuado |
| Nada impede um repository de consultar tabela de outro módulo | `apps/api/src/modules` (novo) | Fronteira furada sem aviso | Teste estrutural com a tabela de donos de `docs/architecture/data-model.md` §2 |
| Sem revisão humana, commit vai direto à `main` | AD-006 | Erro chega à `main` | Gate local antes do commit e o mesmo gate no CI |

---

## Tech Decisions (only non-obvious ones)

| Decision | Choice | Rationale |
| --- | --- | --- |
| Acesso ao banco | Kysely com migrações SQL à mão (AD-009) | Controle sobre PostGIS e a futura restrição de reservas sobrepostas |
| Verificação de fronteiras | `dependency-cruiser` | Regras declarativas para ciclo, módulo e pacote; testado aqui |
| Sem `packages/ui` por enquanto | Componentes em `apps/web` | Só há um consumidor; o pacote nasce com o segundo |
| Folha de escolha de cidade | Elemento `<dialog>` nativo | Foco e tecla Esc já vêm prontos |
| Largura e rolagem | Playwright em 360, 390 e 1280 px | O ambiente de teste sem navegador não calcula layout |
| Portas | Web 15273, API 18180, Postgres 15432 | Não colidem com outros projetos na máquina |
