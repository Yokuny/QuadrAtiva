import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';

const VISIBLE_MS = 3000;

const ComingSoonContext = createContext<() => void>(() => {});

/** Returns what a control without a function yet does when tapped: it shows "Em breve". */
export const useComingSoon = () => useContext(ComingSoonContext);

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  /** Number of the tap being answered; 0 when there is nothing to show. */
  const [tap, setTap] = useState(0);
  const show = useCallback(() => setTap((current) => current + 1), []);

  useEffect(() => {
    if (tap === 0) return;
    const timer = setTimeout(() => setTap(0), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [tap]);

  return (
    <ComingSoonContext value={show}>
      {children}
      {/* Always in the page, because a live region only announces what changes inside it. */}
      <div
        role="status"
        aria-live="polite"
        aria-label="Avisos"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 flex justify-center"
      >
        {tap > 0 && (
          // The key makes each tap a new element, and so a new announcement.
          <p key={tap} className="rounded-lg bg-ink px-5 py-3 font-semibold text-white motion-safe:animate-rise">
            Em breve
          </p>
        )}
      </div>
    </ComingSoonContext>
  );
}
