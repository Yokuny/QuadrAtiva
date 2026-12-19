# Fundação do Bora Jogar verification

**Verdict**: PASS - a rodada 1 deu FAIL com 7 achados, todos fechados nos commits da coluna `Closed`; a tabela `## Checks` guarda o julgamento da rodada 1
**Proofs**: `proofs.md` at f0f60db
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-01.1 sem cidade salva, o topo mostra São Mateus do Sul` | yes |
| C2 | `apps/web/src/components/city-sheet.unit.test.tsx` `FND-01.2 a escolha lista 10 cidades, piloto primeiro e demais em ordem alfabética` | yes - a ordem vem pronta do mock; quem a prova é `FND-01.2` em `geo.int.test.ts`, contra o Postgres |
| C3 | `apps/web/src/components/city-sheet.unit.test.tsx` `FND-01.3 cada cidade mostra a contagem ou "Nenhuma quadra cadastrada ainda"` | yes |
| C4 | `apps/web/src/lib/search-cities.unit.test.ts` `FND-01.4 "uniao" encontra União da Vitória` | yes |
| C5 | `apps/web/src/components/city-sheet.unit.test.tsx` `FND-01.5 busca sem resultado mostra "Nenhuma cidade encontrada."` | yes |
| C6 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-01.6 tocar em uma cidade fecha a escolha e mostra as quadras dela` | yes |
| C7 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-01.7 recarregar mantém a última cidade` | yes |
| C8 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-01.8 cidade salva que não existe volta para São Mateus do Sul` | yes |
| C9 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-01.9 fechar sem escolher mantém a cidade anterior` | yes |
| C10 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.1 lista todas as quadras da cidade em ordem alfabética` | yes - a ordem vem pronta do mock; quem a prova é `FND-02.1` em `courts.int.test.ts`, contra o Postgres |
| C11 | `apps/web/src/components/court-card.unit.test.tsx` `FND-02.2 o cartão mostra nome, tipo, bairro, piso e R$ 140,00/h` | yes |
| C12 | `apps/web/src/components/court-card.unit.test.tsx` `FND-02.3 o cartão não mostra nota nem horários livres` | yes |
| C13 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.4 Futsal e Society filtram a lista` | yes |
| C14 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.5 Todas mostra os dois tipos` | yes |
| C15 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.6 trocar de cidade mantém o filtro` | yes |
| C16 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.7 cidade sem quadra mostra o aviso e "Cadastrar minha quadra"` | yes |
| C17 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.8 filtro sem resultado mostra "Nenhuma quadra de <tipo> em <cidade>."` | no - a contagem do mock nunca está desatualizada; com contagem 0 antiga, o app mostra o aviso errado |
| C18 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.9 mostra carregamento no lugar da lista` | yes |
| C19 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.10 falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo"` | no - só prova a falha sem lista em memória; com a cidade já vista, a API falha e o erro não aparece |
| C20 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.11 Tentar de novo repete a consulta` | yes |
| C21 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-02.12 resposta atrasada da cidade anterior não aparece` | yes |
| C22 | `tests/e2e/quadras.e2e.ts` `FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px` | yes |
| C23 | `apps/api/src/modules/courts/cities.int.test.ts` `FND-03.1 GET /cities responde 200 com id, nome, UF e contagem` | yes |
| C24 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-03.2 quadras da cidade trazem só as publicadas` | yes |
| C25 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-03.3 o tipo filtra as quadras` | yes |
| C26 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-03.4 o preço sai em centavos inteiros` | yes |
| C27 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-03.5 cidade inexistente responde 404 city_not_found` | yes |
| C28 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-03.6 id ou tipo inválido responde 400 invalid_request com o campo` | yes |
| C29 | `apps/api/src/app.int.test.ts` `FND-03.7 rota inexistente responde 404 route_not_found` | yes |
| C30 | `apps/api/src/app.int.test.ts` `FND-03.8 erro inesperado responde 500 internal_error sem detalhe interno` | yes |
| C31 | `apps/api/src/app.int.test.ts` `FND-03.9 todo erro segue o formato do contrato` | no - cobre os erros do Fastify e o HTTP malformado; `Expect` desconhecido e `Host` ausente saem com corpo vazio |
| C32 | `apps/api/src/http/health.int.test.ts` `FND-03.10 health responde 200 com o banco no ar` | yes |
| C33 | `apps/api/src/http/health.int.test.ts` `FND-03.11 health responde 503 sem o banco` | yes |
| C34 | `apps/api/src/http/request-log.int.test.ts` `FND-03.12 cada requisição gera uma linha JSON com os cinco campos` | yes |
| C35 | `apps/api/src/http/request-log.int.test.ts` `FND-03.13 o id da requisição volta no cabeçalho` | yes |
| C36 | `apps/api/src/config/env.unit.test.ts` `FND-03.14 variável ausente encerra com código diferente de zero e o nome` | yes |
| C37 | `apps/api/src/http/cors.int.test.ts` `FND-03.15 origem não configurada não é autorizada` | yes |
| C38 | `packages/db/tests/courts.int.test.ts` `FND-04.1 banco vazio migrado tem cities, courts, PostGIS e 10 cidades` | yes |
| C39 | `packages/db/src/migrate.int.test.ts` `FND-04.2 migrar de novo não altera nada` | yes |
| C40 | `packages/db/src/migrate.int.test.ts` `FND-04.3 migração com erro é desfeita e o comando falha` | yes |
| C41 | `packages/db/src/seed.int.test.ts` `FND-04.4 o seed cria 5, 2 e 1 quadras publicadas nas três cidades` | yes |
| C42 | `packages/db/src/seed.int.test.ts` `FND-04.5 seed duas vezes mantém 8 quadras` | yes |
| C43 | `packages/db/src/seed.int.test.ts` `FND-04.6 seed em produção falha sem gravar` | yes - para o valor exato `production`; os outros valores estão em Findings |
| C44 | `packages/db/tests/courts.int.test.ts` `FND-04.7 preço menor ou igual a zero é recusado` | yes |
| C45 | `packages/db/tests/courts.int.test.ts` `FND-04.8 fechamento menor ou igual à abertura é recusado` | yes |
| C46 | `pnpm check` (`scripts/check.mjs`) | no - só confere o código de saída; com etapas retiradas da lista o comando ainda sai com zero |
| C47 | `scripts/check.unit.test.ts` `FND-05.2 uma etapa que falha derruba o gate` | yes |
| C48 | `tests/structural/boundaries.structural.test.ts` `FND-05.3 import interno de outro módulo é barrado com os dois arquivos` | yes |
| C49 | `tests/structural/boundaries.structural.test.ts` `FND-05.4 ciclo entre módulos é barrado` | yes |
| C50 | `tests/structural/boundaries.structural.test.ts` `FND-05.5 pacote que importa app é barrado` | yes |
| C51 | `tests/structural/boundaries.structural.test.ts` `FND-05.6 web que importa o banco é barrado` | yes |
| C52 | `tests/structural/boundaries.structural.test.ts` `FND-05.7 kysely ou pg fora de packages/db é barrado` | yes |
| C53 | `gh run list` sobre `.github/workflows/ci.yml` | yes - o comando só confere a conclusão do CI; que ele roda `pnpm db:up` e `pnpm check` foi lido em `ci.yml`. A matriz não pede teste para CI |
| C54 | `tests/setup/readme-clone.sh` | yes - roda os comandos do README em um clone do HEAD, limita a 5 e confere as quadras na API e no navegador |
| C55 | `tests/structural/workspace.structural.test.ts` `FND-05.10 a raiz oferece docs:sync, docs:check e docs:context` | yes |
| C56 | `apps/web/src/routes/-navigation.unit.test.tsx` `FND-06.1 as seis abas aparecem na ordem da spec` | yes |
| C57 | `apps/web/src/routes/-navigation.unit.test.tsx` `FND-06.2 o endereço raiz abre Quadras` | yes |
| C58 | `apps/web/src/routes/-navigation.unit.test.tsx` `FND-06.3 as outras cinco abas mostram o nome e "Em breve"` | yes |
| C59 | `apps/web/src/routes/-navigation.unit.test.tsx` `FND-06.4 a aba atual é destacada e indicada a leitores de tela` | no - só confere que a classe da aba atual é diferente; com os estilos trocados entre as abas o teste passa |
| C60 | `tests/e2e/quadras.e2e.ts` `FND-06.5 recarregar e voltar mostram a aba do endereço` | yes |
| C61 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-06.6 os seis controles sem função avisam "Em breve" e mantêm a tela` | yes |
| C62 | `apps/web/src/components/coming-soon-toast.unit.test.tsx` `FND-06.7 o aviso some em até 4 segundos e é anunciado` | yes |
| C63 | `apps/web/src/routes/-navigation.unit.test.tsx` `FND-06.8 endereço inexistente mostra "Página não encontrada" e o link para Quadras` | yes |
| C64 | `tests/structural/architecture-skill.structural.test.ts` `FND-07.1 a skill existe, está no AGENTS.md e tem as três seções` | yes |
| C65 | `tests/structural/architecture-skill.structural.test.ts` `FND-07.2 todo caminho citado na skill existe` | yes |
| C66 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-08.1 armazenamento bloqueado mantém São Mateus do Sul` | yes |
| C67 | `apps/web/src/routes/-quadras.unit.test.tsx` `FND-08.2 falha nas cidades mostra o erro e "Tentar de novo"` | yes |
| C68 | `tests/e2e/quadras.e2e.ts` `FND-08.3 nome de 80 caracteres não corta preço nem tipo` | yes |
| C69 | `apps/api/src/modules/courts/courts.int.test.ts` `FND-08.4 quadra não publicada fica fora da lista e da contagem` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| **Média.** O gate pode perder etapas sem nenhuma verificação ficar vermelha (FND-05, AC 1; C46) | Mutação: retirei tipos, lint, fronteiras, docs, build, tipos do banco e navegador de `steps` em `scripts/check.mjs`. `pnpm check` saiu com 0 e imprimiu só `✓ testes`. `scripts/check.unit.test.ts` usa etapas inventadas. Docs e fronteiras ainda rodam nos testes estruturais, e o build no navegador; tipos, lint, formatação e tipos do banco não têm outra proteção | teste que exige em `steps` os comandos de tipos, lint, fronteiras, testes, docs, build, tipos do banco e navegador | `96b6fc5`, C46 e `FND-05.1 o gate tem todas as etapas` |
| **Média.** Com a API fora, voltar a uma cidade ou a um filtro já visto mostra a lista antiga, sem erro nem "Tentar de novo" (FND-02, AC 10; C19) | Testes descartáveis: (1) São Mateus, Irati, API passa a responder 500, volta a São Mateus; (2) Todas, Futsal, API passa a responder 500, volta a Todas. Nos dois a consulta é feita uma vez e falha, a lista antiga continua e o erro não aparece. Em `apps/web/src/routes/quadras.tsx`, `CourtList` só olha `isError` quando `!courts.data` | mostrar o erro também quando a nova consulta falha, com teste desse caminho. Se a lista antiga for desejada, a decisão é do usuário e entra na spec | `fa179af`, C19 (lista já vista) |
| **Média.** Os dados de exemplo só são recusados com `NODE_ENV` igual a `production`; qualquer outro valor grava (premissa confirmada "só em desenvolvimento e teste"; FND-04, AC 6) | Rodei `seed.ts` em banco descartável: `production` saiu com 1 e 0 quadras; `Production`, `PRODUCTION`, `prod`, `staging` e vazio saíram com 0 e 8 quadras publicadas | aceitar só `development` e `test` em `packages/db/src/seed.ts` e recusar o resto, inclusive ausente, com teste dos valores recusados | `9a35c67`, C43 (outros ambientes) |
| **Média.** A falha ao ficar sem conexão depende de `networkMode: 'always'`, e nenhum teste protege essa regra (FND-02, AC 10) | Mutação: sem a linha em `apps/web/src/query/query-client.ts`, os 78 testes da web passam. Teste descartável (evento `offline` e troca de cidade): passa no HEAD; com a mutação a tela fica em "Carregando quadras…" | teste que dispara `offline`, troca de cidade e exige o erro e "Tentar de novo" | `fa179af`, C19 (sem conexão) |
| **Baixa.** O teste do destaque passa com o destaque na aba errada (FND-06, AC 4; C59) | Mutação: troquei `activeProps` e `inactiveProps` em `apps/web/src/components/tab-bar.tsx`; as cinco outras abas ficam destacadas e os 78 testes passam. O teste só usa `not.toBe` entre as classes | conferir o destaque da própria aba atual, por exemplo peso e cor calculados no Playwright | `5dcdae2`, C59 |
| **Baixa.** Com a contagem da cidade desatualizada, o filtro sem resultado diz que a cidade não tem quadra nenhuma (FND-02, AC 8; C17) | Teste descartável: `/cities` diz 0 para Irati, a lista traz uma quadra society, e ao tocar em Futsal não aparece "Nenhuma quadra de futsal em Irati."; com contagem 0 e resposta vazia o texto é "Ainda não há quadras cadastradas em Irati.". A condição usa `city.publishedCourtCount`, carregado antes. Ocorre quando a primeira quadra é publicada com o app aberto | decidir pelo resultado sem filtro, ou atualizar as cidades antes de afirmar que não há quadra, com teste da contagem antiga | `fa179af`, C17 (contagem antiga) |
| **Baixa.** Dois erros HTTP saem sem corpo, fora do formato único (FND-03, AC 9; C31) | Requisições pela porta 18180: `GET /cities` com `Expect: foo` responde 417 e sem `Host` responde 400, ambos com corpo vazio, sem `x-request-id` e sem linha de log. O Node responde antes do Fastify | responder os dois casos com o corpo do contrato, com teste, ou registrar a exceção com o usuário | `89905ba`, C31 (sem Host e Expect) |

## Own examples

Valores que nem a spec nem os checks citam, rodados no HEAD. Todo arquivo alterado por mutação foi restaurado, e os testes descartáveis foram apagados.

- **Quebraram:** os casos dos achados de lista antiga, `NODE_ENV`, contagem desatualizada e erros sem corpo.
- **API, mantiveram a regra:** id em maiúsculas (200), `type=Futsal` (400 com `type`), UUID nulo (404 `city_not_found`), UUID de versão inválida e id vazio (400 com `cityId`), `/cities/`, `//cities`, `PROPFIND` e `TRACE` (404 `route_not_found`), origem estranha com uma só origem configurada (sem cabeçalho de autorização).
- **App, mantiveram a regra:** "Tentar de novo" com a resposta pendente mostra o carregamento, nas quadras e nas cidades; o filtro volta para Todas ao abrir de novo.
- **Fronteiras, mantiveram a regra:** `require('pg')` em `.cjs`, `export * from 'kysely'`, `import('kysely')` como tipo, `import()` dinâmico do banco na web e `index.ts` de outro módulo foram barrados.
- **Fronteiras, passaram e não são achado:** `pg-pool` na API (a regra e o AD-009 citam `kysely` e `pg`, e o pacote não está instalado fora de `packages/db`); módulo que chega ao repository de outro por um arquivo de `apps/api/src/http/`, e web que chega ao banco por `packages/contracts`. Os critérios tratam do import direto, e nenhum dos dois caminhos existe hoje. O design diz que contracts depende só de `zod`, e nenhuma regra trava isso.
- **Observado, sem achado:** `OPTIONS` em rota inexistente responde 204 pelo CORS; HTTP malformado e cabeçalho grande demais trazem o corpo do contrato, mas sem id e sem linha de log; com dois campos inválidos a resposta cita só o primeiro.
- **Banco, manteve a regra:** as migrações reais rodadas duas vezes não aplicam nada na segunda.
- **Mutações que os testes pegaram:** filtro de publicadas, ordem das quadras, tipo na chave da consulta, condição de cidade vazia, filtro inicial, aviso acima de 4 s, id enviado pelo cliente, duração em segundos, CORS aberto, limite do health, `closes_at >= opens_at`, seed sem a recusa, e nome do cartão sem quebra ou cortado.
