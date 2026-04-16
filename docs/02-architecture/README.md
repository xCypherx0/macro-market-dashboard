# Этап 2. Архитектура

## Выбранный архитектурный стиль

Для проекта выбрана архитектура `PCMEF`:

- `Presentation`
- `Control`
- `Mediator`
- `Entity`
- `Foundation`

## Правило зависимостей

Допустимые зависимости направлены только сверху вниз:

`Presentation -> Control -> Mediator -> Entity -> Foundation`

Обратные зависимости между слоями запрещены.

## Распределение ответственности

- `Presentation`: React-страницы, формы, таблицы, графики, роутинг.
- `Control`: REST-контроллеры, DTO, валидация входных запросов, обработка HTTP.
- `Mediator`: бизнес-операции и orchestration use cases.
- `Entity`: сущности предметной области и инварианты.
- `Foundation`: репозитории, адаптеры персистентности, импорт данных, SQL/JPA.

## Проектная структура

### Backend

```text
backend/src/main/java/com/finmonitor/
  control/
  mediator/
  entity/
  foundation/
  config/
```

### Frontend

```text
frontend/src/
  app/
  pages/
  features/
  shared/
```

## Ключевые архитектурные решения

- Backend остается монолитным, что соответствует web-траектории и упрощает защиту.
- Frontend строится как SPA на React, а обмен данными идет через REST API.
- В качестве БД выбирается PostgreSQL, так как она прямо указана в web-траектории методички.
- Безопасность строится на Spring Security, ролях и BCrypt.
- Импорт данных в MVP реализуется через файл, чтобы не зависеть от внешнего API на этапе защиты.

## Диаграммы этапа

- `pcmef-package-diagram.puml` — основная пакетная диаграмма PCMEF.
- `dependency-diagram.puml` — диаграмма зависимостей между модулями.
