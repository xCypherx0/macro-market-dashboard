import { useEffect, useState } from "react";

import { getUpcomingReleases, type ReleaseEvent } from "../../shared/api/finmonitorApi";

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
        <p className="eyebrow">Календарь</p>
        <h2>Плановые публикации</h2>
        <p>Страница показывает релизы по датам, странам и индикаторам на ближайшие две недели.</p>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
      </div>

      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Дата</th>
              <th>Страна</th>
              <th>Индикатор</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {calendarRows.map((row) => (
              <tr key={row.id}>
                <td>{new Date(row.scheduledAt).toLocaleString("ru-RU")}</td>
                <td>{row.countryCode}</td>
                <td>{row.indicatorName}</td>
                <td>{row.status}</td>
              </tr>
            ))}
            {!calendarRows.length && !isLoading ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  Ближайшие релизы отсутствуют.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </section>
  );
}
