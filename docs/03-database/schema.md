# Схема таблиц

## users

- `id` bigint PK
- `email` varchar(150) unique not null
- `password_hash` varchar(255) not null
- `display_name` varchar(120) not null
- `role` varchar(20) not null
- `created_at` timestamp not null

## countries

- `id` bigint PK
- `code` varchar(10) unique not null
- `name` varchar(120) not null
- `region` varchar(120)

## indicators

- `id` bigint PK
- `code` varchar(30) unique not null
- `name` varchar(200) not null
- `category` varchar(100) not null
- `unit` varchar(50) not null
- `description` varchar(2000)

## indicator_values

- `id` bigint PK
- `indicator_id` bigint FK -> indicators.id
- `country_id` bigint FK -> countries.id
- `reference_date` date not null
- `actual_value` numeric(19,4) not null
- `previous_value` numeric(19,4)
- `importance` varchar(20) not null

Ограничение уникальности:

- `(indicator_id, country_id, reference_date)`

## release_events

- `id` bigint PK
- `indicator_id` bigint FK -> indicators.id
- `country_id` bigint FK -> countries.id
- `scheduled_at` timestamp not null
- `status` varchar(30) not null
- `source` varchar(255) not null

## watchlist_items

- `id` bigint PK
- `user_id` bigint FK -> users.id
- `indicator_id` bigint FK -> indicators.id
- `created_at` timestamp not null

Ограничение уникальности:

- `(user_id, indicator_id)`

## alert_rules

- `id` bigint PK
- `user_id` bigint FK -> users.id
- `indicator_id` bigint FK -> indicators.id
- `condition_type` varchar(40) not null
- `threshold_value` numeric(19,4) not null
- `enabled` boolean not null

## Индексы

- `idx_indicator_values_lookup` на `(indicator_id, country_id, reference_date)`
- `idx_release_events_scheduled_at` на `scheduled_at`
- `idx_watchlist_items_user_id` на `user_id`
- `idx_alert_rules_user_id` на `user_id`
