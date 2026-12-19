# Demonstração com dados mock Specification

**Approved**: 2026-12-19 - user: "Aprovo os dois"

## Problem Statement

A fundação só preenche a aba Quadras. Para validar o produto antes de construir login, reservas e pagamentos, o usuário precisa percorrer as seis abas com dados e testar os fluxos principais. Esta entrega preenche o app com dados mock e simula as ações, sem dinheiro, sem conta e sem gravar no servidor.

## Goals

- [ ] As seis abas abrem preenchidas, com os dados de exemplo do protótipo.
- [ ] O ciclo inteiro de um jogo (marcar, pagar, contratar, fazer check-in, encerrar) pode ser feito em um só aparelho, sem esperar os prazos reais.
- [ ] Os valores mostrados batem com os exemplos do `briefing.md` §10, centavo por centavo.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Formulários de cadastro (time, quadra, jogador, árbitro, recebimento) | Continuam com "Em breve". Dependem de login e de dados pessoais |
| Mapa, fotos, denúncia, sugestão e moderação de texto | Continuam com "Em breve". Cada um é funcionalidade própria |
| Compartilhar a simulação entre aparelhos | Exigiria gravar no servidor. Cada aparelho tem a sua |
| Asaas, Pix ou cartão de verdade | Funcionalidade `pagamentos`, AD-007 |
| Notificação push | Só a lista do sino, dentro do app |
| Resolver os conflitos Q1 a Q5 | A simulação segue o briefing como está; validar essas regras na tela ajuda a respondê-las |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Alcance | Seis abas com ações simuladas | user: "alimente com dados mock para tudo inicialmente para irmos validando" e "Seis abas com ações simuladas" | y |
| Entrega separada da fundação | Vem logo depois da `foundation`, com spec própria | A base pode ser verificada e usada sem esperar a simulação | y |
| Onde a simulação roda | No aparelho, em um pacote próprio de regras puras, sem rota na API | Nada falso entra na API nem no banco; cada tela troca a simulação pelo real quando a funcionalidade chegar | y |
| Origem de cidades e quadras | Continuam vindo da API e do banco | Já são reais na fundação | y |
| Papéis | A pessoa age como capitã do Unidos do Bairro e, no Perfil, também como Arena Iguaçu, Carlos Mendes (árbitro) e Mateus Prestes (jogador) | Sem login, é o jeito de testar os dois lados | y |
| Regras de dinheiro e prazo | As do `briefing.md` §3, §4, §5 e §10, inclusive as que conflitam com o Asaas | O objetivo é validar o que está escrito | y |
| Tarifas do meio de pagamento | Pix 0,99%; cartão 3,49% mais 1,99% por parcela além da primeira, sobre o valor a pagar | Números de exemplo do protótipo | y |
| Avaliar, informar placar e cancelar | Incluídos | Fecham o ciclo do jogo; sem eles não dá para validar acerto e ranking | y |

**Open questions:** none. Os padrões propostos pelo agente foram aceitos com a aprovação da spec.

---

## User Stories

### P1: Abas preenchidas ⭐ MVP

**User Story**: Como pessoa que valida o produto, quero ver cada seção com dados para julgar se o conteúdo faz sentido.

**Why P1**: É o pedido central.

**Acceptance Criteria**:

1. The app SHALL mostrar em todas as abas uma faixa "Demonstração: dados fictícios".
2. WHEN a aba Início abre THEN o app SHALL mostrar os desafios abertos, os até 4 rivais do mesmo nível ordenados pela nota e, em "Sou jogador", as vagas da cidade escolhida.
3. WHEN a lista de quadras abre THEN o app SHALL mostrar em cada cartão a nota e a quantidade de horários livres de hoje.
4. WHEN a pessoa toca em um cartão de quadra THEN o app SHALL abrir a página da quadra com os próximos 7 dias e blocos marcados como Livre, Ocupado ou Passou.
5. WHEN a aba Contratar abre THEN o app SHALL mostrar jogadores e árbitros da cidade, com filtro por modalidade e, nos jogadores, por posição.
6. WHEN a aba Ranking abre THEN o app SHALL listar os times da cidade por nota geral, com filtro por nível e ordenação por jogo limpo e pontualidade.
7. WHEN a aba Jogos abre THEN o app SHALL separar os jogos em Próximos e Anteriores.
8. WHEN a aba Perfil abre THEN o app SHALL oferecer os painéis Meu time, Quadra, Árbitro e Jogador.
9. WHEN a pessoa toca no sino THEN o app SHALL listar as notificações e marcá-las como lidas.
10. IF a cidade não tem dados em uma seção THEN o app SHALL mostrar um texto de lista vazia com o nome da cidade.

