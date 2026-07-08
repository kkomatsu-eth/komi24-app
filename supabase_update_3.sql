-- ============================================
-- 口コミ24 アップデート③（抽選ガチャ機能）
-- 運用中のSupabaseに、このSQLを1回実行してください。
-- ============================================

alter table stores add column if not exists gacha jsonb not null default '{"enabled":false,"prizes":[]}';
