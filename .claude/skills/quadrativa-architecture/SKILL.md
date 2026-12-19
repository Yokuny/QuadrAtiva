---
name: quadrativa-architecture
description: Arquitetura do repo QuadrAtiva (Bora Jogar) — mapa de pastas, direção das dependências e roteiros para criar módulo da API, tabela e tela no monorepo pnpm (Fastify, Kysely, React). Use antes de escrever ou mover código em apps/ ou packages/, ao decidir em que camada ou arquivo algo mora, ao criar módulo, rota, migração, contrato, consulta ou tela, e quando a verificação de fronteiras falhar. Trigger em "novo módulo", "nova tabela", "migração", "nova tela", "nova rota", "onde colocar", "em que camada", "arquitetura", "fronteira".
---

# Arquitetura do Bora Jogar

Monorepo pnpm com dois apps e dois pacotes. A API é um monólito modular em Fastify (AD-002), o banco é acessado com Kysely (AD-009) e o Node executa `.ts` direto (AD-010). As decisões e os motivos estão em `.specs/STATE.md`; o estado atual de cada parte, em `docs/features/foundation/feature.md`.

Copie o exemplo real mais parecido e apague o que não serve. Camada, pacote ou abstração nova só nasce com o segundo uso.

## Mapa de pastas

| Pasta | O que mora ali |
| --- | --- |
| `packages/contracts/src/index.ts` | Schemas Zod e tipos que a API e o app dividem: entidades, corpo de sucesso, corpo e códigos de erro |
| `packages/db/src/` | Conexão, migrações, tipos gerados e dados de exemplo. Único lugar com `kysely` e `pg` |
| `apps/api/src/app.ts` | A montagem: cria repository e service de cada módulo e registra as rotas. Não abre porta |
| `apps/api/src/http/` | O que vale para toda rota: erros, log e saúde |
| `apps/api/src/config/env.ts` | As variáveis de ambiente, validadas na partida |
| `apps/api/src/modules/` | Um módulo por domínio, com `*.routes.ts`, `*.service.ts` e `*.repository.ts` |
| `apps/web/src/routes/` | Uma tela por arquivo. `apps/web/src/routeTree.gen.ts` é gerado a partir daqui |
| `apps/web/src/query/` | As consultas à API |
| `apps/web/src/components/` | Componentes |
| `apps/web/src/lib/` | Funções puras, hooks e o único `fetch` (`apps/web/src/lib/request.ts`) |
| `tests/structural/` | Os testes que travam a arquitetura |
| `tests/e2e/` | O que só o navegador prova, com API e banco reais |
| `scripts/check.mjs` | O gate. Verificação nova é uma entrada na lista |

O teste fica ao lado do código, e o sufixo decide o projeto em que roda (`vitest.config.ts`). Teste de migração é a exceção: fica em `packages/db/tests/`, porque o comando carrega todo `.ts` da pasta de migrações.

## Direção das dependências

```
packages/contracts ◀── apps/api ──▶ packages/db
        ▲
        └───────────── apps/web
```

As setas apontam para quem é importado, e nada volta: pacote não importa app. Dentro da API: rota → service → repository → banco.

- De outro módulo só se importa o `*.service.ts` (ou o arquivo de schema, quando houver), e módulos não formam ciclo. Exemplo: `apps/api/src/modules/courts/courts.service.ts` recebe o service de `geo`. Por isso `GET /cities`, que conta quadras, fica em `apps/api/src/modules/courts/cities.routes.ts`, e não em `geo`.
- Só o repository fala com o banco, e só com as tabelas do próprio módulo. Os donos estão em `docs/architecture/data-model.md` §2.
- O app web chega aos dados só pela API.

As regras estão em `.dependency-cruiser.cjs` e rodam com `pnpm boundaries`. Cada uma tem um exemplo que a viola em `tests/structural/boundaries.structural.test.ts`; as tabelas são conferidas em `tests/structural/table-ownership.structural.test.ts`. Regra vermelha se resolve movendo o código, nunca afrouxando a regra.

## Roteiros

Funcionalidade de ponta a ponta segue esta ordem: contrato, tabela, módulo, tela. O nome do conceito é o do glossário de `docs/architecture/data-model.md`, igual em todas as camadas. Imports relativos levam a extensão `.ts` ou `.tsx`.

### Módulo da API

1. Ponha em `packages/contracts/src/index.ts` o schema do que a rota devolve e, se preciso, o código de erro novo. O status de cada código fica em `apps/api/src/http/errors.ts`.
2. Crie a pasta do módulo em `apps/api/src/modules/`. Modelo: `apps/api/src/modules/courts/`.
3. Repository: recebe `Db` e devolve os nomes do contrato. Filtro, ordem e contagem rodam no SQL; ordem alfabética usa a collation em português. Modelo: `apps/api/src/modules/courts/courts.repository.ts`.
4. Service: a regra de negócio e a única porta para outros módulos. Recebe o repository e os services de que depende, e lança `ApiError`. Modelo: `apps/api/src/modules/geo/geo.service.ts`.
5. Rotas: schema de params, query e resposta, e uma chamada ao service. Não há controller. Modelo: `apps/api/src/modules/courts/courts.routes.ts`.
6. Monte tudo em `apps/api/src/app.ts`.
7. Teste a rota contra o Postgres, com `createTestApp` de `apps/api/tests/app.ts`: caminho feliz, bordas e erros. Modelo: `apps/api/src/modules/courts/courts.int.test.ts`.

### Tabela

1. Confira colunas e módulo dono em `docs/architecture/data-model.md`. Tabela que não está no §2 entra lá primeiro, ou o teste de donos falha.
2. Crie a próxima migração numerada em `packages/db/src/migrations/`, em SQL. Modelo: `packages/db/src/migrations/0002_courts.ts`. Regra que o banco consegue garantir vira restrição. Migração já enviada não se edita: crie outra.
3. Rode `pnpm db:migrate` e `pnpm db:codegen`. O segundo regrava `packages/db/src/generated.ts`, que vai no commit.
4. Teste as restrições como em `packages/db/tests/courts.int.test.ts`.
5. Dado do produto entra na migração; dado de exemplo, em `packages/db/src/seed.ts`, com id fixo.

### Tela

1. Crie a consulta em `apps/web/src/query/`, com o schema do contrato e tudo que muda a resposta na chave. Modelo: `apps/web/src/query/courts.ts`.
2. Crie a rota em `apps/web/src/routes/`. Modelo: `apps/web/src/routes/quadras.tsx`. `pnpm dev` ou `pnpm build` regrava a árvore de rotas, que vai no commit.
3. Trate carregando, vazio e erro com `apps/web/src/components/loading.tsx`, `apps/web/src/components/empty-state.tsx` e `apps/web/src/components/load-error.tsx`.
4. Desenhe primeiro para 360 px, com as cores de `apps/web/src/index.css`. Controle ainda sem função chama `useComingSoon()`, de `apps/web/src/components/coming-soon-toast.tsx`.
5. Aba nova ou renomeada muda em `apps/web/src/components/tab-bar.tsx`.
6. Teste a tela pelo app inteiro, com `renderApp` de `apps/web/tests/render-app.tsx`. Modelo: `apps/web/src/routes/-quadras.unit.test.tsx`; o `-` no nome impede que o teste vire rota. Layout e navegação do navegador vão em `tests/e2e/quadras.e2e.ts`.

Ao terminar, `pnpm check`.
