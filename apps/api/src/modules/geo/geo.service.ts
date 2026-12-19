import type { City as CityWithCount } from '@quadrativa/contracts';
import { ApiError } from '../../http/errors.ts';
import type { GeoRepository } from './geo.repository.ts';

// The count of courts belongs to the module `courts`.
export type City = Omit<CityWithCount, 'publishedCourtCount'>;

export const createGeoService = (repository: GeoRepository) => ({
  /** The pilot city first, the others in alphabetical order. */
  listCities: (): Promise<City[]> => repository.list(),

  getCity: async (id: string): Promise<City> => {
    const city = await repository.findById(id);
    if (!city) throw new ApiError('city_not_found');
    return city;
  },
});
export type GeoService = ReturnType<typeof createGeoService>;
