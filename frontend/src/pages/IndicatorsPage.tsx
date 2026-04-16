import { Link } from "react-router-dom";

const rows = [
  { id: 1, code: "CPI", name: "Consumer Price Index", category: "Inflation", unit: "%" },
  { id: 2, code: "PPI", name: "Producer Price Index", category: "Inflation", unit: "%" },
  { id: 3, code: "GDP_QOQ", name: "Gross Domestic Product QoQ", category: "Growth", unit: "%" },
];

export function IndicatorsPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Каталог</p>
        <h2>Справочник индикаторов</h2>
        <p>Здесь будут фильтры по стране, периоду, категории и источнику публикации.</p>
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
          </tbody>
        </table>
      </section>
    </section>
  );
}
