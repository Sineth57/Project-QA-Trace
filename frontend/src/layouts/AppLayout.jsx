import { NavLink, Outlet } from 'react-router-dom';
import { navItems } from '../utils/navigation.js';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-ink-900 text-ink-300 md:fixed md:inset-y-0 md:w-64 md:overflow-y-auto">
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-trace font-bold text-white">
            QT
          </div>
          <div>
            <p className="text-base font-semibold leading-tight text-white">QA Trace</p>
            <p className="text-xs text-ink-300">Coverage & traceability</p>
          </div>
        </div>
        <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive ? 'bg-trace text-white' : 'hover:bg-ink-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 px-5 py-6 md:ml-64 md:px-10 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
