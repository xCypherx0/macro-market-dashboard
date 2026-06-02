import { useEffect } from "react";

const economicMapModule = "https://widgets.tradingview-widget.com/w/en/tv-economic-map.js";

type TradingViewEconomicMapProps = {
  className?: string;
  title: string;
  description?: string;
  minHeight?: number;
};

export function TradingViewEconomicMap({
  className,
  title,
  description,
  minHeight = 520,
}: TradingViewEconomicMapProps) {
  useEffect(() => {
    const selector = 'script[data-tv-widget="economic-map"]';
    let script = document.head.querySelector<HTMLScriptElement>(selector);

    if (!script) {
      script = document.createElement("script");
      script.type = "module";
      script.src = economicMapModule;
      script.dataset.tvWidget = "economic-map";
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className={className} style={{ minHeight: `${minHeight}px` }}>
      <div className="tv-widget-shell__header">
        <p className="eyebrow">Macro map</p>
        <h3>{title}</h3>
        {description ? <p className="tv-widget-shell__description">{description}</p> : null}
      </div>
      <div className="tv-widget-shell__body tv-widget-shell__body--map" style={{ minHeight: `${Math.max(minHeight - 68, 300)}px` }}>
        <div className="tv-web-widget-scope">
          <tv-economic-map theme="dark" locale="ru">
            <a
              className="tv-web-widget-fallback"
              href="https://www.tradingview.com/widget-docs/widgets/economics/economic-map/"
              rel="noopener nofollow"
              target="_blank"
            >
              Open Economic Map
            </a>
          </tv-economic-map>
        </div>
      </div>
    </div>
  );
}
