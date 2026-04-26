-- =============================================
-- Supabase SQL セットアップ
-- Supabase の SQL Editor に貼り付けて実行してください
-- =============================================

-- tweets テーブル作成
create table if not exists public.tweets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null check (char_length(content) >= 1 and char_length(content) <= 280),
  created_at timestamptz default now() not null
);

-- RLS（Row Level Security）有効化
alter table public.tweets enable row level security;

-- ポリシー: 誰でも読める
create policy "Anyone can read tweets"
  on public.tweets for select
  using (true);

-- ポリシー: ログインユーザーは自分のツイートを投稿できる
create policy "Users can insert own tweets"
  on public.tweets for insert
  with check (auth.uid() = user_id);

-- ポリシー: ログインユーザーは自分のツイートを削除できる
create policy "Users can delete own tweets"
  on public.tweets for delete
  using (auth.uid() = user_id);

-- インデックス（タイムライン表示を速くするため）
create index if not exists tweets_created_at_idx on public.tweets (created_at desc);
