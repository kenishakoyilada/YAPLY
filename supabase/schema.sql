-- YAPLY PostgreSQL Schema for Supabase
-- Run this in Supabase Dashboard -> SQL Editor -> New query

create extension if not exists "pgcrypto";

-- Users table (matches YAPLY Express JWT + bcrypt auth)
create table if not exists public.yaply_users (
  id text primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Conversations table (stores ContextSense state and metadata)
create table if not exists public.yaply_conversations (
  id text primary key,
  user_id text references public.yaply_users(id) on delete set null,
  title text not null,
  mode text not null check (mode in ('voice', 'text')) default 'text',
  language text not null default 'en',
  detected_language text not null default 'en',
  summary text not null default '',
  intent text not null default 'general',
  topic text not null default 'General Conversation',
  status text not null check (status in ('resolved', 'unresolved')) default 'resolved',
  is_demo boolean not null default false,
  feedback integer check (feedback between 1 and 5),
  response_time_ms integer not null default 0,
  context_state jsonb not null default '{}'::jsonb,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_yaply_conversations_updated_at
  on public.yaply_conversations (updated_at desc);
create index if not exists idx_yaply_conversations_user_id
  on public.yaply_conversations (user_id);
create index if not exists idx_yaply_conversations_language
  on public.yaply_conversations (language);
create index if not exists idx_yaply_conversations_mode
  on public.yaply_conversations (mode);

-- Enable Row Level Security (server uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS)
alter table public.yaply_users enable row level security;
alter table public.yaply_conversations enable row level security;
