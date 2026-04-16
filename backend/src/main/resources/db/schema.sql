create table if not exists users (
    id bigserial primary key,
    email varchar(150) not null unique,
    password_hash varchar(255) not null,
    display_name varchar(120) not null,
    role varchar(20) not null,
    created_at timestamp not null
);

create table if not exists countries (
    id bigserial primary key,
    code varchar(10) not null unique,
    name varchar(120) not null,
    region varchar(120)
);

create table if not exists indicators (
    id bigserial primary key,
    code varchar(30) not null unique,
    name varchar(200) not null,
    category varchar(100) not null,
    unit varchar(50) not null,
    description varchar(2000)
);

create table if not exists indicator_values (
    id bigserial primary key,
    indicator_id bigint not null references indicators (id),
    country_id bigint not null references countries (id),
    reference_date date not null,
    actual_value numeric(19, 4) not null,
    previous_value numeric(19, 4),
    importance varchar(20) not null,
    constraint uq_indicator_values unique (indicator_id, country_id, reference_date)
);

create table if not exists release_events (
    id bigserial primary key,
    indicator_id bigint not null references indicators (id),
    country_id bigint not null references countries (id),
    scheduled_at timestamp not null,
    status varchar(30) not null,
    source varchar(255) not null
);

create table if not exists watchlist_items (
    id bigserial primary key,
    user_id bigint not null references users (id),
    indicator_id bigint not null references indicators (id),
    created_at timestamp not null,
    constraint uq_watchlist_items unique (user_id, indicator_id)
);

create table if not exists alert_rules (
    id bigserial primary key,
    user_id bigint not null references users (id),
    indicator_id bigint not null references indicators (id),
    condition_type varchar(40) not null,
    threshold_value numeric(19, 4) not null,
    enabled boolean not null
);

create index if not exists idx_indicator_values_lookup
    on indicator_values (indicator_id, country_id, reference_date);

create index if not exists idx_release_events_scheduled_at
    on release_events (scheduled_at);

create index if not exists idx_watchlist_items_user_id
    on watchlist_items (user_id);

create index if not exists idx_alert_rules_user_id
    on alert_rules (user_id);
