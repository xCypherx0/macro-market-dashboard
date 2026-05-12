import { Link } from "react-router-dom";

export function NotFoundRoute() {
  return (
    <section className="login-page">
      <div className="login-card">
        <div className="login-layout">
          <aside className="login-hero">
            <p className="eyebrow">404</p>
            <h1 className="login-hero__title">Маршрут не найден</h1>
            <p>Эта страница отсутствует или еще не реализована в текущем срезе платформы.</p>
          </aside>

          <div className="login-form-panel">
            <p className="eyebrow">Navigation</p>
            <h1 className="not-found-title">Вернитесь в рабочее пространство</h1>
            <p className="muted">Основной маршрут для проверки проекта начинается с дашборда.</p>
            <div className="inline-actions">
              <Link className="primary-button" to="/dashboard">
                Перейти на дашборд
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
