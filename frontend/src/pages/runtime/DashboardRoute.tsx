import { useEffect, useState } from "react";

import {
  getHealth,
  getIndicators,
  getUpcomingReleases,
  getWatchlist,
  type ReleaseEvent,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function DashboardRoute() {
  const { session } = useAuth();
  const [releases, setReleases] = useState<ReleaseEvent[]>([]);
  const [indicatorCount, setIndicatorCount] = useState(0);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [healthStatus, setHealthStatus] = useState("UNKNOWN");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadDashboard() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const [health, indicators, upcomingReleases, watchlist] = await Promise.all([
          getHealth(),
          getIndicators(),
          getUpcomingReleases(7),
          getWatchlist(userId),
        ]);

        setHealthStatus(health.status);
        setIndicatorCount(indicators.length);
        setReleases(upcomingReleases);
        setWatchlistCount(watchlist.length);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить дашборд";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, [session]);

  const metrics = [
    { label: "Индикаторов в каталоге", value: String(indicatorCount) },
    { label: "Релизов на 7 дней", value: String(releases.length) },
    { label: "Элементов в watchlist", value: String(watchlistCount) },
    { label: "Статус backend", value: healthStatus },
  ];

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Обзор</p>
        <h2>Ключевые сигналы для аналитика</h2>
        <p>
          Дашборд показывает текущее состояние каталога, ближайшие публикации и персональные списки
          наблюдения. Это базовый рабочий срез для курсового проекта, собранный поверх реального REST
          API.
        </p>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
      </div>

      <div className="metrics-grid">
        {metrics.map((metric) => (
          <article key={metric.label} className="metric-card">
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </article>
        ))}
      </div>

      <div className="panel-grid">
        <section className="panel">
          <h3>Ближайшие релизы</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Страна</th>
                <th>Индикатор</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {releases.map((release) => (
                <tr key={release.id}>
                  <td>{release.countryCode}</td>
                  <td>{release.indicatorName}</td>
                  <td>{new Date(release.scheduledAt).toLocaleString("ru-RU")}</td>
                </tr>
              ))}
              {!releases.length && !isLoading ? (
                <tr>
                  <td colSpan={3} className="empty-state">
                    Нет данных для отображения.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h3>Функции MVP</h3>
          <ul>
            <li>Каталог индикаторов и карточка показателя с историей значений</li>
            <li>Календарь макроэкономических релизов</li>
            <li>Watchlist и правила наблюдения</li>
            <li>Импорт данных администратором</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
