import type { City } from '@quadrativa/contracts';

/** Splits each accented letter into the letter and its accent, and drops the accent. */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Cities whose name contains the text, no matter the accents or the case. */
export const searchCities = (cities: City[], text: string): City[] => {
  const wanted = normalize(text);
  return cities.filter((city) => normalize(city.name).includes(wanted));
};
