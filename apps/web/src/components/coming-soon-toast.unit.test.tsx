// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '../../tests/setup.ts';
import { ComingSoonProvider, useComingSoon } from './coming-soon-toast.tsx';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

function Control() {
  const showComingSoon = useComingSoon();
  return (
    <button type="button" onClick={showComingSoon}>
      Mapa
    </button>
  );
}

const renderControl = () =>
  render(
    <ComingSoonProvider>
      <Control />
    </ComingSoonProvider>,
  );

const region = () => screen.getByRole('status', { name: 'Avisos' });
const tap = () => fireEvent.click(screen.getByRole('button', { name: 'Mapa' }));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

test('FND-06.7 o aviso some em até 4 segundos e é anunciado', async () => {
  renderControl();
  // A live region only announces what enters it after it exists.
  const live = region();
  expect(live.getAttribute('aria-live')).toBe('polite');
  expect(live.textContent).toBe('');

  tap();
  expect(region()).toBe(live);
  expect(live.textContent).toBe('Em breve');

  await wait(2000);
  expect(live.textContent).toBe('Em breve');

  await wait(2000);
  expect(live.textContent).toBe('');
});

test('FND-06.7 outro toque recomeça o tempo e anuncia de novo', async () => {
  renderControl();
  tap();
  const first = region().firstElementChild;

  await wait(2500);
  tap();
  // Screen readers stay quiet when the text does not change, so each tap enters a new element.
  expect(region().firstElementChild).not.toBe(first);

  await wait(2500);
  expect(region().textContent).toBe('Em breve');

  await wait(1500);
  expect(region().textContent).toBe('');
});
