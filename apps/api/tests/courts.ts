import { type Db, sql } from '@quadrativa/db';

type Court = {
  id?: string;
  name?: string;
  court_type?: 'futsal' | 'society';
  hourly_price_cents?: number;
  status?: 'draft' | 'published' | 'hidden';
};

export const cityId = async (db: Db, name: string): Promise<string> =>
  (await db.selectFrom('cities').select('id').where('name', '=', name).executeTakeFirstOrThrow()).id;

/** Writes published courts in the city, each one with what the test says and a default for the rest. */
export const insertCourts = async (db: Db, city: string, courts: Court[]): Promise<void> => {
  const city_id = await cityId(db, city);
  await db
    .insertInto('courts')
    .values(
      courts.map((court) => ({
        name: 'Quadra',
        court_type: 'futsal' as const,
        hourly_price_cents: 9000,
        status: 'published' as const,
        surface: 'Madeira',
        neighborhood: 'Centro',
        address: 'Rua XV, 1',
        location: sql<string>`ST_MakePoint(-50.38, -25.86)::geography`,
        opens_at: '16:00',
        closes_at: '23:00',
        ...court,
        city_id,
      })),
    )
    .execute();
};

export const deleteCourts = (db: Db) => db.deleteFrom('courts').execute();
