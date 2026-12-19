// The architecture boundaries (AD-002). Each rule has an example that breaks it in
// tests/structural/boundaries.structural.test.ts. A red rule is never solved by loosening it here.

const MODULES = '^apps/api/src/modules';

/**
 * A package by its folder, by its name and by its installed copy: an import of something the workspace does not
 * declare is not resolved, and shows up only by name.
 */
const dependency = (name) => `(^|/)node_modules/(@types/)?${name}/|^${name}(/|$)`;

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'modulo-so-pela-porta',
      comment: 'De outro módulo da API só se importa o *.service.ts ou o *.schema.ts.',
      severity: 'error',
      from: { path: `${MODULES}/([^/]+)/` },
      to: { path: `${MODULES}/[^/]+/`, pathNot: [`${MODULES}/$1/`, '\\.(service|schema)\\.ts$'] },
    },
    {
      name: 'sem-ciclo-entre-modulos',
      comment: 'Vale para o módulo inteiro: a → b → a é ciclo mesmo que nenhum arquivo se repita no caminho.',
      severity: 'error',
      scope: 'folder',
      from: { path: `${MODULES}/[^/]+$` },
      to: { circular: true, path: `${MODULES}/[^/]+$` },
    },
    {
      name: 'banco-so-no-repository',
      comment: 'Dentro de um módulo, só o *.repository.ts fala com o banco.',
      severity: 'error',
      from: { path: `${MODULES}/`, pathNot: '\\.(repository|int\\.test)\\.ts$' },
      to: { path: `^packages/db/|${dependency('@quadrativa/db')}` },
    },
    {
      name: 'pacote-nao-importa-app',
      comment: 'Os apps dependem dos pacotes, nunca o contrário.',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: `^apps/|${dependency('@quadrativa/(api|web)')}` },
    },
    {
      name: 'web-sem-banco',
      comment: 'O app web só chega aos dados pela API.',
      severity: 'error',
      from: { path: '^apps/web/' },
      to: { path: `^packages/db/|${dependency('@quadrativa/db')}` },
    },
    {
      name: 'driver-so-no-pacote-de-banco',
      comment: 'Só packages/db importa kysely e pg (AD-009).',
      severity: 'error',
      from: { pathNot: '^packages/db/' },
      to: { path: dependency('(kysely|pg)') },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // The build runs at the same time in the gate and rewrites this folder during the scan.
    exclude: { path: '^apps/[^/]+/dist/' },
    // An `import type` is a dependency like any other.
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'node', 'default', 'types'] },
  },
};
