import { NavLink, Outlet } from 'react-router-dom';
import {
  CalendarDays,
  Home,
  Settings as SettingsIcon,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { useReminders } from '../features/reminders/useReminders';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Hoy', icon: Home },
  { to: '/calendar', label: 'Calendario', icon: CalendarDays },
  { to: '/goals', label: 'Metas', icon: Target },
  { to: '/progress', label: 'Progreso', icon: TrendingUp },
  { to: '/settings', label: 'Ajustes', icon: SettingsIcon },
];

export function Layout() {
  useReminders();

  return (
    <div className="min-h-screen bg-background text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface p-4 md:flex">
        <div className="mb-8 px-2">
          <p className="text-2xl font-bold text-primary-dark">Pasito</p>
          <p className="text-[15px] text-muted">Metas, calendario y rachas</p>
        </div>
        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-2xl px-3 py-2 text-[17px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary-light text-primary-dark'
                      : 'text-muted hover:bg-primary-light/60 hover:text-ink'
                  }`
                }
              >
                <Icon aria-hidden="true" size={22} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="md:ml-60">
        <main className="mx-auto max-w-3xl px-4 pb-28 pt-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Navegación principal móvil"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1 text-[12px] font-semibold transition-colors ${
                      isActive ? 'text-primary-dark' : 'text-muted'
                    }`
                  }
                >
                  <Icon aria-hidden="true" size={22} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
