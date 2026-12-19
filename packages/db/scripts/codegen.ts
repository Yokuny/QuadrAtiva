import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { createDb } from '../src/client.ts';
import { migrate } from '../src/migrate.ts';
import { createThrowawayDatabase } from '../tests/databases.ts';

// pnpm db:codegen writes src/generated.ts; pnpm db:codegen --verify fails when it differs from the migrations.
// The types come from a database created here, so neither depends on how up to date the development one is.
const database = await createThrowawayDatabase();
try {
  await using db = createDb(database.url);
  await migrate(db);

  const { status } = spawnSync(
    'kysely-codegen',
    [
      '--dialect=postgres',
      '--url=env(DATABASE_URL)',
      '--out-file=src/generated.ts',
      // What belongs to PostGIS and to the Migrator is not ours to query.
      '--exclude-pattern={spatial_ref_sys,geography_columns,geometry_columns,kysely_*}',
      // `createDb` parses bigint into a number.
      '--type-mapping={"int8":"number"}',
      ...process.argv.slice(2),
    ],
    {
      cwd: path.join(import.meta.dirname, '..'),
      env: { ...process.env, DATABASE_URL: database.url },
      stdio: 'inherit',
    },
  );
  process.exitCode = status ?? 1;
} finally {
  await database.drop();
}
