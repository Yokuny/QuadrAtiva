import type { ReactNode } from 'react';

/**
 * Top of every screen: the floor of a multi-sport court, where the lines of each sport cross in their own color.
 */
export function FloorHeader({ children }: { children: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-floor pt-[env(safe-area-inset-top)] text-white">
      <svg
        viewBox="0 0 320 180"
        fill="none"
        strokeWidth="3"
        aria-hidden="true"
        className="absolute top-0 right-0 h-full min-h-44 opacity-35"
      >
        <path d="M250 -10V190M322 90a72 72 0 0 1-144 0 72 72 0 0 1 144 0" stroke="#ffffff" />
        <path d="M320 12H196V168H320" className="stroke-line-yellow" />
        <path d="M320 46H286V134H320M286 60a30 30 0 0 0 0 60" className="stroke-line-blue" />
      </svg>
      <div className="relative mx-auto max-w-5xl px-4 pt-3 pb-5">{children}</div>
    </header>
  );
}
