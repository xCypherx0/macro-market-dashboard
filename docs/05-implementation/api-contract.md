# Контракт REST API

Начальный контракт API соответствует текущему backend-каркасу и будет уточняться по мере детализации use cases.

## Аутентификация

- `POST /api/v1/auth/login`

## Индикаторы

- `GET /api/v1/indicators`
- `GET /api/v1/indicators/{id}`

## Календарь публикаций

- `GET /api/v1/calendar/upcoming?days=14`

## Watchlist

- `GET /api/v1/watchlists/users/{userId}`
- `POST /api/v1/watchlists/users/{userId}/items/{indicatorId}`

## Alert rules

- `GET /api/v1/alerts/users/{userId}`
- `POST /api/v1/alerts/users/{userId}`

## Администрирование

- `POST /api/v1/admin/imports`

## Принципы API

- версия API зафиксирована в пути `/api/v1`;
- сервер отвечает JSON;
- DTO отделены от доменных сущностей;
- права доступа разделяются по ролям;
- импорт данных доступен только администратору.
