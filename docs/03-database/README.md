# Этап 3. Проектирование базы данных

## Предварительная модель данных

### Справочники

- `countries`
- `indicators`
- `roles`

### Пользовательские данные

- `users`
- `watchlists`
- `watchlist_items`
- `alert_rules`

### Рыночные данные

- `indicator_values`
- `release_events`
- `data_import_jobs`

## Базовые связи

- `users` -> `roles`
- `indicator_values` -> `countries`
- `indicator_values` -> `indicators`
- `release_events` -> `countries`
- `release_events` -> `indicators`
- `watchlists` -> `users`
- `watchlist_items` -> `watchlists`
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
