import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Дашборд" },
  { to: "/indicators", label: "Индикаторы" },
  { to: "/calendar", label: "Календарь" },
  { to: "/watchlist", label: "Watchlist" },
  { to: "/alerts", label: "Алерты" },
  { to: "/admin/import", label: "Импорт" },
];

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-kicker">FinMarket</span>
          <strong>Monitor</strong>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "nav-link nav-link--active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Курсовой проект</p>
            <h1>Мониторинг макроэкономических показателей</h1>
          </div>
          <div className="topbar-meta">
            <span className="pill">React</span>
            <span className="pill">PCMEF client</span>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
