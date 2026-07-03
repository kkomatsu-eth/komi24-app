import { sb, toApp } from "../../../../lib/db";
import { requireAuth } from "../../../../lib/auth";

const DEFQS = [
  { id: "q1", text: "本日の総合的な満足度を教えてください", type: "stars", req: true, opts: [] },
  { id: "q2", text: "サービス・接客はいかがでしたか？", type: "stars", req: true, opts: [] },
  { id: "q3", text: "店内の雰囲気・清潔感はいかがでしたか？", type: "stars", req: true, opts: [] },
  { id: "q4", text: "当店をお知りになったきっかけは？", type: "radio", req: true, opts: ["Google検索", "SNS", "友人・知人の紹介", "通りがかり", "その他"] },
  { id: "q5", text: "特に良かった点を教えてください", type: "text", req: true, opts: [] },
  { id: "q6", text: "最後に一言メッセージをお願いします", type: "text", req: true, opts: [] },
];

function uid() {
  return "st_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

async function guard(req) {
  const auth = await requireAuth(req);
  if (!auth || auth.role !== "service") return null;
  return auth;
}

// GET /api/admin/stores … 全店舗一覧（サービス管理者のみ）
export async function GET(req) {
  try {
    if (!(await guard(req))) return Response.json({ error: "権限がありません" }, { status: 403 });
    const rows = await sb(`stores?select=*&order=created_at.asc`);
    const stores = (rows || []).map((r) => ({ ...toApp(r), clientPassword: r.client_password }));
    return Response.json({ stores });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// POST /api/admin/stores … 店舗の新規作成
export async function POST(req) {
  try {
    if (!(await guard(req))) return Response.json({ error: "権限がありません" }, { status: 403 });
    const { id, name, clientPassword } = await req.json();
    if (!name || !clientPassword) return Response.json({ error: "店舗名とパスワードは必須です" }, { status: 400 });
    const newId = (id || uid()).trim();
    if (!/^[a-zA-Z0-9_-]{3,40}$/.test(newId)) {
      return Response.json({ error: "店舗IDは半角英数字・ハイフン・アンダースコア3〜40文字にしてください" }, { status: 400 });
    }
    const rows = await sb("stores", {
      method: "POST",
      body: {
        id: newId,
        name,
        client_password: clientPassword,
        qs: DEFQS,
        hints: [],
      },
      prefer: "return=representation",
    });
    return Response.json({ store: { ...toApp(rows?.[0]), clientPassword } });
  } catch (e) {
    const msg = /duplicate/i.test(e.message) ? "その店舗IDは既に使われています" : e.message;
    return Response.json({ error: msg }, { status: 500 });
  }
}

// DELETE /api/admin/stores?id=xxx … 店舗削除（回答も連動削除）
export async function DELETE(req) {
  try {
    if (!(await guard(req))) return Response.json({ error: "権限がありません" }, { status: 403 });
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return Response.json({ error: "id が必要です" }, { status: 400 });
    await sb(`stores?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
