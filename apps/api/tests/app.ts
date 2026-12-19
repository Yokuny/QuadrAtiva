import { createDb } from '@quadrativa/db';
import { buildApp } from '../src/app.ts';

export const ALLOWED_ORIGIN = 'http://localhost:15273';

/** The API over the test database, with its log in memory. Whoever creates it calls `app.close()`. */
export const createTestApp = (databaseUrl = process.env.DATABASE_URL as string) => {
  const db = createDb(databaseUrl);
  const lines: string[] = [];
  const app = buildApp({
    db,
    corsOrigins: [ALLOWED_ORIGIN, 'https://app.example.com'],
    logStream: { write: (line) => lines.push(line) },
  });
  app.addHook('onClose', () => db.destroy());
  return { app, db, lines };
};

/** A test database URL that nothing answers. */
export const deadDatabaseUrl = (port = 1): string => {
  const url = new URL(process.env.DATABASE_URL as string);
  url.hostname = '127.0.0.1';
  url.port = String(port);
  return url.href;
};
