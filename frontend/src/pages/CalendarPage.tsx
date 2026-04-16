const calendarRows = [
  { date: "2026-04-18 15:30", country: "USA", indicator: "CPI", status: "Scheduled" },
  { date: "2026-04-19 12:00", country: "Germany", indicator: "PPI", status: "Scheduled" },
  { date: "2026-04-21 09:00", country: "UK", indicator: "GDP", status: "Scheduled" },
];

export function CalendarPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Календарь</p>
        <h2>Плановые публикации</h2>
        <p>Страница будет показывать релизы по датам, странам, важности и индикаторам.</p>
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
              <tr key={`${row.date}-${row.country}-${row.indicator}`}>
                <td>{row.date}</td>
                <td>{row.country}</td>
                <td>{row.indicator}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
