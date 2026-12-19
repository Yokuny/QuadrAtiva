export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border-2 border-ink border-dashed px-5 py-8">
      <p className="font-semibold text-lg">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 min-h-12 rounded-lg bg-floor px-5 font-bold text-white hover:bg-ink"
      >
        Tentar de novo
      </button>
    </div>
  );
}
