import { Link } from "react-router-dom";

export function NotFoundRoute() {
  return (
    <section className="login-page">
      <div className="login-card">
        <p className="eyebrow">404</p>
        <h1>Страница не найдена</h1>
        <p>Маршрут отсутствует или еще не реализован.</p>
        <Link className="primary-button" to="/dashboard">
          Вернуться на дашборд
        </Link>
      </div>
    </section>
  );
}
