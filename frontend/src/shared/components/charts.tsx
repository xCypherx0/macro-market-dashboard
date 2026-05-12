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

function getMin(values: number[]) {
  return Math.min(...values);
}

function getMax(values: number[]) {
  return Math.max(...values);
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
  const padding = 28;
  const polyline = buildLineCoordinates(values, width, height, padding);
  const areaPath = buildAreaPath(values, width, height, padding);

  return (
    <div className="chart-frame">
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`area-fill-${stroke.replace(/[^a-z0-9]/gi, "")}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={fill} />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </linearGradient>
        </defs>

        {[0.2, 0.4, 0.6, 0.8].map((ratio) => (
          <line
            key={ratio}
            x1={padding}
            x2={width - padding}
            y1={padding + (height - padding * 2) * ratio}
            y2={padding + (height - padding * 2) * ratio}
            className="chart-grid-line"
          />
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

      <div className="chart-labels">
        {safePoints.map((point) => (
          <span key={`${point.label}-${point.value}`}>{point.label}</span>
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
