# Fundação do Bora Jogar Specification

**Approved**: 2026-12-19 - user: "Aprovo a spec"

## Problem Statement

O projeto tem produto, decisões e modelo de dados, mas nenhum código. Sem uma base comum, cada funcionalidade teria de inventar estrutura, acesso ao banco, testes e CI. A fundação cria o monorepo e prova o caminho inteiro (Postgres, API, app web) com uma fatia real do produto: escolher a cidade e ver as quadras dela.

## Goals

- [ ] Um clone novo do repositório chega ao app rodando com dados de exemplo em 5 comandos ou menos.
- [ ] Uma pessoa escolhe a cidade e vê as quadras dela, filtradas por tipo, no celular e no computador.
- [ ] Um comando único verifica o repositório inteiro, e o CI roda a mesma verificação a cada push.
- [ ] As fronteiras da arquitetura (AD-002) são travadas por verificação automática, não por revisão.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Login, usuários e permissões | Funcionalidade seguinte, com spec própria. A fundação só tem leitura pública |
| Capacitor e projetos Android e iOS | Adiados pelo usuário ("Só web por enquanto"). O AD-003 continua valendo; a web já nasce mobile-first |
| Publicação em ambiente na internet e escolha do fornecedor do Postgres | Adiadas pelo usuário ("Não, local + CI"). Entram em item próprio |
| Página da quadra, mapa, fotos, cadastro de quadra, notificações e sugestões | Cada uma é funcionalidade própria. Aqui os controles só avisam "Em breve" |
| Nota e horários livres no cartão da quadra | Dependem de avaliações e reservas, que ainda não existem |
| Conteúdo das abas Início, Contratar, Ranking, Jogos e Perfil | Cada uma é funcionalidade própria |
| Worker e fila de jobs (Q23) | Nenhuma regra desta fatia tem prazo. A fila nasce com o primeiro prazo real |
| Pagamentos e qualquer chamada ao Asaas | Funcionalidade `pagamentos`, AD-007 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Fatia de ponta a ponta | Escolha de cidade e lista de quadras com filtro por tipo | user: "Cidade + lista de quadras" | y |
| Login | Fora; vira a funcionalidade seguinte | user: "Não, logo depois" | y |
| Apps nativos | Só web nesta fase | user: "Só web por enquanto" | y |
| Publicação | Roda local com Docker e é verificada no CI | user: "Não, local + CI" | y |
| Protótipo como referência visual | Define conteúdo e fluxo, não o visual | user: "Só inspiração" | y |
| Nota e horários livres | Omitidos do cartão | user: "Omitir os dois" | y |
| Barra de abas | Seis abas; cinco abrem tela "Em breve" | user: "Seis abas, com 'Em breve'" | y |
| Controles sem função | Aparecem e avisam "Em breve" ao toque | user: "Mostrar com aviso 'Em breve'" | y |
| Fila de jobs (Q23) sai desta fundação | Decidir na primeira funcionalidade com prazo | O roadmap previa a decisão no design da fundação, mas nada aqui agenda trabalho; fila sem uso seria estrutura vazia | y |
| Aba de entrada | O app abre em Quadras | É a única seção que funciona; volta para Início quando ela existir | y |
| Cidade inicial | São Mateus do Sul, a cidade piloto | Briefing, Visão geral | y |
| Cidades disponíveis | As 10 do protótipo, todas do Paraná, gravadas por migração | São dados do produto, não de exemplo | y |
| Ordem das listas | Cidade piloto primeiro e as demais em ordem alfabética; quadras em ordem alfabética | O briefing não define ordem; alfabética é previsível | y |
| Memória das escolhas | A cidade fica salva no aparelho; o filtro volta para Todas ao recarregar e se mantém ao trocar de cidade | Sem login, não há onde guardar no servidor | y |
| Quadras sem dono nem recebedor | As colunas `owner_user_id` e `payee_id`, e a regra que exige recebedor para publicar, entram com login e pagamentos | As tabelas `users` e `payees` ainda não existem | y |
| Quadras de exemplo | As 8 quadras do protótipo, sem telefone, só em desenvolvimento e teste | São fictícias e não podem chegar à produção | y |
| Larguras de tela | 360 px, 390 px e 1280 px | Android de entrada, iPhone comum e computador | y |

