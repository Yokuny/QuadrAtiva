// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { renderApp } from '../../tests/render-app.tsx';

const TABS = [
  { name: 'Início', path: '/inicio' },
  { name: 'Quadras', path: '/quadras' },
  { name: 'Contratar', path: '/contratar' },
  { name: 'Ranking', path: '/ranking' },
  { name: 'Jogos', path: '/jogos' },
  { name: 'Perfil', path: '/perfil' },
];
const WITHOUT_CONTENT = TABS.filter((tab) => tab.name !== 'Quadras');

const tabs = async () => within(await screen.findByRole('navigation', { name: 'Navegação principal' }));

test('FND-06.1 as seis abas aparecem na ordem da spec', async () => {
  renderApp('/quadras');

  const links = (await tabs()).getAllByRole('link');

  expect(links.map((link) => link.textContent)).toEqual(TABS.map((tab) => tab.name));
  expect(links.map((link) => link.getAttribute('href'))).toEqual(TABS.map((tab) => tab.path));
});

test('FND-06.2 o endereço raiz abre Quadras', async () => {
  const { router } = renderApp('/');

  expect(await screen.findByRole('heading', { level: 1, name: 'Quadras' })).toBeTruthy();
  expect(router.state.location.pathname).toBe('/quadras');
});

test('FND-06.3 as outras cinco abas mostram o nome e "Em breve"', async () => {
  const user = userEvent.setup();
  renderApp('/quadras');

  for (const { name } of WITHOUT_CONTENT) {
    await user.click((await tabs()).getByRole('link', { name }));

    expect(await screen.findByRole('heading', { level: 1, name })).toBeTruthy();
    expect(within(screen.getByRole('main')).getByText('Em breve')).toBeTruthy();
  }
});

test.each(TABS)('FND-06.5 o endereço $path abre a aba $name', async ({ path, name }) => {
  renderApp(path);

  expect(await screen.findByRole('heading', { level: 1, name })).toBeTruthy();
});

test('FND-06.4 a aba atual é destacada e indicada a leitores de tela', async () => {
  const user = userEvent.setup();
  renderApp('/ranking');
  await screen.findByRole('heading', { level: 1, name: 'Ranking' });

  const current = async () =>
    (await tabs()).getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');
  const [ranking, ...others] = await current();
  expect(ranking?.textContent).toBe('Ranking');
  expect(others).toEqual([]);
  const highlighted = async () =>
    (await tabs())
      .getAllByRole('link')
      .filter((link) => link.classList.contains('border-floor') && link.classList.contains('font-bold'))
      .map((link) => link.textContent);
  expect(await highlighted()).toEqual(['Ranking']);

  await user.click((await tabs()).getByRole('link', { name: 'Jogos' }));
  await screen.findByRole('heading', { level: 1, name: 'Jogos' });
  expect((await current()).map((link) => link.textContent)).toEqual(['Jogos']);
  expect(await highlighted()).toEqual(['Jogos']);
});

test('FND-06.8 endereço inexistente mostra "Página não encontrada" e o link para Quadras', async () => {
  const user = userEvent.setup();
  renderApp('/nao-existe');

  expect(await screen.findByText('Página não encontrada')).toBeTruthy();
  await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Ver quadras' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Quadras' })).toBeTruthy();
});
