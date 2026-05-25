import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  addWatchlistIndicator,
  getIndicatorDetails,
  getWatchlist,
  removeWatchlistIndicator,
  type IndicatorDetails,
  type IndicatorHistoryPoint,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";
import { AreaTrendChart, type ChartPoint } from "../../shared/components/charts";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getImportanceClass(importance: string) {
  const normalized = importance.toLowerCase();

  if (normalized === "high") {
    return "importance-badge importance-badge--high";
  }

  if (normalized === "medium") {
    return "importance-badge importance-badge--medium";
  }

  return "importance-badge importance-badge--low";
}

function getLastActual(history: IndicatorHistoryPoint[]) {
  return history.length ? history[history.length - 1].actualValue : null;
}

function getAverageActual(history: IndicatorHistoryPoint[]) {
  if (!history.length) {
    return null;
  }

  const total = history.reduce((sum, point) => sum + point.actualValue, 0);
  return (total / history.length).toFixed(2);
}

function getTrendPoints(history: IndicatorHistoryPoint[]): ChartPoint[] {
  return history.map((point) => ({
    label: new Date(point.referenceDate).toLocaleDateString("ru-RU", {
      month: "short",
      year: "2-digit",
    }),
    value: point.actualValue,
  }));
}

export function IndicatorDetailsRoute() {
  const { indicatorId } = useParams();
  const { session } = useAuth();
  const [indicator, setIndicator] = useState<IndicatorDetails | null>(null);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);

  useEffect(() => {
    async function loadIndicatorDetails() {
      if (!indicatorId) {
        setErrorMessage("Идентификатор индикатора не указан");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      setActionMessage("");

      try {
        const numericIndicatorId = Number(indicatorId);
        const [details, watchlistRows] = await Promise.all([
          getIndicatorDetails(numericIndicatorId),
          session ? getWatchlist(session.userId) : Promise.resolve([]),
        ]);

        setIndicator(details);
        setIsInWatchlist(watchlistRows.some((row) => row.indicatorId === details.id));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить карточку индикатора";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicatorDetails();
  }, [indicatorId, session]);

  async function handleWatchlistAction() {
    if (!session || !indicator) {
      return;
    }

    setActionMessage("");
    setErrorMessage("");
    setIsUpdatingWatchlist(true);

    try {
      if (isInWatchlist) {
        await removeWatchlistIndicator(session.userId, indicator.id);
        setIsInWatchlist(false);
        setActionMessage("Индикатор удален из watchlist.");
      } else {
        await addWatchlistIndicator(session.userId, indicator.id);
        setIsInWatchlist(true);
        setActionMessage("Индикатор добавлен в watchlist.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось обновить watchlist";
      setActionMessage(message);
    } finally {
      setIsUpdatingWatchlist(false);
    }
  }

  const history = indicator?.history ?? [];
  const upcomingReleases = indicator?.upcomingReleases ?? [];
  const latestActual = getLastActual(history);
  const historyAverage = getAverageActual(history);
  const trendPoints = useMemo(() => getTrendPoints(history), [history]);

  return (
    <section className="page-grid">
      <div className="hero-card hero-card--dark">
        <div className="indicator-hero">
          <div className="indicator-summary">
            <p className="eyebrow">Indicator card</p>
            <span className="indicator-code">{indicator?.code ?? `Series #${indicatorId}`}</span>
            <h2 className="indicator-title">{indicator ? indicator.name : "Карточка индикатора"}</h2>
            <p>
              {indicator?.description ??
                "Здесь отображаются история значений, ближайшие публикации и действия, которые аналитик может выполнить по серии."}
            </p>

            <div className="indicator-meta">
              {indicator ? <span className="pill">{indicator.category}</span> : null}
              {indicator ? <span className="pill">{indicator.unit}</span> : null}
              {latestActual !== null ? <span className="pill pill--accent">Последний факт: {latestActual}</span> : null}
            </div>

            <div className="inline-actions">
              <Link className="secondary-button secondary-button--dark" to="/indicators">
                Вернуться в каталог
              </Link>
              <button
                className="primary-button"
                type="button"
                onClick={handleWatchlistAction}
                disabled={!indicator || isUpdatingWatchlist}
              >
                {isUpdatingWatchlist
                  ? "Обновление..."
                  : isInWatchlist
                    ? "Удалить из watchlist"
                    : "Добавить в watchlist"}
              </button>
            </div>

            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
            {actionMessage ? <p className="status-line">{actionMessage}</p> : null}
          </div>

          <aside className="market-note">
            <span className="sidebar-card__eyebrow">Quick snapshot</span>
            <strong>Контекст по серии</strong>
            <div className="summary-grid">
              <div className="summary-stat summary-stat--dark">
                <span>History points</span>
                <strong>{history.length}</strong>
                <p>Наблюдений в ряду</p>
              </div>
              <div className="summary-stat summary-stat--dark">
                <span>Next releases</span>
                <strong>{upcomingReleases.length}</strong>
                <p>Окно будущих событий</p>
              </div>
              <div className="summary-stat summary-stat--dark">
                <span>Average</span>
                <strong>{historyAverage ?? "—"}</strong>
                <p>Средний факт по истории</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Trend view</p>
            <h3>Динамика фактических значений</h3>
            <p>График истории позволяет быстро увидеть направление серии и последние изменения.</p>
          </div>
        </div>
        <AreaTrendChart points={trendPoints} stroke="#7d8cff" fill="rgba(125, 140, 255, 0.22)" />
      </section>

      <div className="panel-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">History table</p>
              <h3>История значений</h3>
              <p>Табличный вид пригодится для точной сверки факта, предыдущего значения и важности.</p>
            </div>
          </div>

          <div className="table-wrap table-wrap--dark">
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Страна</th>
                  <th>Факт</th>
                  <th>Предыдущее</th>
                  <th>Важность</th>
                </tr>
              </thead>
              <tbody>
                {history.map((point) => (
                  <tr key={`${point.countryCode}-${point.referenceDate}`}>
                    <td>{formatDate(point.referenceDate)}</td>
                    <td>{point.countryName}</td>
                    <td className="table-value">{point.actualValue}</td>
                    <td>{point.previousValue ?? "—"}</td>
                    <td>
                      <span className={getImportanceClass(point.importance)}>{point.importance}</span>
                    </td>
                  </tr>
                ))}
                {!history.length && !isLoading ? (
                  <tr>
                    <td colSpan={5}>
                      <p className="empty-state">История по этой серии пока отсутствует.</p>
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
              <p className="eyebrow">Release schedule</p>
              <h3>Ближайшие публикации</h3>
              <p>План будущих релизов, связанных с выбранным показателем.</p>
            </div>
          </div>

          <div className="calendar-list">
            {upcomingReleases.map((release) => (
              <article key={release.id} className="event-card event-card--dark">
                <div className="event-card__top">
                  <div>
                    <span className="list-card__label">{release.countryCode}</span>
                    <h3>{release.indicatorName}</h3>
                    <p>{formatDateTime(release.scheduledAt)}</p>
                  </div>
                  <span className="status-badge status-badge--scheduled">{release.status}</span>
                </div>
              </article>
            ))}

            {!upcomingReleases.length && !isLoading ? (
              <div className="empty-panel empty-panel--dark">
                <p className="empty-state">Для этой серии пока нет будущих релизов.</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </section>
  );
}
