import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  getIndicatorDetails,
  getIndicators,
  getUpcomingReleases,
  getWatchlist,
  type IndicatorDetails,
  type IndicatorSummary,
  type ReleaseEvent,
  type WatchlistEntry,
} from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";
import { BarsTrendChart, Sparkline, type ChartPoint } from "../../shared/components/charts";
import { TradingViewEconomicMap } from "../../shared/components/TradingViewEconomicMap";
import { TradingViewWidget } from "../../shared/components/TradingViewWidget";

type IndicatorSnapshot = {
  id: number;
  code: string;
  name: string;
  category: string;
  latestValue: null | number;
  previousValue: null | number;
  chartValues: number[];
};

const miniChartScript = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
const screenerScript = "https://s3.tradingview.com/external-embedding/embed-widget-screener.js";

const marketWidgets = [
  {
    title: "M2 Money Stock",
    symbol: "FRED:WM2NS",
    label: "WM2NS chart",
    url: "https://www.tradingview.com/symbols/FRED-WM2NS/",
  },
  {
    title: "S&P 500",
    symbol: "SP500",
    label: "SP500 chart",
    url: "https://ru.tradingview.com/symbols/SP500/",
  },
  {
    title: "Gold",
    symbol: "TVC:GOLD",
    label: "Gold chart",
    url: "https://www.tradingview.com/symbols/GOLD/?exchange=TVC",
  },
  {
    title: "WTI Oil",
    symbol: "TVC:USOIL",
    label: "USOIL chart",
    url: "https://www.tradingview.com/symbols/USOIL/?exchange=TVC",
  },
];

function buildMiniWidgetConfig(symbol: string) {
  return {
    symbol,
    chartOnly: false,
    dateRange: "12M",
    noTimeScale: false,
    colorTheme: "dark",
    isTransparent: false,
    locale: "ru",
    width: "100%",
    autosize: true,
    height: "100%",
  };
}

