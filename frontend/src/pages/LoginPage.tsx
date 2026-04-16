export function LoginPage() {
  return (
    <section className="login-page">
      <div className="login-card">
        <p className="eyebrow">Вход</p>
        <h1>FinMarket Monitor</h1>
        <p>
          Web-клиент для курсового проекта по мониторингу CPI, PPI, ставок, GDP, PMI и календаря
          макроэкономических публикаций.
        </p>
        <form className="form-grid">
          <label className="field">
            <span>Email</span>
            <input type="email" placeholder="analyst@example.com" />
          </label>
          <label className="field">
            <span>Пароль</span>
            <input type="password" placeholder="••••••••" />
          </label>
          <button className="primary-button" type="submit">
            Войти
          </button>
        </form>
      </div>
    </section>
  );
}
