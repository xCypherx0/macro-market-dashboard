import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { login, register } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

type AuthMode = "login" | "register";

function getAuthErrorMessage(mode: AuthMode, error: unknown) {
  const fallbackMessage =
    mode === "login" ? "Не удалось выполнить вход." : "Не удалось зарегистрировать пользователя.";

  if (!(error instanceof Error)) {
    return fallbackMessage;
  }

  if (mode === "login" && (error.message.includes("401") || error.message === "Unauthorized")) {
    return "Неверный email или пароль.";
  }

  if (mode === "register" && (error.message.includes("409") || error.message === "Conflict")) {
    return "Пользователь с таким email уже существует.";
  }

  return error.message || fallbackMessage;
}

export function LoginRoute() {
  const navigate = useNavigate();
  const { session, signIn } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("analyst@example.com");
  const [password, setPassword] = useState("Password123!");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (session) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, session]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage("");

    if (nextMode === "login") {
      setDisplayName("");
      setEmail("analyst@example.com");
      setPassword("Password123!");
      return;
    }

    setEmail("");
    setPassword("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const nextSession =
        mode === "login"
          ? await login(email, password)
          : await register({
              displayName,
              email,
              password,
            });

      signIn(nextSession);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(mode, error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const isRegisterMode = mode === "register";

  return (
    <section className="login-page">
      <div className="login-card">
        <div className="login-layout">
          <aside className="login-hero">
            <p className="eyebrow">FinMarket Monitor</p>
            <h1 className="login-hero__title">Макроэкономическая платформа для ежедневного обзора мирового рынка</h1>
            <p>
              Интерфейс собран как единое рабочее пространство аналитика: индикаторы, релизы, watchlist,
              алерты и импорт данных в одном приложении.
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
              <p className="eyebrow">{isRegisterMode ? "Sign up" : "Sign in"}</p>
              <h1>{isRegisterMode ? "Регистрация нового аналитика" : "Вход в рабочее пространство"}</h1>
              <p className="muted">
                {isRegisterMode
                  ? "Создайте обычную пользовательскую учетную запись и сразу попадете в приложение."
                  : "Используйте demo-учетную запись аналитика или администратора для проверки сценариев."}
              </p>
            </div>

            <div className="auth-mode-switch" role="tablist" aria-label="Auth mode">
              <button
                type="button"
                className={isRegisterMode ? "auth-mode-switch__button" : "auth-mode-switch__button auth-mode-switch__button--active"}
                onClick={() => switchMode("login")}
              >
                Вход
              </button>
              <button
                type="button"
                className={isRegisterMode ? "auth-mode-switch__button auth-mode-switch__button--active" : "auth-mode-switch__button"}
                onClick={() => switchMode("register")}
              >
                Регистрация
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              {isRegisterMode ? (
                <label className="field">
                  <span>Имя</span>
                  <input
                    type="text"
                    placeholder="Например: Market Analyst"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    required
                    maxLength={120}
                  />
                </label>
              ) : null}

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  placeholder="analyst@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Пароль</span>
                <input
                  type="password"
                  placeholder="Минимум 6 символов"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                />
              </label>
              {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isRegisterMode
                    ? "Создается аккаунт..."
                    : "Выполняется вход..."
                  : isRegisterMode
                    ? "Зарегистрироваться"
                    : "Войти"}
              </button>
            </form>

            <p className="muted">
              Demo: analyst@example.com / Password123! или admin@example.com / Admin123!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
