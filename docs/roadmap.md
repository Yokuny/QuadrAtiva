# Roadmap

Planejamento dos próximos passos e checklist do que ficou para trás. Direção, não compromisso: cada
item novo vira `docs/features/<slug>/` quando começar (protocolo em `AGENTS.md`). O detalhe de cada
pendência fica no `feature.md` ou no documento indicado; aqui só a ação, quem faz e a funcionalidade.

## Agora

| Item | Funcionalidade | Notas |
| --- | --- | --- |
| Base do monorepo: API Fastify modular, app web React, Postgres, gate e CI, com a fatia de cidades e quadras | `foundation` | AD-001 a AD-005. Spec escrita em `.specs/features/foundation/spec.md`, aprovada em 2026-12-19; design aprovado; as 30 tarefas feitas e verificadas em 2026-12-19 (`.specs/features/foundation/verification.md`) |

## Depois

| Item | Notas |
| --- | --- |
| Demonstração com dados mock: seis abas preenchidas e ações simuladas | `demonstracao`, logo depois da `foundation`. Spec aprovada em 2026-12-19; o design é o próximo passo |
| Login e usuários | Depois da `demonstracao`. A spec decide o método de entrada, que nem o briefing nem o modelo de dados definem |
| Apps Android e iOS com Capacitor | AD-003; fora da `foundation` por escolha do usuário. Exige Xcode, Android SDK e Java, ou compilação no CI |
| Publicação em ambiente de teste | Fora da `foundation` por escolha do usuário. Depende do fornecedor do Postgres |
| Pagamentos com o Asaas: subcontas, split, Conta Escrow e estorno parcial | `pagamentos`, AD-007. A spec espera as perguntas Q1 a Q12 e as provas no sandbox (abaixo) |
| Funcionalidades do app por sessão do `briefing.md` (início, quadras, contratação, jogos, check-in, ranking, perfil, notificações) | Cada uma ganha slug e spec quando começar; tabelas e estados já estudados em `modelo-de-dados` |

## A fazer

`[ ]` aberto. Ao resolver, marque `[x]`, acrescente a data e mova para "Resolvidos".

### Decidir — você

Decisão de produto ou de negócio que só o usuário toma. As perguntas, com a recomendação de cada uma, estão em `docs/architecture/data-model.md` §10.

- [ ] Responder Q1 a Q5: as cinco regras do briefing em conflito com o Asaas e o CDC (caução da arbitragem, 5% do time inocente, 30% do W.O., percentuais de retenção, liberação no cartão); as duas saídas de cada uma estão em `docs/architecture/data-model.md` §8 — `pagamentos`
- [ ] Responder Q6 a Q12: quando o horário trava, antecedência máxima do jogo, desafio pago que ninguém aceita, subconta por documento, CPF do pagador, `apiKey` da subconta e parcelamento no lançamento — `pagamentos`
- [ ] Responder Q13 a Q22: devedor da pendência, quem avalia quadra, árbitro e jogador, vaga e "Quero jogar", passe livre, raio do check-in, termos do glossário com †, membros do time, grade de 30 min, retenção de dados e antecipação do cartão — `modelo-de-dados`
- [ ] Escolher o fornecedor do Postgres gerenciado (AD-004 deixa em aberto), quando a publicação começar — `foundation`
- [ ] Escolher a fila de jobs (`pg-boss` ou tabela própria, Q23), na primeira funcionalidade com prazo — `foundation`
- [ ] Aprovar ou negar as "skills" que `@tanstack/react-router` e `@tanstack/router-plugin` pedem para instalar (`pnpm approve`); sem resposta, o pnpm só avisa a cada instalação — `foundation`

### Validar e contratar — você

Ação fora do repositório: conta, painel de terceiro, profissional contratado.

- [ ] Validar com advogado os percentuais de retenção e a taxa que não volta (Q4) e quem é o devedor da pendência do W.O. (Q13) — `pagamentos`
- [ ] Confirmar que a chave do MCP `asaas` em `.mcp.json` é de uma conta sandbox (o agente não consegue distinguir sandbox de produção pela configuração); as provas abaixo esperam isso — `pagamentos`
- [ ] Definir com o contador o prazo legal de guarda do financeiro de quem pede exclusão (Q21) — `modelo-de-dados`

### Provar no sandbox do Asaas — agente

Os seis itens estão em `docs/architecture/data-model.md` §7.3. O primeiro é o go/no-go do AD-007. Só começam depois de confirmada a chave de sandbox (seção acima).

- [ ] Provar `splitRefunds` com a garantia do escrow ainda ativa; se falhar, o AD-007 é revisto (plano B: PagBank) — `pagamentos`
- [ ] Provar o estorno por recebedor em cartão parcelado (Q12) — `pagamentos`
- [ ] Conferir o grão do escrow (`finish` libera todos os splits? com qual chave?) e o valor máximo de `daysToExpire` (Q7) — `pagamentos`
- [ ] Conferir o `status` da cobrança depois de um estorno parcial e o filtro da lista por `externalReference` — `pagamentos`
- [ ] Conferir se o Asaas Checkout hospedado aceita split, escrow e parcelamento (escopo PCI) — `pagamentos`

### Ficou para trás — agente

Complemento que o agente pode fazer depois, sem depender de decisão.

- [ ] Escrever o design e as tarefas da demonstração pela `tlc-spec-driven` — `demonstracao`

## Resolvidos

- [x] 2026-12-19 — Verificação independente da fundação, com 7 achados corrigidos — `foundation`
- [x] 2026-12-19 — `docs:check` no CI, dentro do gate — `foundation`
- [x] 2026-12-19 — Skill de arquitetura do projeto, e o gate com as regras de fronteira no CI (AD-002) — `foundation`
- [x] 2026-12-19 — README com o passo a passo do clone ao app, provado em um clone novo — `foundation`
- [x] 2026-12-19 — App web com as seis abas, escolha de cidade e lista de quadras — `foundation`
- [x] 2026-12-19 — Atalhos `pnpm docs:sync`, `docs:check` e `docs:context` — `foundation`
- [x] 2026-12-19 — Tarefas da fundação aprovadas — `foundation`
- [x] 2026-12-19 — Design da fundação aprovado — `foundation`
- [x] 2026-12-19 — Spec da demonstração aprovada — `demonstracao`
- [x] 2026-12-19 — Acesso ao banco escolhido: Kysely (AD-009) — `foundation`
- [x] 2026-12-19 — Spec da fundação aprovada — `foundation`
- [x] 2026-12-19 — Spec da fundação aberta pela `tlc-spec-driven` — `foundation`
- [x] 2026-12-06 — Processo de documentação trazido do Ethica: `docs/roadmap.md`, registro vivo por funcionalidade, índice gerado com hook de início de sessão, `AGENTS.md` e skill `quadrativa-docs` (AD-005, AD-008) — `foundation`
