/** Takes the place of a list while it loads. */
export function Loading({ label }: { label: string }) {
  return (
    <div role="status">
      <p className="font-medium text-muted">{label}</p>
      <div aria-hidden="true" className="mt-4 grid gap-3 motion-safe:animate-pulse">
        {['first', 'second', 'third'].map((row) => (
          <div key={row} className="h-24 rounded-lg bg-edge" />
        ))}
      </div>
    </div>
  );
}
