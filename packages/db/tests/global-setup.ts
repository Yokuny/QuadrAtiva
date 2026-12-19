import { createDb } from '../src/client.ts';
import { migrate } from '../src/migrate.ts';
import { recreateDatabase, serverUrl, testDatabaseUrl } from './databases.ts';

/** Runs once before the `integration` project. The workers inherit `DATABASE_URL`, already pointing to the test one. */
export const setup = async (): Promise<void> => {
  const url = testDatabaseUrl(serverUrl());
  await recreateDatabase(url);
  await using db = createDb(url);
  await migrate(db);
  process.env.DATABASE_URL = url;
};
