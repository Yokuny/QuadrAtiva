import { Link, type LinkProps } from '@tanstack/react-router';
import { Icon, type IconName } from './icon.tsx';

const TABS: { to: LinkProps['to']; label: string; icon: IconName }[] = [
  { to: '/inicio', label: 'Início', icon: 'home' },
  { to: '/quadras', label: 'Quadras', icon: 'court' },
  { to: '/contratar', label: 'Contratar', icon: 'hire' },
  { to: '/ranking', label: 'Ranking', icon: 'ranking' },
  { to: '/jogos', label: 'Jogos', icon: 'games' },
  { to: '/perfil', label: 'Perfil', icon: 'profile' },
];

export function TabBar() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-10 border-edge border-t bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {TABS.map(({ to, label, icon }) => (
          <li key={to}>
            {/* The router sets aria-current="page" on the link of the current address. */}
            <Link
              to={to}
              className="flex h-16 flex-col items-center justify-center gap-1 border-t-4 text-[0.6875rem] focus-visible:-outline-offset-4"
              activeProps={{ className: 'border-floor font-bold text-floor' }}
              inactiveProps={{ className: 'border-transparent font-medium text-muted hover:text-ink' }}
            >
              <Icon name={icon} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
