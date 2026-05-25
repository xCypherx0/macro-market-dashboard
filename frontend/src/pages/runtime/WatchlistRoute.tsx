import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getWatchlist,
  removeWatchlistIndicator,
  type WatchlistEntry,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function WatchlistRoute() {
  const { session } = useAuth();
  const [watchlistRows, setWatchlistRows] = useState<WatchlistEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadWatchlist() {
      setIsLoading(true);
      setErrorMessage("");
      setActionMessage("");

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

  async function handleRemove(indicatorId: number) {
    if (!session) {
      return;
    }

    setErrorMessage("");
    setActionMessage("");

    try {
      await removeWatchlistIndicator(session.userId, indicatorId);
      setWatchlistRows((current) => current.filter((row) => row.indicatorId !== indicatorId));
      setActionMessage("Карточка удалена из watchlist.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось удалить карточку из watchlist";
      setErrorMessage(message);
    }
  }

  return (
    <section className="page-grid">
      <div className="hero-card">
        <div className="hero-layout">
          <div>
            <p className="eyebrow">Analyst workspace</p>
            <h2>Список индикаторов для ежедневного контроля</h2>
            <p>
              Watchlist нужен для быстрых переходов к ключевым сериям, по которым вы регулярно
              следите за релизами, динамикой и потенциальными сигналами.
            </p>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
            {actionMessage ? <p className="status-line">{actionMessage}</p> : null}
          </div>

          <aside className="hero-side">
            <span className="sidebar-card__eyebrow">Focus list</span>
            <strong>{watchlistRows.length} активных позиций</strong>
            <p>Идеальный рабочий набор для CPI, ставок, GDP, PMI и других показателей с высокой значимостью.</p>
          </aside>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Pinned series</p>
            <h3>Отмеченные макросерии</h3>
            <p>Открывайте карточку индикатора прямо из персонального списка.</p>
          </div>
        </div>

        <div className="watchlist-list">
          {watchlistRows.map((row) => (
            <article key={row.id} className="watchlist-item">
              <div className="watchlist-item__top">
                <div>
                  <span className="list-card__label">{row.indicatorCode}</span>
                  <h3>{row.indicatorName}</h3>
                  <p>Сохранено в персональном рабочем списке аналитика.</p>
                </div>

                <div className="inline-actions">
                  <Link className="primary-button" to={`/indicators/${row.indicatorId}`}>
                    Открыть карточку
                  </Link>
                  <button
                    className="secondary-button secondary-button--dark"
                    type="button"
                    onClick={() => void handleRemove(row.indicatorId)}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </article>
          ))}

          {!watchlistRows.length && !isLoading ? (
            <div className="empty-panel">
              <p className="empty-state">
                Watchlist пока пуст. Добавьте индикаторы из каталога или из карточки конкретной серии.
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </section>
  );
}
