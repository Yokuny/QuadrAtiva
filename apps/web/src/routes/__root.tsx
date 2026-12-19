import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import { ComingSoonProvider } from '../components/coming-soon-toast.tsx';
import { FloorHeader } from '../components/floor-header.tsx';
import { ScreenTitle } from '../components/screen-title.tsx';
import { TabBar } from '../components/tab-bar.tsx';

export const Route = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundScreen });

function RootLayout() {
  return (
    <ComingSoonProvider>
      {/* The space at the end keeps the last item of a screen above the tab bar. */}
      <div className="pb-[calc(6rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </div>
      <TabBar />
    </ComingSoonProvider>
  );
}

function NotFoundScreen() {
  return (
    <>
      <FloorHeader>
        <ScreenTitle>Página não encontrada</ScreenTitle>
      </FloorHeader>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p>O endereço que você abriu não existe no Bora Jogar.</p>
        <Link
          to="/quadras"
          className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-floor px-5 font-bold text-white"
        >
          Ver quadras
        </Link>
      </main>
    </>
  );
}