function buildFxScreenerConfig() {
  return {
    width: "100%",
    height: 550,
    defaultColumn: "overview",
    defaultScreen: "general",
    showToolbar: true,
    locale: "ru",
    market: "forex",
    colorTheme: "dark",
    isTransparent: false,
  };
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDelta(current: null | number, previous: null | number) {
  if (current === null || previous === null) {
    return "Нет прошлой точки";
  }

  const diff = Number((current - previous).toFixed(2));
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff} к пред. релизу`;
}

function getGroupedReleaseCounts(releases: ReleaseEvent[]): ChartPoint[] {
  const grouped = new Map<string, number>();

  releases.forEach((release) => {
    const key = new Date(release.scheduledAt).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "short",
    });
    grouped.set(key, (grouped.get(key) ?? 0) + 1);
  });

  return Array.from(grouped.entries()).map(([label, value]) => ({ label, value }));
}

function getCategoryMix(indicators: IndicatorSummary[]): ChartPoint[] {
  const grouped = new Map<string, number>();

  indicators.forEach((indicator) => {
    grouped.set(indicator.category, (grouped.get(indicator.category) ?? 0) + 1);
  });

  return Array.from(grouped.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value);
}

function toSnapshot(indicator: IndicatorDetails): IndicatorSnapshot {
  const latest = indicator.history[indicator.history.length - 1] ?? null;

  return {
    id: indicator.id,
    code: indicator.code,
    name: indicator.name,
    category: indicator.category,
    latestValue: latest?.actualValue ?? null,
    previousValue: latest?.previousValue ?? null,
    chartValues: indicator.history.map((point) => point.actualValue),
  };
}

function getSnapshotColor(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("inflation")) {
    return "#9d5cff";
  }

  if (normalized.includes("monetary")) {
    return "#2fd6ff";
  }

  if (normalized.includes("growth")) {
    return "#5f8cff";
  }

  return "#3ddc97";
}

export function DashboardRoute() {
  const { session } = useAuth();
  const [releases, setReleases] = useState<ReleaseEvent[]>([]);
  const [indicators, setIndicators] = useState<IndicatorSummary[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [snapshots, setSnapshots] = useState<IndicatorSnapshot[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.userId;

    async function loadDashboard() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const [indicatorRows, upcomingReleases, watchlistRows] = await Promise.all([
          getIndicators(),
          getUpcomingReleases(7),
          getWatchlist(userId),
        ]);

        setIndicators(indicatorRows);
        setReleases(upcomingReleases);
        setWatchlist(watchlistRows);

        const sourceIds =
          watchlistRows.length > 0
            ? watchlistRows.slice(0, 4).map((item) => item.indicatorId)
            : indicatorRows.slice(0, 4).map((item) => item.id);

        const details = await Promise.all(sourceIds.map((indicatorId) => getIndicatorDetails(indicatorId)));
        setSnapshots(details.map(toSnapshot));
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить дашборд";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, [session]);

  const releasePulse = useMemo(() => getGroupedReleaseCounts(releases), [releases]);
  const categoryMix = useMemo(() => getCategoryMix(indicators), [indicators]);

  return (
    <section className="page-grid">
      {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}

      <div className="metrics-grid metrics-grid--dense">
        {snapshots.map((snapshot) => (
          <Link key={snapshot.id} className="kpi-card kpi-card--dark kpi-card--interactive" to={`/indicators/${snapshot.id}`}>
            <div className="kpi-card__header">
              <div>
                <span>{snapshot.code}</span>
                <strong>{snapshot.latestValue ?? "—"}</strong>
              </div>
            </div>
            <p>{snapshot.name}</p>
            <p className="kpi-card__subnote">{formatDelta(snapshot.latestValue, snapshot.previousValue)}</p>
            <Sparkline
              className="kpi-sparkline"
              values={snapshot.chartValues.length ? snapshot.chartValues : [0, 0]}
              stroke={getSnapshotColor(snapshot.category)}
              fill={`${getSnapshotColor(snapshot.category)}33`}
            />
          </Link>
        ))}

        {!snapshots.length && !isLoading ? (
          <article className="kpi-card kpi-card--dark">
            <div className="kpi-card__header">
              <div>
                <span>Indicator feed</span>
                <strong>—</strong>
              </div>
            </div>
            <p>Мини-графики появятся после загрузки индикаторов в каталог.</p>
          </article>
        ) : null}
      </div>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Market proxies</p>
            <h3>Готовые TradingView-графики по ключевым рыночным сериям</h3>
            <p>Доходности, доллар, золото и нефть помогают быстро увидеть рыночный фон вокруг макроданных.</p>
          </div>
          <Link className="secondary-button secondary-button--dark" to="/markets">
            Открыть Markets
          </Link>
        </div>

        <div className="tv-mini-grid">
          {marketWidgets.map((widget) => (
            <TradingViewWidget
              key={widget.symbol}
              className="tv-widget-shell tv-widget-shell--mini"
              scriptSrc={miniChartScript}
              config={buildMiniWidgetConfig(widget.symbol)}
              title={widget.title}
              symbolUrl={widget.url}
              symbolLabel={widget.label}
              minHeight={250}
            />
          ))}
        </div>
      </section>

      <div className="analytics-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Release pulse</p>
              <h3>Интенсивность публикаций по дням</h3>
              <p>Плотность ближайших релизов в недельном окне.</p>
            </div>
          </div>
          <BarsTrendChart points={releasePulse} color="#2fd6ff" />
        </section>

        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Coverage mix</p>
              <h3>Покрытие по категориям</h3>
              <p>Какие макротемы сейчас представлены в каталоге сильнее всего.</p>
            </div>
          </div>
          <BarsTrendChart points={categoryMix} color="#8b6dff" />
        </section>
      </div>

      <div className="panel-grid">
        <section className="panel panel--dark">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Upcoming events</p>
              <h3>Ближайшие рыночные события</h3>
              <p>Главные публикации, которые стоит держать в поле зрения на этой неделе.</p>
            </div>
          </div>

          <div className="table-wrap table-wrap--dark">
            <table className="table">
              <thead>
                <tr>
                  <th>Страна</th>
                  <th>Индикатор</th>
                  <th>Дата</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {releases.map((release) => (
                  <tr key={release.id}>
                    <td>{release.countryCode}</td>
                    <td>{release.indicatorName}</td>
                    <td>{formatDateTime(release.scheduledAt)}</td>
                    <td>
                      <span className="status-badge status-badge--scheduled">{release.status}</span>
                    </td>
                  </tr>
                ))}
                {!releases.length && !isLoading ? (
                  <tr>
                    <td colSpan={4}>
                      <p className="empty-state">На ближайшие дни пока нет запланированных релизов.</p>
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
              <p className="eyebrow">Watchlist desk</p>
              <h3>Приоритетные серии аналитика</h3>
              <p>Карточки ниже ведут сразу в детальный обзор соответствующего индикатора.</p>
            </div>
          </div>

          <div className="watchlist-list">
            {watchlist.map((entry) => (
              <Link
                key={entry.id}
                className="watchlist-item watchlist-item--dark watchlist-item--interactive"
                to={`/indicators/${entry.indicatorId}`}
              >
                <div className="watchlist-item__top">
                  <div>
                    <span className="list-card__label">{entry.indicatorCode}</span>
                    <h3>{entry.indicatorName}</h3>
                    <p>Открыть карточку индикатора и посмотреть историю, релизы и текущее состояние серии.</p>
                  </div>
                </div>
              </Link>
            ))}

            {!watchlist.length && !isLoading ? (
              <div className="empty-panel empty-panel--dark">
                <p className="empty-state">Watchlist пока пуст. Добавьте сюда ключевые серии из каталога.</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <div className="dashboard-market-intel">
        <TradingViewEconomicMap
          className="panel panel--dark tv-widget-shell tv-widget-shell--map"
          title="Economic map"
          description="Geographic view of the current macro backdrop across countries and regions."
          minHeight={560}
        />

        <TradingViewWidget
          className="panel panel--dark tv-widget-shell tv-widget-shell--large"
          scriptSrc={screenerScript}
          config={buildFxScreenerConfig()}
          eyebrow="FX desk"
          title="Forex screener"
          description="Sortable FX universe with overview metrics, movers, and quick filtering."
          symbolUrl="https://www.tradingview.com/markets/currencies/"
          symbolLabel="Forex Screener"
          minHeight={560}
        />
      </div>
    </section>
  );
}