**Open questions:** none. Os padrões propostos pelo agente foram aceitos com a aprovação da spec. ORM ou query builder é escolha do usuário com as opções do design, sem efeito nesta spec.

---

## User Stories

### P1: Escolher a cidade ⭐ MVP

**User Story**: Como pessoa que quer jogar, quero escolher a minha cidade para ver só o que existe nela.

**Why P1**: A cidade filtra tudo no produto.

**Acceptance Criteria**:

1. WHEN o app abre em um aparelho sem cidade salva THEN o app SHALL mostrar "São Mateus do Sul" como cidade escolhida no topo.
2. WHEN a pessoa toca na cidade do topo THEN o app SHALL abrir a escolha de cidade com as 10 cidades, a piloto primeiro e as demais em ordem alfabética.
3. WHEN a escolha de cidade abre THEN o app SHALL mostrar em cada cidade a quantidade de quadras publicadas, ou "Nenhuma quadra cadastrada ainda" quando for zero.
4. WHEN a pessoa digita na busca de cidade THEN o app SHALL listar só as cidades cujo nome contém o texto, sem diferenciar maiúsculas nem acentos ("uniao" encontra "União da Vitória").
5. IF a busca não encontra cidade THEN o app SHALL mostrar "Nenhuma cidade encontrada."
6. WHEN a pessoa toca em uma cidade da lista THEN o app SHALL fechar a escolha e mostrar as quadras dessa cidade.
7. WHEN o app é recarregado depois de uma escolha THEN o app SHALL manter a última cidade escolhida no aparelho.
8. IF a cidade salva no aparelho não existe mais na lista da API THEN o app SHALL voltar para São Mateus do Sul.
9. WHEN a pessoa fecha a escolha sem tocar em uma cidade THEN o app SHALL manter a cidade anterior.

**Independent Test**: Abrir o app, buscar "uniao", escolher União da Vitória, recarregar e ver a cidade mantida.

---

### P1: Ver as quadras da cidade ⭐ MVP

**User Story**: Como capitão, quero ver as quadras da minha cidade por tipo para saber onde posso jogar e quanto custa.

**Why P1**: É a fatia que prova banco, API e app juntos.

**Acceptance Criteria**:

1. WHEN a aba Quadras abre THEN o app SHALL listar todas as quadras publicadas da cidade escolhida em ordem alfabética.
2. The app SHALL mostrar em cada cartão nome, tipo, bairro, piso e preço da hora em reais (14000 centavos aparecem como "R$ 140,00/h").
3. The app SHALL omitir do cartão a nota e os horários livres.
4. WHEN a pessoa toca em "Futsal" ou "Society" THEN o app SHALL listar só as quadras daquele tipo.
5. WHEN a pessoa toca em "Todas" THEN o app SHALL listar as quadras dos dois tipos.
6. WHEN a pessoa troca de cidade THEN o app SHALL manter o filtro de tipo ativo.
7. IF a cidade não tem quadra publicada THEN o app SHALL mostrar "Ainda não há quadras cadastradas em <cidade>." e o botão "Cadastrar minha quadra".
8. IF a cidade tem quadras, mas nenhuma do tipo filtrado, THEN o app SHALL mostrar "Nenhuma quadra de <tipo> em <cidade>."
9. WHILE a lista está carregando o app SHALL mostrar um indicador de carregamento no lugar da lista.
10. IF a API falha ou não responde em 10 segundos THEN o app SHALL mostrar "Não foi possível carregar as quadras." e o botão "Tentar de novo".
11. WHEN a pessoa toca em "Tentar de novo" THEN o app SHALL repetir a consulta.
12. WHEN a pessoa troca de cidade com uma consulta em andamento THEN o app SHALL mostrar só o resultado da última cidade escolhida.
13. The app SHALL funcionar em janelas de 360, 390 e 1280 px sem rolagem horizontal da página.

