import type { City, CourtType } from '@quadrativa/contracts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { CitySheet } from '../components/city-sheet.tsx';
import { useComingSoon } from '../components/coming-soon-toast.tsx';
import { CourtCard } from '../components/court-card.tsx';
import { EmptyState } from '../components/empty-state.tsx';
import { FloorHeader } from '../components/floor-header.tsx';
import { Icon, type IconName } from '../components/icon.tsx';
import { LoadError } from '../components/load-error.tsx';
import { Loading } from '../components/loading.tsx';
import { ScreenTitle } from '../components/screen-title.tsx';
import { COURT_TYPE_LABELS } from '../lib/court-type-labels.ts';
import { RequestError } from '../lib/request.ts';
import { useSelectedCity } from '../lib/use-selected-city.ts';
import { citiesQuery } from '../query/cities.ts';
import { courtsQuery } from '../query/courts.ts';

export const Route = createFileRoute('/quadras')({ component: CourtsScreen });

function CourtsScreen() {
  const showComingSoon = useComingSoon();
  const cities = useQuery(citiesQuery());
  const { city, selectCity } = useSelectedCity(cities.data);
  const [choosingCity, setChoosingCity] = useState(false);
  const [type, setType] = useState<CourtType>();
  const citiesFailed = cities.isError && !cities.data;

  return (
    <>
      <FloorHeader>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setChoosingCity(true)}
            className="-ml-2 flex min-h-12 min-w-0 items-center gap-2 rounded-lg px-2 text-left font-bold text-lg leading-tight hover:bg-ink/30"
          >
            <Icon name="pin" className="size-5 text-line-yellow" />
            <span className="min-w-0 wrap-anywhere">
              {city?.name ?? (citiesFailed ? 'Escolher cidade' : 'Carregando cidade…')}
            </span>
            {city && <span className="sr-only">Trocar cidade</span>}
            <Icon name="chevron" className="size-5" />
          </button>
          <div className="-mr-2 flex shrink-0">
            <HeaderButton icon="suggestion" label="Mandar sugestão" onClick={showComingSoon} />
            <HeaderButton icon="bell" label="Notificações" onClick={showComingSoon} />
          </div>
        </div>
        <ScreenTitle>Quadras</ScreenTitle>
      </FloorHeader>

      <main className="mx-auto max-w-5xl px-4 py-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <TypeFilter selected={type} onSelect={setType} />
          <button
            type="button"
            onClick={showComingSoon}
            className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-semibold hover:bg-edge"
          >
            <Icon name="map" className="size-5" />
            Mapa
          </button>
        </div>
        {city && <CourtList city={city} type={type} />}
        {!city && citiesFailed && (
          <LoadError message="Não foi possível carregar as cidades." onRetry={() => cities.refetch()} />
        )}
        {!city && !citiesFailed && <Loading label="Carregando quadras…" />}
      </main>

      {choosingCity && <CitySheet selectedId={city?.id} onSelect={selectCity} onClose={() => setChoosingCity(false)} />}
    </>
  );
}

function HeaderButton({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 place-items-center rounded-lg hover:bg-ink/30"
    >
      <Icon name={icon} />
    </button>
  );
}

type TypeFilterProps = { selected: CourtType | undefined; onSelect: (type: CourtType | undefined) => void };

const TYPE_OPTIONS = [
  { type: undefined, label: 'Todas' },
  { type: 'futsal', label: COURT_TYPE_LABELS.futsal },
  { type: 'society', label: COURT_TYPE_LABELS.society },
] as const;

function TypeFilter({ selected, onSelect }: TypeFilterProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields, and these are toggle buttons.
    <div role="group" aria-label="Tipo de quadra" className="flex flex-wrap gap-1.5">
      {TYPE_OPTIONS.map(({ type, label }) => (
        <button
          key={label}
          type="button"
          aria-pressed={type === selected}
          onClick={() => onSelect(type)}
          className="min-h-11 rounded-full border border-muted bg-surface px-3 font-semibold text-[0.9375rem] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function CourtList({ city, type }: { city: City; type: CourtType | undefined }) {
  const showComingSoon = useComingSoon();
  const queryClient = useQueryClient();
  const courts = useQuery(courtsQuery(city.id, type));
  // An empty answer to a filter does not say whether the city has courts of the other type; this one does.
  const filterIsEmpty = type !== undefined && courts.isSuccess && courts.data.length === 0;
  const allCourts = useQuery({ ...courtsQuery(city.id, undefined), enabled: filterIsEmpty });
  const shown = filterIsEmpty ? allCourts : courts;
  const cityIsGone = shown.error instanceof RequestError && shown.error.code === 'city_not_found';

  // The list of cities on the screen is old. The new one comes without this city, and the app goes back to the pilot.
  useEffect(() => {
    if (cityIsGone) queryClient.invalidateQueries({ queryKey: citiesQuery().queryKey });
  }, [cityIsGone, queryClient]);

  // A list seen before stays in memory, and it is not shown as current when the new answer fails.
  if (!courts.data || !shown.data || shown.isError) {
    return shown.isError && !shown.isFetching ? (
      <LoadError message="Não foi possível carregar as quadras." onRetry={() => shown.refetch()} />
    ) : (
      <Loading label="Carregando quadras…" />
    );
  }

  if (shown.data.length === 0) {
    return (
      <EmptyState message={`Ainda não há quadras cadastradas em ${city.name}.`}>
        <button
          type="button"
          onClick={showComingSoon}
          className="mt-4 min-h-12 rounded-lg bg-floor px-5 font-bold text-white hover:bg-ink"
        >
          Cadastrar minha quadra
        </button>
      </EmptyState>
    );
  }

  return (
    <>
      {filterIsEmpty ? (
        <EmptyState message={`Nenhuma quadra de ${COURT_TYPE_LABELS[type].toLowerCase()} em ${city.name}.`} />
      ) : (
        <ul aria-label="Quadras" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courts.data.map((court) => (
            <li key={court.id} className="flex min-w-0">
              <CourtCard court={court} onOpen={showComingSoon} />
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={showComingSoon}
        className="-mx-2 mt-5 flex min-h-14 items-center gap-3 rounded-lg px-2 text-left font-bold text-floor hover:bg-edge sm:pr-4"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-line-yellow text-ink">
          <Icon name="plus" className="size-5" />
        </span>
        Tem uma quadra? Cadastre grátis
      </button>
    </>
  );
}
