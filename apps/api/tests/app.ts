import { createDb } from '@quadrativa/db';
import { buildApp } from '../src/app.ts';

/** The API over the test database, with its log in memory. Whoever creates it calls `app.close()`. */
export const createTestApp = (databaseUrl = process.env.DATABASE_URL as string) => {
  const db = createDb(databaseUrl);
  const lines: string[] = [];
  const app = buildApp({ db, logStream: { write: (line) => lines.push(line) } });
  app.addHook('onClose', () => db.destroy());
  return { app, db, lines };
};
