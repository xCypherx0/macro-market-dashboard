import { useParams } from "react-router-dom";

export function IndicatorDetailsPage() {
  const { indicatorId } = useParams();

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Карточка индикатора</p>
        <h2>Индикатор #{indicatorId}</h2>
        <p>
          Здесь появятся график динамики, таблица исторических значений, ближайшие релизы и блок
          добавления в watchlist.
        </p>
      </div>

      <div className="panel-grid">
        <section className="panel">
          <h3>История значений</h3>
          <p>График будет подключен после интеграции с REST API.</p>
        </section>
        <section className="panel">
          <h3>Параметры отслеживания</h3>
          <p>Пользователь сможет добавить индикатор в watchlist и создать alert rule.</p>
        </section>
      </div>
    </section>
  );
}
