import { sb, toApp, toDb } from "../../../lib/db";
import { requireAuth } from "../../../lib/auth";

// GET /api/store?id=xxx … お客様画面用の公開設定（パスワードは絶対に含めない）
export async function GET(req) {
  try {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return Response.json({ error: "id が必要です" }, { status: 400 });
    const rows = await sb(
      `stores?id=eq.${encodeURIComponent(id)}&select=id,name,desc_text,maps_url,hotpepper_url,tripadvisor_url,keywords,note,line_url,line_keyword,logo,welcome_title,welcome_tip,qs,hints,tones,rand_prompts,len_min,len_max,ai_provider,gacha,active,created_at`
    );
    const st = rows?.[0];
    if (!st || st.active === false) return Response.json({ error: "店舗が見つかりません" }, { status: 404 });
    return Response.json({ store: toApp(st) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// PUT /api/store … 店舗設定の更新（クライアントは自店のみ、サービスは全店）
export async function PUT(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth) return Response.json({ error: "ログインが必要です" }, { status: 401 });
    const body = await req.json();
    const id = body.id;
    if (!id) return Response.json({ error: "id が必要です" }, { status: 400 });
    if (auth.role !== "service" && auth.storeId !== id) {
      return Response.json({ error: "権限がありません" }, { status: 403 });
    }
    const fields = toDb(body);
    // クライアントは自店パスワード変更可。activeの変更はサービスのみ。
    if (auth.role !== "service") delete fields.active;
    if (!Object.keys(fields).length) return Response.json({ error: "更新項目がありません" }, { status: 400 });
    const rows = await sb(`stores?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: fields,
      prefer: "return=representation",
    });
    return Response.json({ store: toApp(rows?.[0]) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
