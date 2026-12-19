# foundation proofs

**HEAD**: c59cc99
**Tree**: clean
**Shell**: /bin/sh
**Result**: 73 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ FND-01.1 sem cidade salva, o topo mostra São Mateus do Sul` | pass |
| C2 | `run unit / ✓ FND-01.2 a escolha lista 10 cidades, piloto primeiro e demais em ordem alfabética` | pass |
| C3 | `run unit / ✓ FND-01.3 cada cidade mostra a contagem ou "Nenhuma quadra cadastrada ainda"` | pass |
| C4 | `run unit / ✓ FND-01.4 "uniao" encontra União da Vitória` | pass |
| C5 | `run unit / ✓ FND-01.5 busca sem resultado mostra "Nenhuma cidade encontrada."` | pass |
| C6 | `run unit / ✓ FND-01.6 tocar em uma cidade fecha a escolha e mostra as quadras dela` | pass |
| C7 | `run unit / ✓ FND-01.7 recarregar mantém a última cidade` | pass |
| C8 | `run unit / ✓ FND-01.8 cidade salva que não existe volta para São Mateus do Sul` | pass |
| C9 | `run unit / ✓ FND-01.9 fechar sem escolher mantém a cidade anterior` | pass |
| C10 | `run unit / ✓ FND-02.1 lista todas as quadras da cidade em ordem alfabética` | pass |
| C11 | `run unit / ✓ FND-02.2 o cartão mostra nome, tipo, bairro, piso e R$ 140,00/h` | pass |
| C12 | `run unit / ✓ FND-02.3 o cartão não mostra nota nem horários livres` | pass |
| C13 | `run unit / ✓ FND-02.4 Futsal e Society filtram a lista` | pass |
| C14 | `run unit / ✓ FND-02.5 Todas mostra os dois tipos` | pass |
| C15 | `run unit / ✓ FND-02.6 trocar de cidade mantém o filtro` | pass |
| C16 | `run unit / ✓ FND-02.7 cidade sem quadra mostra o aviso e "Cadastrar minha quadra"` | pass |
| C17 | `run unit / ✓ FND-02.8 filtro sem resultado mostra "Nenhuma quadra de <tipo> em <cidade>."` | pass |
| C18 | `run unit / ✓ FND-02.9 mostra carregamento no lugar da lista` | pass |
| C19 | `run unit / ✓ FND-02.10 falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo"` | pass |
| C20 | `run unit / ✓ FND-02.11 Tentar de novo repete a consulta` | pass |
| C21 | `run unit / ✓ FND-02.12 resposta atrasada da cidade anterior não aparece` | pass |
| C22 | `run e2e / ✓ FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px` | pass |
| C23 | `run integration / ✓ FND-03.1 GET /cities responde 200 com id, nome, UF e contagem` | pass |
| C24 | `run integration / ✓ FND-03.2 quadras da cidade trazem só as publicadas` | pass |
| C25 | `run integration / ✓ FND-03.3 o tipo filtra as quadras` | pass |
| C26 | `run integration / ✓ FND-03.4 o preço sai em centavos inteiros` | pass |
| C27 | `run integration / ✓ FND-03.5 cidade inexistente responde 404 city_not_found` | pass |
| C28 | `run integration / ✓ FND-03.6 id ou tipo inválido responde 400 invalid_request com o campo` | pass |
| C29 | `run integration / ✓ FND-03.7 rota inexistente responde 404 route_not_found` | pass |
| C30 | `run integration / ✓ FND-03.8 erro inesperado responde 500 internal_error sem detalhe interno` | pass |
| C31 | `run integration / ✓ FND-03.9 todo erro segue o formato do contrato` | pass |
| C32 | `run integration / ✓ FND-03.10 health responde 200 com o banco no ar` | pass |
| C33 | `run integration / ✓ FND-03.11 health responde 503 sem o banco` | pass |
| C34 | `run integration / ✓ FND-03.12 cada requisição gera uma linha JSON com os cinco campos` | pass |
| C35 | `run integration / ✓ FND-03.13 o id da requisição volta no cabeçalho` | pass |
| C36 | `run unit / ✓ FND-03.14 variável ausente encerra com código diferente de zero e o nome` | pass |
| C37 | `run integration / ✓ FND-03.15 origem não configurada não é autorizada` | pass |
| C38 | `run integration / ✓ FND-04.1 banco vazio migrado tem cities, courts, PostGIS e 10 cidades` | pass |
| C39 | `run integration / ✓ FND-04.2 migrar de novo não altera nada` | pass |
| C40 | `run integration / ✓ FND-04.3 migração com erro é desfeita e o comando falha` | pass |
| C41 | `run integration / ✓ FND-04.4 o seed cria 5, 2 e 1 quadras publicadas nas três cidades` | pass |
| C42 | `run integration / ✓ FND-04.5 seed duas vezes mantém 8 quadras` | pass |
| C43 | `run integration / ✓ FND-04.6 seed em produção falha sem gravar` | pass |
| C44 | `run integration / ✓ FND-04.7 preço menor ou igual a zero é recusado` | pass |
| C45 | `run integration / ✓ FND-04.8 fechamento menor ou igual à abertura é recusado` | pass |
| C46 | `pnpm check` | pass |
| C47 | `run unit / ✓ FND-05.2 uma etapa que falha derruba o gate` | pass |
| C48 | `run structural / ✓ FND-05.3 import interno de outro módulo é barrado com os dois arquivos` | pass |
| C49 | `run structural / ✓ FND-05.4 ciclo entre módulos é barrado` | pass |
| C50 | `run structural / ✓ FND-05.5 pacote que importa app é barrado` | pass |
| C51 | `run structural / ✓ FND-05.6 web que importa o banco é barrado` | pass |
| C52 | `run structural / ✓ FND-05.7 kysely ou pg fora de packages/db é barrado` | pass |
| C53 | `test "$(gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)" --json conclusion --jq '.[0].conclusion` | pass |
| C54 | `bash tests/setup/readme-clone.sh` | pass |
| C55 | `run structural / ✓ FND-05.10 a raiz oferece docs:sync, docs:check e docs:context` | pass |
| C56 | `run unit / ✓ FND-06.1 as seis abas aparecem na ordem da spec` | pass |
| C57 | `run unit / ✓ FND-06.2 o endereço raiz abre Quadras` | pass |
| C58 | `run unit / ✓ FND-06.3 as outras cinco abas mostram o nome e "Em breve"` | pass |
| C59 | `run unit / ✓ FND-06.4 a aba atual é destacada e indicada a leitores de tela` | pass |
| C60 | `run e2e / ✓ FND-06.5 recarregar e voltar mostram a aba do endereço` | pass |
| C61 | `run unit / ✓ FND-06.6 os seis controles sem função avisam "Em breve" e mantêm a tela` | pass |
| C62 | `run unit / ✓ FND-06.7 o aviso some em até 4 segundos e é anunciado` | pass |
| C63 | `run unit / ✓ FND-06.8 endereço inexistente mostra "Página não encontrada" e o link para Quadras` | pass |
| C64 | `run structural / ✓ FND-07.1 a skill existe, está no AGENTS.md e tem as três seções` | pass |
| C65 | `run structural / ✓ FND-07.2 todo caminho citado na skill existe` | pass |
| C66 | `run unit / ✓ FND-08.1 armazenamento bloqueado mantém São Mateus do Sul` | pass |
| C67 | `run unit / ✓ FND-08.2 falha nas cidades mostra o erro e "Tentar de novo"` | pass |
| C68 | `run e2e / ✓ FND-08.3 nome de 80 caracteres não corta preço nem tipo` | pass |
| C69 | `run integration / ✓ FND-08.4 quadra não publicada fica fora da lista e da contagem` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |
| Build | `pnpm docs:check` | pass |
| Build | `pnpm build` | pass |

