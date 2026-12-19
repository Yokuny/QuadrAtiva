import { insertCourts } from '../../apps/api/tests/courts.ts';
import { createDb } from '../../packages/db/src/client.ts';
import { migrate } from '../../packages/db/src/migrate.ts';
import { seed } from '../../packages/db/src/seed.ts';
import { recreateDatabase, serverUrl, testDatabaseUrl } from '../../packages/db/tests/databases.ts';
import { LONG_NAMES } from './long-names.ts';

// The real API over a database of its own, recreated on each run: neither the development one nor the one of the
// integration tests, which run at the same time in the gate.
const url = new URL(testDatabaseUrl(serverUrl()));
url.pathname += '_e2e';

await recreateDatabase(url.href);
{
  await using db = createDb(url.href);
  await migrate(db);
  await seed(db);
  await insertCourts(db, LONG_NAMES.city, LONG_NAMES.courts);
}

process.env.DATABASE_URL = url.href;
await import('../../apps/api/src/server.ts');
