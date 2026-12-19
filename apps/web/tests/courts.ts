import type { Court } from '@quadrativa/contracts';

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