**Independent Test**: Em São Mateus do Sul ver 5 quadras; filtrar Futsal e ver 2; trocar para Irati e ver 1; trocar para Mallet e ver o aviso de cidade sem quadra.

---

### P1: API de cidades e quadras ⭐ MVP

**User Story**: Como desenvolvedor do app, quero uma API com contrato compartilhado e erros previsíveis para construir telas sem adivinhar respostas.

**Why P1**: O formato de resposta e de erro vale para todas as funcionalidades seguintes.

**Acceptance Criteria**:

1. WHEN o app pede as cidades THEN a API SHALL responder 200 com id, nome, UF e quantidade de quadras publicadas de cada uma.
2. WHEN o app pede as quadras de uma cidade THEN a API SHALL responder 200 só com as quadras publicadas dela.
3. WHEN o app pede as quadras de uma cidade com um tipo THEN a API SHALL responder 200 só com as quadras daquele tipo.
4. The API SHALL devolver o preço da hora em centavos inteiros.
5. IF a cidade informada não existe THEN a API SHALL responder 404 com o código de erro `city_not_found`.
6. IF o id da cidade não é um UUID ou o tipo não é `futsal` nem `society` THEN a API SHALL responder 400 com o código `invalid_request` e o nome do campo inválido.
7. IF a rota não existe THEN a API SHALL responder 404 com o código `route_not_found`.
8. IF ocorre um erro inesperado THEN a API SHALL responder 500 com o código `internal_error`, sem mensagem interna, SQL nem pilha.
9. The API SHALL usar o mesmo formato de corpo em todas as respostas de erro, definido no pacote de contratos.
10. WHEN a verificação de saúde é consultada com o banco acessível THEN a API SHALL responder 200.
11. IF o banco está inacessível THEN a verificação de saúde SHALL responder 503.
12. WHEN uma requisição termina THEN a API SHALL registrar uma linha JSON com id da requisição, método, rota, status e duração em milissegundos.
13. The API SHALL devolver o id da requisição em um cabeçalho da resposta.
14. IF uma variável de ambiente obrigatória falta ou é inválida THEN a API SHALL encerrar na partida com código diferente de zero e o nome da variável na mensagem.
15. IF uma página de origem não configurada chama a API THEN a API SHALL responder sem cabeçalho que autorize essa origem.

**Independent Test**: Chamar as rotas com a API no ar e conferir status e corpo, inclusive com o banco parado.

---

### P1: Banco versionado ⭐ MVP

**User Story**: Como desenvolvedor, quero o banco criado por migrações e dados de exemplo repetíveis para ter o mesmo ambiente em qualquer máquina.

**Why P1**: Toda funcionalidade seguinte acrescenta tabelas.

**Acceptance Criteria**:

1. WHEN as migrações rodam em um banco vazio THEN o banco SHALL ter as tabelas `cities` e `courts`, a extensão PostGIS e as 10 cidades.
2. WHEN as migrações rodam de novo em um banco atualizado THEN o comando SHALL terminar com sucesso sem alterar nada.
3. IF uma migração falha THEN o comando SHALL desfazer essa migração inteira e encerrar com código diferente de zero.
4. WHEN o comando de dados de exemplo roda THEN o banco SHALL ter as 8 quadras do protótipo, publicadas em São Mateus do Sul (5), Irati (2) e União da Vitória (1).
5. WHEN o comando de dados de exemplo roda duas vezes THEN o banco SHALL continuar com 8 quadras de exemplo.
6. IF o comando de dados de exemplo roda com o ambiente de produção configurado THEN o comando SHALL encerrar com código diferente de zero sem gravar nada.
7. IF uma quadra é gravada com preço menor ou igual a zero THEN o banco SHALL recusar a gravação.
8. IF uma quadra é gravada com fechamento menor ou igual à abertura THEN o banco SHALL recusar a gravação.

