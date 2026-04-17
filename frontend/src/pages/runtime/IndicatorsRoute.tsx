import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getIndicators, type IndicatorSummary } from "../../shared/api/finmonitorApi";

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
        const message = error instanceof Error ? error.message : "Не удалось загрузить каталог";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    }

    void loadIndicators();
  }, []);

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Каталог</p>
        <h2>Справочник индикаторов</h2>
        <p>Каталог загружается из backend и служит входной точкой в детальную карточку индикатора.</p>
        {errorMessage ? <p className="status-line status-line--error">{errorMessage}</p> : null}
      </div>

      <section className="panel">
        <table className="table">
          <thead>
            <tr>
              <th>Код</th>
              <th>Название</th>
              <th>Категория</th>
              <th>Ед.</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link to={`/indicators/${row.id}`}>{row.code}</Link>
                </td>
                <td>{row.name}</td>
                <td>{row.category}</td>
                <td>{row.unit}</td>
              </tr>
            ))}
            {!rows.length && !isLoading ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  Данные еще не загружены.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </section>
  );
}
