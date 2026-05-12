import { type FormEvent, useState } from "react";

import { uploadImportFile } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function AdminImportRoute() {
  const { session } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setStatusMessage("Сначала выберите файл для импорта.");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    try {
      const result = await uploadImportFile(file);
      setStatusMessage(
        `Импорт завершен: status=${result.status}, created=${result.createdRecords}, updated=${result.updatedRecords}.`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось выполнить импорт";
      setStatusMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (session?.role !== "ROLE_ADMIN") {
    return (
      <section className="page-grid">
        <div className="hero-card">
          <p className="eyebrow">Admin</p>
          <h2>Импорт данных</h2>
          <p>Эта страница доступна только пользователю с ролью администратора.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page-grid">
      <div className="hero-card">
        <p className="eyebrow">Admin</p>
        <h2>Импорт данных</h2>
        <p>
          Страница загружает `CSV` или `JSON` с данными по странам, индикаторам, историческим значениям
          и календарю релизов.
        </p>
        <p className="muted">
          Формат файла описан в `docs/05-core-implementation/import-format.md`, готовые примеры лежат в
          `docs/05-core-implementation/samples/`.
        </p>
      </div>

      <section className="panel">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Файл импорта</span>
            <input
              type="file"
              accept=".csv,.json,application/json,text/csv"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          {statusMessage ? <p className="status-line">{statusMessage}</p> : null}
          <button className="primary-button" type="submit">
            {isSubmitting ? "Загрузка..." : "Загрузить"}
          </button>
        </form>
      </section>
    </section>
  );
}
