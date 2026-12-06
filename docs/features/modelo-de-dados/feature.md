---
feature: Modelo de dados
slug: modelo-de-dados
descricao: Estudo do banco PostgreSQL + PostGIS do Bora Jogar com glossário, tabelas, máquinas de estado, mapeamento do Asaas e diagramas
data: 2026-12-06
status: parcial
areas: [docs]
decisoes: [AD-004, AD-007]
spec: [.specs/features/modelo-de-dados]
---

# Modelo de dados

**Status**: parcial · **Atualizado**: 2026-12-06 · **Áreas**: `docs`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='modelo-de-dados'`.

## O que foi feito

- `docs/architecture/data-model.md` descreve o modelo em texto: glossário pt-BR × inglês, domínios e módulo dono de cada tabela, tabelas com tipos e restrições, relacionamentos, máquinas de estado e o que o banco garante.
- O mesmo documento mapeia os ids e estados do Asaas para as tabelas e confere o `briefing.md` item a item.
- Diagramas em Excalidraw: a visão geral (`docs/architecture/data-model.excalidraw`) e um por domínio (`docs/architecture/data-model.<dominio>.excalidraw`).

É um estudo de arquitetura: não há migração nem código. Vira esquema de verdade no design das funcionalidades que criarem as tabelas.

## Por que

As regras de dinheiro e prazo do briefing dependem de garantias do banco (reserva sem sobreposição, centavos inteiros, registro contábil que nunca é editado, idempotência com o Asaas). Estudar o modelo antes das specs mostrou onde o briefing conflita com o gateway (AD-007) e quais decisões de produto faltam. O modelo não decide nenhuma das cinco regras em conflito: as duas saídas cabem sem mudar o esquema (§8 do documento).

## Como

### `docs`

- `docs/architecture/data-model.md` — fonte do modelo; as seções são numeradas (§1 glossário … §10 perguntas abertas).
- `docs/architecture/data-model*.excalidraw` — diagramas; abrem no excalidraw.com, na extensão do VS Code ou pelo MCP `excalidraw` do harness.

## Como testar

- Não há código. Revisão: conferir a §9 do documento (briefing item a item) e os diagramas contra as tabelas da §3.

## Pendências

- [ ] Perguntas abertas Q13 a Q22 (§10) esperam resposta do usuário; Q1 a Q12 são de `pagamentos`.
- [ ] Prazo legal de guarda do financeiro de quem pede exclusão (Q21), a definir com o contador.
- [ ] Termos do glossário marcados com † ainda são proposta (Q18).

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-06 — Registro vivo criado; pendências levadas para `docs/roadmap.md`.
- 2026-11-24 — Relações de FK completadas e pendência devida à plataforma.
- 2026-11-24 — Estudo do modelo e diagramas (plano `.specs/features/modelo-de-dados/plans/2026-11-24-modelo-de-dados.md`).

## Referências

- Plano de execução: `.specs/features/modelo-de-dados/plans/`
- Fontes: `briefing.md`, `reports/Gateways de pagamento para marketplace.md`, `.specs/STATE.md`
