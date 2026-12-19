import type { ReactNode } from 'react';

export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border-2 border-muted border-dashed px-5 py-8">
      <p className="font-semibold text-lg wrap-anywhere">{message}</p>
      {children}
    </div>
  );
}
