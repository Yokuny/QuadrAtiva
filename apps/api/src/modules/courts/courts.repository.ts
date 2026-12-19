import type { CourtType } from '@quadrativa/contracts';
import { type Db, sql } from '@quadrativa/db';

export const createCourtsRepository = (db: Db) => {
  const published = db.selectFrom('courts').where('status', '=', 'published');
  return {
    /** Only the cities with at least one. */
    countPublishedByCity: () =>
      published
        .select(({ fn }) => ['city_id as cityId', fn.countAll<number>().as('total')])
        .groupBy('city_id')
        .execute(),

    listPublished: (cityId: string, type?: CourtType) =>
      published
        .select([
          'id',
          'name',
          'court_type as courtType',
          'neighborhood',
          'surface',
          'hourly_price_cents as hourlyPriceCents',
        ])
        .where('city_id', '=', cityId)
        .$if(type !== undefined, (query) => query.where('court_type', '=', type as CourtType))
        .orderBy(sql`name COLLATE "pt-BR-x-icu"`)
        .orderBy('id')
        .execute(),
  };
};
export type CourtsRepository = ReturnType<typeof createCourtsRepository>;
