import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  addWatchlistIndicator,
  getIndicatorDetails,
  type IndicatorDetails,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function IndicatorDetailsRoute() {
  const { indicatorId } = useParams();
  const { session } = useAuth();
  const [indicator, setIndicator] = useState<IndicatorDetails | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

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
        setIndicator(await getIndicatorDetails(Number(indicatorId)));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить карточку";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicatorDetails();
  }, [indicatorId]);

  async function handleAddToWatchlist() {
    if (!session || !indicator) {
      return;
    }

    setActionMessage("");

    try {
      await addWatchlistIndicator(session.userId, indicator.id);
      setActionMessage("Индикатор добавлен в watchlist.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось обновить watchlist";
      setActionMessage(message);
    }
  }

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Карточка индикатора</p>
        <h2>{indicator ? `${indicator.code} — ${indicator.name}` : `Индикатор #${indicatorId}`}</h2>
        <p>{indicator?.description ?? "Здесь отображаются история значений, ближайшие релизы и действия аналитика."}</p>
        <div className="inline-actions">
          <Link className="secondary-button" to="/indicators">
            Вернуться в каталог
          </Link>
          <button className="primary-button" type="button" onClick={handleAddToWatchlist} disabled={!indicator}>
            Добавить в watchlist
          </button>
        </div>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
        {actionMessage ? <p className="status-line">{actionMessage}</p> : null}
      </div>

      <div className="panel-grid">
        <section className="panel">
          <h3>История значений</h3>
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
              {indicator?.history.map((point) => (
                <tr key={`${point.countryCode}-${point.referenceDate}`}>
                  <td>{new Date(point.referenceDate).toLocaleDateString("ru-RU")}</td>
                  <td>{point.countryName}</td>
                  <td>{point.actualValue}</td>
                  <td>{point.previousValue ?? "—"}</td>
                  <td>{point.importance}</td>
                </tr>
              ))}
              {!indicator?.history.length && !isLoading ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    История по индикатору пока отсутствует.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>
        <section className="panel">
          <h3>Ближайшие публикации</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Страна</th>
                <th>Дата</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {indicator?.upcomingReleases.map((release) => (
                <tr key={release.id}>
                  <td>{release.countryCode}</td>
                  <td>{new Date(release.scheduledAt).toLocaleString("ru-RU")}</td>
                  <td>{release.status}</td>
                </tr>
              ))}
              {!indicator?.upcomingReleases.length && !isLoading ? (
                <tr>
                  <td colSpan={3} className="empty-state">
                    Ближайшие релизы не запланированы.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>
      </div>
    </section>
  );
}