**Independent Test**: Criar um banco vazio, rodar migração e dados de exemplo duas vezes e contar 10 cidades e 8 quadras.

---

### P1: Monorepo, gate e CI ⭐ MVP

**User Story**: Como desenvolvedor ou agente, quero um gate único e fronteiras automáticas para que um commit quebrado seja visto na hora.

**Why P1**: O trabalho vai direto na `main`, sem revisão humana (AD-006). O gate é a proteção.

**Acceptance Criteria**:

1. WHEN o gate roda em um repositório correto THEN o gate SHALL verificar tipos, lint, formatação, fronteiras, testes, índice de documentação e build da web, e terminar com código zero.
2. IF qualquer uma dessas verificações falha THEN o gate SHALL terminar com código diferente de zero.
3. IF um módulo da API importa de outro módulo algo que não seja o service ou o schema dele THEN a verificação de fronteiras SHALL falhar e mostrar os dois arquivos.
4. IF há ciclo de dependência entre módulos da API THEN a verificação de fronteiras SHALL falhar.
5. IF um pacote de `packages/` importa algo de `apps/` THEN a verificação de fronteiras SHALL falhar.
6. IF o app web importa o pacote de banco THEN a verificação de fronteiras SHALL falhar.
7. IF código fora do pacote de banco importa o driver ou o ORM do Postgres THEN a verificação de fronteiras SHALL falhar.
8. WHEN um commit chega à `main` THEN o CI SHALL rodar o mesmo gate contra um Postgres com PostGIS.
9. WHEN um clone novo segue o passo a passo do `README.md` THEN o ambiente SHALL chegar ao app com dados de exemplo em até 5 comandos, com Docker, Node e pnpm instalados.
10. The repositório SHALL oferecer `docs:sync`, `docs:check` e `docs:context` como atalhos pnpm na raiz.

**Independent Test**: Rodar o gate limpo; introduzir um import proibido e ver o gate falhar.

---

### P2: Navegação completa com aviso "Em breve"

**User Story**: Como testador, quero ver a estrutura do app inteira para entender o que está por vir.

**Why P2**: A fatia funciona sem isso, mas a navegação evita refazer a moldura a cada seção.

**Acceptance Criteria**:

1. The app SHALL mostrar no rodapé as abas Início, Quadras, Contratar, Ranking, Jogos e Perfil, nesta ordem.
2. WHEN o app abre no endereço raiz THEN o app SHALL mostrar a aba Quadras.
3. WHEN a pessoa toca em Início, Contratar, Ranking, Jogos ou Perfil THEN o app SHALL mostrar uma tela com o nome da seção e "Em breve".
4. The app SHALL destacar a aba atual e indicá-la a leitores de tela.
5. WHEN a pessoa recarrega a página ou usa o botão voltar THEN o app SHALL mostrar a aba correspondente ao endereço.
6. WHEN a pessoa toca no sino, no botão de sugestão, em "Mapa", em um cartão de quadra, em "Tem uma quadra? Cadastre grátis" ou em "Cadastrar minha quadra" THEN o app SHALL mostrar o aviso "Em breve" e continuar na mesma tela.
7. WHEN o aviso "Em breve" aparece THEN o app SHALL escondê-lo sozinho em até 4 segundos e anunciá-lo a leitores de tela.
8. IF o endereço não existe THEN o app SHALL mostrar "Página não encontrada" e um link para Quadras.

**Independent Test**: Percorrer as seis abas, recarregar em Ranking e tocar em cada controle sem função.

---

### P2: Arquitetura documentada para agentes

