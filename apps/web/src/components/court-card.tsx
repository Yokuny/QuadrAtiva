import type { Court, CourtType } from '@quadrativa/contracts';
import { COURT_TYPE_LABELS } from '../lib/court-type-labels.ts';
import { formatHourlyPrice } from '../lib/format-price.ts';

/** Only spans inside: the whole card is one button. */
export function CourtCard({ court, onOpen }: { court: Court; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full overflow-hidden rounded-lg bg-surface text-left ring-edge ring-1 hover:ring-2 hover:ring-floor"
    >
      <CourtPlan type={court.courtType} />
      <span className="flex min-w-0 flex-1 flex-col px-4 py-3">
        <span className="font-bold text-xl leading-tight wrap-anywhere">{court.name}</span>
        <span className="mt-1 text-muted text-sm wrap-anywhere">{court.neighborhood}</span>
        <span className="text-muted text-sm wrap-anywhere">{court.surface}</span>
        <span className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
          <span className={`font-bold text-sm ${court.courtType === 'futsal' ? 'text-wood' : 'text-grass'}`}>
            {COURT_TYPE_LABELS[court.courtType]}
          </span>
          <span className="whitespace-nowrap font-extrabold text-lg tabular-nums">
            {formatHourlyPrice(court.hourlyPriceCents)}
          </span>
        </span>
      </span>
    </button>
  );
}

const FLOORS: Record<CourtType, string> = {
  futsal: 'bg-[repeating-linear-gradient(90deg,#d39a50_0_9px,#b97f38_9px_10px)]',
  society: 'bg-[repeating-linear-gradient(#2a7a4b_0_16px,#35905a_16px_32px)]',
};

/** The court seen from above, on the floor of its type: the boards of futsal or the mown grass of society. */
function CourtPlan({ type }: { type: CourtType }) {
  return (
    <span className={`grid w-20 shrink-0 place-items-center ${FLOORS[type]}`}>
      <svg viewBox="0 0 80 128" fill="none" stroke="#ffffff" strokeWidth="2" aria-hidden="true" className="w-full">
        <path d="M12 12H68V116H12ZM12 64H68" />
        <circle cx="40" cy="64" r="10" />
        {type === 'futsal' ? (
          <path d="M24 12a16 16 0 0 0 32 0M24 116a16 16 0 0 1 32 0" />
        ) : (
          <path d="M24 12V28H56V12M24 116V100H56V116" />
        )}
      </svg>
    </span>
  );
}