**Independent Test**: Percorrer as seis abas em São Mateus do Sul e em Mallet.

---

### P1: Marcar e pagar um jogo ⭐ MVP

**User Story**: Como capitão, quero simular a reserva de uma quadra para validar passos e valores.

**Why P1**: É o fluxo principal do produto.

**Acceptance Criteria**:

1. WHEN a pessoa reserva um horário livre THEN o app SHALL pedir adversário ou desafio aberto, duração (1h, 1h30 ou 2h) e divisão 50/50, e mostrar o resumo antes de pagar.
2. WHEN a quadra custa R$ 100,00 com divisão 50/50 THEN o resumo SHALL mostrar R$ 50,00 mais R$ 2,50 de taxa, total de R$ 52,50 antes da tarifa do meio de pagamento.
3. WHEN a pessoa confirma o pagamento simulado THEN o app SHALL criar o jogo e marcar o horário como Ocupado.
4. IF a duração escolhida ocupa um horário já reservado ou passa do fechamento da quadra THEN o app SHALL impedir a reserva e dizer o motivo.
5. The tela de pagamento SHALL mostrar dados de cartão fictícios que não podem ser editados.
6. WHEN a pessoa aceita um desafio e paga a sua parte THEN o app SHALL confirmar o jogo e tirar o desafio da lista.
7. WHEN o time convidado recusa ou não responde no prazo THEN o app SHALL transformar o jogo em desafio aberto.
8. WHEN a pessoa publica um desafio com quadra, dia, horário e recado THEN o app SHALL mostrá-lo em Início com a ação Retirar.

**Independent Test**: Reservar a Quadra Coberta Beira-Rio por 1h com 50/50 e conferir R$ 52,50.

---

### P1: Contratar jogador e árbitro ⭐ MVP

**User Story**: Como capitão, quero simular a contratação para validar convite, aceite e pagamento.

**Why P1**: Metade das regras do produto está aqui.

**Acceptance Criteria**:

1. WHEN a pessoa convida um jogador ou árbitro para um jogo que começa em mais de 1h30 THEN o app SHALL criar o convite sem cobrar e mostrar o horário limite de resposta.
2. IF faltam 1h30 ou menos para o jogo THEN o app SHALL esconder a contratação desse jogo.
3. WHEN o contratado aceita THEN o app SHALL pedir o pagamento em até 2h, terminando no máximo 1h antes do jogo.
4. WHEN o jogador aceito é de passe livre THEN o app SHALL confirmar a contratação sem pagamento.
5. WHEN um árbitro de R$ 30,00 é pago com divisão 50/50 THEN cada time SHALL pagar R$ 15,00, mais R$ 0,75 de taxa e R$ 15,00 de caução, total de R$ 30,75.
6. IF o prazo de aceite ou de pagamento passa THEN o app SHALL desfazer a contratação sem cobrança e notificar os dois lados.
7. WHEN o adversário não paga a parte da arbitragem THEN o app SHALL oferecer pagar por ele ou cancelar o árbitro.
8. WHEN a pessoa abre o painel Árbitro ou Jogador THEN o app SHALL permitir aceitar, recusar e desistir dos convites daquele perfil.
9. IF faltam menos de 2h para o jogo THEN o app SHALL bloquear a desistência.
10. IF já há 2 árbitros ativos no jogo THEN o app SHALL impedir um terceiro convite.

**Independent Test**: Convidar Carlos Mendes, aceitar pelo painel Árbitro, pagar e ver "Confirmado e pago".

---

### P1: Check-in, encerramento e acerto ⭐ MVP

**User Story**: Como pessoa que valida as regras, quero levar um jogo até o fim, com presença ou W.O., para conferir quem recebe quanto.

**Why P1**: É onde estão as regras mais discutidas do briefing.

**Acceptance Criteria**:

