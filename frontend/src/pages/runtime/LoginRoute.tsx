import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { login } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function LoginRoute() {
  const navigate = useNavigate();
  const { session, signIn } = useAuth();
  const [email, setEmail] = useState("analyst@example.com");
  const [password, setPassword] = useState("Password123!");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (session) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const nextSession = await login(email, password);
      signIn(nextSession);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось выполнить вход";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <div className="login-layout">
          <aside className="login-hero">
            <p className="eyebrow">FinMarket Monitor</p>
            <h1 className="login-hero__title">Макроэкономическая платформа для ежедневного обзора мирового рынка</h1>
            <p>
              Интерфейс построен как единое аналитическое пространство: индикаторы, релизы, watchlist, сигналы и
              импорт данных в одном приложении.
            </p>

            <div className="login-metrics">
              <div className="login-metric">
                <span className="micro-label">Signals</span>
                <strong>CPI / PPI / PMI</strong>
              </div>
              <div className="login-metric">
                <span className="micro-label">Tracking</span>
                <strong>Calendar + watchlist</strong>
              </div>
              <div className="login-metric">
                <span className="micro-label">Access</span>
                <strong>User + admin roles</strong>
              </div>
              <div className="login-metric">
                <span className="micro-label">Data</span>
                <strong>CSV / JSON import</strong>
              </div>
            </div>
          </aside>

          <div className="login-form-panel">
            <div>
              <p className="eyebrow">Sign in</p>
              <h1>Вход в рабочее пространство</h1>
              <p className="muted">Используйте demo-учетную запись аналитика или администратора для проверки сценариев.</p>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  placeholder="analyst@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <label className="field">
                <span>Пароль</span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
              <button className="primary-button" type="submit">
                {isSubmitting ? "Выполняется вход..." : "Войти"}
              </button>
            </form>

            <p className="muted">Demo: analyst@example.com / Password123! или admin@example.com / Admin123!</p>
          </div>
        </div>
      </div>
    </section>
  );
}
