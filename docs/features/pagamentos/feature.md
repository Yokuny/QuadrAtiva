---
feature: Pagamentos com o Asaas
slug: pagamentos
descricao: Cobrança com split para subcontas, retenção na Conta Escrow e estorno parcial no Asaas; hoje só a pesquisa e a escolha do gateway
data: 2026-12-06
status: planejado
areas: [docs]
decisoes: [AD-007]
---

# Pagamentos com o Asaas

**Status**: planejado · **Atualizado**: 2026-12-06 · **Áreas**: `docs`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='pagamentos'`.

## O que foi feito

- Pesquisa comparativa de 11 gateways para marketplace: `reports/Gateways de pagamento para marketplace.md` (notas por fornecedor em `research_notes/`).
- Asaas escolhido como gateway, com o PagBank de plano B (AD-007).
- Tabelas, estados e mapeamento do Asaas estudados em `docs/architecture/data-model.md` ("Pagamentos (Asaas)", "Acerto e contabilidade", §7 e §8).

Não há spec nem código.

## Por que

O dinheiro de terceiros (quadra, árbitro, jogador) nunca passa pela conta da plataforma: cada recebedor é uma subconta em nome próprio e a plataforma recebe só a taxa. Isso mantém o Bora Jogar fora do papel de subcredenciadora. O Asaas foi o único pesquisado que documenta split para vários recebedores, custódia e estorno parcial por recebedor de forma nativa (AD-007, com os trade-offs).

A decisão tem um go/no-go: `splitRefunds` com o escrow ainda ativo precisa ser provado no sandbox. Cinco regras do briefing conflitam com o Asaas e o CDC e serão revistas na spec.

## Como

### `docs`

- `reports/Gateways de pagamento para marketplace.md` — a pesquisa e as cinco regras em conflito.
- `docs/architecture/data-model.md` — §7 (mapeamento Asaas, com a lista "A confirmar no sandbox"), §8 (as duas saídas de cada regra) e §10 (perguntas Q1 a Q12).

## Como testar

- Não há código. As provas no sandbox usam o MCP `asaas` do harness (`.mcp.json`), depois de o usuário confirmar que a chave é de sandbox.

## Pendências

- [ ] Respostas do usuário às perguntas Q1 a Q12 (`docs/architecture/data-model.md` §10): bloqueiam a spec.
- [ ] Usuário confirmar que a chave do MCP `asaas` é de sandbox.
- [ ] Provas no sandbox do Asaas (`docs/architecture/data-model.md` §7.3), a começar por `splitRefunds` com o escrow ativo.
- [ ] Validação com advogado dos percentuais de retenção (Q4) e do devedor da pendência do W.O. (Q13).
- [ ] Spec, design e tasks pela `tlc-spec-driven`, depois das respostas.

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-06 — Registro vivo criado; pendências levadas para `docs/roadmap.md`.
- 2026-11-24 — Asaas definido como gateway (AD-007).
- 2026-11-24 — Pesquisa comparativa de gateways.

## Referências

- `reports/Gateways de pagamento para marketplace.md`
- `.specs/STATE.md` (AD-007)
