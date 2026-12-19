import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import pg from 'pg';

const root = new URL('../../../', import.meta.url);

/** Local Postgres: the environment first, then `.env`, then the development defaults of `.env.example`. */
export const serverUrl = (): string => {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const file = ['.env', '.env.example'].map((name) => new URL(name, root)).find((path) => existsSync(path));
  const url = file && parseEnv(readFileSync(file, 'utf8')).DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL ausente.');
  return url;
};

const databaseName = (url: string): string => decodeURIComponent(new URL(url).pathname.slice(1));

const withDatabase = (url: string, name: string): string => {
  const copy = new URL(url);
  copy.pathname = `/${name}`;
  return copy.href;
};

/** `quadrativa` becomes `quadrativa_test`, so a test never reaches the development database. */
export const testDatabaseUrl = (url: string): string => {
  const name = databaseName(url);
  return withDatabase(url, name.endsWith('_test') ? name : `${name}_test`);
};

const administer = async (url: string, statements: (quotedName: string) => string[]): Promise<void> => {
  const name = databaseName(url);
  if (!name.includes('_test')) throw new Error(`"${name}" não é um banco de teste.`);
  const client = new pg.Client({ connectionString: withDatabase(url, 'postgres') });
  await client.connect();
  try {
    for (const statement of statements(client.escapeIdentifier(name))) await client.query(statement);
  } finally {
    await client.end();
  }
};

/**
 * Drops the database if it exists and creates it empty. It sorts by byte, unlike the development one, so a query that
 * forgets its collation puts "Óculos" after "Zé" and fails its test.
 */
export const recreateDatabase = (url: string): Promise<void> =>
  administer(url, (name) => [
    `DROP DATABASE IF EXISTS ${name} WITH (FORCE)`,
    `CREATE DATABASE ${name} TEMPLATE template0 LC_COLLATE 'C'`,
  ]);

/** An empty database of its own, for what cannot share the test one. Whoever creates it calls `drop()`. */
export const createThrowawayDatabase = async () => {
  const shared = testDatabaseUrl(serverUrl());
  const url = withDatabase(shared, `${databaseName(shared)}_${randomBytes(4).toString('hex')}`);
  await recreateDatabase(url);
  return { url, drop: () => administer(url, (name) => [`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`]) };
};
