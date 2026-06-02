# Этап 2 — Архитектура

## Содержание

- [Пакетная диаграмма PCMEF](images/pcmef-package-diagram.png)
- [Диаграмма зависимостей](images/dependency-diagram.png)
- [ADR-0001: web stack React + Spring Boot](adr/0001-web-react-spring.md)

## Выбранный архитектурный стиль

Для проекта выбрана архитектура `PCMEF`:

- `Presentation`
- `Control`
- `Mediator`
- `Entity`
- `Foundation`

## Правило зависимостей

Допустимые зависимости направлены только сверху вниз:

```text
Presentation -> Control -> Mediator -> Entity -> Foundation
```

Обратные зависимости между слоями запрещены.

## Распределение ответственности

| Слой | Ответственность |
|---|---|
| Presentation | React-страницы, формы, таблицы, графики, маршрутизация |
| Control | REST-контроллеры, DTO, валидация входных запросов, HTTP-обработка |
| Mediator | бизнес-операции и orchestration use cases |
| Entity | доменные сущности предметной области и инварианты |
| Foundation | репозитории, persistence-адаптеры, импорт данных |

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

- backend остаётся монолитным, что соответствует web-траектории и упрощает развёртывание;
- frontend реализован как SPA на React с обменом данными через REST API;
- PostgreSQL используется как основная СУБД по требованиям методички;
- безопасность строится на Spring Security, ролях и BCrypt;
- импорт данных в MVP реализуется через файл, без жёсткой зависимости от внешнего API.
