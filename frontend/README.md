# Frontend

Клиентская часть `FinMarket Monitor` реализована на `React + TypeScript + Vite` и работает поверх REST API backend-приложения.

## Назначение модуля

Frontend отвечает за:

- авторизацию и регистрацию пользователя;
- отображение дашборда и рыночных виджетов;
- навигацию по индикаторам и карточкам данных;
- работу с календарём, списком наблюдения (watchlist) и правилами оповещения (alerts);
- административные пользовательские сценарии.

## Структура

```text
src/
  app/
  pages/
  features/
  shared/
```

## Ключевые технологии

- React
- TypeScript
- Vite
- React Router
- Fetch / API client layer

## Связанные документы

- [Интерфейс](../docs/08-ui/README.md)
- [API](../docs/09-api/README.md)
- [Развёртывание](../docs/10-deployment/README.md)
