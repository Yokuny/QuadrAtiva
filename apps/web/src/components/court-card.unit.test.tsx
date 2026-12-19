// @vitest-environment jsdom
import type { Court } from '@quadrativa/contracts';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ARENA_IGUACU, GINASIO_MUNICIPAL } from '../../tests/courts.ts';
import '../../tests/setup.ts';
import { CourtCard } from './court-card.tsx';

const card = (court: Court) => {
  render(<CourtCard court={court} onOpen={() => {}} />);
  return screen.getByRole('button', { name: new RegExp(court.name) });
};

test('FND-02.2 o cartão mostra nome, tipo, bairro, piso e R$ 140,00/h', () => {
  card(ARENA_IGUACU);

  for (const text of ['Arena Iguaçu', 'Society', 'Centro', 'Grama sintética', 'R$ 140,00/h']) {
    expect(screen.getByText(text)).toBeTruthy();
  }
});

test('FND-02.3 o cartão não mostra nota nem horários livres', () => {
  const button = card(GINASIO_MUNICIPAL);

  // Nothing is left once the five fields of the spec are taken out, not even in the text for screen readers.
  const rest = ['Ginásio Municipal', 'Futsal', 'Vila Nova', 'Madeira', 'R$ 90,00/h'].reduce(
    (text, field) => text.replace(field, ''),
    button.textContent ?? '',
  );
  expect(rest.trim()).toBe('');
  expect(button.getAttribute('aria-label')).toBeNull();
  expect(screen.queryByRole('img')).toBeNull();
});
