create table if not exists services(
  id serial primary key,
  code varchar(40) unique not null,
  name varchar(80) not null
);

create table if not exists groomer_profiles(
  id bigserial primary key,
  business_name varchar(120) not null,
  bio text,
  years_exp int default 0,
  lat double precision not null,
  lng double precision not null,
  rating numeric(2,1) default 5.0
);

create table if not exists groomer_services(
  id bigserial primary key,
  groomer_id bigint not null references groomer_profiles(id) on delete cascade,
  service_code varchar(40) not null references services(code),
  price_min int,
  price_max int,
  duration_min int
);

create index if not exists idx_groomer_loc on groomer_profiles(lat,lng);
create index if not exists idx_groomer_service on groomer_services(groomer_id, service_code);
