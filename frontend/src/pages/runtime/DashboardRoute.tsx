import { useEffect, useMemo, useState } from "react";

import {
  getHealth,
  getIndicators,
  getUpcomingReleases,
  getWatchlist,
  type IndicatorSummary,
  type ReleaseEvent,
  type WatchlistEntry,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";
import { BarsTrendChart, Sparkline, type ChartPoint } from "../../shared/components/charts";

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getGroupedReleaseCounts(releases: ReleaseEvent[]): ChartPoint[] {
  const grouped = new Map<string, number>();

  releases.forEach((release) => {
    const key = new Date(release.scheduledAt).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "short",
    });
    grouped.set(key, (grouped.get(key) ?? 0) + 1);
  });

  return Array.from(grouped.entries()).map(([label, value]) => ({ label, value }));
}

function getCategoryMix(indicators: IndicatorSummary[]): ChartPoint[] {
  const grouped = new Map<string, number>();

  indicators.forEach((indicator) => {
    grouped.set(indicator.category, (grouped.get(indicator.category) ?? 0) + 1);
  });

  return Array.from(grouped.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value);
}

export function DashboardRoute() {
  const { session } = useAuth();
  const [releases, setReleases] = useState<ReleaseEvent[]>([]);
  const [indicators, setIndicators] = useState<IndicatorSummary[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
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
        const [health, indicatorRows, upcomingReleases, watchlistRows] = await Promise.all([
          getHealth(),
          getIndicators(),
          getUpcomingReleases(7),
          getWatchlist(userId),
        ]);

        setHealthStatus(health.status);
        setIndicators(indicatorRows);
        setReleases(upcomingReleases);
        setWatchlist(watchlistRows);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить дашборд";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, [session]);

  const releasePulse = useMemo(() => getGroupedReleaseCounts(releases), [releases]);
  const categoryMix = useMemo(() => getCategoryMix(indicators), [indicators]);
  const sparkReleases = releasePulse.map((point) => point.value);
  const sparkCategory = categoryMix.map((point) => point.value);
  const sparkWatchlist = watchlist.map((entry, index) => entry.indicatorCode.length + index);
  const sparkHealth = [0, 0.4, 0.7, healthStatus === "UP" ? 1 : 0.2];
  const nextRelease = releases[0];

  const metrics = [
    {
      label: "Indicator coverage",
      value: String(indicators.length),
      note: "Сколько серий уже собрано в рабочем каталоге платформы.",
      values: sparkCategory.length ? sparkCategory : [1, 2, 3, 4],
      accent: "#6a7dff",
    },
    {
      label: "Release pulse",
      value: String(releases.length),
      note: "Количество публикаций в ближайшем недельном окне.",
      values: sparkReleases.length ? sparkReleases : [1, 2, 1, 3],
      accent: "#2fd6ff",
    },
    {
      label: "Watchlist focus",
      value: String(watchlist.length),
      note: "Персональные серии, закрепленные для ежедневного контроля.",
      values: sparkWatchlist.length ? sparkWatchlist : [2, 3, 5, 4],
      accent: "#9d5cff",
    },
    {
      label: "System health",
      value: healthStatus,
      note: "Текущее состояние backend и доступности клиентских данных.",
      values: sparkHealth,
      accent: "#3ddc97",
    },
  ];

  return (
    <section className="page-grid">
      <div className="hero-card hero-card--dark">
        <div className="hero-layout hero-layout--dashboard">
          <div>
            <p className="eyebrow">Insight studio</p>
            <h2>Ключевые сигналы для макроаналитика</h2>
            <p>
              Дашборд собирает в одном пространстве состояние каталога, pulse ближайших релизов и персональный набор
              серий, за которыми аналитик следит каждый день.
            </p>
            <div className="status-row">
              <span className={healthStatus === "UP" ? "pill pill--success" : "pill pill--danger"}>
                Backend: {healthStatus}
              </span>
              {nextRelease ? (
                <span className="pill pill--accent">
                  Next release: {nextRelease.countryCode} {formatDateTime(nextRelease.scheduledAt)}
                </span>
              ) : null}
            </div>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
          </div>

          <aside className="hero-side hero-side--compact">
            <span className="sidebar-card__eyebrow">Featured insight</span>
            <strong>Что сейчас в фокусе</strong>
            <ul>
              <li>Инфляционные серии и ставки остаются главными триггерами для макроинтерпретации.</li>
              <li>Недельный календарь удобно сверять с watchlist перед каждым рабочим днем.</li>
              <li>Карточка индикатора теперь служит полноценной мини-панелью с графиком истории.</li>
            </ul>
          </aside>
        </div>
      </div>

      <div className="metrics-grid metrics-grid--dense">
        {metrics.map((metric) => (
          <article key={metric.label} className="kpi-card kpi-card--dark">
            <div className="kpi-card__header">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
            <p>{metric.note}</p>
            <Sparkline
              className="kpi-sparkline"
              values={metric.values}
              stroke={metric.accent}
              fill={`${metric.accent}33`}
            />
          </article>
        ))}
      </div>

      <div className="analytics-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Release pulse</p>
              <h3>Интенсивность публикаций по дням</h3>
              <p>Небольшой обзор того, насколько плотной будет ближайшая неделя по релизам.</p>
            </div>
          </div>
          <BarsTrendChart points={releasePulse} color="#2fd6ff" />
        </section>

        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Coverage map</p>
              <h3>Распределение каталога по темам</h3>
              <p>Показывает, где сейчас сосредоточено покрытие платформы по макрокатегориям.</p>
            </div>
          </div>
          <BarsTrendChart points={categoryMix} color="#8b6dff" />
        </section>
      </div>

      <div className="panel-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Upcoming events</p>
              <h3>Ближайшие рыночные события</h3>
              <p>Главные публикации, которые стоит держать в поле зрения на этой неделе.</p>
            </div>
          </div>

          <div className="table-wrap table-wrap--dark">
            <table className="table">
              <thead>
                <tr>
                  <th>Страна</th>
                  <th>Индикатор</th>
                  <th>Дата</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {releases.map((release) => (
                  <tr key={release.id}>
                    <td>{release.countryCode}</td>
                    <td>{release.indicatorName}</td>
                    <td>{formatDateTime(release.scheduledAt)}</td>
                    <td>
                      <span className="status-badge status-badge--scheduled">{release.status}</span>
                    </td>
                  </tr>
                ))}
                {!releases.length && !isLoading ? (
                  <tr>
                    <td colSpan={4}>
                      <p className="empty-state">На ближайшие дни пока нет запланированных релизов.</p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Watchlist desk</p>
              <h3>Приоритетные серии аналитика</h3>
              <p>Список индикаторов, которые уже закреплены в рабочем watchlist.</p>
            </div>
          </div>

          <div className="watchlist-list">
            {watchlist.map((entry) => (
              <article key={entry.id} className="watchlist-item watchlist-item--dark">
                <div className="watchlist-item__top">
                  <div>
                    <span className="list-card__label">{entry.indicatorCode}</span>
                    <h3>{entry.indicatorName}</h3>
                    <p>Закреплено для быстрого перехода к карточке и контексту по релизам.</p>
                  </div>
                </div>
              </article>
            ))}

            {!watchlist.length && !isLoading ? (
              <div className="empty-panel empty-panel--dark">
                <p className="empty-state">Watchlist пока пуст. Добавьте сюда ключевые серии из каталога.</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </section>
  );
}
