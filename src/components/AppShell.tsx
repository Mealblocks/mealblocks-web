import { BookOpen, Grid2X2, UtensilsCrossed } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Pasti', icon: Grid2X2, end: true },
  { to: '/ricette', label: 'Ricette', icon: BookOpen, end: false },
] as const

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <NavLink className="brand" to="/" aria-label="Mealblocks, vai ai pasti">
            <span className="brand__mark" aria-hidden="true">
              <UtensilsCrossed size={20} strokeWidth={2.2} />
            </span>
            <span>Mealblocks</span>
          </NavLink>

          <nav className="primary-nav primary-nav--desktop" aria-label="Navigazione principale">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                className={({ isActive }) =>
                  `nav-link${isActive ? ' nav-link--active' : ''}`
                }
                end={end}
                key={to}
                to={to}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="primary-nav primary-nav--mobile" aria-label="Navigazione principale">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            className={({ isActive }) =>
              `nav-link${isActive ? ' nav-link--active' : ''}`
            }
            end={end}
            key={to}
            to={to}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
