export function AdminImportPage() {
  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Admin</p>
        <h2>Импорт данных</h2>
        <p>Страница для загрузки CSV или JSON с историей значений индикаторов и календарем релизов.</p>
      </div>

      <section className="panel">
        <form className="form-grid">
          <label className="field">
            <span>Файл импорта</span>
            <input type="file" />
          </label>
          <button className="primary-button" type="submit">
            Загрузить
          </button>
        </form>
      </section>
    </section>
  );
}
