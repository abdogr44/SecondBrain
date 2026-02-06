create table if not exists public.brain_entries (
  id uuid default gen_random_uuid() primary key,
  content text not null,
  source text not null,
  category text not null,
  confidence numeric not null,
  needs_review boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  rationale text,
  created_at timestamp with time zone not null default now()
);

create index if not exists brain_entries_category_idx on public.brain_entries (category);
create index if not exists brain_entries_created_at_idx on public.brain_entries (created_at desc);
