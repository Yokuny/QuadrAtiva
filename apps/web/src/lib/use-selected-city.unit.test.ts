// @vitest-environment jsdom
import type { City } from '@quadrativa/contracts';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { CITIES, IRATI, MALLET, SAO_MATEUS_DO_SUL } from '../../tests/cities.ts';
import '../../tests/setup.ts';
import { useSelectedCity } from './use-selected-city.ts';

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
});

/** A new render is what a reload is: nothing in memory, the same storage. */
const open = (cities?: City[]) => renderHook(() => useSelectedCity(cities)).result;
const choose = (id: string) => {
  const selected = open(CITIES);
  act(() => selected.current.selectCity(id));
};

test('FND-01.1 sem cidade salva, vale a cidade piloto em qualquer posição da lista', () => {
  expect(open(CITIES).current.city).toEqual(SAO_MATEUS_DO_SUL);
  expect(open(CITIES.toReversed()).current.city).toEqual(SAO_MATEUS_DO_SUL);
});

test('FND-01.7 a cidade escolhida vale na hora e depois de recarregar', () => {
  const selected = open(CITIES);

  act(() => selected.current.selectCity(IRATI.id));
  expect(selected.current.city).toEqual(IRATI);

  expect(open(CITIES).current.city).toEqual(IRATI);
});

test('FND-01.8 cidade salva que saiu da lista dá lugar à piloto', () => {
  choose(IRATI.id);

  expect(open(CITIES.filter((city) => city !== IRATI)).current.city).toEqual(SAO_MATEUS_DO_SUL);
});

test('FND-01.8 lixo no lugar da cidade salva dá lugar à piloto', () => {
  choose(IRATI.id);
  for (const key of Object.keys(localStorage)) localStorage.setItem(key, '{"id":');

  expect(open(CITIES).current.city).toEqual(SAO_MATEUS_DO_SUL);
});

test('FND-01.1 enquanto a lista não chega, não há cidade', () => {
  expect(open().current.city).toBeUndefined();
});

test('FND-08.1 com o armazenamento bloqueado, a escolha vale até recarregar', () => {
  // With site data blocked, the browser throws when the property itself is read.
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  });

  const selected = open(CITIES);
  expect(selected.current.city).toEqual(SAO_MATEUS_DO_SUL);

  act(() => selected.current.selectCity(MALLET.id));
  expect(selected.current.city).toEqual(MALLET);

  expect(open(CITIES).current.city).toEqual(SAO_MATEUS_DO_SUL);
});
