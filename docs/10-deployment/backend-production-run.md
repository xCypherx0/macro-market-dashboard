# Основной запуск backend

## Цель

Этот сценарий описывает минимальный воспроизводимый вариант запуска backend, который соответствует требованиям методички:

- `Java 17`
- `PostgreSQL`
- сборка в `WAR`
- возможность развертывания на `Tomcat`

Цель этого документа не в промышленном усилении контура безопасности, а в понятном и защитопригодном сценарии запуска курсового проекта.

## 1. Подготовка PostgreSQL

Создайте целевую базу данных:

```powershell
psql -U postgres -d postgres -c "CREATE DATABASE finmonitor;"
```

Если база уже существует, можно использовать её повторно.

Схема из `schema.sql` применяется автоматически при запуске через `spring.sql.init`.

## 2. Необязательное создание стартовых пользователей

Для первого запуска можно автоматически создать две учётные записи:

- `analyst@example.com`
- `admin@example.com`

Для этого задайте переменные окружения:

```powershell
$env:APP_BOOTSTRAP_USERS="true"
$env:APP_BOOTSTRAP_ANALYST_EMAIL="analyst@example.com"
$env:APP_BOOTSTRAP_ANALYST_PASSWORD="Password123!"
$env:APP_BOOTSTRAP_ADMIN_EMAIL="admin@example.com"
$env:APP_BOOTSTRAP_ADMIN_PASSWORD="Admin123!"
```

Этот механизм создаёт только пользователей, если их ещё нет в базе. Полный демонстрационный набор данных он не загружает.

## 3. Настройка подключения к PostgreSQL

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/finmonitor"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="postgres"
```

Если локальный пароль отличается, замените `postgres` на фактическое значение.

## 4. Сборка WAR

```powershell
mvn -f backend/pom.xml package -Dspring-boot.repackage.skip=true
```

Ожидаемый артефакт:

```text
backend/target/finmonitor-backend-0.1.0-SNAPSHOT.war
```

Команда формирует стандартный `WAR`, который можно развернуть на `Tomcat`.

## 5. Проверка backend с PostgreSQL

Для быстрой локальной проверки этого сценария выполните:

```powershell
mvn -f backend/pom.xml spring-boot:run
```

После запуска backend должен быть доступен по адресу:

```text
http://localhost:8080
```

Проверка доступности:

```text
GET http://localhost:8080/api/v1/health
```

## 6. Развёртывание на Tomcat

Если Apache Tomcat уже установлен, скопируйте полученный `WAR` в каталог `webapps/`:

```text
finmonitor-backend-0.1.0-SNAPSHOT.war
```

После этого запустите Tomcat и проверьте backend через тот же `health` endpoint.

## 7. Рекомендуемая проверка

Минимальная последовательность проверки:

1. `GET /api/v1/health`
2. `POST /api/v1/auth/login`
3. `GET /api/v1/indicators`
4. `POST /api/v1/admin/imports` с тестовым CSV- или JSON-файлом

## 8. Отличие от demo-профиля

`demo`-профиль остаётся полезным для быстрой локальной разработки и демонстрации интерфейса.

Основной сценарий отличается от `demo` следующим:

- используется `PostgreSQL`, а не `H2` в памяти;
- backend собирается в `WAR`;
- применяется основной путь запуска, а не `demo`-профиль;
- при необходимости создаются только стартовые пользователи, без полной демонстрационной рыночной загрузки.
