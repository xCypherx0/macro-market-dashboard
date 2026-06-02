# Этап 3 — Проектирование базы данных

## Содержание

- [Словарь схемы и описание таблиц](schema.md)
- [ER-диаграмма](images/er-diagram.png)

## Логическая модель данных

### Справочники

- `countries`
- `indicators`

### Пользовательские данные

- `users`
- `watchlist_items`
- `alert_rules`

### Операционные и рыночные данные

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

- таблицы приведены к 3НФ;
- используются первичные и внешние ключи;
- применяются ограничения `UNIQUE`, `NOT NULL`, `CHECK`;
- предусмотрены индексы под типовые фильтры:
  - страна;
  - индикатор;
  - дата публикации;
  - дата значения.

## Артефакты этапа

- `schema.md` — словарь таблиц и полей;
- SQL-реализация схемы находится в backend-части проекта и используется приложением при запуске.
