# FinMarket Monitor

Веб-приложение для мониторинга и анализа ключевых макроэкономических и рыночных показателей: инфляции, ставок, занятости, GDP, PMI, рыночных прокси и календаря публикаций.

## Сведения о проекте

- Автор: `Романов Александр Сергеевич`
- Группа: `ПИЖ-б-о-23-1`
- Траектория по методичке: `Б. Веб-ориентированная`
- Архитектурный стиль: `PCMEF`
- Технологический стек: `React + TypeScript + Vite`, `Java 17 + Spring Boot`, `PostgreSQL`
- Безопасность: `Spring Security`, роли `USER/ADMIN`, хеширование `BCrypt`
- Тестирование: `JUnit 5`, `Mockito`, `JaCoCo`
- Лицензия: [MIT](LICENSE)
- Период активной разработки: `16.04.2026 - 02.06.2026`

Проект оформлен как курсовая работа по web-траектории: backend на Java/Spring Boot, web-интерфейс, REST API, аутентификация и авторизация, PostgreSQL, тестирование и документация по этапам разработки.

## О проекте

Система объединяет в одном приложении макроэкономические индикаторы, историю значений, календарь релизов и пользовательские инструменты наблюдения. Пользователь получает единое рабочее пространство для ежедневного обзора мирового рынка, а администратор может импортировать и обновлять данные.

## Статус проекта

Текущий репозиторий оформлен как основной исходный код и документационная база курсового проекта. Приложение находится в рабочем состоянии, а корневая структура приведена к формату `backend / frontend / docs`.

## Основные функции

- регистрация и вход пользователей;
- разграничение доступа по ролям;
- дашборд с макроэкономическими и рыночными виджетами;
- каталог индикаторов с фильтрацией;
- карточка индикатора с историей значений;
- календарь макроэкономических публикаций;
- watchlist и alert rules;
- административный импорт данных;
- интеграция TradingView для рыночного контекста.

## Требования к окружению

- `JDK 17`
- `Maven 3.9+`
- `Node.js 20+`
- `PostgreSQL` для основного сценария

Для локальной демонстрации также предусмотрен `demo`-профиль backend без внешнего PostgreSQL.

## Быстрый старт

### Backend

```powershell
mvn -f backend/pom.xml spring-boot:run "-Dspring-boot.run.profiles=demo"
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Подробные инструкции:

- [Run guide](docs/10-deployment/run-guide.md)
- [Backend production-like run](docs/10-deployment/backend-production-run.md)

## Демо-доступ

- `analyst@example.com / Password123!`
- `admin@example.com / Admin123!`

## Архитектура PCMEF

```text
Presentation -> Control -> Mediator -> Entity -> Foundation
```

### Слои

- `Presentation` — React UI, маршруты, формы, таблицы и виджеты.
- `Control` — REST-контроллеры Spring Boot, DTO и валидация.
- `Mediator` — сервисы и логика use case.
- `Entity` — доменные сущности и бизнес-правила.
- `Foundation` — репозитории, доступ к БД и адаптеры импорта.

## Основные папки репозитория

```text
backend/   серверная часть приложения
frontend/  клиентская web-часть приложения
docs/      документация, диаграммы и материалы по этапам
```

Фактически репозиторий строится вокруг трёх основных директорий: `backend`, `frontend` и `docs`. Остальные элементы в корне являются служебными файлами Git и навигацией проекта.

## Модули проекта

- [backend](backend/README.md)
- [frontend](frontend/README.md)
- [docs](docs/README.md)

## Документация по этапам

| Этап | Содержание | Ссылка |
|---|---|---|
| 00 | Паспорт проекта, предметная область, акторы, границы MVP | [00-project-charter](docs/00-project-charter/README.md) |
| 01 | Функциональные и нефункциональные требования, use cases, domain model | [01-requirements](docs/01-requirements/README.md) |
| 02 | Архитектура PCMEF, диаграммы зависимостей, ADR | [02-architecture](docs/02-architecture/README.md) |
| 03 | Проектирование базы данных и словарь схемы | [03-database](docs/03-database/README.md) |
| 04 | Детальное проектирование и UML-сценарии | [04-detailed-design](docs/04-detailed-design/README.md) |
| 05 | Реализация слоёв и описание ядра | [05-implementation](docs/05-implementation/README.md) |
| 06 | Тестирование и покрытие | [06-testing](docs/06-testing/README.md) |
| 07 | Рефакторинг и качество кода | [07-refactoring](docs/07-refactoring/README.md) |
| 08 | Пользовательский интерфейс | [08-ui](docs/08-ui/README.md) |
| 09 | API и контракты | [09-api](docs/09-api/README.md) |
| 10 | Развёртывание и запуск | [10-deployment](docs/10-deployment/README.md) |
| 11 | Руководство пользователя | [11-user-guide](docs/11-user-guide/README.md) |
| 12 | Финальный раздел и защитные материалы | [12-final-report](docs/12-final-report/README.md) |

## Быстрый переход

- [Индекс документации](docs/README.md)
- [Руководство по запуску](docs/10-deployment/run-guide.md)
- [Production-like запуск backend](docs/10-deployment/backend-production-run.md)
- [API contract](docs/09-api/api-contract.md)
- [Лицензия](LICENSE)

## Соответствие web-траектории

Проект закрывает ключевые требования методички для web-варианта:

- web-интерфейс с несколькими рабочими страницами;
- аутентификация и авторизация;
- REST API;
- серверная реализация на Java/Spring Boot;
- PostgreSQL и JPA/Hibernate;
- модульные тесты и покрытие выше минимального порога;
- документация по этапам разработки;
- подготовка к развёртыванию на servlet container.

## Статистика разработки

- Общее количество коммитов: `20`
- Период разработки: `16.04.2026 - 02.06.2026`
- Средняя интенсивность: `2.86` коммита в неделю

### Commit Activity

![Commit Activity](docs/images/git-stats-commit-activity.png)

### Punch Card

![Punch Card](docs/images/git-stats-punch-card.png)

## Лицензия

Проект распространяется по лицензии [MIT](LICENSE).
