import { useEffect, useState } from "react";

import { getUpcomingReleases, type ReleaseEvent } from "../../shared/api/finmonitorApi";

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("ru-RU", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CalendarRoute() {
  const [calendarRows, setCalendarRows] = useState<ReleaseEvent[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCalendar() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        setCalendarRows(await getUpcomingReleases(14));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить календарь";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadCalendar();
  }, []);

  return (
    <section className="page-grid">
      <div className="hero-card">
        <div className="hero-layout">
          <div>
            <p className="eyebrow">Macro calendar</p>
            <h2>План публикаций на ближайшие две недели</h2>
            <p>
              Календарь позволяет заранее видеть важные релизы и быстро оценивать, где сосредоточены потенциальные
              рыночные движения.
            </p>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
          </div>

          <aside className="hero-side">
            <span className="sidebar-card__eyebrow">Coverage</span>
            <strong>{calendarRows.length} событий в окне</strong>
            <p>Используйте календарь как слой тайминга поверх карточек индикаторов и пользовательских алертов.</p>
          </aside>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Release flow</p>
            <h3>События по порядку времени</h3>
            <p>Упорядоченный список будущих публикаций по странам и макросериям.</p>
          </div>
        </div>

        <div className="calendar-list">
          {calendarRows.map((row) => (
            <article key={row.id} className="event-card">
              <div className="event-card__top">
                <div>
                  <span className="list-card__label">{row.countryCode}</span>
                  <h3>{row.indicatorName}</h3>
                  <p>{formatDateTime(row.scheduledAt)}</p>
                </div>
                <span className="status-badge status-badge--scheduled">{row.status}</span>
              </div>
              <div className="event-card__meta">
                <span className="pill">{row.indicatorCode}</span>
                <span className="pill">{row.countryCode}</span>
              </div>
            </article>
          ))}

          {!calendarRows.length && !isLoading ? (
            <div className="empty-panel">
              <p className="empty-state">В выбранном окне пока нет запланированных релизов.</p>
            </div>
          ) : null}
        </div>
      </section>
    </section>
  );
}
