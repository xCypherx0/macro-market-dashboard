const watchlistRows = [
  { code: "CPI", name: "Consumer Price Index", country: "USA" },
  { code: "PPI", name: "Producer Price Index", country: "Germany" },
];

export function WatchlistPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Watchlist</p>
        <h2>Отслеживаемые индикаторы</h2>
        <p>Пользовательский список для быстрых переходов к ключевым показателям.</p>
      </div>

      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Код</th>
              <th>Название</th>
              <th>Страна</th>
            </tr>
          </thead>
          <tbody>
            {watchlistRows.map((row) => (
              <tr key={`${row.code}-${row.country}`}>
                <td>{row.code}</td>
                <td>{row.name}</td>
                <td>{row.country}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
