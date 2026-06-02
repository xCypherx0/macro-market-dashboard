# Инструкция запуска

## Цель

Этот сценарий нужен для локальной демонстрации курсового проекта без внешнего PostgreSQL. Для защиты можно использовать `demo`-профиль backend с предзагруженными пользователями, индикаторами, историей значений и календарем релизов.

## Предварительные требования

- `JDK 17`
- `Maven 3.9+`
- `Node.js 20+`

## Backend

Запуск backend в demo-режиме:

```powershell
mvn -f backend/pom.xml spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Что делает `demo`-профиль:

- использует `H2` в памяти для локального запуска;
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

## Frontend

Установка зависимостей:

```powershell
cd frontend
npm install
```

Запуск dev-сервера:

```powershell
npm run dev
```

Production build:

```powershell
npm run build
```

Frontend ожидает backend по адресу `http://localhost:8080`. При необходимости базовый URL можно переопределить через `VITE_API_URL`.

## Production-сценарий

Для соответствия методичке основной целевой стек остается таким:

- backend на `Java 17 + Spring Boot`;
- БД `PostgreSQL`;
- сборка backend как `WAR`;
- последующее развертывание на `Tomcat`.

`demo`-профиль нужен только для локальной разработки, промежуточной демонстрации и ускорения проверки сценариев без ручного поднятия PostgreSQL.
