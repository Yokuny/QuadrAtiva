import type { Db } from '@quadrativa/db';

export const createCourtsRepository = (db: Db) => {
  const published = db.selectFrom('courts').where('status', '=', 'published');
  return {
    /** Only the cities with at least one. */
    countPublishedByCity: () =>
      published
        .select(({ fn }) => ['city_id as cityId', fn.countAll<number>().as('total')])
        .groupBy('city_id')
        .execute(),
  };
};
export type CourtsRepository = ReturnType<typeof createCourtsRepository>;
