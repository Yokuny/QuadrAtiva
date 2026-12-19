// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, test } from 'vitest';
import { api, failure, never, ok } from '../../tests/api.ts';
import { CITIES, IRATI, SAO_MATEUS_DO_SUL } from '../../tests/cities.ts';
import '../../tests/setup.ts';
import { createQueryClient } from '../query/query-client.ts';
import { CitySheet } from './city-sheet.tsx';

/** The smallest screen with the sheet: the chosen city opens it. */
function Screen() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | undefined>(SAO_MATEUS_DO_SUL.id);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Cidade: {CITIES.find((city) => city.id === selectedId)?.name}
      </button>
      {open && <CitySheet selectedId={selectedId} onSelect={setSelectedId} onClose={() => setOpen(false)} />}
    </>
  );
}

const openSheet = async () => {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createQueryClient()}>
      <Screen />
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole('button', { name: 'Cidade: São Mateus do Sul' }));
  return { user, sheet: within(screen.getByRole('dialog', { name: 'Escolher cidade' })) };
};
type Sheet = Awaited<ReturnType<typeof openSheet>>['sheet'];

const namesIn = (sheet: Sheet) =>
  sheet
    .queryAllByRole('listitem')
    .map((item) => CITIES.find((city) => item.textContent?.startsWith(city.name))?.name ?? item.textContent);

test('FND-01.2 a escolha lista 10 cidades, piloto primeiro e demais em ordem alfabética', async () => {
  const { sheet } = await openSheet();

  await sheet.findByRole('list');

  expect(namesIn(sheet)).toEqual([
    'São Mateus do Sul',
    'Antônio Olinto',
    'Fernandes Pinheiro',
    'Irati',
    'Mallet',
    'Paulo Frontin',
    'Rebouças',
    'Rio Azul',
    'São João do Triunfo',
    'União da Vitória',
  ]);
});

test('FND-01.3 cada cidade mostra a contagem ou "Nenhuma quadra cadastrada ainda"', async () => {
  const { sheet } = await openSheet();
  await sheet.findByRole('list');

  const textOf = (name: string) => sheet.getByRole('button', { name: new RegExp(name) }).textContent;

  expect(textOf('São Mateus do Sul')).toBe('São Mateus do Sul5 quadras');
  expect(textOf('União da Vitória')).toBe('União da Vitória1 quadra');
  expect(textOf('Irati')).toBe('Irati2 quadras');
  expect(sheet.getAllByText('Nenhuma quadra cadastrada ainda')).toHaveLength(7);
  expect(textOf('Mallet')).toBe('MalletNenhuma quadra cadastrada ainda');
});

test('FND-01.4 digitar na busca lista só as cidades que contêm o texto', async () => {
  const { user, sheet } = await openSheet();
  await sheet.findByRole('list');

  await user.type(sheet.getByRole('searchbox', { name: 'Buscar cidade' }), 'uniao');
  expect(namesIn(sheet)).toEqual(['União da Vitória']);

  await user.clear(sheet.getByRole('searchbox'));
  expect(namesIn(sheet)).toHaveLength(10);
});

test('FND-01.5 busca sem resultado mostra "Nenhuma cidade encontrada."', async () => {
  const { user, sheet } = await openSheet();
  await sheet.findByRole('list');
  expect(sheet.queryByText('Nenhuma cidade encontrada.')).toBeNull();

  await user.type(sheet.getByRole('searchbox'), 'curitiba');

  expect(sheet.getByText('Nenhuma cidade encontrada.')).toBeTruthy();
  expect(namesIn(sheet)).toEqual([]);
});

test('FND-01.6 tocar em uma cidade fecha a folha e troca a cidade', async () => {
  const { user, sheet } = await openSheet();
  const current = await sheet.findByRole('button', { pressed: true });
  expect(current.textContent).toContain('São Mateus do Sul');

  await user.click(sheet.getByRole('button', { name: /Irati/ }));

  expect(screen.queryByRole('dialog')).toBeNull();
  const opener = screen.getByRole('button', { name: `Cidade: ${IRATI.name}` });

  await user.click(opener);
  expect((await screen.findByRole('button', { pressed: true })).textContent).toContain('Irati');
});

test.each([
  ['no botão Fechar', () => fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))],
  ['com Esc', () => screen.getByRole<HTMLDialogElement>('dialog').close()],
  ['tocando fora da folha', () => fireEvent.click(screen.getByRole('dialog'))],
])('FND-01.9 fechar %s mantém a cidade e deixa abrir de novo', async (_how, close) => {
  const { user, sheet } = await openSheet();
  await sheet.findByRole('list');

  close();

  const opener = await screen.findByRole('button', { name: 'Cidade: São Mateus do Sul' });
  expect(screen.queryByRole('dialog')).toBeNull();
  await user.click(opener);
  expect(screen.getByRole('dialog', { name: 'Escolher cidade' })).toBeTruthy();
});

test('FND-01.9 tocar dentro da folha, fora das cidades, não a fecha', async () => {
  const { user, sheet } = await openSheet();

  await user.click(sheet.getByRole('heading', { name: 'Escolher cidade' }));

  expect(screen.getByRole('dialog')).toBeTruthy();
});

test('FND-08.2 a folha mostra a falha das cidades, e "Tentar de novo" consulta outra vez', async () => {
  api.cities = () => failure(500, 'internal_error');
  const { user, sheet } = await openSheet();

  expect(await sheet.findByText('Não foi possível carregar as cidades.')).toBeTruthy();

  api.cities = () => ok(CITIES);
  await user.click(sheet.getByRole('button', { name: 'Tentar de novo' }));

  await sheet.findByRole('list');
  expect(namesIn(sheet)).toHaveLength(10);
  expect(sheet.queryByText('Não foi possível carregar as cidades.')).toBeNull();
});

test('FND-08.2 lista de cidades vazia é falha', async () => {
  api.cities = () => ok([]);
  const { sheet } = await openSheet();

  expect(await sheet.findByText('Não foi possível carregar as cidades.')).toBeTruthy();
});

test('FND-08.2 enquanto as cidades carregam, a folha avisa e não mostra falha', async () => {
  api.cities = never;
  const { sheet } = await openSheet();

  expect(sheet.getByText('Carregando cidades…')).toBeTruthy();
  expect(sheet.queryByRole('alert')).toBeNull();
});
