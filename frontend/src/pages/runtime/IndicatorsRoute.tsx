import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { getIndicators, type IndicatorSummary } from "../../shared/api/finmonitorApi";
import { BarsTrendChart, type ChartPoint } from "../../shared/components/charts";

function getCategoryTone(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes("inflation")) {
    return "category-badge category-badge--violet";
  }

  if (normalized.includes("monetary")) {
    return "category-badge category-badge--cyan";
  }

  if (normalized.includes("growth")) {
    return "category-badge category-badge--amber";
  }

  return "category-badge category-badge--slate";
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

export function IndicatorsRoute() {
  const [rows, setRows] = useState<IndicatorSummary[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadIndicators() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        setRows(await getIndicators());
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить каталог индикаторов";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicators();
  }, []);

  const categoryMix = useMemo(() => getCategoryMix(rows), [rows]);

  return (
    <section className="page-grid">
      <div className="hero-card hero-card--dark">
        <div className="hero-layout hero-layout--dashboard">
          <div>
            <p className="eyebrow">Research hub</p>
            <h2>Каталог макроэкономических серий</h2>
            <p>
              Это библиотека основных показателей платформы: инфляция, ставки, рост, деловая активность и другие
              сигналы, из которых строится рабочая аналитическая картина.
            </p>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
          </div>

          <aside className="hero-side hero-side--compact">
            <span className="sidebar-card__eyebrow">Coverage snapshot</span>
            <strong>{rows.length} серий в каталоге</strong>
            <p>Карточки ниже служат входом в детальную историю значений, релизы и watchlist-сценарии.</p>
          </aside>
        </div>
      </div>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Category map</p>
            <h3>Как распределены индикаторы по темам</h3>
            <p>Быстрый обзор текущего покрытия по макроэкономическим блокам.</p>
          </div>
        </div>
        <BarsTrendChart points={categoryMix} color="#8b6dff" />
      </section>

      <div className="cards-grid cards-grid--wide">
        {rows.map((row) => (
          <article key={row.id} className="list-card list-card--dark">
            <div className="list-card__top">
              <div>
                <span className="list-card__label">{row.code}</span>
                <h3 className="list-card__title">{row.name}</h3>
              </div>
              <span className={getCategoryTone(row.category)}>{row.category}</span>
            </div>

            <p className="list-card__description">
              Серия доступна в рабочем каталоге и может использоваться в карточке индикатора, watchlist и календаре
              публикаций.
            </p>

            <div className="metric-inline-row">
              <div className="metric-inline">
                <span>Категория</span>
                <strong>{row.category}</strong>
              </div>
              <div className="metric-inline">
                <span>Ед. изм.</span>
                <strong>{row.unit}</strong>
              </div>
            </div>

            <div className="card-actions">
              <Link className="primary-button" to={`/indicators/${row.id}`}>
                Открыть карточку
              </Link>
            </div>
          </article>
        ))}

        {!rows.length && !isLoading ? (
          <section className="panel panel--dark">
            <p className="empty-state">Каталог пока пуст. Сначала загрузите данные через административный импорт.</p>
          </section>
        ) : null}
      </div>
    </section>
  );
}
