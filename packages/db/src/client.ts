import { Kysely, PostgresDialect, sql } from 'kysely';
import pg from 'pg';
import type { DB } from './generated.ts';

export { sql };

export type Db = Kysely<DB>;

const CONNECTION_TIMEOUT_MS = 5_000;

// `pg` returns bigint as text. Cents and counts are the only bigint here and fit a number; one that does not is an error.
const parseInt8 = (text: string): number => {
  const value = Number(text);
  if (!Number.isSafeInteger(value)) throw new RangeError(`bigint fora do limite seguro: ${text}`);
  return value;
};

/** Opens no connection by itself: the first query does. Whoever creates it calls `destroy()`. */
export const createDb = (url: string): Db => {
  const types = new pg.TypeOverrides();
  types.setTypeParser(pg.types.builtins.INT8, parseInt8);

  const pool = new pg.Pool({ connectionString: url, connectionTimeoutMillis: CONNECTION_TIMEOUT_MS, types });
  // Without a listener, an idle connection dropped by the server ends the process. The pool already replaces it, and
  // if the database is really down the next query reports it.
  pool.on('error', () => {});

  return new Kysely({ dialect: new PostgresDialect({ pool }) });
};

/** Rejects when the database does not answer. */
export const pingDb = async (db: Db): Promise<void> => {
  await sql`SELECT 1`.execute(db);
};
