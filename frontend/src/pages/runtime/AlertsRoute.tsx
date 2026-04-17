import { useEffect, useState } from "react";

import { getAlertRules, type AlertRule } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function AlertsRoute() {
  const { session } = useAuth();
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadAlertRules() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        setAlertRules(await getAlertRules(userId));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить правила";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadAlertRules();
  }, [session]);

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Alert rules</p>
        <h2>Правила наблюдения</h2>
        <p>На этой странице пользователь управляет порогами и типами событий, привязанными к индикаторам.</p>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
      </div>

      <section className="panel">
        <h3>Текущие правила</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Индикатор</th>
              <th>Условие</th>
              <th>Порог</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {alertRules.map((rule) => (
              <tr key={rule.id}>
                <td>{rule.indicatorName}</td>
                <td>{rule.conditionType}</td>
                <td>{rule.thresholdValue}</td>
                <td>{rule.enabled ? "Включено" : "Отключено"}</td>
              </tr>
            ))}
            {!alertRules.length && !isLoading ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  Правила еще не созданы.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </section>
  );
}
