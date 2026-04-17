import { type ReactNode } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Дашборд" },
  { to: "/indicators", label: "Индикаторы" },
  { to: "/calendar", label: "Календарь" },
  { to: "/watchlist", label: "Watchlist" },
  { to: "/alerts", label: "Алерты" },
  { to: "/admin/import", label: "Импорт", adminOnly: true },
];

type MainShellProps = {
  children?: ReactNode;
};

export function MainShell({ children }: MainShellProps) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-kicker">FinMarket</span>
          <strong>Monitor</strong>
        </div>
        <nav className="nav">
          {navItems
            .filter((item) => !item.adminOnly || session?.role === "ROLE_ADMIN")
            .map((item) => (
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
          <div className="topbar-actions">
            <div className="topbar-meta">
              <span className="pill">React</span>
              <span className="pill">PCMEF client</span>
              {session ? <span className="pill">{session.displayName}</span> : null}
            </div>
            <button className="secondary-button" type="button" onClick={handleSignOut}>
              Выйти
            </button>
          </div>
        </header>
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
