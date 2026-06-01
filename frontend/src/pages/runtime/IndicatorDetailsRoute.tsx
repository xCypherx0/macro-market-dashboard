import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  addWatchlistIndicator,
  getAlertRules,
  getIndicatorDetails,
  getWatchlist,
  removeWatchlistIndicator,
  type AlertRule,
  type IndicatorDetails,
  type IndicatorHistoryPoint,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";
import { AreaTrendChart, type ChartPoint } from "../../shared/components/charts";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getImportanceClass(importance: string) {
  const normalized = importance.toLowerCase();

  if (normalized === "high") {
    return "importance-badge importance-badge--high";
  }

  if (normalized === "medium") {
    return "importance-badge importance-badge--medium";
  }

  return "importance-badge importance-badge--low";
}

function getLastActual(history: IndicatorHistoryPoint[]) {
  return history.length ? history[history.length - 1].actualValue : null;
}

function getAverageActual(history: IndicatorHistoryPoint[]) {
  if (!history.length) {
    return null;
  }

  const total = history.reduce((sum, point) => sum + point.actualValue, 0);
  return (total / history.length).toFixed(2);
}

function translateCategory(category: string) {
  switch (category) {
    case "Inflation":
      return "Инфляция";
    case "Growth":
      return "Экономический рост";
    case "Labor Market":
      return "Рынок труда";
    case "Monetary Policy":
      return "Денежно-кредитная политика";
    case "Capital Flows":
      return "Потоки капитала";
    case "External Sector":
      return "Внешний сектор";
    case "FX":
      return "Валютный рынок";
    default:
      return category;
  }
}

function translateCountryName(countryName: string) {
  switch (countryName) {
    case "United States":
      return "США";
    case "Japan":
      return "Японии";
    case "China":
      return "Китаю";
    case "United Kingdom":
      return "Великобритании";
    default:
      return countryName;
  }
}

function buildWorldBankDescription(indicator: IndicatorDetails) {
  if (!indicator.code.startsWith("WB_")) {
    return indicator.description;
  }

  const parts = indicator.code.split("_");
  const suffix = parts.slice(2).join("_");
  const sourceLabel = suffix.endsWith("_M") ? "Global Economic Monitor" : "World Development Indicators";
  const frequencyLabel = suffix.endsWith("_M") ? "ежемесячно" : "ежегодно";
  const seriesName = (() => {
    switch (suffix) {
      case "CPI":
        return "Consumer Price Inflation";
      case "GDP":
        return "GDP Growth";
      case "UNEMP":
        return "Unemployment Rate";
      case "RATE":
        return "Lending Rate";
      case "FDI":
        return "FDI Net Inflows (% GDP)";
      case "EXPORTS_GDP":
        return "Exports of Goods and Services (% GDP)";
      case "CPI_YOY_M":
        return "CPI Price YoY (Monthly)";
      case "CORE_CPI_M":
        return "Core CPI (Monthly)";
      case "FX_USD_M":
        return "Exchange Rate vs USD (Monthly)";
      case "EXPORTS_USD_M":
        return "Merchandise Exports (Monthly)";
      default:
        return "";
    }
  })();
  const countryName = translateCountryName(seriesName ? indicator.name.replace(` ${seriesName}`, "") : indicator.name);

  const lead = (() => {
    switch (suffix) {
      case "CPI":
        return `Показатель отражает годовую инфляцию потребительских цен по ${countryName}.`;
      case "GDP":
        return `Показатель отражает темпы реального экономического роста по ${countryName}.`;
      case "UNEMP":
        return `Показатель характеризует уровень безработицы по ${countryName} как долю рабочей силы.`;
      case "RATE":
        return `Показатель отражает средний уровень кредитных ставок по ${countryName}.`;
      case "FDI":
        return `Показатель показывает чистый приток прямых иностранных инвестиций по ${countryName} в процентах к ВВП.`;
      case "EXPORTS_GDP":
        return `Показатель отражает долю экспорта товаров и услуг в ВВП ${countryName}.`;
      case "CPI_YOY_M":
        return `Показатель отражает месячную динамику потребительской инфляции по ${countryName} в годовом выражении.`;
      case "CORE_CPI_M":
        return `Показатель отражает базовую инфляцию по ${countryName} без наиболее волатильных компонентов потребительской корзины.`;
      case "FX_USD_M":
        return `Показатель отражает средний обменный курс национальной валюты по ${countryName} к доллару США.`;
      case "EXPORTS_USD_M":
        return `Показатель отражает стоимость товарного экспорта по ${countryName} в месячном выражении.`;
      default:
        return `Показатель отражает динамику макроэкономической серии ${indicator.name}.`;
    }
  })();

  const interpretation = (() => {
    switch (suffix) {
      case "CPI":
      case "CPI_YOY_M":
        return "Рост значения обычно указывает на усиление инфляционного давления и влияет на ожидания по ставкам и политике центрального банка.";
      case "CORE_CPI_M":
        return "Серия полезна для оценки более устойчивого инфляционного тренда без краткосрочного шума от волатильных компонентов.";
      case "GDP":
        return "Показатель помогает оценивать силу делового цикла, устойчивость спроса и общий макроэкономический фон.";
      case "UNEMP":
        return "Снижение безработицы обычно говорит об укреплении рынка труда, а рост может сигнализировать о замедлении экономики.";
      case "RATE":
        return "Серия помогает оценивать стоимость кредитования и общий уровень жесткости финансовых условий.";
      case "FDI":
        return "Показатель важен для оценки инвестиционной привлекательности экономики и интереса внешнего капитала.";
      case "EXPORTS_GDP":
      case "EXPORTS_USD_M":
        return "Серия показывает чувствительность экономики к внешнему спросу и динамике мировой торговли.";
      case "FX_USD_M":
        return "Динамика курса важна для оценки импортируемой инфляции, внешней устойчивости и давления на финансовые рынки.";
      default:
        return "Серия может использоваться для мониторинга общего макроэкономического фона и поиска важных изменений в динамике показателя.";
    }
  })();

  return `${lead} ${interpretation} Источник: ${sourceLabel}. Частота обновления: ${frequencyLabel}. Категория: ${translateCategory(indicator.category)}. Единица измерения: ${indicator.unit}.`;
}

