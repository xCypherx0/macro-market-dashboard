type ChartPoint = {
  label: string;
  value: number;
};

type SparklineProps = {
  values: number[];
  stroke?: string;
  fill?: string;
  className?: string;
};

type AreaChartProps = {
  points: ChartPoint[];
  stroke?: string;
  fill?: string;
  height?: number;
};

type BarsChartProps = {
  points: ChartPoint[];
  color?: string;
  height?: number;
};

type AreaChartLayout = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

function getMin(values: number[]) {
  return Math.min(...values);
}

function getMax(values: number[]) {
  return Math.max(...values);
}

function buildAreaChartPoints(values: number[], width: number, height: number, layout: AreaChartLayout) {
  if (values.length === 0) {
    return [];
  }

  if (values.length === 1) {
    const centerY = (layout.top + (height - layout.bottom)) / 2;
    return [
      { x: layout.left, y: centerY },
      { x: width - layout.right, y: centerY },
    ];
  }

  const min = getMin(values);
  const max = getMax(values);
  const span = max - min || 1;
  const usableWidth = width - layout.left - layout.right;
  const usableHeight = height - layout.top - layout.bottom;

  return values.map((value, index) => {
    const x = layout.left + (usableWidth * index) / (values.length - 1);
    const y = height - layout.bottom - ((value - min) / span) * usableHeight;
    return { x, y };
  });
}

function formatAxisValue(value: number) {
  if (Math.abs(value) >= 1000) {
    return Math.round(value).toLocaleString("ru-RU");
  }

  if (Math.abs(value) >= 10) {
    return value.toFixed(1);
  }

  return value.toFixed(2);
}

function buildLineCoordinates(values: number[], width: number, height: number, padding: number) {
  if (values.length === 0) {
    return "";
  }

  if (values.length === 1) {
    const centerY = height / 2;
    return `${padding},${centerY} ${width - padding},${centerY}`;
  }

  const min = getMin(values);
  const max = getMax(values);
  const span = max - min || 1;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  return values
    .map((value, index) => {
      const x = padding + (usableWidth * index) / (values.length - 1);
      const y = height - padding - ((value - min) / span) * usableHeight;
      return `${x},${y}`;
    })
    .join(" ");
}

function buildAreaPath(values: number[], width: number, height: number, padding: number) {
  const points = buildLineCoordinates(values, width, height, padding).split(" ");

  if (!points[0]) {
    return "";
  }

  const start = points[0];
  const end = points[points.length - 1];

  return `M ${start} L ${points.slice(1).join(" L ")} L ${end.split(",")[0]},${height - padding} L ${
    start.split(",")[0]
  },${height - padding} Z`;
}

export function Sparkline({
  values,
  stroke = "#2fd6ff",
  fill = "rgba(47, 214, 255, 0.16)",
  className,
}: SparklineProps) {
  const safeValues = values.length ? values : [0, 0];
  const width = 180;
  const height = 64;
  const padding = 6;
  const polyline = buildLineCoordinates(safeValues, width, height, padding);
  const areaPath = buildAreaPath(safeValues, width, height, padding);

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-fill-${stroke.replace(/[^a-z0-9]/gi, "")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={fill} />
          <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-fill-${stroke.replace(/[^a-z0-9]/gi, "")})`} />
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyline}
      />
    </svg>
  );
}

export function AreaTrendChart({
  points,
  stroke = "#5f8cff",
  fill = "rgba(95, 140, 255, 0.18)",
  height = 240,
}: AreaChartProps) {
  const safePoints = points.length ? points : [{ label: "", value: 0 }];
  const values = safePoints.map((point) => point.value);
  const width = 720;
  const layout = { top: 24, right: 24, bottom: 28, left: 68 };
  const chartPoints = buildAreaChartPoints(values, width, height, layout);
  const polyline = chartPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = chartPoints.length
    ? `M ${chartPoints[0].x},${chartPoints[0].y} ${chartPoints
        .slice(1)
        .map((point) => `L ${point.x},${point.y}`)
        .join(" ")} L ${chartPoints[chartPoints.length - 1].x},${height - layout.bottom} L ${
        chartPoints[0].x
      },${height - layout.bottom} Z`
    : "";
  const min = getMin(values);
  const max = getMax(values);
  const tickCount = 5;
  const yTicks = Array.from({ length: tickCount }, (_, index) => {
    const ratio = index / (tickCount - 1);
    const y = layout.top + (height - layout.top - layout.bottom) * ratio;
    const value = max - (max - min || 1) * ratio;

    return {
      y,
      value: max === min ? max : value,
      key: `${ratio}-${value}`,
    };
  });

  return (
    <div className="chart-frame">
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`area-fill-${stroke.replace(/[^a-z0-9]/gi, "")}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={fill} />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => (
          <g key={tick.key}>
            <line
              x1={layout.left}
              x2={width - layout.right}
              y1={tick.y}
              y2={tick.y}
              className="chart-grid-line"
            />
            <text x={layout.left - 10} y={tick.y + 4} textAnchor="end" className="chart-axis-label">
              {formatAxisValue(tick.value)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#area-fill-${stroke.replace(/[^a-z0-9]/gi, "")})`} />
        <polyline
          fill="none"
          stroke={stroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
      </svg>

      <div
        className="chart-labels"
        style={{
          paddingLeft: `${layout.left}px`,
          paddingRight: `${layout.right}px`,
          gridTemplateColumns: `repeat(${safePoints.length}, minmax(0, 1fr))`,
        }}
      >
        {safePoints.map((point, index) => (
          <span
            key={`${point.label}-${point.value}`}
            className="chart-label"
            style={{
              textAlign: index === 0 ? "left" : index === safePoints.length - 1 ? "right" : "center",
            }}
          >
            {point.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarsTrendChart({ points, color = "#2fd6ff", height = 220 }: BarsChartProps) {
  const safePoints = points.length ? points : [{ label: "", value: 0 }];
  const max = Math.max(...safePoints.map((point) => point.value), 1);

  return (
    <div className="bars-chart" style={{ minHeight: `${height}px` }}>
      <div className="bars-chart__plot">
        {safePoints.map((point) => (
          <div key={`${point.label}-${point.value}`} className="bars-chart__item">
            <div className="bars-chart__value">{point.value}</div>
            <div
              className="bars-chart__bar"
              style={{
                height: `${Math.max((point.value / max) * 100, point.value > 0 ? 10 : 2)}%`,
                background: `linear-gradient(180deg, ${color}, rgba(47, 214, 255, 0.18))`,
              }}
            />
            <span className="bars-chart__label">{point.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export type { ChartPoint };