## Output

`Run unit` - exit 0

```
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.9 mostra carregamento no lugar da lista 13ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.10 falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo" 14ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.10 a falha ao voltar para uma lista já vista mostra o erro, não a lista antiga 76ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.10 sem conexão mostra o erro, não um carregamento sem fim 31ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.11 Tentar de novo repete a consulta 18ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.12 resposta atrasada da cidade anterior não aparece 55ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-02.12 a resposta atrasada que chega primeiro também não aparece 49ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-06.6 os seis controles sem função avisam "Em breve" e mantêm a tela 289ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-08.1 armazenamento bloqueado mantém São Mateus do Sul 61ms
 ✓ |unit| apps/web/src/routes/-quadras.unit.test.tsx > FND-08.2 falha nas cidades mostra o erro e "Tentar de novo" 24ms

 Test Files  12 passed (12)
      Tests  112 passed (112)
   Start at  02:32:45
   Duration  1.82s (tests 43%, environment 38%, import 16%, transform 3%, worker 1%)
```

`Run e2e` - exit 0

```
Running 9 tests using 5 workers

  ✓  5 [360px] › tests/e2e/quadras.e2e.ts:56:1 › FND-06.5 recarregar e voltar mostram a aba do endereço (475ms)
  ✓  4 [390px] › tests/e2e/quadras.e2e.ts:56:1 › FND-06.5 recarregar e voltar mostram a aba do endereço (484ms)
  ✓  2 [360px] › tests/e2e/quadras.e2e.ts:87:1 › FND-08.3 nome de 80 caracteres não corta preço nem tipo (578ms)
  ✓  3 [390px] › tests/e2e/quadras.e2e.ts:23:1 › FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px (860ms)
  ✓  1 [360px] › tests/e2e/quadras.e2e.ts:23:1 › FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px (863ms)
  ✓  6 [390px] › tests/e2e/quadras.e2e.ts:87:1 › FND-08.3 nome de 80 caracteres não corta preço nem tipo (308ms)
  ✓  8 [1280px] › tests/e2e/quadras.e2e.ts:56:1 › FND-06.5 recarregar e voltar mostram a aba do endereço (210ms)
  ✓  7 [1280px] › tests/e2e/quadras.e2e.ts:23:1 › FND-02.13 sem rolagem horizontal em 360, 390 e 1280 px (648ms)
  ✓  9 [1280px] › tests/e2e/quadras.e2e.ts:87:1 › FND-08.3 nome de 80 caracteres não corta preço nem tipo (303ms)

  9 passed (3.8s)
[web] $ NODE_ENV=production vite build --outDir node_modules/.e2e
[web] 2:32:48 AM [vite] warning: NODE_ENV ("development") or server.hmr was changed by plugins after the react plugin read the config. This may cause unexpected behavior.
```

