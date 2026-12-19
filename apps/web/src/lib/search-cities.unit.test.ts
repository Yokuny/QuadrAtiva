import { expect, test } from 'vitest';
import { CITIES, UNIAO_DA_VITORIA } from '../../tests/cities.ts';
import { searchCities } from './search-cities.ts';

const namesFor = (text: string) => searchCities(CITIES, text).map((city) => city.name);

test('FND-01.4 "uniao" encontra União da Vitória', () => {
  expect(searchCities(CITIES, 'uniao')).toEqual([UNIAO_DA_VITORIA]);
});

test.each(['União', 'UNIÃO', 'VITÓRIA', 'da vitoria', '  uniao '])('FND-01.4 "%s" também encontra', (text) => {
  expect(namesFor(text)).toEqual(['União da Vitória']);
});

test('FND-01.4 o texto pode estar em qualquer parte do nome, e a ordem da lista se mantém', () => {
  expect(namesFor('sao')).toEqual(['São Mateus do Sul', 'São João do Triunfo']);
  expect(namesFor('ul')).toEqual(['São Mateus do Sul', 'Paulo Frontin', 'Rio Azul']);
});

test.each(['', '   '])('FND-01.4 sem texto ("%s"), lista todas', (text) => {
  expect(searchCities(CITIES, text)).toEqual(CITIES);
});

test('FND-01.5 texto que nenhum nome contém não encontra nada', () => {
  expect(searchCities(CITIES, 'curitiba')).toEqual([]);
});