function getTrendPoints(history: IndicatorHistoryPoint[]): ChartPoint[] {
  return history.map((point) => ({
    label: new Date(point.referenceDate).toLocaleDateString("ru-RU", {
      month: "short",
      year: "2-digit",
    }),
    value: point.actualValue,
  }));
}

function sortHistoryDescending(history: IndicatorHistoryPoint[]) {
  return [...history].sort(
    (left, right) => new Date(right.referenceDate).getTime() - new Date(left.referenceDate).getTime(),
  );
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

function isAlertRuleTriggered(rule: AlertRule, latestActual: number | null) {
  if (!rule.enabled || latestActual === null) {
    return false;
  }

  if (rule.conditionType === "GREATER_THAN") {
    return latestActual > rule.thresholdValue;
  }

  if (rule.conditionType === "LESS_THAN") {
    return latestActual < rule.thresholdValue;
  }

  return false;
}

function getAlertStatusClass(enabled: boolean, triggered: boolean) {
  if (!enabled) {
    return "status-badge status-badge--disabled";
  }

  return triggered ? "status-badge status-badge--triggered" : "status-badge status-badge--idle";
}

function getAlertStatusLabel(enabled: boolean, triggered: boolean) {
  if (!enabled) {
    return "Отключен";
  }

  return triggered ? "Сработал" : "Не сработал";
}

export function IndicatorDetailsRoute() {
  const { indicatorId } = useParams();
  const { session } = useAuth();
  const [indicator, setIndicator] = useState<IndicatorDetails | null>(null);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);

  useEffect(() => {
    async function loadIndicatorDetails() {
      if (!indicatorId) {
        setErrorMessage("Идентификатор индикатора не указан.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      setActionMessage("");

      try {
        const numericIndicatorId = Number(indicatorId);
        const [details, watchlistRows, userAlertRules] = await Promise.all([
          getIndicatorDetails(numericIndicatorId),
          session ? getWatchlist(session.userId) : Promise.resolve([]),
          session ? getAlertRules(session.userId) : Promise.resolve([]),
        ]);

        setIndicator(details);
        setAlertRules(userAlertRules);
        setIsInWatchlist(watchlistRows.some((row) => row.indicatorId === details.id));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Не удалось загрузить карточку индикатора.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicatorDetails();
  }, [indicatorId, session]);

  async function handleWatchlistAction() {
    if (!session || !indicator) {
      return;
    }

    setActionMessage("");
    setErrorMessage("");
    setIsUpdatingWatchlist(true);

    try {
      if (isInWatchlist) {
        await removeWatchlistIndicator(session.userId, indicator.id);
        setIsInWatchlist(false);
        setActionMessage("Индикатор удален из watchlist.");
      } else {
        await addWatchlistIndicator(session.userId, indicator.id);
        setIsInWatchlist(true);
        setActionMessage("Индикатор добавлен в watchlist.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось обновить watchlist.";
      setActionMessage(message);
    } finally {
      setIsUpdatingWatchlist(false);
    }
  }

  const history = indicator?.history ?? [];
  const upcomingReleases = indicator?.upcomingReleases ?? [];
  const latestActual = getLastActual(history);
  const historyAverage = getAverageActual(history);
  const latestHistory = useMemo(() => history.slice(-12), [history]);
  const displayedHistory = useMemo(() => sortHistoryDescending(history), [history]);
  const trendPoints = useMemo(() => getTrendPoints(latestHistory), [latestHistory]);
  const displayedDescription = useMemo(() => (indicator ? buildWorldBankDescription(indicator) : ""), [indicator]);
  const indicatorAlertRules = useMemo(
    () =>
      alertRules
        .filter((rule) => rule.indicatorId === indicator?.id)
        .map((rule) => ({
          ...rule,
          triggered: isAlertRuleTriggered(rule, latestActual),
        })),
    [alertRules, indicator?.id, latestActual],
  );
  const triggeredAlertsCount = indicatorAlertRules.filter((rule) => rule.triggered).length;

  return (
    <section className="page-grid">
      <div className="hero-card hero-card--dark">
        <div className="indicator-hero">
          <div className="indicator-summary">
            <p className="eyebrow">Indicator card</p>
            <span className="indicator-code">{indicator?.code ?? `Series #${indicatorId}`}</span>
            <h2 className="indicator-title">{indicator ? indicator.name : "Карточка индикатора"}</h2>
            <p>{displayedDescription || "Здесь отображаются история значений, ближайшие публикации и пользовательские сигналы по выбранной серии."}</p>

            <div className="indicator-meta">
              {indicator ? <span className="pill">{indicator.category}</span> : null}
              {indicator ? <span className="pill">{indicator.unit}</span> : null}
              {latestActual !== null ? (
                <span className="pill pill--accent">Последний факт: {latestActual}</span>
              ) : null}
              {indicatorAlertRules.length ? (
                <span className={triggeredAlertsCount ? "pill pill--success" : "pill pill--ghost"}>
                  Алерты: {triggeredAlertsCount}/{indicatorAlertRules.length}
                </span>
              ) : null}
            </div>

            <div className="inline-actions">
              <Link className="secondary-button secondary-button--dark" to="/indicators">
                Вернуться в каталог
              </Link>
              <button
                className="primary-button"
                type="button"
                onClick={handleWatchlistAction}
                disabled={!indicator || isUpdatingWatchlist}
              >
                {isUpdatingWatchlist
                  ? "Обновление..."
                  : isInWatchlist
                    ? "Удалить из watchlist"
                    : "Добавить в watchlist"}
              </button>
            </div>

            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
            {actionMessage ? <p className="status-line">{actionMessage}</p> : null}
          </div>

          <aside className="market-note">
            <span className="sidebar-card__eyebrow">Quick snapshot</span>
            <strong>Контекст по серии</strong>
            <div className="summary-grid">
              <div className="summary-stat summary-stat--dark">
                <span>History points</span>
                <strong>{history.length}</strong>
                <p>Наблюдений в ряду</p>
              </div>
              <div className="summary-stat summary-stat--dark">
                <span>Next releases</span>
                <strong>{upcomingReleases.length}</strong>
                <p>Окно будущих событий</p>
              </div>
              <div className="summary-stat summary-stat--dark">
                <span>Average</span>
                <strong>{historyAverage ?? "—"}</strong>
                <p>Средний факт по истории</p>
              </div>
              <div className="summary-stat summary-stat--dark">
                <span>Alert status</span>
                <strong>{indicatorAlertRules.length ? `${triggeredAlertsCount}/${indicatorAlertRules.length}` : "0"}</strong>
                <p>{indicatorAlertRules.length ? "Сработавших правил по серии" : "Правила не заданы"}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Alert status</p>
            <h3>Статус пользовательских алертов</h3>
            <p>Проверка правил идет по последнему фактическому значению выбранной серии.</p>
          </div>
        </div>

        <div className="alerts-list">
          {indicatorAlertRules.map((rule) => (
            <article key={rule.id} className="alert-card">
              <div className="alert-card__top">
                <div>
                  <span className="list-card__label">Rule #{rule.id}</span>
                  <h3>{prettifyCondition(rule.conditionType)}</h3>
                  <p>
                    Порог: <strong>{rule.thresholdValue}</strong>, последний факт:{" "}
                    <strong>{latestActual ?? "—"}</strong>
                  </p>
                </div>

                <span className={getAlertStatusClass(rule.enabled, rule.triggered)}>
                  {getAlertStatusLabel(rule.enabled, rule.triggered)}
                </span>
              </div>
            </article>
          ))}

          {!indicatorAlertRules.length && !isLoading ? (
            <div className="empty-panel empty-panel--dark">
              <p className="empty-state">Для этой серии пока нет пользовательских алертов.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Trend view</p>
            <h3>Динамика фактических значений</h3>
            <p>График показывает последние 12 наблюдений, чтобы ось времени оставалась читаемой.</p>
          </div>
        </div>
        <AreaTrendChart points={trendPoints} stroke="#7d8cff" fill="rgba(125, 140, 255, 0.22)" />
      </section>

      <div className="panel-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">History table</p>
              <h3>История значений</h3>
              <p>Таблица теперь начинается с последних наблюдений и удобнее для быстрой сверки.</p>
            </div>
          </div>

          <div className="table-wrap table-wrap--dark">
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Страна</th>
                  <th>Факт</th>
                  <th>Предыдущее</th>
                  <th>Важность</th>
                </tr>
              </thead>
              <tbody>
                {displayedHistory.map((point) => (
                  <tr key={`${point.countryCode}-${point.referenceDate}`}>
                    <td>{formatDate(point.referenceDate)}</td>
                    <td>{point.countryName}</td>
                    <td className="table-value">{point.actualValue}</td>
                    <td>{point.previousValue ?? "—"}</td>
                    <td>
                      <span className={getImportanceClass(point.importance)}>{point.importance}</span>
                    </td>
                  </tr>
                ))}
                {!displayedHistory.length && !isLoading ? (
                  <tr>
                    <td colSpan={5}>
                      <p className="empty-state">История по этой серии пока отсутствует.</p>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Release schedule</p>
              <h3>Ближайшие публикации</h3>
              <p>План будущих релизов, связанных с выбранным показателем.</p>
            </div>
          </div>

          <div className="calendar-list">
            {upcomingReleases.map((release) => (
              <article key={release.id} className="event-card event-card--dark">
                <div className="event-card__top">
                  <div>
                    <span className="list-card__label">{release.countryCode}</span>
                    <h3>{release.indicatorName}</h3>
                    <p>{formatDateTime(release.scheduledAt)}</p>
                  </div>
                  <span className="status-badge status-badge--scheduled">{release.status}</span>
                </div>
              </article>
            ))}

            {!upcomingReleases.length && !isLoading ? (
              <div className="empty-panel empty-panel--dark">
                <p className="empty-state">Для этой серии пока нет будущих релизов.</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </section>
  );
}
