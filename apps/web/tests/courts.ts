import type { Court } from '@quadrativa/contracts';
import { IRATI, SAO_MATEUS_DO_SUL, UNIAO_DA_VITORIA } from './cities.ts';

const court = (index: number, fields: Omit<Court, 'id'>): Court => ({
  id: `00000000-0000-4000-9000-${String(index).padStart(12, '0')}`,
  ...fields,
});

export const ARENA_IGUACU = court(1, {
  name: 'Arena Iguaçu',
  courtType: 'society',
  neighborhood: 'Centro',
  surface: 'Grama sintética',
  hourlyPriceCents: 14000,
});
export const GINASIO_MUNICIPAL = court(2, {
  name: 'Ginásio Municipal',
  courtType: 'futsal',
  neighborhood: 'Vila Nova',
  surface: 'Madeira',
  hourlyPriceCents: 9000,
});
const QUADRA_BEIRA_RIO = court(3, {
  name: 'Quadra Coberta Beira-Rio',
  courtType: 'futsal',
  neighborhood: 'Beira-Rio',
  surface: 'Taco sintético',
  hourlyPriceCents: 10000,
});
const SOCIETY_DO_ZE = court(4, {
  name: 'Society do Zé',
  courtType: 'society',
  neighborhood: 'Jardim das Flores',
  surface: 'Grama sintética',
  hourlyPriceCents: 12000,
});
const SOCIETY_VILA_OPERARIA = court(5, {
  name: 'Society Vila Operária',
  courtType: 'society',
  neighborhood: 'Vila Operária',
  surface: 'Grama sintética',
  hourlyPriceCents: 13000,
});
export const ARENA_IRATI = court(6, {
  name: 'Arena Irati Society',
  courtType: 'society',
  neighborhood: 'Centro',
  surface: 'Grama sintética',
  hourlyPriceCents: 15000,
});
const GINASIO_SAO_JOAO = court(7, {
  name: 'Ginásio Vila São João',
  courtType: 'futsal',
  neighborhood: 'Vila São João',
  surface: 'Madeira',
  hourlyPriceCents: 9500,
});
export const QUADRA_DO_PORTO = court(8, {
  name: 'Quadra do Porto',
  courtType: 'futsal',
  neighborhood: 'São Bernardo',
  surface: 'Piso vinílico',
  hourlyPriceCents: 11000,
});

/** The published courts of each city, in the order of the API: by name. A city that is not here has none. */
export const COURTS: Record<string, Court[]> = {
  [SAO_MATEUS_DO_SUL.id]: [ARENA_IGUACU, GINASIO_MUNICIPAL, QUADRA_BEIRA_RIO, SOCIETY_DO_ZE, SOCIETY_VILA_OPERARIA],
  [IRATI.id]: [ARENA_IRATI, GINASIO_SAO_JOAO],
  [UNIAO_DA_VITORIA.id]: [QUADRA_DO_PORTO],
};