**User Story**: Como agente que entra em uma sessão nova, quero as convenções da arquitetura em uma skill do projeto para criar o próximo módulo do mesmo jeito.

**Why P2**: É exigência do AD-002, mas só faz sentido depois de o código existir.

**Acceptance Criteria**:

1. The repositório SHALL ter uma skill de arquitetura do projeto, citada no `AGENTS.md`, com o mapa de pastas, a direção das dependências e o roteiro para criar módulo da API, tabela e tela.
2. The skill de arquitetura SHALL citar como exemplo só arquivos que existem no repositório.

**Independent Test**: Conferir que todo caminho citado na skill existe.

---

## Edge Cases

- IF o armazenamento do aparelho está bloqueado THEN o app SHALL funcionar com São Mateus do Sul, sem salvar a escolha.
- IF a lista de cidades não carrega THEN o app SHALL mostrar "Não foi possível carregar as cidades." e o botão "Tentar de novo".
- WHEN o nome de uma quadra tem 80 caracteres THEN o cartão SHALL quebrar a linha sem cortar o preço nem o tipo.
- WHEN uma quadra não está publicada THEN a API SHALL deixá-la fora da lista e da contagem da cidade.

## Implicit-Requirement Dimensions

| Dimension | Resolution |
| --- | --- |
| Input validation & bounds | FND-03, critério 6; FND-04, critérios 7 e 8 |
| Failure / partial-failure states | FND-02, critérios 9 a 11; FND-04, critério 3 |
| Idempotency / retry / duplicate handling | FND-04, critérios 2 e 5 |
| Auth boundaries & rate limits | N/A because só há leitura pública de dados públicos e nada é publicado na internet; limite de requisições entra com a publicação |
| Concurrency / ordering | FND-02, critério 12. Escrita concorrente é N/A because a API não grava nada |
| Data lifecycle / expiry | N/A because não há dado pessoal nem dado que expire |
| Observability | FND-03, critérios 10 a 13 |
| External-dependency failure | O banco é a única dependência: FND-03, critério 11; FND-02, critério 10 |
| State-transition integrity | N/A because nenhuma ação muda o estado de uma quadra nesta fatia |

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| FND-01 | P1: Escolher a cidade | Execute | Implementing |
| FND-02 | P1: Ver as quadras da cidade | Execute | Implementing |
| FND-03 | P1: API de cidades e quadras | Execute | Implementing |
| FND-04 | P1: Banco versionado | Execute | Implementing |
| FND-05 | P1: Monorepo, gate e CI | Execute | Implementing |
| FND-06 | P2: Navegação completa com aviso "Em breve" | Execute | Implementing |
| FND-07 | P2: Arquitetura documentada para agentes | Execute | Implementing |
| FND-08 | Edge Cases | Execute | Implementing |

**Coverage:** 8 total, 8 mapped to tasks, 0 unmapped.

---

## Sources

- `.specs/STATE.md` - AD-001 a AD-006 e AD-008: linguagem, backend, app, banco, processo e commits.
- `briefing.md` §1, §2 e Visão geral - cidades, filtro, cartão da quadra e as seis abas.
- `docs/architecture/data-model.md` §2 e §3 - módulos donos e colunas de `cities` e `courts`.
- `Bora Jogar · protótipo.html` - non-binding - user: "Só inspiração". Define textos, as 10 cidades e as 8 quadras de exemplo.
- Skill `monorepo-architecture` do repositório FieldDesk - base do design prevista no AD-005. O repositório Ethica, citado lá, não está mais nesta máquina.

---

## Success Criteria

- [ ] O app mostra as quadras certas nas 3 cidades com quadras e o aviso certo nas outras 7.
- [ ] O gate passa na máquina local e no CI sobre o mesmo commit.
- [ ] Cada regra de fronteira tem um teste que falha quando ela é violada.
- [ ] Um clone novo chega ao app com dados de exemplo em até 5 comandos.
