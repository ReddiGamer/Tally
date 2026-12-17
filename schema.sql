create table public.budgets (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.budgets enable row level security;

create policy "Users manage their own budget"
  on public.budgets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
