# Backend

Серверная часть `FinMarket Monitor` реализована на `Java 17 + Spring Boot` по архитектуре `PCMEF`.

## Назначение модуля

Backend отвечает за:

- аутентификацию и авторизацию;
- REST API для frontend;
- бизнес-логику индикаторов, календаря, списка наблюдения (watchlist) и правил оповещения (alerts);
- административный импорт данных;
- работу с PostgreSQL.

## Структура

```text
src/main/java/com/finmonitor/
  control/
  mediator/
  entity/
  foundation/
  config/
```

## Ключевые технологии

- Spring Boot
- Spring Security
- Spring Data JPA / Hibernate
- PostgreSQL
- JUnit 5 / Mockito / JaCoCo

## Связанные документы

- [Архитектура](../docs/02-architecture/README.md)
- [База данных](../docs/03-database/README.md)
- [API](../docs/09-api/README.md)
- [Развёртывание](../docs/10-deployment/README.md)
