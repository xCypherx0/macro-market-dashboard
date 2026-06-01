import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { getIndicators, type IndicatorSummary } from "../../shared/api/finmonitorApi";
import { BarsTrendChart, type ChartPoint } from "../../shared/components/charts";

type FilterOption = {
  label: string;
  value: string;
};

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

function getSeriesFrequency(row: IndicatorSummary) {
  return row.code.endsWith("_M") ? "MONTHLY" : "STANDARD";
}

function getSeriesSource(row: IndicatorSummary) {
  return row.code.startsWith("WB_") ? "WORLD_BANK" : "CORE";
}

function formatSourceLabel(source: string) {
  return source === "WORLD_BANK" ? "World Bank" : "Core catalog";
}

function buildCategoryOptions(rows: IndicatorSummary[]): FilterOption[] {
  const uniqueCategories = Array.from(new Set(rows.map((row) => row.category))).sort((left, right) =>
    left.localeCompare(right, "ru-RU"),
  );

  return [
    { label: "Все категории", value: "ALL" },
    ...uniqueCategories.map((category) => ({
      label: category,
      value: category,
    })),
  ];
}

export function IndicatorsRoute() {
  const [rows, setRows] = useState<IndicatorSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [activeFrequency, setActiveFrequency] = useState("ALL");
  const [activeSource, setActiveSource] = useState("ALL");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    async function loadIndicators() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        setRows(await getIndicators());
      } catch (error) {
        const message = error instanceof Error ? error.message : "Не удалось загрузить каталог индикаторов.";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicators();
  }, []);

  const categoryMix = useMemo(() => getCategoryMix(rows), [rows]);
  const categoryOptions = useMemo(() => buildCategoryOptions(rows), [rows]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesSearch =
        !normalizedQuery ||
        [row.code, row.name, row.category, row.unit]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesCategory = activeCategory === "ALL" || row.category === activeCategory;
      const matchesFrequency =
        activeFrequency === "ALL" || getSeriesFrequency(row) === activeFrequency;
      const matchesSource = activeSource === "ALL" || getSeriesSource(row) === activeSource;

      return matchesSearch && matchesCategory && matchesFrequency && matchesSource;
    });
  }, [activeCategory, activeFrequency, activeSource, deferredSearchQuery, rows]);

  const activeMonthlyCount = filteredRows.filter((row) => getSeriesFrequency(row) === "MONTHLY").length;
  const activeWorldBankCount = filteredRows.filter((row) => getSeriesSource(row) === "WORLD_BANK").length;

  function resetFilters() {
    setSearchQuery("");
    setActiveCategory("ALL");
    setActiveFrequency("ALL");
    setActiveSource("ALL");
  }

  return (
    <section className="page-grid">
      <div className="hero-card hero-card--dark">
        <div className="hero-layout hero-layout--dashboard">
          <div>
            <p className="eyebrow">Research hub</p>
            <h2>Каталог макроэкономических серий</h2>
            <p>
              Это рабочая библиотека платформы: здесь можно быстро найти нужный индикатор,
              сузить каталог по категории, частоте и источнику, а затем перейти в карточку серии.
            </p>
            <div className="status-row">
              <span className="pill pill--success">{filteredRows.length} серий в выдаче</span>
              <span className="pill pill--ghost">{activeMonthlyCount} monthly</span>
              <span className="pill pill--ghost">{activeWorldBankCount} World Bank</span>
            </div>
            {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
          </div>

          <aside className="hero-side hero-side--compact">
            <span className="sidebar-card__eyebrow">Search + filters</span>
            <strong>Рабочая панель индикаторов</strong>
            <p>
              Используй быстрый поиск по коду или названию, а затем уточняй выдачу через
              тематические фильтры. Это уже ближе к реальному терминалу аналитика, чем просто длинный список.
            </p>
          </aside>
        </div>
      </div>

      <section className="panel panel--dark">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Search panel</p>
            <h3>Поиск и фильтрация каталога</h3>
            <p>Фильтры применяются сразу и работают по текущей выгрузке индикаторов.</p>
          </div>

          <button type="button" className="secondary-button secondary-button--dark" onClick={resetFilters}>
            Сбросить фильтры
          </button>
        </div>

        <div className="filters-panel">
          <label className="field filter-field filter-field--search">
            <span>Поиск по коду, названию, категории</span>
            <input
              type="search"
              placeholder="Например: CPI, GDP, FX, labor..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </label>

          <label className="field filter-field">
            <span>Тип ряда</span>
            <select value={activeFrequency} onChange={(event) => setActiveFrequency(event.target.value)}>
              <option value="ALL">Все типы</option>
              <option value="STANDARD">Standard / annual</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </label>

          <label className="field filter-field">
            <span>Источник</span>
            <select value={activeSource} onChange={(event) => setActiveSource(event.target.value)}>
              <option value="ALL">Все источники</option>
              <option value="CORE">Core catalog</option>
              <option value="WORLD_BANK">World Bank</option>
            </select>
          </label>
        </div>

        <div className="filter-chip-row">
          {categoryOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={activeCategory === option.value ? "filter-chip filter-chip--active" : "filter-chip"}
              onClick={() => setActiveCategory(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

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
        {filteredRows.map((row) => (
          <article key={row.id} className="list-card list-card--dark">
            <div className="list-card__top">
              <div>
                <span className="list-card__label">{row.code}</span>
                <h3 className="list-card__title">{row.name}</h3>
              </div>
              <span className={getCategoryTone(row.category)}>{row.category}</span>
            </div>

            <p className="list-card__description">
              Серия доступна в рабочем каталоге и может использоваться в карточке индикатора,
              watchlist, алертах и календаре публикаций.
            </p>

            <div className="list-card__meta list-card__meta--minimal">
              <span className="pill pill--compact">{row.unit}</span>
              <span className={getSeriesFrequency(row) === "MONTHLY" ? "pill pill--success pill--compact" : "pill pill--ghost pill--compact"}>
                {getSeriesFrequency(row) === "MONTHLY" ? "Monthly" : "Standard"}
              </span>
              <span className="pill pill--ghost pill--compact">{formatSourceLabel(getSeriesSource(row))}</span>
            </div>

            <div className="card-actions">
              <Link className="primary-button" to={`/indicators/${row.id}`}>
                Открыть карточку
              </Link>
            </div>
          </article>
        ))}

        {!filteredRows.length && !isLoading ? (
          <section className="panel panel--dark">
            <p className="empty-state">
              По текущим фильтрам ничего не найдено. Попробуй очистить поиск или расширить условия.
            </p>
          </section>
        ) : null}
      </div>
    </section>
  );
}
