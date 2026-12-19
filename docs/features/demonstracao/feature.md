---
feature: Demonstração com dados mock
slug: demonstracao
descricao: Seis abas preenchidas com dados mock e ações simuladas no aparelho, para validar o produto; hoje só a spec
data: 2026-12-19
status: planejado
areas: [docs]
decisoes: [AD-003, AD-005]
spec: [.specs/features/demonstracao]
---

# Demonstração com dados mock

**Status**: planejado · **Atualizado**: 2026-12-19 · **Áreas**: `docs`

> Documento vivo. Responde "o que é verdade agora e onde mexer". Correlação com o git:
> `git log --oneline -i --grep='demonstracao'`.

## O que foi feito

- Spec escrita em `.specs/features/demonstracao/spec.md`, aprovada em 2026-12-19. Não há código.

## Por que

O usuário pediu dados mock para tudo, para validar o produto enquanto ele é construído, e escolheu simular também as ações. A entrega ficou separada da `foundation` para a base ser verificada sem esperar a simulação. A spec propõe que a simulação rode só no aparelho: nada falso entra na API nem no banco, e cada tela troca o mock pelo real quando a funcionalidade dela chegar.

## Como

### `docs`

- `.specs/features/demonstracao/spec.md` — alcance, critérios e valores conferidos contra o `briefing.md` §10.

## Como testar

```
python3 .claude/skills/tlc-spec-driven/scripts/validate_spec.py demonstracao
```

## Pendências

- [ ] Design e tasks pela `tlc-spec-driven`. A `foundation` terminou: é o próximo passo.

Pendência que pede ação também está em `docs/roadmap.md`; ao resolver, marque nos dois.

## Histórico

- 2026-12-19 — Spec escrita a partir do pedido do usuário e aprovada.

## Referências

- Regras e valores: `briefing.md`.
- Dados de exemplo: `Bora Jogar · protótipo.html`.
