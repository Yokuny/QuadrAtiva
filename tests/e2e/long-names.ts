/** A city without sample courts, with names of 80 characters: one of common words and one that has no place to break. */
export const LONG_NAMES = {
  city: 'Rio Azul',
  courts: [
    {
      name: 'Complexo Esportivo e Recreativo da Associação dos Moradores do Bairro Bela Vista',
      court_type: 'society' as const,
      hourly_price_cents: 1234500,
    },
    { name: 'Q'.repeat(80), court_type: 'futsal' as const, hourly_price_cents: 1234500 },
  ],
};
