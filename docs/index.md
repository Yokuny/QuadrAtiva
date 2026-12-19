<!-- GERADO por scripts/docs/sync-docs.mjs — não edite à mão. Rode `node scripts/docs/sync-docs.mjs`. -->

# Gateway de documentação — Bora Jogar

Ponto de entrada obrigatório antes de qualquer tarefa (protocolo em [`AGENTS.md`](../AGENTS.md)).
Cada funcionalidade tem **um** registro vivo em `docs/features/<slug>/feature.md`; spec, design, tasks,
verificação e planos (congelados) ficam em `.specs/features/<slug>/`. Decisões: `.specs/STATE.md`.
O que ficou para trás, com o dono de cada ação: [`docs/roadmap.md`](roadmap.md).

## Em andamento

- [`demonstracao`](features/demonstracao/feature.md) — **planejado** — Seis abas preenchidas com dados mock e ações simuladas no aparelho, para validar o produto; hoje só a spec
- [`foundation`](features/foundation/feature.md) — **em-andamento** — Base do projeto, com monorepo e gate, banco, API e app web que lista as quadras da cidade escolhida. Faltam e2e, CI e README
- [`modelo-de-dados`](features/modelo-de-dados/feature.md) — **parcial** — Estudo do banco PostgreSQL + PostGIS do Bora Jogar com glossário, tabelas, máquinas de estado, mapeamento do Asaas e diagramas
- [`pagamentos`](features/pagamentos/feature.md) — **planejado** — Cobrança com split para subcontas, retenção na Conta Escrow e estorno parcial no Asaas; hoje só a pesquisa e a escolha do gateway

## Planos não arquivados (`.specs/plans/`)

_Nenhum._

## Features (4)

| Feature | O que faz | Status | Atualizado | Áreas | Spec | Planos |
| --- | --- | --- | --- | --- | --- | --- |
| [Demonstração com dados mock](features/demonstracao/feature.md) | Seis abas preenchidas com dados mock e ações simuladas no aparelho, para validar o produto; hoje só a spec | planejado | 2026-12-19 | `docs` | [spec](../.specs/features/demonstracao) | — |
| [Fundação do Bora Jogar](features/foundation/feature.md) | Base do projeto, com monorepo e gate, banco, API e app web que lista as quadras da cidade escolhida. Faltam e2e, CI e README | em-andamento | 2026-12-19 | `harness` `docs` `infra` `tests` `apps/api` `apps/web` `packages/contracts` `packages/db` | [spec](../.specs/features/foundation) | — |
| [Modelo de dados](features/modelo-de-dados/feature.md) | Estudo do banco PostgreSQL + PostGIS do Bora Jogar com glossário, tabelas, máquinas de estado, mapeamento do Asaas e diagramas | parcial | 2026-12-06 | `docs` | [spec](../.specs/features/modelo-de-dados) | 1 |
| [Pagamentos com o Asaas](features/pagamentos/feature.md) | Cobrança com split para subcontas, retenção na Conta Escrow e estorno parcial no Asaas; hoje só a pesquisa e a escolha do gateway | planejado | 2026-12-06 | `docs` | — | — |

## Por área

- **`apps/api`** — [foundation](features/foundation/feature.md)
- **`apps/web`** — [foundation](features/foundation/feature.md)
- **`docs`** — [demonstracao](features/demonstracao/feature.md), [foundation](features/foundation/feature.md), [modelo-de-dados](features/modelo-de-dados/feature.md), [pagamentos](features/pagamentos/feature.md)
- **`harness`** — [foundation](features/foundation/feature.md)
- **`infra`** — [foundation](features/foundation/feature.md)
- **`packages/contracts`** — [foundation](features/foundation/feature.md)
- **`packages/db`** — [foundation](features/foundation/feature.md)
- **`tests`** — [foundation](features/foundation/feature.md)

## Decisões recentes

Últimas 10 de [`.specs/STATE.md`](../.specs/STATE.md#decisions).

- **AD-010** (2026-12-19, active) — O Node (24.2 ou mais novo) executa os arquivos `.ts` direto, sem `tsx` nem etapa de build na API e nos pacotes. Imports relativos levam a ex
- **AD-009** (2026-12-19, active) — O acesso ao Postgres é feito com Kysely. As migrações são escritas à mão em SQL e aplicadas pelo `Migrator` do Kysely; os tipos das tabelas
- **AD-008** (2026-12-06, active) — Há dois checklists, com papéis separados. O `## Handoff` da `tlc-spec-driven` (`tasks.md` e este arquivo) diz onde retomar uma funcionalidad
- **AD-007** (2026-11-24, active) — Gateway de pagamento é o Asaas. Cada recebedor (quadra, árbitro, jogador de aluguel) é uma subconta Asaas em nome próprio; cada cobrança usa
- **AD-006** (2026-11-24, active) — Trabalho direto na `main`, sem branch nem Pull Request. Depois do gate verde, o agente commita e faz `git push origin main` sem perguntar. C
- **AD-005** (2026-11-24, active) — O fluxo de spec é a skill `tlc-spec-driven` (Specify → Design → Tasks → Execute, com scripts de verificação e verificador independente). Do
- **AD-004** (2026-11-24, active) — Banco relacional PostgreSQL (com PostGIS), gerenciado. Fornecedor de hospedagem ainda não definido.
- **AD-003** (2026-11-24, active) — App em React + Capacitor para Android e iOS, com o mesmo código publicado também como versão web funcional, totalmente mobile-first.
- **AD-002** (2026-11-24, active) — Backend em Fastify puro, como monólito modular, sem framework opinativo (sem NestJS). A arquitetura é imposta por uma skill do projeto + `AG
- **AD-001** (2026-11-24, active) — TypeScript em todo o monorepo (app, web, API, workers e pacotes compartilhados).

## Outros documentos

- [Roadmap](roadmap.md) · [Modelo de dados e glossário](architecture/data-model.md)
- Produto: [`briefing.md`](../briefing.md) · Gateways de pagamento: [`reports/`](../reports/Gateways%20de%20pagamento%20para%20marketplace.md)
- Template de registro: [`docs/templates/feature-doc.md`](templates/feature-doc.md)
