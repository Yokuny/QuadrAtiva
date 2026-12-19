// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { api, failure, never, ok } from '../../tests/api.ts';
import { CITIES, IRATI, SAO_MATEUS_DO_SUL, UNIAO_DA_VITORIA } from '../../tests/cities.ts';
import { ARENA_IRATI, QUADRA_DO_PORTO } from '../../tests/courts.ts';
import { renderApp } from '../../tests/render-app.tsx';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  onlineManager.setOnline(true);
});

const open = () => {
  const user = userEvent.setup();
  return { user, ...renderApp('/quadras') };
};

const topCity = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}`) });
const courtNames = async () => {
  const list = await screen.findByRole('list', { name: 'Quadras' });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.querySelector('button > span > span')?.textContent);
};
const chooseCity = async (user: ReturnType<typeof userEvent.setup>, from: string, to: string) => {
  await user.click(await topCity(from));
  const sheet = within(screen.getByRole('dialog', { name: 'Escolher cidade' }));
  await user.click(await sheet.findByRole('button', { name: new RegExp(to) }));
};
const filter = (name: string) => screen.getByRole('button', { name });

const SAO_MATEUS_COURTS = [
  'Arena Iguaçu',
  'Ginásio Municipal',
  'Quadra Coberta Beira-Rio',
  'Society do Zé',
  'Society Vila Operária',
];

test('FND-01.1 sem cidade salva, o topo mostra São Mateus do Sul', async () => {
  open();

  expect(await topCity('São Mateus do Sul')).toBeTruthy();
});

test('FND-01.6 tocar em uma cidade fecha a escolha e mostra as quadras dela', async () => {
  const { user } = open();

  await chooseCity(user, 'São Mateus do Sul', 'Irati');

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(await topCity('Irati')).toBeTruthy();
  expect(await courtNames()).toEqual(['Arena Irati Society', 'Ginásio Vila São João']);
});

test('FND-01.7 recarregar mantém a última cidade', async () => {
  const { user, unmount } = open();
  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  await chooseCity(user, 'Irati', 'União da Vitória');
  unmount();

  open();

  expect(await topCity('União da Vitória')).toBeTruthy();
  expect(await courtNames()).toEqual(['Quadra do Porto']);
});

test('FND-01.8 cidade salva que não existe volta para São Mateus do Sul', async () => {
  const { user, unmount } = open();
  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  unmount();
  api.cities = () => ok(CITIES.filter((city) => city.id !== IRATI.id));

  open();

  expect(await topCity('São Mateus do Sul')).toBeTruthy();
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});

test('FND-01.8 cidade que deixa de existir com o app aberto volta para São Mateus do Sul', async () => {
  const { user } = open();
  await user.click(await topCity('São Mateus do Sul'));
  const irati = await within(screen.getByRole('dialog')).findByRole('button', { name: /Irati/ });

  const courtsOf = api.courts;
  api.cities = () => ok(CITIES.filter((city) => city.id !== IRATI.id));
  api.courts = (url) => (url.pathname.includes(IRATI.id) ? failure(404, 'city_not_found') : courtsOf(url));
  await user.click(irati);

  expect(await topCity('São Mateus do Sul')).toBeTruthy();
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});

test('FND-01.9 fechar sem escolher mantém a cidade anterior', async () => {
  const { user } = open();
  await chooseCity(user, 'São Mateus do Sul', 'Irati');

  await user.click(await topCity('Irati'));
  await user.type(screen.getByRole('searchbox'), 'mallet');
  await user.click(screen.getByRole('button', { name: 'Fechar' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(await topCity('Irati')).toBeTruthy();
  expect(await courtNames()).toEqual(['Arena Irati Society', 'Ginásio Vila São João']);
});

test('FND-02.1 lista todas as quadras da cidade em ordem alfabética', async () => {
  open();

  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});

test('FND-02.4 Futsal e Society filtram a lista', async () => {
  const { user } = open();
  await courtNames();

  await user.click(filter('Futsal'));
  expect(await courtNames()).toEqual(['Ginásio Municipal', 'Quadra Coberta Beira-Rio']);
  expect(filter('Futsal').getAttribute('aria-pressed')).toBe('true');
  expect(filter('Todas').getAttribute('aria-pressed')).toBe('false');

  await user.click(filter('Society'));
  expect(await courtNames()).toEqual(['Arena Iguaçu', 'Society do Zé', 'Society Vila Operária']);
});

test('FND-02.5 Todas mostra os dois tipos', async () => {
  const { user } = open();
  await courtNames();
  expect(filter('Todas').getAttribute('aria-pressed')).toBe('true');

  await user.click(filter('Futsal'));
  expect(await courtNames()).toHaveLength(2);
  await user.click(filter('Todas'));

  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});

test('FND-02.6 trocar de cidade mantém o filtro', async () => {
  const { user } = open();
  await courtNames();
  await user.click(filter('Futsal'));

  await chooseCity(user, 'São Mateus do Sul', 'Irati');

  expect(await courtNames()).toEqual(['Ginásio Vila São João']);
  expect(filter('Futsal').getAttribute('aria-pressed')).toBe('true');
});

test('FND-02.7 cidade sem quadra mostra o aviso e "Cadastrar minha quadra"', async () => {
  const { user } = open();
  await chooseCity(user, 'São Mateus do Sul', 'Mallet');

  expect(await screen.findByText('Ainda não há quadras cadastradas em Mallet.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Cadastrar minha quadra' })).toBeTruthy();
  expect(screen.queryByRole('list', { name: 'Quadras' })).toBeNull();

  // With a filter, the city still has no court of any type.
  await user.click(filter('Futsal'));
  expect(await screen.findByText('Ainda não há quadras cadastradas em Mallet.')).toBeTruthy();
  expect(screen.queryByText(/Nenhuma quadra de/)).toBeNull();
});

test('FND-02.8 filtro sem resultado mostra "Nenhuma quadra de <tipo> em <cidade>."', async () => {
  const { user } = open();
  await chooseCity(user, 'São Mateus do Sul', 'União da Vitória');
  await courtNames();

  await user.click(filter('Society'));

  expect(await screen.findByText('Nenhuma quadra de society em União da Vitória.')).toBeTruthy();
  expect(screen.queryByText(/Ainda não há quadras/)).toBeNull();
});

test('FND-02.8 a contagem antiga da cidade não muda a mensagem do filtro', async () => {
  // The first court of Irati was published after the app loaded the cities.
  api.cities = () => ok(CITIES.map((city) => (city.id === IRATI.id ? { ...city, publishedCourtCount: 0 } : city)));
  api.courts = ({ searchParams }) => ok(searchParams.get('type') === 'futsal' ? [] : [ARENA_IRATI]);
  const { user } = open();
  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  expect(await courtNames()).toEqual(['Arena Irati Society']);

  await user.click(filter('Futsal'));

  expect(await screen.findByText('Nenhuma quadra de futsal em Irati.')).toBeTruthy();
  expect(screen.queryByText(/Ainda não há quadras/)).toBeNull();
});

test('FND-02.9 mostra carregamento no lugar da lista', async () => {
  let answer = (_response: Response) => {};
  api.courts = () =>
    new Promise((resolve) => {
      answer = resolve;
    });
  open();
  await topCity('São Mateus do Sul');

  expect(await screen.findByText('Carregando quadras…')).toBeTruthy();
  expect(screen.queryByRole('list', { name: 'Quadras' })).toBeNull();

  answer(ok([QUADRA_DO_PORTO]));
  expect(await courtNames()).toEqual(['Quadra do Porto']);
  expect(screen.queryByText('Carregando quadras…')).toBeNull();
});

test('FND-02.10 falha ou 10 segundos sem resposta mostram o erro e "Tentar de novo"', async () => {
  const courtRequests = vi.fn(() => failure(500, 'internal_error'));
  api.courts = courtRequests;
  const { unmount } = open();
  expect(await screen.findByText('Não foi possível carregar as quadras.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  unmount();

  vi.useFakeTimers();
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  // The failed one is not asked again by itself.
  await wait(60_000);
  expect(courtRequests).toHaveBeenCalledTimes(1);

  const silent = vi.fn(never);
  api.courts = silent;
  open();
  for (let turn = 0; turn < 20 && silent.mock.calls.length === 0; turn++) await wait(1);
  expect(silent).toHaveBeenCalledTimes(1);
  await wait(9_900);
  expect(screen.getByText('Carregando quadras…')).toBeTruthy();
  expect(screen.queryByText('Não foi possível carregar as quadras.')).toBeNull();

  await wait(200);
  expect(screen.getByText('Não foi possível carregar as quadras.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  expect(screen.queryByText('Carregando quadras…')).toBeNull();

  await wait(60_000);
  expect(silent).toHaveBeenCalledTimes(1);
});

test('FND-02.10 a falha ao voltar para uma lista já vista mostra o erro, não a lista antiga', async () => {
  const working = api.courts;
  const { user } = open();
  await courtNames();
  await user.click(filter('Futsal'));
  await courtNames();
  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  await courtNames();

  api.courts = () => failure(500, 'internal_error');
  await chooseCity(user, 'Irati', 'São Mateus do Sul');
  expect(await screen.findByText('Não foi possível carregar as quadras.')).toBeTruthy();
  expect(screen.queryByRole('list', { name: 'Quadras' })).toBeNull();
  await user.click(filter('Todas'));
  expect(await screen.findByText('Não foi possível carregar as quadras.')).toBeTruthy();
  expect(screen.queryByRole('list', { name: 'Quadras' })).toBeNull();

  let answer = (_response: Response) => {};
  api.courts = () =>
    new Promise((resolve) => {
      answer = resolve;
    });
  await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  expect(screen.getByText('Carregando quadras…')).toBeTruthy();
  await act(async () => answer(await working(new URL(`http://api.test/cities/${SAO_MATEUS_DO_SUL.id}/courts`))));
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});

