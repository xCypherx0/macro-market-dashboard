# Этап 3. Проектирование базы данных

## Предварительная модель данных

### Справочники

- `countries`
- `indicators`

### Пользовательские данные

- `users`
- `watchlist_items`
- `alert_rules`

### Рыночные данные

- `indicator_values`
- `release_events`

## Базовые связи

- `indicator_values` -> `countries`
- `indicator_values` -> `indicators`
- `release_events` -> `countries`
- `release_events` -> `indicators`
- `watchlist_items` -> `users`
- `watchlist_items` -> `indicators`
- `alert_rules` -> `users`
- `alert_rules` -> `indicators`

## Правила проектирования БД

- привести таблицы к 3НФ;
- использовать первичные и внешние ключи;
- добавить `UNIQUE`, `NOT NULL`, `CHECK`;
- создать индексы для часто используемых фильтров:
  - страна;
  - индикатор;
  - дата публикации;
  - дата значения.

## Диаграммы и артефакты этапа

- `diagrams/er-diagram.puml` — ER-диаграмма логической модели.
- `schema.md` — словарь таблиц и полей.
