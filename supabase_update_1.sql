-- ============================================
-- 口コミ24 アップデート①（AI設定機能の追加）
-- すでに運用中のSupabaseに、このSQLを1回実行してください。
-- （SQL Editor → New query → 貼り付け → Run）
-- ============================================

alter table stores add column if not exists tones jsonb not null default '[]';
alter table stores add column if not exists rand_prompts jsonb not null default '[]';
alter table stores add column if not exists len_min integer default 100;
alter table stores add column if not exists len_max integer default 330;
alter table stores add column if not exists ai_provider text default 'claude';
