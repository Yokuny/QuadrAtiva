import type { City } from '@quadrativa/contracts';
import { useQuery } from '@tanstack/react-query';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { searchCities } from '../lib/search-cities.ts';
import { citiesQuery } from '../query/cities.ts';
import { Icon } from './icon.tsx';
import { LoadError } from './load-error.tsx';
import { Loading } from './loading.tsx';

type CitySheetProps = {
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  /** The sheet is closed, chosen or not: take it out of the screen. */
  onClose: () => void;
};

/** Opens as soon as it enters the screen. */
export function CitySheet({ selectedId, onSelect, onClose }: CitySheetProps) {
  const cities = useQuery(citiesQuery());
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Every way out goes through the dialog, which gives the focus back to the control that opened it.
  const close = () => dialogRef.current?.close();
  const closeOnBackdrop = (event: MouseEvent) => {
    // The content covers the whole dialog, so a click on the dialog itself is a click on its backdrop.
    if (event.target === event.currentTarget) close();
  };
  const select = (id: string) => {
    onSelect(id);
    close();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard closes a modal dialog with Esc, which is native.
    <dialog
      ref={dialogRef}
      aria-labelledby="city-sheet-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-0 mt-auto h-[85dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-2xl bg-page text-ink backdrop:bg-ink/60 motion-safe:animate-sheet sm:m-auto sm:h-[min(44rem,85dvh)] sm:max-w-lg sm:rounded-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 pt-3 pr-2 pl-4">
          <h2 id="city-sheet-title" className="font-extrabold text-2xl font-stretch-expanded">
            Escolher cidade
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={close}
            className="grid size-12 place-items-center rounded-lg hover:bg-edge"
          >
            <Icon name="close" />
          </button>
        </div>
        {cities.data ? (
          <CityList cities={cities.data} selectedId={selectedId} onSelect={select} />
        ) : (
          <div className="px-4 py-4">
            {cities.isError ? (
              <LoadError message="Não foi possível carregar as cidades." onRetry={() => cities.refetch()} />
            ) : (
              <Loading label="Carregando cidades…" />
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

type CityListProps = { cities: City[]; selectedId: string | undefined; onSelect: (id: string) => void };

function CityList({ cities, selectedId, onSelect }: CityListProps) {
  const [text, setText] = useState('');
  const found = searchCities(cities, text);

  return (
    <>
      <div className="relative mx-4 mt-2 mb-3">
        <Icon name="search" className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-muted" />
        <input
          type="search"
          aria-label="Buscar cidade"
          placeholder="Buscar cidade"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="h-12 w-full rounded-lg border border-muted bg-surface pr-3 pl-11 placeholder:text-muted"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {/* In the page before the message, so that it is announced. */}
        <p role="status" className="text-muted">
          {found.length === 0 && 'Nenhuma cidade encontrada.'}
        </p>
        {found.length > 0 && (
          <ul className="divide-y divide-edge rounded-lg bg-surface">
            {found.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  aria-pressed={city.id === selectedId}
                  onClick={() => onSelect(city.id)}
                  className="group flex min-h-16 w-full items-center justify-between gap-3 rounded-lg px-4 py-2 text-left hover:bg-page focus-visible:-outline-offset-3"
                >
                  <span>
                    <span className="block font-semibold group-aria-pressed:font-extrabold group-aria-pressed:text-floor">
                      {city.name}
                    </span>
                    <span className="block text-muted text-sm">{courtCount(city.publishedCourtCount)}</span>
                  </span>
                  <Icon name="check" className="size-6 text-floor opacity-0 group-aria-pressed:opacity-100" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

const courtCount = (count: number) => {
  if (count === 0) return 'Nenhuma quadra cadastrada ainda';
  return count === 1 ? '1 quadra' : `${count} quadras`;
};
