import type { City } from '@quadrativa/contracts';

const city = (index: number, name: string, publishedCourtCount = 0, isPilot = false): City => ({
  id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
  name,
  state: 'PR',
  isPilot,
  publishedCourtCount,
});

export const SAO_MATEUS_DO_SUL = city(1, 'São Mateus do Sul', 5, true);
export const IRATI = city(4, 'Irati', 2);
export const MALLET = city(5, 'Mallet');
export const UNIAO_DA_VITORIA = city(10, 'União da Vitória', 1);

/** The ten cities in the order of the API: the pilot first, then by name. */
export const CITIES: City[] = [
  SAO_MATEUS_DO_SUL,
  city(2, 'Antônio Olinto'),
  city(3, 'Fernandes Pinheiro'),
  IRATI,
  MALLET,
  city(6, 'Paulo Frontin'),
  city(7, 'Rebouças'),
  city(8, 'Rio Azul'),
  city(9, 'São João do Triunfo'),
  UNIAO_DA_VITORIA,
];
