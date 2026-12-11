-- One pilot book per account. The payload is the sanitized save JSON.
create table if not exists pilot_saves (
  user_id text primary key,
  payload text not null,
  updated_at timestamptz not null default now()
);
