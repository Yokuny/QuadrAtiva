import fs from 'node:fs/promises';
import path from 'node:path';
import { FileMigrationProvider, Migrator } from 'kysely/migration';
import { createDb, type Db } from './client.ts';

const MIGRATIONS_FOLDER = path.join(import.meta.dirname, 'migrations');

/**
 * Applies what is pending, in file name order and in a single transaction: if one migration fails, the database stays
 * as it was before the command. Returns the names applied.
 */
export const migrate = async (db: Db, folder = MIGRATIONS_FOLDER): Promise<string[]> => {
  const provider = new FileMigrationProvider({
    fs,
    path,
    migrationFolder: folder,
    onFileIgnored: (file, reason) => {
      if (reason === 'NotMigration') throw new Error(`${file} não exporta a função up.`);
    },
  });
  const { error, results = [] } = await new Migrator({ db, provider }).migrateToLatest();
  if (error) {
    const failed = results.find(({ status }) => status === 'Error');
    throw failed ? new Error(`A migração ${failed.migrationName} falhou.`, { cause: error }) : error;
  }
  return results.map(({ migrationName }) => migrationName);
};

// pnpm db:migrate [folder]
if (import.meta.main) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL ausente.');
  await using db = createDb(url);
  const applied = await migrate(db, process.argv[2]);
  console.log(applied.length ? `Migrações aplicadas: ${applied.join(', ')}` : 'Nenhuma migração pendente.');
}
