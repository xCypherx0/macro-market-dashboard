import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getWatchlist, type WatchlistEntry } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function WatchlistRoute() {
  const { session } = useAuth();
  const [watchlistRows, setWatchlistRows] = useState<WatchlistEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadWatchlist() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        setWatchlistRows(await getWatchlist(userId));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить watchlist";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadWatchlist();
  }, [session]);

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Watchlist</p>
        <h2>Отслеживаемые индикаторы</h2>
        <p>Пользовательский список для быстрых переходов к ключевым макроэкономическим показателям.</p>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
      </div>

      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Код</th>
              <th>Название</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {watchlistRows.map((row) => (
              <tr key={row.id}>
                <td>{row.indicatorCode}</td>
                <td>{row.indicatorName}</td>
                <td>
                  <Link to={`/indicators/${row.indicatorId}`}>Открыть карточку</Link>
                </td>
              </tr>
            ))}
            {!watchlistRows.length && !isLoading ? (
              <tr>
                <td colSpan={3} className="empty-state">
                  Watchlist пока пуст.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </section>
  );
}
