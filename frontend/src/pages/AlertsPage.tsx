const alertRules = [
  "Сообщать, если US CPI выше 3.5%",
  "Сообщать, если EU PPI ускоряется второй месяц подряд",
];

export function AlertsPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Alert rules</p>
        <h2>Правила наблюдения</h2>
        <p>На этой странице пользователь управляет правилами, которые привязаны к индикаторам.</p>
      </div>

      <section className="panel">
        <h3>Текущие правила</h3>
        <ul>
          {alertRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>
    </section>
  );
}
