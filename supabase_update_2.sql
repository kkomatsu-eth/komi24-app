-- ============================================
-- 口コミ24 アップデート②（クーポン機能・複数レビューURL）
-- 運用中のSupabaseに、このSQLを1回実行してください。
-- ============================================

-- クーポン定義
create table if not exists coupons (
  id text primary key,
  store_id text references stores(id) on delete cascade,
  name text not null,
  descr text default '',
  valid_days integer default 30,
  active boolean default true,
  created_at timestamptz default now()
);

-- 発行済みクーポン
create table if not exists coupon_issued (
  id text primary key,
  coupon_id text references coupons(id) on delete cascade,
  store_id text,
  code text not null,
  name text not null,
  expires_at timestamptz,
  used_at timestamptz,
  created_at timestamptz default now()
);

alter table coupons enable row level security;
alter table coupon_issued enable row level security;

-- 追加レビューURL（ホットペッパー・トリップアドバイザー）
alter table stores add column if not exists hotpepper_url text default '';
alter table stores add column if not exists tripadvisor_url text default '';
