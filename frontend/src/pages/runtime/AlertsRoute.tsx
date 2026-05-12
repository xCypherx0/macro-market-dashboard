import { useEffect, useState } from "react";

import { getAlertRules, type AlertRule } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

function getRuleStatusClass(enabled: boolean) {
  return enabled ? "status-badge status-badge--enabled" : "status-badge status-badge--disabled";
}

function prettifyCondition(condition: string) {
  switch (condition) {
    case "GREATER_THAN":
      return "Выше порога";
    case "LESS_THAN":
      return "Ниже порога";
    default:
      return condition;
  }
}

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
        const message = error instanceof Error ? error.message : "Не удалось загрузить правила наблюдения";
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
        <div className="hero-layout">
          <div>
            <p className="eyebrow">Signal engine</p>
            <h2>Правила, которые помогают не пропустить движение</h2>
            <p>
              На этой странице собраны пороговые условия и наблюдения, связанные с конкретными индикаторами. Это
              управляемый слой сигналов поверх календаря и исторических данных.
            </p>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
          </div>

          <aside className="hero-side">
            <span className="sidebar-card__eyebrow">Coverage</span>
            <strong>{alertRules.length} правил в системе</strong>
            <p>Даже в MVP это уже рабочая модель наблюдения за сериями с важными порогами и статусами.</p>
          </aside>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Alert rules</p>
            <h3>Текущие пользовательские правила</h3>
            <p>Пороговые сценарии по индикаторам, которые стоит пересматривать при изменении рыночной картины.</p>
          </div>
        </div>

        <div className="alerts-list">
          {alertRules.map((rule) => (
            <article key={rule.id} className="alert-card">
              <div className="alert-card__top">
                <div>
                  <span className="list-card__label">Rule #{rule.id}</span>
                  <h3>{rule.indicatorName}</h3>
                  <p>
                    Условие: <strong>{prettifyCondition(rule.conditionType)}</strong>, порог:{" "}
                    <strong>{rule.thresholdValue}</strong>
                  </p>
                </div>

                <span className={getRuleStatusClass(rule.enabled)}>
                  {rule.enabled ? "Активно" : "Отключено"}
                </span>
              </div>
            </article>
          ))}

          {!alertRules.length && !isLoading ? (
            <div className="empty-panel">
              <p className="empty-state">Пользовательские правила пока не созданы.</p>
            </div>
          ) : null}
        </div>
      </section>
    </section>
  );
}
