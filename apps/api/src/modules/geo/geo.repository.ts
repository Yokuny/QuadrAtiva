import { type Db, sql } from '@quadrativa/db';

export const createGeoRepository = (db: Db) => {
  const cities = db.selectFrom('cities').select(['id', 'name', 'state', 'is_pilot as isPilot']);
  return {
    list: () => cities.orderBy('is_pilot', 'desc').orderBy(sql`name COLLATE "pt-BR-x-icu"`).execute(),
    findById: (id: string) => cities.where('id', '=', id).executeTakeFirst(),
  };
};
export type GeoRepository = ReturnType<typeof createGeoRepository>;