test('FND-02.10 sem conexão mostra o erro, não um carregamento sem fim', async () => {
  const { user } = open();
  await courtNames();
  onlineManager.setOnline(false);
  api.courts = () => Promise.reject(new TypeError('Failed to fetch'));

  await chooseCity(user, 'São Mateus do Sul', 'Irati');

  expect(await screen.findByText('Não foi possível carregar as quadras.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
});

test('FND-02.11 Tentar de novo repete a consulta', async () => {
  const working = api.courts;
  api.courts = () => failure(500, 'internal_error');
  const { user } = open();
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' });

  api.courts = working;
  await user.click(retry);

  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
  expect(screen.queryByText('Não foi possível carregar as quadras.')).toBeNull();
});

test('FND-02.12 resposta atrasada da cidade anterior não aparece', async () => {
  const { user } = open();
  await courtNames();
  // A server that answers when the test says so, and a fetch that goes on after the query is cancelled.
  const asked = new Map<string | undefined, { signal?: AbortSignal | null; answer: (response: Response) => void }>();
  vi.stubGlobal('fetch', (input: string, init?: RequestInit) => {
    const cityId = new URL(input).pathname.split('/')[2];
    return new Promise<Response>((answer) => asked.set(cityId, { signal: init?.signal, answer }));
  });

  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  await chooseCity(user, 'Irati', 'União da Vitória');
  expect(asked.get(IRATI.id)?.signal?.aborted).toBe(true);
  expect(asked.get(UNIAO_DA_VITORIA.id)?.signal?.aborted).toBe(false);

  await act(async () => asked.get(UNIAO_DA_VITORIA.id)?.answer(ok([QUADRA_DO_PORTO])));
  expect(await courtNames()).toEqual(['Quadra do Porto']);

  await act(async () => asked.get(IRATI.id)?.answer(ok([ARENA_IRATI])));
  expect(await courtNames()).toEqual(['Quadra do Porto']);
  expect(screen.queryByText('Arena Irati Society')).toBeNull();
  expect(await topCity('União da Vitória')).toBeTruthy();
});

test('FND-02.12 a resposta atrasada que chega primeiro também não aparece', async () => {
  let answerIrati = (_response: Response) => {};
  const { user } = open();
  await courtNames();
  api.courts = (url) => {
    if (!url.pathname.includes(IRATI.id)) return never(url);
    return new Promise((resolve) => {
      answerIrati = resolve;
    });
  };

  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  await chooseCity(user, 'Irati', 'União da Vitória');
  await act(async () => answerIrati(ok([ARENA_IRATI])));

  expect(screen.getByText('Carregando quadras…')).toBeTruthy();
  expect(screen.queryByText('Arena Irati Society')).toBeNull();
});

test('FND-06.6 os seis controles sem função avisam "Em breve" e mantêm a tela', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const { router } = open();
  await courtNames();
  const notice = screen.getByRole('status', { name: 'Avisos' });

  const warns = async (name: string | RegExp) => {
    expect(notice.textContent).toBe('');
    fireEvent.click(await screen.findByRole('button', { name }));
    expect(notice.textContent).toBe('Em breve');
    expect(router.state.location.pathname).toBe('/quadras');
    expect(screen.getByRole('heading', { level: 1, name: 'Quadras' })).toBeTruthy();
    await act(() => vi.advanceTimersByTimeAsync(4000));
  };

  await warns('Notificações');
  await warns('Mandar sugestão');
  await warns('Mapa');
  await warns(/^Arena Iguaçu/);
  await warns('Tem uma quadra? Cadastre grátis');
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);

  fireEvent.click(await topCity('São Mateus do Sul'));
  fireEvent.click(await within(screen.getByRole('dialog')).findByRole('button', { name: /Mallet/ }));
  await warns('Cadastrar minha quadra');
  expect(screen.getByText('Ainda não há quadras cadastradas em Mallet.')).toBeTruthy();
});

test('FND-08.1 armazenamento bloqueado mantém São Mateus do Sul', async () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  });
  const { user, unmount } = open();
  expect(await topCity('São Mateus do Sul')).toBeTruthy();
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);

  await chooseCity(user, 'São Mateus do Sul', 'Irati');
  expect(await courtNames()).toEqual(['Arena Irati Society', 'Ginásio Vila São João']);
  unmount();

  open();
  expect(await topCity('São Mateus do Sul')).toBeTruthy();
});

test('FND-08.2 falha nas cidades mostra o erro e "Tentar de novo"', async () => {
  const working = api.cities;
  api.cities = () => failure(500, 'internal_error');
  const { user } = open();

  expect(await screen.findByText('Não foi possível carregar as cidades.')).toBeTruthy();
  expect(screen.queryByText('Carregando quadras…')).toBeNull();

  api.cities = working;
  await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

  expect(await topCity('São Mateus do Sul')).toBeTruthy();
  expect(await courtNames()).toEqual(SAO_MATEUS_COURTS);
});
