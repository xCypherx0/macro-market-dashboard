import { useEffect, useState } from "react";

import {
  createAlertRule,
  deleteAlertRule,
  getAlertRules,
  getIndicators,
  type AlertRule,
  type CreateAlertRuleRequest,
  type IndicatorSummary,
} from "../../shared/api/finmonitorApi";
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

function getDefaultFormState(indicators: IndicatorSummary[]): CreateAlertRuleRequest {
  return {
    indicatorId: indicators[0]?.id ?? 0,
    conditionType: "GREATER_THAN",
    thresholdValue: 0,
    enabled: true,
  };
}

export function AlertsRoute() {
  const { session } = useAuth();
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [indicators, setIndicators] = useState<IndicatorSummary[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingRuleId, setDeletingRuleId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CreateAlertRuleRequest>({
    indicatorId: 0,
    conditionType: "GREATER_THAN",
    thresholdValue: 0,
    enabled: true,
  });

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadPageData() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const [rules, indicatorOptions] = await Promise.all([getAlertRules(userId), getIndicators()]);
        setAlertRules(rules);
        setIndicators(indicatorOptions);
        setFormState((currentState) =>
          currentState.indicatorId
            ? currentState
            : getDefaultFormState(indicatorOptions),
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Не удалось загрузить правила наблюдения";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadPageData();
  }, [session]);

  function updateFormState<K extends keyof CreateAlertRuleRequest>(field: K, value: CreateAlertRuleRequest[K]) {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!session) {
      return;
    }

    if (!formState.indicatorId) {
      setErrorMessage("Выберите индикатор для правила.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const createdRule = await createAlertRule(session.userId, formState);
      setAlertRules((currentRules) => [createdRule, ...currentRules]);
      setSuccessMessage("Правило создано и добавлено в список алертов.");
      setFormState((currentState) => ({
        ...currentState,
        thresholdValue: 0,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось создать правило.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteRule(alertRuleId: number) {
    if (!session) {
      return;
    }

    setDeletingRuleId(alertRuleId);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await deleteAlertRule(session.userId, alertRuleId);
      setAlertRules((currentRules) => currentRules.filter((rule) => rule.id !== alertRuleId));
      setSuccessMessage("Правило удалено из списка алертов.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось удалить правило.";
      setErrorMessage(message);
    } finally {
      setDeletingRuleId(null);
    }
  }

  return (
    <section className="page-grid">
      <div className="hero-card">
        <div className="hero-layout">
          <div>
            <p className="eyebrow">Signal engine</p>
            <h2>Правила, которые помогают не пропустить движение</h2>
            <p>
              На этой странице собраны пороговые условия для макроэкономических индикаторов.
              Алерт нужен, чтобы быстро зафиксировать важный уровень по серии и затем отслеживать
              его в общем списке правил.
            </p>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
            {successMessage ? <p className="status-line">{successMessage}</p> : null}
          </div>

          <aside className="hero-side">
            <span className="sidebar-card__eyebrow">Coverage</span>
            <strong>{alertRules.length} правил в системе</strong>
            <p>
              В текущей версии можно задать пользовательское правило по индикатору, типу
              порога и числовому значению.
            </p>
          </aside>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Create rule</p>
            <h3>Добавить новый алерт</h3>
            <p>Выберите серию, условие и пороговое значение. Правило сразу появится в списке ниже.</p>
          </div>
        </div>

        <form className="alert-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Индикатор</span>
            <select
              value={formState.indicatorId}
              onChange={(event) => updateFormState("indicatorId", Number(event.target.value))}
              disabled={!indicators.length || isSubmitting}
            >
              {!indicators.length ? <option value={0}>Нет доступных индикаторов</option> : null}
              {indicators.map((indicator) => (
                <option key={indicator.id} value={indicator.id}>
                  {indicator.code} · {indicator.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Условие</span>
            <select
              value={formState.conditionType}
              onChange={(event) =>
                updateFormState(
                  "conditionType",
                  event.target.value as CreateAlertRuleRequest["conditionType"],
                )
              }
              disabled={isSubmitting}
            >
              <option value="GREATER_THAN">Выше порога</option>
              <option value="LESS_THAN">Ниже порога</option>
            </select>
          </label>

          <label className="field">
            <span>Пороговое значение</span>
            <input
              type="number"
              step="0.1"
              value={String(formState.thresholdValue)}
              onChange={(event) => updateFormState("thresholdValue", Number(event.target.value))}
              disabled={isSubmitting}
            />
          </label>

          <div className="field field--checkbox">
            <span>Статус</span>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={formState.enabled}
                onChange={(event) => updateFormState("enabled", event.target.checked)}
                disabled={isSubmitting}
              />
              <span>Сразу включить правило</span>
            </label>
          </div>

          <div className="alert-form__actions">
            <button
              type="submit"
              className="primary-button"
              disabled={isSubmitting || !indicators.length}
            >
              {isSubmitting ? "Создание..." : "Создать алерт"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Alert rules</p>
            <h3>Текущие пользовательские правила</h3>
            <p>Пороговые сценарии по индикаторам, которые стоит пересматривать при изменении рынка.</p>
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

              <div className="alert-card__actions">
                <button
                  type="button"
                  className="secondary-button secondary-button--danger"
                  onClick={() => void handleDeleteRule(rule.id)}
                  disabled={deletingRuleId === rule.id}
                >
                  {deletingRuleId === rule.id ? "Удаление..." : "Удалить"}
                </button>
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
