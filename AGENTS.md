# Bora Jogar (QuadrAtiva)

App para Android, iOS e web (mobile-first) que liga times, quadras, árbitros e jogadores de aluguel da mesma cidade, com reserva e pagamento dentro do app. Produto e regras de negócio: `briefing.md`. Arquitetura e onde cada código mora: skill `quadrativa-architecture`.

`CLAUDE.md` aponta para este arquivo: edite **só aqui**.

## Decisões que valem para tudo

As decisões ativas estão em `.specs/STATE.md` (`AD-NNN`) e são restrições, não sugestões. Leia antes de propor stack, arquitetura, fluxo de trabalho ou formato de commit. Nada novo contradiz uma AD ativa sem uma AD nova que a supersede.

## Protocolo de documentação — obrigatório em toda tarefa

O repositório é a memória do projeto. Toda alteração, decisão e pendência fica registrada aqui dentro, para que qualquer sessão (de qualquer LLM) retome de onde a anterior parou. A memória própria do agente (fora do repo) não conta como registro.

### Onde cada coisa vive

| O quê | Onde | Natureza |
| --- | --- | --- |
| Gateway (índice de tudo) | `docs/index.md` / `docs/index.json` | **gerado** por `node scripts/docs/sync-docs.mjs` — nunca edite à mão |
| Registro vivo da funcionalidade | `docs/features/<slug>/feature.md` | atualizado sempre que o código ou o estudo muda |
| Próximos passos e checklist do que ficou para trás | `docs/roadmap.md` ("A fazer" por dono, "Resolvidos" com data) | vivo |
| Spec, design, tasks e verificação | `.specs/features/<slug>/` (skill `tlc-spec-driven`) | congelado no dia em que foi feito |
| Planos de execução | `.specs/features/<slug>/plans/<YYYY-MM-DD>-<assunto>.md` | congelado; caixa de entrada em `.specs/plans/` |
| Decisões (`AD-NNN`) | `.specs/STATE.md` | append-only; decisão nova **supersede**, não edita |
| Produto, modelo de dados e glossário | `briefing.md`, `docs/architecture/data-model.md` | vivo |

### 1. Antes de qualquer tarefa — descoberta

1. Leia `docs/index.md` (ou rode `node scripts/docs/sync-docs.mjs --context` para o resumo).
2. Identifique as funcionalidades relacionadas e leia o `feature.md` de cada uma **inteiro**, inclusive "Pendências".
3. Leia "A fazer" de `docs/roadmap.md` e os planos em `.specs/plans/`: a tarefa pode resolver ou continuar um item que já está lá.
4. Confira as decisões ativas de `.specs/STATE.md` que tocam a área.

### 2. Antes de implementar — tamanho e plano

- **Ajuste pequeno** (correção, texto, um passo óbvio): siga direto e registre no fim.
- **Funcionalidade média ou grande**: skill `tlc-spec-driven` (Specify → Design → Tasks → Execute) em `.specs/features/<slug>/`, **antes** do código (AD-005).
- Todo plano produzido é salvo em arquivo no repo: caixa de entrada `.specs/plans/` durante o trabalho, arquivado em `.specs/features/<slug>/plans/` ao concluir. Plano que só existe no chat não existe.
- Decisão não-óbvia tomada durante o trabalho → nova `AD-NNN` em `.specs/STATE.md`, no formato das existentes, acima do `## Handoff`.

### 3. Ao concluir — registrar

Detalhe na skill `quadrativa-docs`.

1. `feature.md` novo ou atualizado, com linha no "Histórico".
2. Planos arquivados na pasta da funcionalidade.
3. **`docs/roadmap.md`**: toda ação que ficou para trás (sua ou do usuário) entra em "A fazer", na seção do dono; o que a tarefa resolveu é marcado e movido para "Resolvidos" com a data. Tarefa sem essa conferência não está pronta.
4. `node scripts/docs/sync-docs.mjs` sem erro.
5. Commit com código e documentação juntos, nas regras do AD-006.

## Regras gerais

- Caminhos em docs sempre a partir da raiz do repo, nunca relativos ao arquivo.
- Docs apontam para a fonte da verdade: não copie tabela de perguntas, enum, estado ou valor que pode mudar; referencie o arquivo e a seção.
- Nunca commite segredo nem credencial (`.env`, chaves): `git add` por arquivo.
- MCPs do harness (`.mcp.json`): Context7 para documentação de bibliotecas, Asaas para o gateway de pagamento, Excalidraw para os diagramas.

## Skills do projeto

Em `.claude/skills/`; sem suporte a skills, leia o `SKILL.md` direto.

| Skill | Quando |
| --- | --- |
| `quadrativa-docs` | Início de toda tarefa (descoberta) e ao concluir (registro, planos, roadmap) |
| `quadrativa-architecture` | Antes de escrever ou mover código em `apps/` ou `packages/`: mapa, dependências e roteiros de módulo, tabela e tela |
| `tlc-spec-driven` | Planejar e implementar funcionalidade: spec, design, tasks, execução e verificação |
| `monorepo-management` | Montar e manter o monorepo (workspaces, builds, dependências) |
| `capacitor-best-practices` | Configuração e plugins do Capacitor |
| `excalidraw-skill` | Criar e editar os diagramas `.excalidraw` |
