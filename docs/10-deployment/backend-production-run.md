# Production Run Backend

## Goal

This scenario documents the minimum reproducible backend deployment flow that is close to the methodology requirements:

- `Java 17`
- `PostgreSQL`
- packaged `WAR`
- deployable on `Tomcat`

The goal is not enterprise hardening. The goal is a clean, defendable production-like run for the course project.

## 1. Prepare PostgreSQL

Create the target database:

```powershell
psql -U postgres -d postgres -c "CREATE DATABASE finmonitor;"
```

If the database already exists, keep using it.

The application applies `schema.sql` automatically on startup through `spring.sql.init`.

## 2. Optional bootstrap users

For the first run you can bootstrap two accounts automatically:

- `analyst@example.com`
- `admin@example.com`

Enable this through environment variables:

```powershell
$env:APP_BOOTSTRAP_USERS="true"
$env:APP_BOOTSTRAP_ANALYST_EMAIL="analyst@example.com"
$env:APP_BOOTSTRAP_ANALYST_PASSWORD="Password123!"
$env:APP_BOOTSTRAP_ADMIN_EMAIL="admin@example.com"
$env:APP_BOOTSTRAP_ADMIN_PASSWORD="Admin123!"
```

This bootstrap only creates users if they are missing. It does not seed the full demo dataset.

## 3. Configure PostgreSQL connection

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/finmonitor"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="postgres"
```

If your local password is different, replace `postgres` with the real password.

## 4. Build the WAR

```powershell
mvn -f backend/pom.xml package -Dspring-boot.repackage.skip=true
```

Expected artifact:

```text
backend/target/finmonitor-backend-0.1.0-SNAPSHOT.war
```

This command produces a standard deployable `WAR` for `Tomcat`.

## 5. Run backend against PostgreSQL for verification

For a quick production-like verification on the local machine:

```powershell
mvn -f backend/pom.xml spring-boot:run
```

Backend should start on:

```text
http://localhost:8080
```

Health check:

```text
GET http://localhost:8080/api/v1/health
```

## 6. Deploy to Tomcat

If Apache Tomcat is installed, copy the generated WAR into `webapps/`:

```text
finmonitor-backend-0.1.0-SNAPSHOT.war
```

Then start Tomcat and verify the deployed backend through the same health endpoint.

## 7. Recommended verification

Minimal verification sequence:

1. `GET /api/v1/health`
2. `POST /api/v1/auth/login`
3. `GET /api/v1/indicators`
4. `POST /api/v1/admin/imports` with sample CSV or JSON

## 8. Relation to demo profile

`demo` remains useful for rapid development and UI checks.

Production run differs from demo because it uses:

- `PostgreSQL` instead of in-memory `H2`
- packaged `WAR`
- production-style startup path
- optional bootstrap users instead of full demo market seed
