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

/** The court seen from above, with the floor of its type: the boards of futsal or the mown grass of society. */
function CourtPlan({ type }: { type: CourtType }) {
  const futsal = type === 'futsal';
  return (
    <svg
      viewBox="0 0 80 128"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className={`w-20 shrink-0 self-stretch ${futsal ? 'bg-[#d39a50]' : 'bg-grass'}`}
    >
      {futsal ? (
        <path d="M10-40V168M20-40V168M30-40V168M40-40V168M50-40V168M60-40V168M70-40V168" stroke="#b97f38" />
      ) : (
        <path d="M0-24H80M0 8H80M0 40H80M0 72H80M0 104H80M0 136H80" stroke="#35905a" strokeWidth="16" />
      )}
      <g stroke="#ffffff" strokeWidth="2">
        <path d="M12 12H68V116H12ZM12 64H68" />
        <circle cx="40" cy="64" r="10" />
        {futsal ? (
          <path d="M24 12a16 16 0 0 0 32 0M24 116a16 16 0 0 1 32 0" />
        ) : (
          <path d="M24 12V28H56V12M24 116V100H56V116" />
        )}
      </g>
    </svg>
  );
}
