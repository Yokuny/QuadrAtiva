# STATE

## Decisions

### AD-001
- **Decision**: TypeScript em todo o monorepo (app, web, API, workers e pacotes compartilhados).
- **Reason**: Uma linguagem só para um time pequeno apoiado por agentes; tipos e esquemas de validação compartilhados entre app e API sem geração de código; mais fácil contratar no Brasil. Desempenho não é gargalo (app regional, limitado por banco e gateway). User: "TypeScript de ponta a ponta com Fastify".
- **Trade-off**: Abre mão do binário único, da menor memória e da concorrência nativa do Go.
- **Scope**: Todos os apps e pacotes.
- **Date**: 2026-11-24
- **Status**: active

### AD-002
- **Decision**: Backend em Fastify puro, como monólito modular, sem framework opinativo (sem NestJS). A arquitetura é imposta por uma skill do projeto + `AGENTS.md` e por regras de fronteira automáticas no CI (dependency-cruiser ou ESLint boundaries), não pelo framework.
- **Reason**: Menos código de estrutura e menos mecanismos implícitos; testes com funções puras e app Fastify em memória; agentes seguem uma skill documentada. Regras de fronteira impedem que a documentação envelheça sem ninguém perceber. User: "TypeScript de ponta a ponta com Fastify".
- **Trade-off**: As convenções (módulos, injeção, erros, transações) são nossas para definir e manter; perde o ecossistema e a familiaridade de mercado do NestJS.
- **Scope**: `apps/api` e workers; o desenho das camadas é definido na funcionalidade `foundation`.
- **Date**: 2026-11-24
- **Status**: active

### AD-003
- **Decision**: App em React + Capacitor para Android e iOS, com o mesmo código publicado também como versão web funcional, totalmente mobile-first.
- **Reason**: Uma base de código para web, Android e iOS. A versão web funcional favorece React DOM + Capacitor em vez de Expo/React Native. User: "Capacitor e uma versão web funcional porem totalmente mobile-first".
- **Trade-off**: A interface roda em WebView: desempenho menor que nativo em Android de entrada (listas longas, mapa) e dependência de plugins para GPS, push e câmera. Cordova descartado.
- **Scope**: `apps/` do cliente e `packages/ui`; toda tela é desenhada primeiro para celular.
- **Date**: 2026-11-24
- **Status**: active

### AD-004
- **Decision**: Banco relacional PostgreSQL (com PostGIS), gerenciado. Fornecedor de hospedagem ainda não definido.
- **Reason**: Domínio relacional e financeiro: transações ACID para divisão, reembolso e W.O.; restrição de exclusão contra reservas sobrepostas; PostGIS para o check-in por localização; SQL para conciliação e ranking. User: "e sql".
- **Trade-off**: Esquema rígido com migrações, contra a flexibilidade de documentos do MongoDB, que este domínio não precisa.
- **Scope**: Toda a persistência da API e dos workers.
- **Date**: 2026-11-24
- **Status**: active

### AD-005
- **Decision**: O fluxo de spec é a skill `tlc-spec-driven` (Specify → Design → Tasks → Execute, com scripts de verificação e verificador independente). Do processo do Ethica entram só o registro vivo por funcionalidade (`docs/features/<slug>/feature.md`), o `docs/roadmap.md` com pendências por dono e o índice gerado com hook de início de sessão; esses três são montados na funcionalidade `foundation`. A arquitetura de referência do Ethica (`monorepo-architecture`) é a base do design da `foundation`, adaptada para Fastify (AD-002) e Postgres (AD-004), sem separação por cliente (multi-tenant).
- **Reason**: As regras de dinheiro e prazo do briefing justificam prova por teste e verificação independente; o registro vivo do Ethica mantém a memória do projeto entre sessões. User: "1 tlc".
- **Trade-off**: Processo mais pesado que o `ethica-spec-driven` em funcionalidades médias; duas fontes (`.specs/` congelado e `docs/features/` vivo) para manter coerentes.
- **Scope**: Todo o desenvolvimento; `.specs/`, `docs/`, `AGENTS.md`.
- **Date**: 2026-11-24
- **Status**: active

### AD-006
- **Decision**: Trabalho direto na `main`, sem branch nem Pull Request. Depois do gate verde, o agente commita e faz `git push origin main` sem perguntar. Commits em Conventional Commits com assunto em português e **sem `Co-Authored-By`, `Generated with` ou qualquer menção a LLM**, mesmo que o harness peça. Nunca `--force` nem reescrita de histórico: erro enviado se corrige com commit novo.
- **Reason**: Escolha do usuário, espelhando o AD-143 do Ethica. User: "2 sem co-authored, 3 direto na main".
- **Trade-off**: Sem revisão humana de código: a qualidade depende do gate local, do CI na `main` e das skills do projeto. Um commit quebrado chega direto à `main`.
- **Scope**: Todos os commits e pushes do repositório.
- **Date**: 2026-11-24
- **Status**: active

