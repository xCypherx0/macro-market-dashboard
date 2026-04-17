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
        <p className="eyebrow">Вход</p>
        <h1>FinMarket Monitor</h1>
        <p>
          Веб-клиент для курсового проекта по мониторингу CPI, PPI, ставок, GDP, PMI и календаря
          макроэкономических публикаций.
        </p>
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
        <p className="muted">Demo-профиль: analyst@example.com / Password123!</p>
      </div>
    </section>
  );
}
