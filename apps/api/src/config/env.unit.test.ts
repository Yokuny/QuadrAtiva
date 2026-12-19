import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { expect, test, vi } from 'vitest';
import { parseEnv } from './env.ts';

// Starting a process takes seconds on a busy machine.
vi.setConfig({ testTimeout: 30_000 });

const valid = {
  DATABASE_URL: 'postgres://user:segredo@localhost:15432/quadrativa',
  API_PORT: '18080',
  CORS_ORIGINS: 'http://localhost:15173, https://app.example.com',
};
type Name = keyof typeof valid;
const names = Object.keys(valid) as Name[];

const without = (name: Name) => Object.fromEntries(Object.entries(valid).filter(([key]) => key !== name));

/** The real process, with only these variables. */
const startServer = (env: Record<string, string>) =>
  spawnSync(process.execPath, [path.join(import.meta.dirname, '../server.ts')], { encoding: 'utf8', env });

test('FND-03.14 variável ausente encerra com código diferente de zero e o nome', () => {
  for (const name of names) {
    const { status, stderr } = startServer(without(name));
    expect(status, name).toBe(1);
    expect(stderr).toContain(`Variável de ambiente ausente ou inválida: ${name}\n`);
  }
});

test('FND-03.14 variável inválida encerra a partida sem mostrar o valor', () => {
  const { status, stderr } = startServer({ ...valid, DATABASE_URL: 'mysql://user:segredo@localhost/quadrativa' });
  expect(status).toBe(1);
  expect(stderr).toContain('DATABASE_URL');
  expect(stderr).not.toContain('segredo');
});

test('FND-03.14 configuração válida é lida com os tipos certos', () => {
  expect(parseEnv({ ...valid, OUTRA: 'x' })).toEqual({
    DATABASE_URL: valid.DATABASE_URL,
    API_PORT: 18080,
    CORS_ORIGINS: ['http://localhost:15173', 'https://app.example.com'],
  });
});

test.each<[Name, string]>([
  ['DATABASE_URL', ''],
  ['DATABASE_URL', 'localhost:15432'],
  ['API_PORT', ''],
  ['API_PORT', '0'],
  ['API_PORT', '65536'],
  ['API_PORT', '80.5'],
  ['API_PORT', 'porta'],
  ['CORS_ORIGINS', ''],
  ['CORS_ORIGINS', '*'],
  ['CORS_ORIGINS', 'http://localhost:15173/'],
  ['CORS_ORIGINS', 'http://localhost:15173,'],
])('FND-03.14 %s="%s" é recusada', (name, value) => {
  expect(() => parseEnv({ ...valid, [name]: value })).toThrow(new RegExp(`inválida: ${name}$`));
});

test('FND-03.14 a mensagem cita todas as variáveis com problema', () => {
  expect(() => parseEnv({})).toThrow(/: DATABASE_URL, API_PORT, CORS_ORIGINS$/);
});
