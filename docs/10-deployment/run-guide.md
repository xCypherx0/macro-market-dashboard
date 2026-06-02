# Инструкция запуска

## Цель

Документ разделяет два режима запуска проекта:

- **основной сценарий** — backend работает с `PostgreSQL`, схема создаётся из `schema.sql`, backend собирается как `WAR` и может быть развёрнут на `Tomcat`;
- **демонстрационный сценарий** — backend запускается с `demo`-профилем и использует `H2` в памяти для быстрого локального показа без внешнего `PostgreSQL`.

Для защиты по методичке основным считается именно сценарий с `PostgreSQL`. `demo`-профиль нужен только для локальной демонстрации и ускоренной проверки интерфейса.

## Предварительные требования

- `JDK 17`
- `Maven 3.9+`
- `Node.js 20+`

## Демонстрационный сценарий: backend

Запуск backend в demo-режиме:

```powershell
mvn -f backend/pom.xml spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Что делает `demo`-профиль:

- использует `H2` в памяти вместо внешнего `PostgreSQL`;
- автоматически создает демонстрационные сущности;
- включает пользователей для входа;
- поднимает REST API на `http://localhost:8080`.

Демо-пользователи:

- `analyst@example.com / Password123!`
- `admin@example.com / Admin123!`

Основные эндпоинты для проверки:

- `GET /api/v1/health`
- `POST /api/v1/auth/login`
- `GET /api/v1/indicators`
- `GET /api/v1/indicators/{id}/details`
- `GET /api/v1/calendar/upcoming`

## Демонстрационный сценарий: frontend

Установка зависимостей:

```powershell
cd frontend
npm install
```

Запуск dev-сервера:

```powershell
npm run dev
```

Сборка production-версии frontend:

```powershell
npm run build
```

Frontend ожидает backend по адресу `http://localhost:8080`. При необходимости базовый URL можно переопределить через `VITE_API_URL`.

## Основной сценарий проекта

Для соответствия методичке основной целевой стек проекта остаётся таким:

- backend на `Java 17 + Spring Boot`;
- БД `PostgreSQL`;
- сборка backend как `WAR`;
- последующее развертывание на `Tomcat`.

В этом сценарии:

- схема базы данных создаётся через `backend/src/main/resources/db/schema.sql`;
- backend подключается к реальному `PostgreSQL`;
- демонстрационные данные рынка не подгружаются автоматически;
- `demo`-профиль не используется.

Подробный порядок запуска этого варианта вынесен в [отдельный документ](backend-production-run.md).
