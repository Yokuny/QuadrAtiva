import { afterAll, expect, test } from 'vitest';
import { createDb, sql } from '../src/client.ts';

// The shared test database is created empty and migrated before the run.
const db = createDb(process.env.DATABASE_URL as string);
afterAll(() => db.destroy());

test('FND-04.1 a migração cria o PostGIS e as 10 cidades do Paraná', async () => {
  const extension = await sql`SELECT extname FROM pg_extension WHERE extname = 'postgis'`.execute(db);
  expect(extension.rows).toHaveLength(1);

  const { rows } = await sql`SELECT ibge_code, name, state, timezone FROM cities ORDER BY ibge_code`.execute(db);
  const inParana = (ibge_code: number, name: string) => ({
    ibge_code,
    name,
    state: 'PR',
    timezone: 'America/Sao_Paulo',
  });
  expect(rows).toEqual([
    inParana(4101309, 'Antônio Olinto'),
    inParana(4107736, 'Fernandes Pinheiro'),
    inParana(4110706, 'Irati'),
    inParana(4113908, 'Mallet'),
    inParana(4118709, 'Paulo Frontin'),
    inParana(4121505, 'Rebouças'),
    inParana(4122008, 'Rio Azul'),
    inParana(4125100, 'São João do Triunfo'),
    inParana(4125605, 'São Mateus do Sul'),
    inParana(4128203, 'União da Vitória'),
  ]);
});

test('FND-04.1 só São Mateus do Sul é a cidade piloto', async () => {
  const { rows } = await sql`SELECT name FROM cities WHERE is_pilot`.execute(db);
  expect(rows).toEqual([{ name: 'São Mateus do Sul' }]);
});
