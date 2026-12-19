import { type Db, sql } from '../../../src/client.ts';

export const up = async (db: Db): Promise<void> => {
  await sql`CREATE TABLE half_done (id integer PRIMARY KEY)`.execute(db);
  await sql`UPDATE notes SET body = 'alterada'`.execute(db);
  await sql`SELECT 1 / 0`.execute(db);
};
