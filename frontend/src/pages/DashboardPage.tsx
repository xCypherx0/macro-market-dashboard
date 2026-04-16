const metrics = [
  { label: "US CPI", value: "3.4%" },
  { label: "EU CPI", value: "2.8%" },
  { label: "US Rate", value: "5.50%" },
  { label: "China PMI", value: "50.8" },
];

const releases = [
  { country: "USA", indicator: "CPI", date: "2026-04-18 15:30" },
  { country: "EU", indicator: "PPI", date: "2026-04-19 12:00" },
  { country: "UK", indicator: "GDP QoQ", date: "2026-04-21 09:00" },
];

export function DashboardPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Обзор</p>
        <h2>Ключевые макроэкономические сигналы</h2>
        <p>
          Дашборд будет собирать самые важные публикации и быстрые индикаторы по регионам, чтобы
          пользователь сразу видел инфляционный и монетарный фон мирового рынка.
        </p>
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
                <tr key={`${release.country}-${release.indicator}-${release.date}`}>
                  <td>{release.country}</td>
                  <td>{release.indicator}</td>
                  <td>{release.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h3>Функции MVP</h3>
          <ul>
            <li>Каталог индикаторов и исторических значений</li>
            <li>Календарь релизов</li>
            <li>Watchlist и правила наблюдения</li>
            <li>Импорт данных администратором</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
