import { FloorHeader } from './floor-header.tsx';
import { ScreenTitle } from './screen-title.tsx';

/** A section that still has no content. */
export function ComingSoonScreen({ section }: { section: string }) {
  return (
    <>
      <FloorHeader>
        <ScreenTitle>{section}</ScreenTitle>
      </FloorHeader>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="font-semibold text-2xl text-muted">Em breve</p>
      </main>
    </>
  );
}