`Run integration` - exit 0

```
 ✓ |integration| apps/api/src/http/cors.int.test.ts > FND-03.15 origem não configurada não é autorizada (http://localhost:15273.evil.com) 7ms
 ✓ |integration| apps/api/src/http/cors.int.test.ts > FND-03.15 origem não configurada não é autorizada (https://localhost:15273) 5ms
 ✓ |integration| apps/api/src/http/cors.int.test.ts > FND-03.15 origem não configurada não é autorizada (null) 6ms
 ✓ |integration| apps/api/src/http/cors.int.test.ts > FND-03.15 origem configurada é autorizada (http://localhost:15273) 6ms
 ✓ |integration| apps/api/src/http/cors.int.test.ts > FND-03.15 origem configurada é autorizada (https://app.example.com) 5ms
 ✓ |integration| apps/api/src/modules/geo/geo.int.test.ts > FND-01.2 as cidades saem com a piloto primeiro e as demais em ordem alfabética 19ms
 ✓ |integration| apps/api/src/modules/geo/geo.int.test.ts > FND-01.2 cidade com acento entra no lugar da letra 4ms
 ✓ |integration| apps/api/src/modules/geo/geo.int.test.ts > FND-03.5 uma cidade é encontrada pelo id, e uma inexistente gera city_not_found 2ms
 ✓ |integration| packages/db/tests/cities.int.test.ts > FND-04.1 a migração cria o PostGIS e as 10 cidades do Paraná 18ms
 ✓ |integration| packages/db/tests/cities.int.test.ts > FND-04.1 só São Mateus do Sul é a cidade piloto 1ms

 Test Files  13 passed (13)
      Tests  75 passed (75)
   Start at  02:32:51
   Duration  8.43s (tests 89%, import 10%, transform 1%)
```

`Run structural` - exit 0

```
 ✓ |structural| tests/structural/architecture-skill.structural.test.ts > FND-07.2 todo caminho citado na skill existe 7ms
 ✓ |structural| tests/structural/architecture-skill.structural.test.ts > FND-07.2 caminho que não existe é apontado 3ms
 ✓ |structural| tests/structural/workspace.structural.test.ts > FND-05.10 a raiz oferece docs:sync, docs:check e docs:context 145ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05 o repositório respeita todas as fronteiras 280ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05.3 import interno de outro módulo é barrado com os dois arquivos 350ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05.4 ciclo entre módulos é barrado 523ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05.5 pacote que importa app é barrado 351ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05.6 web que importa o banco é barrado 347ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05.7 kysely ou pg fora de packages/db é barrado 352ms
 ✓ |structural| tests/structural/boundaries.structural.test.ts > FND-05 dentro de um módulo, só o repository importa o banco 175ms

 Test Files  4 passed (4)
      Tests  14 passed (14)
   Start at  02:32:59
   Duration  2.45s (tests 99%, import 1%)
```

`pnpm check` - exit 0

```
✓ índice de docs (0.1s)
✓ lint e formatação (0.2s)
✓ tipos (0.4s)
✓ fronteiras (0.5s)
✓ build da web (0.7s)
✓ tipos do banco (0.8s)
✓ navegador (5.3s)
✓ testes (12.4s)
$ node scripts/check.mjs
```

`test "$(gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)" --json conclusion --jq '.[0].conclusion` - exit 0

```
(no output)
```

`bash tests/setup/readme-clone.sh` - exit 0

```
[1/5] git clone https://github.com/Yokuny/QuadrAtiva.git
[2/5] cd QuadrAtiva
[3/5] pnpm install
[4/5] pnpm bootstrap
[5/5] pnpm dev
✓ 5 quadras de São Mateus do Sul na API e no app
✓ FND-05.9 do clone ao app em 5 comandos
```
