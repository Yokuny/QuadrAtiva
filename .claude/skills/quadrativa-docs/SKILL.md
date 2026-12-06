---
name: quadrativa-docs
description: Fluxo de documentação do repo QuadrAtiva (Bora Jogar) — descoberta do que já foi feito ou planejado antes de qualquer tarefa, e registro de alterações, decisões, planos e pendências ao concluí-la. Use no início de TODA tarefa (ler docs/index.md, feature.md e planos relacionados) e obrigatoriamente ao terminar uma implementação, estudo ou ajuste, antes de considerá-lo pronto. Trigger em "documentar", "registrar", "terminei", "ficou para trás", "pendência", "roadmap", "atualizar docs", "salvar plano", "arquivar plano", "o que já foi feito sobre X", "retomar", "continuar de onde parou".
---

# Documentação do Bora Jogar — descoberta e registro

O resumo normativo está em `AGENTS.md` ("Protocolo de documentação"). Aqui está o detalhe dos dois momentos: **descoberta** (antes do trabalho) e **registro** (ao concluir). O formato de `spec.md`, `design.md`, `tasks.md` e da verificação é da skill `tlc-spec-driven`.

## Vivo × congelado

| Documento | Responde | Muda depois? |
| --- | --- | --- |
| `docs/features/<slug>/feature.md` | o que é verdade agora e onde mexer | **Sim**, sempre que o código ou o estudo muda |
| `docs/roadmap.md` | o que vem a seguir e o checklist de tudo que ficou para trás | **Sim**, a cada tarefa |
| `.specs/features/<slug>/` (arquivos da tlc) | o que decidimos e provamos naquele dia | Não |
| `.specs/features/<slug>/plans/*.md` | como planejamos executar naquele dia | Não |
| `.specs/STATE.md` (`AD-NNN`) | que restrição vale para o projeto todo | Append-only; supersede, não edita |
| `docs/index.md` / `docs/index.json` | gateway | Só via `node scripts/docs/sync-docs.mjs` |

O `slug` (kebab-case, curto) é a identidade da funcionalidade: pasta em `docs/features/` e em `.specs/features/`, e scope do commit.

### Handoff × roadmap (AD-008)

São dois checklists com papéis diferentes; não copie um no outro.

- `## Handoff` do `tasks.md` (e de `.specs/STATE.md`), da tlc: onde retomar **uma funcionalidade em execução** (tarefa atual, o que foi despachado). Vale enquanto ela está sendo feita.
- `docs/roadmap.md`: **ação que ficou para trás**, com dono, de qualquer funcionalidade, inclusive as já concluídas e as que ainda não começaram. É o que o usuário lê para saber o que depende dele.

## Descoberta

1. `node scripts/docs/sync-docs.mjs --context` ou `docs/index.md` (no Claude Code o hook `SessionStart` já injeta o resumo).
2. Ache as funcionalidades relacionadas: tabela "Por área" do índice, `grep -ril '<termo>' docs/features .specs/features` e `git log --oneline -i --grep='<slug>'`.
3. Leia o `feature.md` inteiro de cada uma, inclusive "Pendências" e "Histórico". Se a tarefa estende algo, leia também os arquivos da tlc e os planos dela.
4. Leia "A fazer" de `docs/roadmap.md`: a tarefa pode resolver um item que já está lá.
5. Plano em `.specs/plans/` sobre o mesmo assunto = trabalho em andamento: continue dele.
6. Releia as ADs ativas de `.specs/STATE.md` que tocam a área.
7. Diga ao usuário em uma ou duas linhas o que encontrou. Nada relacionado? Siga.

## Durante

- Plano sempre em arquivo: o plan mode do Claude já grava em `.specs/plans/`; outros agentes salvam em `.specs/plans/<YYYY-MM-DD>-<assunto>.md` com `# Título` na primeira linha.
- Execução divergiu do plano? Não reescreva o plano: anote no "Histórico" do `feature.md`.

## Registro

Depois do gate e da verificação, antes do commit. Trabalho parcial é registrado com `status: em-andamento` e as pendências listadas.

### 1. Criar ou atualizar o `feature.md`

