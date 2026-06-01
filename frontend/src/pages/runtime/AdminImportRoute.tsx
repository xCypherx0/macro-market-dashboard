import { type FormEvent, useState } from "react";

import { importWorldBankData, uploadImportFile } from "../../shared/api/finmonitorApi";
import { useAuth } from "../../shared/auth/AuthContext";

export function AdminImportRoute() {
  const { session } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImportingWorldBank, setIsImportingWorldBank] = useState(false);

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
        `Импорт завершен: status=${result.status}, created=${result.createdRecords}, updated=${result.updatedRecords}.`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось выполнить импорт";
      setStatusMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleWorldBankImport() {
    setIsImportingWorldBank(true);
    setStatusMessage("");

    try {
      const result = await importWorldBankData();
      setStatusMessage(
        `World Bank импорт завершен: status=${result.status}, created=${result.createdRecords}, updated=${result.updatedRecords}.`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось выполнить импорт из World Bank";
      setStatusMessage(message);
    } finally {
      setIsImportingWorldBank(false);
    }
  }

  if (session?.role !== "ROLE_ADMIN") {
    return (
      <section className="page-grid">
        <div className="hero-card">
          <p className="eyebrow">Admin</p>
          <h2>Импорт данных доступен только администратору</h2>
          <p>Для загрузки файлов нужен пользователь с ролью администратора.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page-grid">
      <div className="hero-card">
        <div className="hero-layout">
          <div>
            <p className="eyebrow">Admin data ops</p>
            <h2>Загрузка CSV, JSON и данных World Bank в аналитическую платформу</h2>
            <p>
              Эта зона отвечает за обновление стран, индикаторов и исторических значений. Можно
              загрузить локальный файл или выполнить живой импорт из World Bank API.
            </p>
          </div>

          <aside className="upload-note">
            <span className="sidebar-card__eyebrow">Sources</span>
            <strong>CSV, JSON, World Bank API</strong>
            <p>
              Файловый импорт подходит для полностью контролируемых демо-данных, а World Bank API
              дает реальный внешний источник макроэкономических рядов.
            </p>
          </aside>
        </div>
      </div>

      <section className="panel upload-card">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Import job</p>
            <h3>Выполнить загрузку</h3>
            <p>Выберите нужный источник и отправьте данные в backend для обновления рабочей базы.</p>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="upload-zone">
            <span>Файл импорта</span>
            <input
              type="file"
              accept=".csv,.json,application/json,text/csv"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            <span className="muted">{file ? `Выбран файл: ${file.name}` : "Файл еще не выбран"}</span>
          </label>

          {statusMessage ? <p className="status-line">{statusMessage}</p> : null}

          <div className="inline-actions">
            <button className="primary-button" type="submit">
              {isSubmitting ? "Загрузка..." : "Загрузить файл"}
            </button>
            <button
              className="secondary-button secondary-button--dark"
              type="button"
              onClick={() => void handleWorldBankImport()}
              disabled={isImportingWorldBank}
            >
              {isImportingWorldBank ? "Импорт..." : "Импортировать World Bank"}
            </button>
          </div>
        </form>
      </section>
    </section>
  );
}
