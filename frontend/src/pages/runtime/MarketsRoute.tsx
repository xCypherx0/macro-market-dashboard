import { TradingViewWidget } from "../../shared/components/TradingViewWidget";

const advancedChartScript = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
const miniChartScript = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";

const dashboardWidgets = [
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

const marketCharts = [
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
    title: "10Y Breakeven Inflation",
    symbol: "FRED:T10YIE",
    label: "T10YIE chart",
    url: "https://www.tradingview.com/symbols/FRED-T10YIE/",
  },
  {
    title: "SOFR",
    symbol: "FRED:SOFR",
    label: "SOFR chart",
    url: "https://www.tradingview.com/symbols/FRED-SOFR/",
  },
  {
    title: "Silver",
    symbol: "TVC:SILVER",
    label: "Silver chart",
    url: "https://www.tradingview.com/symbols/SILVER/",
  },
  {
    title: "Gold",
    symbol: "TVC:GOLD",
    label: "Gold chart",
    url: "https://www.tradingview.com/symbols/GOLD/?exchange=TVC",
  },
  {
    title: "Copper",
    symbol: "COPPER",
    label: "Copper chart",
    url: "https://www.tradingview.com/symbols/COPPER/",
  },
  {
    title: "WTI Oil",
    symbol: "TVC:USOIL",
    label: "USOIL chart",
    url: "https://www.tradingview.com/symbols/USOIL/",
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

function buildAdvancedWidgetConfig(symbol: string) {
  return {
    allow_symbol_change: true,
    calendar: false,
    details: false,
    hide_side_toolbar: true,
    hide_top_toolbar: false,
    hide_legend: false,
    hide_volume: false,
    hotlist: false,
    interval: "D",
    locale: "ru",
    save_image: false,
    style: "1",
    symbol,
    theme: "dark",
    timezone: "Europe/Moscow",
    backgroundColor: "#0f1728",
    gridColor: "rgba(148, 163, 184, 0.10)",
    watchlist: [],
    withdateranges: true,
    compareSymbols: [],
    studies: [],
    autosize: true,
  };
}

export function MarketsRoute() {
  return (
    <section className="page-grid">
      <div className="tv-mini-grid">
        {dashboardWidgets.map((widget) => (
          <TradingViewWidget
            key={widget.symbol}
            className="panel panel--dark tv-widget-shell tv-widget-shell--mini"
            scriptSrc={miniChartScript}
            config={buildMiniWidgetConfig(widget.symbol)}
            title={widget.title}
            symbolUrl={widget.url}
            symbolLabel={widget.label}
            minHeight={250}
          />
        ))}
      </div>

      <div className="tv-market-grid">
        {marketCharts.map((widget) => (
          <TradingViewWidget
            key={widget.symbol}
            className="panel panel--dark tv-widget-shell tv-widget-shell--large"
            scriptSrc={advancedChartScript}
            config={buildAdvancedWidgetConfig(widget.symbol)}
            title={widget.title}
            symbolUrl={widget.url}
            symbolLabel={widget.label}
            minHeight={460}
          />
        ))}
      </div>
    </section>
  );
}
