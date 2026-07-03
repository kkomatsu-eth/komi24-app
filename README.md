# 口コミ24 SaaS版 セットアップ手順書

複数店舗にサービス提供できるSaaS構成です。データはSupabaseに一元保存され、
管理画面での変更は即座に全端末（お客様のスマホ含む）へ反映されます。

## 構成

- サービス管理者（あなた）: /admin で全店舗の作成・編集・削除・パスワード発行
- クライアント（店舗）: /login からログイン → /dashboard で自店の設定・アンケート・回答閲覧
- お客様: QRコード（https://あなたのドメイン/s/店舗ID）からアンケート

## セットアップ手順

### 1. Supabaseの準備（無料）

1. https://supabase.com/ でアカウント作成 → 「New project」
2. プロジェクト名は任意（例：komi24）。Region は Northeast Asia (Tokyo) 推奨
3. 作成後、左メニュー「SQL Editor」→「New query」
4. 同梱の supabase.sql の中身を全部貼り付けて「Run」
   → stores / responses テーブルと、ななほしサウナの初期データが作られます
5. 左メニュー「Project Settings」→「API」で以下2つを控える：
   - Project URL（SUPABASE_URL）
   - service_role キー（SUPABASE_SERVICE_KEY）※絶対に公開しない

### 2. GitHubにアップロード

このフォルダの中身をすべてGitHubのリポジトリにアップロードします。
（app / components / lib / package.json / next.config.js / jsconfig.json / .gitignore / README.md / supabase.sql）

### 3. Vercelでデプロイ

1. Vercelで「Add New → Project」→ リポジトリをImport
2. 「Environment Variables」に以下5つを登録：

| Name | Value |
|---|---|
| ANTHROPIC_API_KEY | sk-ant-...（ClaudeのAPIキー） |
| SUPABASE_URL | https://xxxx.supabase.co |
| SUPABASE_SERVICE_KEY | service_roleキー |
| SERVICE_ADMIN_PASSWORD | あなた専用の管理パスワード（自由に決める） |
| AUTH_SECRET | ランダムな長い文字列（自由に決める・推測されないもの） |

3. Deploy → 公開URLが発行される

### 4. 動作確認

- https://公開URL/login → 店舗ID空欄 + SERVICE_ADMIN_PASSWORD でサービス管理者ログイン → /admin
- 店舗一覧に「ななほしサウナ」がいることを確認（ID: nanahoshi / パスワード: nanahoshi2026）
- https://公開URL/s/nanahoshi でお客様アンケートが動くことを確認
- ロゴは /admin または /dashboard の「基本情報 → 店舗ロゴ」からアップロード

## 新しいクライアント店舗の追加方法

1. /admin にサービス管理者でログイン
2. 「新しい店舗を追加」で 店舗ID・店舗名・パスワードを入力して作成
3. 店舗オーナーに「ログインURL（/login）・店舗ID・パスワード」を渡す
4. オーナーは /dashboard で自由に設定（ロゴ・文言・アンケート・LINE・特徴ワード）
5. QRコードは管理画面の「QR・URL」タブから取得

## 運用メモ

- クライアントのパスワードは /admin の店舗一覧に表示されます（忘れた場合の再発行もそこで）
- 店舗の編集内容は保存した瞬間から全お客様に反映されます
- 回答データは店舗ごとに管理画面で閲覧・CSV出力できます
- AnthropicのAPIは従量課金です。コンソールで月間上限の設定を推奨します
