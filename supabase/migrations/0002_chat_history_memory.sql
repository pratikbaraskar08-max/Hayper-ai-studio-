-- HAYPER AI chat history and memory tables.
-- Profiles, app_roles, subscriptions, access_grants, usage_events,
-- audit_events and agent_approval_requests already exist in this project.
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
 role text not null check (role in ('user','assistant')),
 content text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.user_memories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 content text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.user_memories enable row level security;
create policy "Users manage own conversations" on public.conversations
 for all to authenticated using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
create policy "Users manage own messages" on public.messages
 for all to authenticated using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id and exists (
   select 1 from public.conversations c
   where c.id = conversation_id and c.user_id = (select auth.uid())
 ));
create policy "Users manage own memories" on public.user_memories
 for all to authenticated using ((select auth.uid()) = user_id)
 with check ((select auth.uid()) = user_id);
create index if not exists conversations_user_updated_idx on public.conversations(user_id, updated_at desc);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);
create index if not exists memories_user_updated_idx on public.user_memories(user_id, updated_at desc);
