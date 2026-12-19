import { type Db, sql } from '../../../src/client.ts';

export const up = async (db: Db): Promise<void> => {
  await sql`CREATE TABLE notes (id integer PRIMARY KEY, body text NOT NULL)`.execute(db);
  await sql`INSERT INTO notes VALUES (1, 'primeira')`.execute(db);
};
