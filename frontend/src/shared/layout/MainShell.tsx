import { type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Дашборд" },
  { to: "/indicators", label: "Индикаторы" },
  { to: "/calendar", label: "Календарь" },
  { to: "/watchlist", label: "Watchlist" },
  { to: "/alerts", label: "Алерты" },
  { to: "/admin/import", label: "Импорт", adminOnly: true },
];

const pageTitles: Record<string, { eyebrow: string; title: string; subtitle: string }> = {
  "/dashboard": {
    eyebrow: "Market overview",
    title: "Мониторинг макроэкономических сигналов",
    subtitle: "Единый экран для CPI, PPI, ставок, PMI, GDP и календаря публикаций.",
  },
  "/indicators": {
    eyebrow: "Research hub",
    title: "Каталог индикаторов",
    subtitle: "Отслеживание ключевых метрик по странам, категориям и рыночным темам.",
  },
  "/calendar": {
    eyebrow: "Macro calendar",
    title: "Календарь экономических релизов",
    subtitle: "План публикаций, который помогает заранее оценить рыночные триггеры.",
  },
  "/watchlist": {
    eyebrow: "Analyst workspace",
    title: "Персональный watchlist",
    subtitle: "Быстрый доступ к приоритетным индикаторам и рабочим сценариям аналитика.",
  },
  "/alerts": {
    eyebrow: "Signal engine",
    title: "Правила наблюдения",
    subtitle: "Пороговые условия и события, на которые стоит реагировать в первую очередь.",
  },
  "/admin/import": {
    eyebrow: "Admin tools",
    title: "Импорт макроданных",
    subtitle: "Загрузка новых выпусков, исторических значений и справочников в платформу.",
  },
};

type MainShellProps = {
  children?: ReactNode;
};

function getRoleLabel(role?: string) {
  if (role === "ROLE_ADMIN") {
    return "Data Administrator";
  }

  return "Market Analyst";
}

export function MainShell({ children }: MainShellProps) {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const view =
    pageTitles[location.pathname] ??
    (location.pathname.startsWith("/indicators/")
      ? {
          eyebrow: "Indicator card",
          title: "Детальный обзор макросерии",
          subtitle: "История значений, релизы и действия аналитика по конкретному индикатору.",
        }
      : {
          eyebrow: "FinMarket Monitor",
          title: "Платформа макроаналитики",
          subtitle: "Рабочее пространство для мониторинга мировых экономических показателей.",
        });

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
                <span className="nav-link__label">{item.label}</span>
              </NavLink>
            ))}
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="topbar-copy">
            <p className="eyebrow">{view.eyebrow}</p>
            <h1>{view.title}</h1>
            <p className="topbar-subtitle">{view.subtitle}</p>
          </div>

          <div className="topbar-actions">
            <div className="topbar-meta">
              <span className="pill pill--dark">React client</span>
              <span className="pill pill--dark">PCMEF</span>
              <span className="pill pill--accent">{getRoleLabel(session?.role)}</span>
              {session ? <span className="pill pill--dark">{session.displayName}</span> : null}
            </div>
            <button className="secondary-button secondary-button--dark" type="button" onClick={handleSignOut}>
              Выйти
            </button>
          </div>
        </header>

        <div className="page-body">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