| Situação | O que fazer |
| --- | --- |
| Funcionalidade nova | Cria `docs/features/<slug>/feature.md` a partir de `docs/templates/feature-doc.md` |
| Ajuste ou correção em algo documentado | Atualiza as seções afetadas e adiciona uma linha datada no topo do "Histórico" |
| Ajuste transversal sem funcionalidade dona | Usa o `feature.md` da área (`foundation` para harness, CI e docs); sem nenhum, cria um curto |
| Mudança desfeita | `status: revertido` + linha no "Histórico" com o motivo; não apaga o doc |

Antes de criar, procure o slug em `docs/index.json` (`features[].slug`) e por descrição parecida. Nunca duplique.

### 2. Frontmatter

`feature`, `slug` (= nome da pasta), `descricao` (≤140 caracteres), `data` (hoje, YYYY-MM-DD), `status` (`planejado | em-andamento | parcial | concluido | revertido`), `areas` (`apps/x` ou `packages/x` que existam, ou `infra | docs | evals | tests | harness`), `decisoes` (`AD-NNN` existentes), `spec` (pasta em `.specs/features/`, se houver). Sem SHA de commit. O gerador valida tudo.

### 3. Arquivar planos

```
mkdir -p .specs/features/<slug>/plans
git mv .specs/plans/<auto-nome>.md .specs/features/<slug>/plans/<YYYY-MM-DD>-<assunto>.md
```

(`mv` se ainda não está no git.) Sempre renomeie. Plano abandonado também é arquivado, com uma linha no "Histórico" dizendo por quê.

### 4. Decisões

Decisão não-óbvia → `AD-NNN` em `.specs/STATE.md`, com o próximo número, no formato das existentes (Decision / Reason / Trade-off / Scope / Date / Status), **acima** do `## Handoff` do arquivo. Contradiz AD ativa → a nova declara "Supersede AD-XXX" e a antiga vira `Status: superseded by AD-NNN` (única edição permitida).

### 5. Roadmap: checklist do que ficou para trás

`docs/roadmap.md` é o planejamento dos próximos passos **e** o checklist de pendências que pedem ação. Ao concluir qualquer tarefa:

- **Ficou algo para trás?** Toda ação que não foi feita entra em "A fazer" como `- [ ] <ação> — <slug>`, uma linha, na seção do dono:
  - **Decidir — você**: decisão de produto ou de negócio que só o usuário toma (pergunta aberta de spec ou do modelo de dados, regra do briefing, fornecedor);
  - **Validar e contratar — você**: ação fora do repositório (conta ou painel de terceiro, chave, loja de apps, advogado, contador) e conferência em aparelho de verdade ou com dinheiro de verdade;
  - **Provar no sandbox do Asaas — agente**: comportamento do gateway que a documentação não garante e precisa de teste;
  - **Ficou para trás — agente**: correção ou complemento que o agente pode fazer depois, sem depender de decisão.
- **Resolveu algo da lista?** Marque `- [x] <data> — <ação> — <slug>` e mova para o topo de "Resolvidos". No `feature.md` dono, marque a pendência e registre no "Histórico".
- O detalhe continua na seção "Pendências" do `feature.md` (ou no documento que ela aponta); o roadmap só tem a ação, o dono e a funcionalidade. Limitação conhecida que não pede ação (comportamento aceito) fica só no `feature.md`.
- Nunca copie para o roadmap tabela de perguntas, critério de aceite ou evidência: aponte o arquivo e a seção.
- Funcionalidade que é a próxima a começar vai em "Agora"; a que espera decisão ou outra funcionalidade, em "Depois".

### 6. Docs afetados

Em `docs/index.json`, abra os `features[]` cujas `areas` cruzam com as tocadas e confirme que nada descrito mudou. Revise também `docs/architecture/data-model.md` (glossário e tabelas) e o `AGENTS.md` quando a mudança os afetar.

### 7. Gerar e validar

```
node scripts/docs/sync-docs.mjs           # regrava docs/index.md e docs/index.json; falha com erro de validação
node scripts/docs/sync-docs.mjs --check   # não grava; sai com erro se o índice divergir
```

A documentação vai no mesmo commit ou push do trabalho que ela registra (regras de commit: AD-006).

## O que NÃO entra no `feature.md`

| Fica em | Nunca copiar |
| --- | --- |
| `spec.md` | Requisitos e critérios de aceite com texto completo |
| `design.md` | Tabelas de alternativas, componentes, modelos de dados |
| `verification.md`, `proofs.md` | Tabela critério × evidência, saída do gate |
| código | Enums, estados, permissões, valores que mudam — aponte o arquivo |
