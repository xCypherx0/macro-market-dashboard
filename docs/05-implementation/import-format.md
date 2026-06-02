# Формат импорта данных

## Назначение

Импорт нужен для загрузки справочников, исторических значений и календаря релизов без привязки к внешнему API. Текущая реализация backend поддерживает два формата:

- `CSV`
- `JSON`

Эндпоинт импорта:

```text
POST /api/v1/admin/imports
Content-Type: multipart/form-data
field name: file
```

## CSV

CSV использует единый набор колонок и поле `recordType`, которое определяет тип строки.

Поддерживаемые значения `recordType`:

- `COUNTRY`
- `INDICATOR`
- `VALUE`
- `RELEASE`

Общий заголовок:

```csv
recordType,indicatorCode,indicatorName,category,unit,description,countryCode,countryName,region,referenceDate,actualValue,previousValue,importance,scheduledAt,status,source
```

Правила:

- для `COUNTRY` обязательны `countryCode`, `countryName`
- для `INDICATOR` обязательны `indicatorCode`, `indicatorName`, `category`, `unit`
- для `VALUE` обязательны поля индикатора, страны, `referenceDate`, `actualValue`, `importance`
- для `RELEASE` обязательны поля индикатора, страны, `scheduledAt`, `status`, `source`

Пример:

```csv
recordType,indicatorCode,indicatorName,category,unit,description,countryCode,countryName,region,referenceDate,actualValue,previousValue,importance,scheduledAt,status,source
COUNTRY,,,,,,US,United States,North America,,,,,,,
INDICATOR,CPI,Consumer Price Index,Inflation,%,Inflation benchmark,,,,,,,,,,
VALUE,CPI,Consumer Price Index,Inflation,%,Inflation benchmark,US,United States,North America,2026-04-01,3.4,3.3,HIGH,,,
RELEASE,CPI,Consumer Price Index,Inflation,%,Inflation benchmark,US,United States,North America,,,,,2026-05-15T15:30:00,SCHEDULED,BLS
```

## JSON

JSON использует объект верхнего уровня с массивами:

- `countries`
- `indicators`
- `values`
- `releases`

Пример:

```json
{
  "countries": [
    {
      "countryCode": "US",
      "countryName": "United States",
      "region": "North America"
    }
  ],
  "indicators": [
    {
      "indicatorCode": "CPI",
      "indicatorName": "Consumer Price Index",
      "category": "Inflation",
      "unit": "%",
      "description": "Inflation benchmark"
    }
  ],
  "values": [
    {
      "indicatorCode": "CPI",
      "indicatorName": "Consumer Price Index",
      "category": "Inflation",
      "unit": "%",
      "description": "Inflation benchmark",
      "countryCode": "US",
      "countryName": "United States",
      "region": "North America",
      "referenceDate": "2026-04-01",
      "actualValue": 3.4,
      "previousValue": 3.3,
      "importance": "HIGH"
    }
  ],
  "releases": [
    {
      "indicatorCode": "CPI",
      "indicatorName": "Consumer Price Index",
      "category": "Inflation",
      "unit": "%",
      "description": "Inflation benchmark",
      "countryCode": "US",
      "countryName": "United States",
      "region": "North America",
      "scheduledAt": "2026-05-15T15:30:00",
      "status": "SCHEDULED",
      "source": "BLS"
    }
  ]
}
```

## Поведение импорта

Импорт работает в режиме `upsert`:

- если справочник или запись отсутствует, она создается;
- если запись уже существует, изменяемые поля обновляются;
- в ответе возвращаются счетчики `createdRecords` и `updatedRecords`.
