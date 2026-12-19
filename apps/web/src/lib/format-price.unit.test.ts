import { expect, test } from 'vitest';
import { formatHourlyPrice } from './format-price.ts';

test.each([
  [14000, 'R$ 140,00/h'],
  [9050, 'R$ 90,50/h'],
  [1, 'R$ 0,01/h'],
  [123456789, 'R$ 1.234.567,89/h'],
])('FND-02.2 %i centavos aparecem como "%s"', (cents, text) => {
  // Compared as a whole: the space is the one of the keyboard, not the non-breaking one of Intl.
  expect(formatHourlyPrice(cents)).toBe(text);
});
