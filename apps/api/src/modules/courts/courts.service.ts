import type { City, Court, CourtType } from '@quadrativa/contracts';
import type { GeoService } from '../geo/geo.service.ts';
import type { CourtsRepository } from './courts.repository.ts';

export const createCourtsService = (repository: CourtsRepository, geo: GeoService) => ({
  /** In the order of `geo`. The count has only the published courts. */
  listCitiesWithCourtCount: async (): Promise<City[]> => {
    const [cities, counts] = await Promise.all([geo.listCities(), repository.countPublishedByCity()]);
    const totals = new Map(counts.map(({ cityId, total }) => [cityId, total]));
    return cities.map((city) => ({ ...city, publishedCourtCount: totals.get(city.id) ?? 0 }));
  },

  /** The published courts in alphabetical order. A city that does not exist is `city_not_found`. */
  listByCity: async (cityId: string, type?: CourtType): Promise<Court[]> => {
    const city = await geo.getCity(cityId);
    return repository.listPublished(city.id, type);
  },
});
export type CourtsService = ReturnType<typeof createCourtsService>;