### AD-007
- **Decision**: Gateway de pagamento é o **Asaas**. Cada recebedor (quadra, árbitro, jogador de aluguel) é uma subconta Asaas em nome próprio; cada cobrança usa split para as subcontas, a retenção até o fim do jogo usa a Conta Escrow (liberação por `POST /v3/escrow/{id}/finish`) e cancelamento e W.O. usam estorno parcial com `splitRefunds`. O dinheiro de terceiros nunca passa pela conta da plataforma, que recebe só a própria taxa. Plano B: PagBank (custódia por recebedor com data por pedido).
- **Reason**: Único dos 11 gateways pesquisados que documenta de forma nativa e self-service split para N recebedores, custódia e estorno parcial por recebedor; o usuário já integrou o Asaas no CRM (webhook por token, worker de reconciliação, transições atômicas) e tem o MCP oficial configurado. Split na origem mantém a plataforma fora do papel de subcredenciadora (Res. BCB 522/2025). Detalhes: `reports/Gateways de pagamento para marketplace.md`. User: "define como o assas".
- **Trade-off**: Pix com tarifa fixa por cobrança (pesa em tickets pequenos); cartão liquida em ~D+32 por parcela; sem parâmetro de juros do parcelamento para o comprador (backend calcula o total e o split é por valor fixo); sem tokenização de cartão no cliente (avaliar o Checkout hospedado para tirar o backend do escopo PCI); sem header de idempotência (usar `externalReference`); sem webhook de mudança do escrow (conciliação por polling no worker); `daysToExpire` do escrow é por subconta, não por cobrança; período de avaliação inicial de 10 subcontas e R$ 2 mil por subconta. **Pendente de prova no sandbox**: `splitRefunds` com o escrow ainda ativo — se falhar, esta decisão é revista. As regras do briefing que conflitam com o Asaas e com o CDC (caução da arbitragem, 5% do outro time no cancelamento, 30% no W.O., taxa nunca devolvida, liberação no fim do jogo para cartão) serão revistas na spec de pagamentos.
- **Scope**: Módulo de pagamentos da API, worker de conciliação, cadastro de recebedores e telas de pagamento.
- **Date**: 2026-11-24
- **Status**: active

### AD-008
- **Decision**: Há dois checklists, com papéis separados. O `## Handoff` da `tlc-spec-driven` (`tasks.md` e este arquivo) diz onde retomar uma funcionalidade em execução. O `docs/roadmap.md` guarda toda ação que ficou para trás, de qualquer funcionalidade, em "A fazer" na seção do dono ("Decidir — você", "Validar e contratar — você", "Provar no sandbox do Asaas — agente", "Ficou para trás — agente"), e o que foi resolvido em "Resolvidos" com data. O detalhe da pendência fica no `feature.md` ou no documento que ele aponta; o roadmap tem só a ação, o dono e o slug. O processo de documentação do AD-005 (registro vivo, roadmap e índice gerado com hook) foi montado antes do resto da `foundation`, com o protocolo no `AGENTS.md` e na skill `quadrativa-docs`.
- **Reason**: Já havia pendências espalhadas (23 perguntas abertas do modelo de dados, provas no sandbox do Asaas, itens "a definir" das ADs) sem lugar único nem dono. User: "traga para esse projeto o processo que é feito por /Users/yokuny/Documents/GitHub/Ethica/docs".
- **Trade-off**: Uma pendência aparece em dois lugares (`feature.md` e roadmap) e é marcada nos dois. Sem `package.json`, o gerador roda por `node scripts/docs/sync-docs.mjs` e só aceita as áreas `docs`, `harness`, `infra`, `tests` e `evals` até existirem `apps/` e `packages/`.
- **Scope**: `docs/`, `AGENTS.md`, `.claude/settings.json`, `scripts/docs/`, skill `quadrativa-docs`.
- **Date**: 2026-12-06
- **Status**: active

### AD-009
- **Decision**: O acesso ao Postgres é feito com **Kysely**. As migrações são escritas à mão em SQL e aplicadas pelo `Migrator` do Kysely; os tipos das tabelas são gerados a partir do banco. Só `packages/db` importa `kysely` e `pg`.
- **Reason**: O modelo depende de recursos próprios do Postgres (PostGIS, restrição de exclusão contra reservas sobrepostas), que pedem SQL direto. As consultas continuam com tipos verificados. Opções apresentadas: Kysely, Drizzle e SQL puro. User: "Kysely (Recomendado)".
- **Trade-off**: Toda migração é escrita à mão, sem geração automática como no Drizzle, e os tipos precisam ser gerados de novo a cada migração.
- **Scope**: `packages/db` e os repositories de `apps/api`.
- **Date**: 2026-12-19
- **Status**: active

### AD-010
- **Decision**: O Node (24.2 ou mais novo) executa os arquivos `.ts` direto, sem `tsx` nem etapa de build na API e nos pacotes. Imports relativos levam a extensão `.ts` (ou `.tsx` no app web), e só vale a sintaxe de TypeScript que some ao remover os tipos: sem `enum`, sem `namespace` de valor e sem propriedade declarada no parâmetro do construtor.
- **Reason**: Uma ferramenta a menos e o mesmo arquivo no desenvolvimento, no teste e na execução. O `tsconfig.base.json` recusa a sintaxe proibida.
- **Trade-off**: Diverge da skill `monorepo-architecture` de referência, que usa `tsx` e imports com `.js`. Bibliotecas que dependem de `enum` ou decorators não servem.
- **Scope**: Todos os workspaces; o app web continua com build do Vite.
- **Date**: 2026-12-19
- **Status**: active

## Handoff
