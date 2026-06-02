# Этап 4 — Детальное проектирование

## Содержание

- [Design class diagram: indicator details](images/design-class-indicator-details.png)
- [Sequence: login](images/sequence-login.png)
- [Sequence: view indicator card](images/sequence-view-indicator-card.png)
- [Sequence: add watchlist item](images/sequence-add-watchlist-item.png)
- [Sequence: create alert rule](images/sequence-create-alert-rule.png)
- [Sequence: import data](images/sequence-import-data.png)

## Назначение этапа

Этап фиксирует внутренние сценарии взаимодействия компонентов и уточняет состав объектов, участвующих в ключевых use cases.

## Ключевые сценарии детализации

1. Авторизация пользователя.
2. Просмотр истории значений индикатора.
3. Добавление индикатора в watchlist.
4. Создание alert rule.
5. Импорт данных администратором.

## Что описывают диаграммы

- `design-class-indicator-details.png` — проектная модель карточки индикатора;
- `sequence-login.png` — прохождение запроса авторизации через frontend и backend;
- `sequence-view-indicator-card.png` — загрузка карточки индикатора и связанных данных;
- `sequence-add-watchlist-item.png` — добавление наблюдаемого индикатора;
- `sequence-create-alert-rule.png` — создание пользовательского правила наблюдения;
- `sequence-import-data.png` — обработка административного импорта.
