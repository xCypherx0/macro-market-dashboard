# Documentation Index

Документация проекта организована по этапам методички и собрана как отдельный самостоятельный слой репозитория.

## Структура docs

| Этап | Назначение | Основные материалы |
|---|---|---|
| [00-project-charter](00-project-charter/README.md) | Паспорт проекта и бизнес-анализ | предметная область, акторы, границы MVP, изображения IDEF0 |
| [01-requirements](01-requirements/README.md) | Требования и модель предметной области | use cases, functional/non-functional requirements, images domain model |
| [02-architecture](02-architecture/README.md) | Архитектура и ключевые решения | PCMEF, диаграммы зависимостей, ADR, images |
| [03-database](03-database/README.md) | База данных | модель данных, связи, словарь схемы, ER image |
| [04-detailed-design](04-detailed-design/README.md) | Детальное проектирование | sequence diagrams и design class diagrams в PNG |
| [05-implementation](05-implementation/README.md) | Реализация ядра | структура решения, import format |
| [06-testing](06-testing/README.md) | Тестирование | unit tests, JaCoCo, сценарии проверки |
| [07-refactoring](07-refactoring/README.md) | Качество кода | архитектурные ограничения, улучшения, компромиссы |
| [08-ui](08-ui/README.md) | Пользовательский интерфейс | маршруты, экраны, UX-принципы |
| [09-api](09-api/README.md) | API-слой | API contract, OpenAPI source |
| [10-deployment](10-deployment/README.md) | Развёртывание | run guide, WAR-сценарий, deployment image |
| [11-user-guide](11-user-guide/README.md) | Руководство пользователя | роли, основные сценарии работы |
| [12-final-report](12-final-report/README.md) | Финальные материалы | пояснительная записка, презентация, защитный пакет |
| [images](images/README.md) | Графические артефакты | диаграммы, скриншоты, git-статистика |

## Принципы организации

- этапные документы хранятся в соответствующей папке `docs/XX-.../`;
- из `README.md` этапов используются относительные ссылки на локальные markdown-файлы и диаграммы;
- графические материалы по этапам располагаются в `images/` внутри соответствующего этапа;
- папка `docs/images/` используется только для общей git-статистики и глобальных артефактов;
- структура docs оформлена отдельно от кода, чтобы репозиторий было удобно читать на защите.
