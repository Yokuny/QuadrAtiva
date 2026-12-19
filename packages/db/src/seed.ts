import { createDb, type Db, sql } from './client.ts';

// IBGE code and the center of each town, where its sample courts are placed on the map.
const SAO_MATEUS_DO_SUL = { ibgeCode: 4125605, longitude: -50.3828, latitude: -25.8668 };
const IRATI = { ibgeCode: 4110706, longitude: -50.6493, latitude: -25.4697 };
const UNIAO_DA_VITORIA = { ibgeCode: 4128203, longitude: -51.087, latitude: -26.2286 };

// Fictional courts of the prototype. The ids are fixed: the seed updates the same rows, and the demo can point to them.
const SAMPLE_COURTS = [
  {
    id: 'd08daa7d-1608-452a-a5d8-b9c7bb9fda89',
    city: SAO_MATEUS_DO_SUL,
    name: 'Arena Iguaçu',
    court_type: 'society',
    neighborhood: 'Centro',
    address: 'Rua das Araucárias, 210',
    surface: 'Grama sintética',
    hourly_price_cents: 14000,
    opens_at: '16:00',
    closes_at: '24:00',
    amenities: ['Vestiário', 'Iluminação LED', 'Churrasqueira', 'Estacionamento'],
  },
  {
    id: '40a80398-123e-4659-9cec-d8002c702134',
    city: SAO_MATEUS_DO_SUL,
    name: 'Ginásio Municipal',
    court_type: 'futsal',
    neighborhood: 'Vila Nova',
    address: 'Av. Principal, 1500',
    surface: 'Madeira',
    hourly_price_cents: 9000,
    opens_at: '16:00',
    closes_at: '23:00',
    amenities: ['Coberto', 'Arquibancada', 'Vestiário'],
  },
  {
    id: 'd614d3b1-15c6-4115-b866-186d3a7dacc6',
    city: SAO_MATEUS_DO_SUL,
    name: 'Society do Zé',
    court_type: 'society',
    neighborhood: 'Jardim das Flores',
    address: 'Rua do Mate, 88',
    surface: 'Grama sintética',
    hourly_price_cents: 12000,
    opens_at: '17:00',
    closes_at: '24:00',
    amenities: ['Bar/lanchonete', 'Estacionamento', 'Coletes'],
  },
  {
    id: '60e13c41-975d-4499-80ce-cf923b17076b',
    city: SAO_MATEUS_DO_SUL,
    name: 'Quadra Coberta Beira-Rio',
    court_type: 'futsal',
    neighborhood: 'Beira-Rio',
    address: 'Rua da Balsa, 45',
    surface: 'Taco sintético',
    hourly_price_cents: 10000,
    opens_at: '16:00',
    closes_at: '24:00',
    amenities: ['Coberto', 'Vestiário', 'Bebedouro'],
  },
  {
    id: '9a3d0d5a-ab34-4195-bbcf-1bd48834be97',
    city: SAO_MATEUS_DO_SUL,
    name: 'Society Vila Operária',
    court_type: 'society',
    neighborhood: 'Vila Operária',
    address: 'Rua dos Operários, 320',
    surface: 'Grama sintética',
    hourly_price_cents: 13000,
    opens_at: '16:00',
    closes_at: '24:00',
    amenities: ['Vestiário', 'Iluminação LED'],
  },
  {
    id: '2e551c3f-9beb-4273-8788-09aa1bafc90f',
    city: IRATI,
    name: 'Arena Irati Society',
    court_type: 'society',
    neighborhood: 'Centro',
    address: 'Rua XV, 900',
    surface: 'Grama sintética',
    hourly_price_cents: 15000,
    opens_at: '16:00',
    closes_at: '24:00',
    amenities: ['Vestiário', 'Churrasqueira', 'Estacionamento'],
  },
  {
    id: '6ccf5b71-e3ed-454f-9778-72333128351b',
    city: IRATI,
    name: 'Ginásio Vila São João',
    court_type: 'futsal',
    neighborhood: 'Vila São João',
    address: 'Rua Cel. Pires, 51',
    surface: 'Madeira',
    hourly_price_cents: 9500,
    opens_at: '17:00',
    closes_at: '23:00',
    amenities: ['Coberto', 'Arquibancada'],
  },
  {
    id: '3874c9ea-1f94-4c7c-9560-df09a29f6260',
    city: UNIAO_DA_VITORIA,
    name: 'Quadra do Porto',
    court_type: 'futsal',
    neighborhood: 'São Bernardo',
    address: 'Av. Beira Rio, 700',
    surface: 'Piso vinílico',
    hourly_price_cents: 11000,
    opens_at: '16:00',
    closes_at: '24:00',
    amenities: ['Coberto', 'Vestiário', 'Bar/lanchonete'],
  },
] as const;

/** Writes the 8 sample courts, published. Running it again restores them, and touches no other court. */
export const seed = async (db: Db): Promise<number> =>
  db.transaction().execute(async (trx) => {
    for (const { city, amenities, ...court } of SAMPLE_COURTS) {
      const { id: city_id } = await trx
        .selectFrom('cities')
        .select('id')
        .where('ibge_code', '=', city.ibgeCode)
        .executeTakeFirstOrThrow();
      const row = {
        ...court,
        city_id,
        amenities: [...amenities],
        location: sql<string>`ST_MakePoint(${city.longitude}, ${city.latitude})::geography`,
        status: 'published' as const,
      };
      await trx
        .insertInto('courts')
        .values(row)
        .onConflict((conflict) => conflict.column('id').doUpdateSet(row))
        .execute();
    }
    return SAMPLE_COURTS.length;
  });

// pnpm db:seed
if (import.meta.main) {
  // Only the known environments: a mistyped `production` must not receive fictional courts.
  if (!['development', 'test'].includes(process.env.NODE_ENV ?? '')) {
    throw new Error('Dados de exemplo só entram com NODE_ENV development ou test, nunca em produção.');
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL ausente.');
  await using db = createDb(url);
  console.log(`Quadras de exemplo gravadas: ${await seed(db)}`);
}
