import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { withFixture } from './fixture.ts';

const ROOT = path.join(import.meta.dirname, '../..');
const SKILL = '.claude/skills/quadrativa-architecture/SKILL.md';

/** Anything under a folder of the repository, wherever it is written, and any file name between backticks. */
const citedPaths = (markdown: string): string[] => {
  const inFolders = markdown.matchAll(
    /(?<![\w./@-])(?:apps|packages|tests|scripts|docs|\.specs|\.claude|\.github)\/[\w.*/-]*/g,
  );
  const files = markdown.matchAll(/`([\w.*/-]+\.(?:[cm]?[jt]sx?|json|ya?ml|md|sh|css|example))`/g);
  return [
    ...new Set([
      ...[...inFolders].map(([cited]) => cited.replace(/\.+$/, '')),
      ...[...files].map(([, file]) => file as string),
    ]),
  ];
};

/** Cited paths that do not exist. `*` needs at least one match, and `*.service.ts`, without a folder, one anywhere. */
const missingPaths = (root: string, markdown: string): string[] =>
  citedPaths(markdown).filter((cited) => {
    if (!cited.includes('*')) return !existsSync(path.join(root, cited));
    const pattern = cited.includes('/') ? cited : `{apps,packages,tests}/**/${cited}`;
    return globSync(pattern, { cwd: root, exclude: (name) => name === 'node_modules' }).length === 0;
  });

const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

test('FND-07.1 a skill existe, está no AGENTS.md e tem as três seções', () => {
  const skill = read(SKILL);
  expect(skill).toMatch(/^---\nname: quadrativa-architecture\ndescription: \S/);

  const listed = read('AGENTS.md').split('## Skills do projeto')[1] ?? '';
  expect(listed).toMatch(/^\| `quadrativa-architecture` \| \S.* \|$/m);

  const sections = new Map(
    skill
      .split(/^## /m)
      .slice(1)
      .map((text) => [text.slice(0, text.indexOf('\n')), text.slice(text.indexOf('\n')).trim()]),
  );
  for (const title of ['Mapa de pastas', 'Direção das dependências', 'Roteiros']) {
    expect(sections.get(title), title).toBeTruthy();
  }
  for (const script of ['### Módulo da API', '### Tabela', '### Tela']) {
    expect(sections.get('Roteiros')).toContain(script);
  }
});

test('FND-07.2 todo caminho citado na skill existe', () => {
  const skill = read(SKILL);
  expect(citedPaths(skill)).toContain('apps/api/src/modules/courts/courts.service.ts');
  expect(missingPaths(ROOT, skill)).toEqual([]);
});

test('FND-07.2 caminho que não existe é apontado', () => {
  const markdown = [
    'O módulo `apps/api/src/app.ts`, a pasta `packages/db/` e o `AGENTS.md`; veja (docs/index.md).',
    'Sumiram `apps/api/src/gone.ts`, packages/ui/, o `turbo.json` e docs/old.md.',
    '```',
    'scripts/gone.mjs',
    '```',
    'Padrões: `apps/*/src/app.ts`, `*.service.ts`, `apps/web/src/*.tsx` e `*.controller.ts`.',
    'Fora do repositório: `@quadrativa/db`, `/cities/:cityId/courts` e `pnpm db:up`.',
  ].join('\n');

  const missing = withFixture(
    {
      'AGENTS.md': '',
      'docs/index.md': '',
      'packages/db/package.json': '',
      'apps/api/src/app.ts': '',
      'apps/api/src/geo.service.ts': '',
      'apps/api/node_modules/x/x.controller.ts': '',
    },
    (root) => missingPaths(root, markdown),
  );

  expect(missing.sort()).toEqual(
    [
      '*.controller.ts',
      'apps/api/src/gone.ts',
      'apps/web/src/*.tsx',
      'docs/old.md',
      'packages/ui/',
      'scripts/gone.mjs',
      'turbo.json',
    ].sort(),
  );
});
