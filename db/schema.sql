create table if not exists messages (
  id text primary key,
  phone text not null,
  message text not null,
  sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists idx_messages_status_created_at
on messages (sent, created_at);
