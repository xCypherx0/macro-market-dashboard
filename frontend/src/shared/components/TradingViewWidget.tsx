import { useEffect, useId, useMemo, useRef } from "react";

type TradingViewWidgetProps = {
  scriptSrc: string;
  config: Record<string, unknown>;
  className?: string;
  title: string;
  eyebrow?: string;
  description?: string;
  symbolUrl: string;
  symbolLabel: string;
  minHeight?: number;
};

export function TradingViewWidget({
  scriptSrc,
  config,
  className,
  title,
  eyebrow = "TradingView",
  description,
  symbolUrl,
  symbolLabel,
  minHeight = 220,
}: TradingViewWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetId = useId();
  const serializedConfig = useMemo(() => JSON.stringify(config), [config]);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) {
      return;
    }

    host.innerHTML = "";

    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container";
    widgetContainer.style.height = "100%";
    widgetContainer.style.width = "100%";

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget";
    widget.style.height = "calc(100% - 28px)";
    widget.style.width = "100%";
    widget.id = `tv-widget-${widgetId.replace(/[:]/g, "")}`;

    const copyright = document.createElement("div");
    copyright.className = "tradingview-widget-copyright";
    copyright.innerHTML = `<a href="${symbolUrl}" rel="noopener nofollow" target="_blank"><span class="blue-text">${symbolLabel}</span></a><span class="trademark"> by TradingView</span>`;

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = scriptSrc;
    script.text = serializedConfig;

    widgetContainer.appendChild(widget);
    widgetContainer.appendChild(copyright);
    widgetContainer.appendChild(script);
    host.appendChild(widgetContainer);

    return () => {
      host.innerHTML = "";
    };
  }, [scriptSrc, serializedConfig, symbolLabel, symbolUrl, widgetId]);

  return (
    <div className={className} style={{ minHeight: `${minHeight}px` }}>
      <div className="tv-widget-shell__header">
        <p className="eyebrow">{eyebrow}</p>
        <h3>{title}</h3>
        {description ? <p className="tv-widget-shell__description">{description}</p> : null}
      </div>
      <div ref={containerRef} className="tv-widget-shell__body" style={{ minHeight: `${Math.max(minHeight - 52, 120)}px` }} />
    </div>
  );
}