1. WHEN a pessoa faz check-in THEN o cartão do jogo SHALL mostrar quem já chegou e quem falta.
2. WHEN o horário termina com os dois times presentes THEN o app SHALL encerrar o jogo, liberar os pagamentos e devolver a caução.
3. WHEN um time falta em um jogo 50/50 com quadra de R$ 100,00, árbitro de R$ 30,00 e goleiro de R$ 30,00 do time presente THEN o acerto SHALL ser R$ 65,00 de volta ao presente, R$ 30,00 à quadra, R$ 30,00 ao árbitro, R$ 30,00 ao goleiro e R$ 35,00 de volta ao faltoso.
4. WHEN o convidado falta em um jogo de R$ 280,00 pago só por quem marcou THEN o acerto SHALL ser R$ 238,00 de volta a quem marcou, R$ 42,00 à quadra na hora e R$ 42,00 pendentes do faltoso.
5. WHILE um time tem pendência o app SHALL impedi-lo de marcar jogo, aceitar desafio e contratar.
6. WHEN a pessoa paga a pendência THEN o app SHALL liberar o time.
7. IF os dois times faltam THEN cada um SHALL arcar com metade dos custos.
8. WHEN um árbitro ou jogador falta THEN o app SHALL devolver o valor a quem pagou e suspendê-lo por 7 dias.
9. WHEN um time cancela com mais de 2h de antecedência um jogo 50/50 de quadra de R$ 100,00, sem contratados e pago pelos dois, THEN quem cancelou SHALL receber R$ 42,50 e o outro time SHALL receber R$ 52,50, sem a tarifa do meio de pagamento.
10. IF faltam 2h ou menos THEN o app SHALL bloquear o cancelamento.
11. WHEN a pessoa informa o placar no painel Quadra THEN o jogo encerrado SHALL mostrá-lo.
12. WHEN só um dos times avaliou THEN o app SHALL esconder a nota até o outro avaliar.
13. WHEN um time leva W.O. THEN o app SHALL somar 10 avaliações de 1 estrela em pontualidade e comprometimento dele.

**Independent Test**: Levar um jogo até o W.O. do adversário e conferir a tabela do acerto.

---

### P1: Controles da simulação ⭐ MVP

**User Story**: Como pessoa que valida, quero provocar cada situação sem esperar horas.

**Why P1**: Sem isso, prazos de 2h tornam o teste impraticável.

**Acceptance Criteria**:

1. The app SHALL identificar com "Simular" todo controle que não existirá no produto final.
2. WHILE um jogo está ativo o cartão SHALL oferecer as simulações aplicáveis: adversário confirmou, não respondeu no prazo, contratado sem resposta, 2h sem pagar, adversário ou contratado não vem, a quadra confirmou a chegada, encerrar check-in e horário terminou.
3. WHEN a pessoa recarrega o app THEN o app SHALL manter o estado da simulação daquele aparelho.
4. WHEN a pessoa confirma "Recomeçar demonstração" THEN o app SHALL voltar aos dados iniciais.
5. IF o estado salvo é inválido ou de versão anterior THEN o app SHALL recomeçar com os dados iniciais e avisar.
6. The simulação SHALL rodar sem enviar dado algum ao servidor.

**Independent Test**: Simular um prazo vencido, recarregar, ver o estado mantido e recomeçar.

---

## Edge Cases

- IF a pessoa toca duas vezes em pagar THEN o app SHALL registrar um só pagamento.
- WHEN um valor dividido não fecha em centavos inteiros THEN a soma das partes SHALL ser igual ao total.
- WHEN os dados iniciais são carregados THEN as datas dos jogos e desafios SHALL ser calculadas a partir do dia de hoje.

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| DEMO-01 | P1: Abas preenchidas | Specify | Pending |
| DEMO-02 | P1: Marcar e pagar um jogo | Specify | Pending |
| DEMO-03 | P1: Contratar jogador e árbitro | Specify | Pending |
| DEMO-04 | P1: Check-in, encerramento e acerto | Specify | Pending |
| DEMO-05 | P1: Controles da simulação | Specify | Pending |
| DEMO-06 | Edge Cases | Specify | Pending |

**Coverage:** 6 total, 0 mapped to tasks, 6 unmapped (a fase Tasks ainda não começou).

## Implicit-Requirement Dimensions

| Dimension | Resolution |
| --- | --- |
| Input validation & bounds | DEMO-02, critério 4; DEMO-03, critérios 2 e 10 |
| Failure / partial-failure states | DEMO-05, critério 5 |
| Idempotency / retry / duplicate handling | DEMO-06, toque duplo em pagar |
| Auth boundaries & rate limits | N/A because não há conta nem chamada ao servidor |
| Concurrency / ordering | N/A because o estado é de um aparelho só |
| Data lifecycle / expiry | DEMO-05, critérios 3 e 4 |
| Observability | N/A because nada roda no servidor |
| External-dependency failure | N/A because não há serviço externo |
| State-transition integrity | Transições de `docs/architecture/data-model.md` §5.1 a §5.4 |

## Sources

- `briefing.md` §1 a §10 - regras, valores e prazos.
- `docs/architecture/data-model.md` §5 - máquinas de estado.
- `Bora Jogar · protótipo.html` - non-binding - user: "Só inspiração". Define os dados de exemplo e a lista de simulações.

## Success Criteria

- [ ] Os exemplos de valores do briefing §3 e §10 passam como testes automáticos.
- [ ] Um jogo vai de marcado a encerrado, e outro de marcado a W.O., sem esperar prazo real.
