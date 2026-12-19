const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Price of one hour. Intl puts a non-breaking space after "R$"; a common one can be searched for and copied. */
export const formatHourlyPrice = (cents: number): string => `${reais.format(cents / 100).replace('\u00a0', ' ')}/h`;
