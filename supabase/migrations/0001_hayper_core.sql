-- HAYPER AI core schema. Apply only after creating a Supabase project.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, avatar_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.conversations (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null default 'New chat',
 archived boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.conversations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('user','assistant')),
 content text not null, created_at timestamptz not null default now()
);
create table if not exists public.user_memories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 content text not null, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.subscriptions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 plan text not null check(plan in ('free','pro')),
 status text not null default 'pending' check(status in ('pending','active','cancelled','expired')),
 provider_reference text, current_period_end timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.usage_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 feature text not null, units integer not null default 1 check(units > 0),
 created_at timestamptz not null default now()
);
create table if not exists public.admin_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('admin','support')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.user_memories enable row level security;
alter table public.subscriptions enable row level security;
alter table public.usage_events enable row level security;
alter table public.admin_roles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using(id=auth.uid());
create policy "Users insert own profile" on public.profiles for insert to authenticated with check(id=auth.uid());
create policy "Users update own profile" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy "Users manage own conversations" on public.conversations for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Users manage own messages" on public.messages for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select 1 from public.conversations c where c.id=conversation_id and c.user_id=auth.uid()));
create policy "Users manage own memories" on public.user_memories for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Users read own subscriptions" on public.subscriptions for select to authenticated using(user_id=auth.uid());
create policy "Users read own usage" on public.usage_events for select to authenticated using(user_id=auth.uid());
-- No client write policies for payments, usage or admin roles. Assign admins via trusted server-side SQL only.
create index if not exists conversations_user_updated_idx on public.conversations(user_id,updated_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id,created_at);
create index if not exists memories_user_updated_idx on public.user_memories(user_id,updated_at desc);
create index if not exists usage_user_created_idx on public.usage_events(user_id,created_at desc);
