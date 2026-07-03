import { sb } from "../../../lib/db";
import { requireAuth } from "../../../lib/auth";

function rid() {
  return "r_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// POST /api/responses … 回答＋生成文の保存（お客様・認証不要）
export async function POST(req) {
  try {
    const { storeId, answers, generated } = await req.json();
    if (!storeId || !answers) return Response.json({ error: "必要な情報が不足しています" }, { status: 400 });
    const row = { id: rid(), store_id: storeId, answers, generated: generated || "" };
    await sb("responses", { method: "POST", body: row });
    return Response.json({ id: row.id });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// PATCH /api/responses … 再生成・お客様編集の反映（id指定）
export async function PATCH(req) {
  try {
    const { id, generated } = await req.json();
    if (!id) return Response.json({ error: "id が必要です" }, { status: 400 });
    await sb(`responses?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { generated: generated || "" },
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// GET /api/responses?storeId=xxx … 回答一覧（クライアントは自店のみ）
export async function GET(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth) return Response.json({ error: "ログインが必要です" }, { status: 401 });
    const storeId = new URL(req.url).searchParams.get("storeId");
    if (!storeId) return Response.json({ error: "storeId が必要です" }, { status: 400 });
    if (auth.role !== "service" && auth.storeId !== storeId) {
      return Response.json({ error: "権限がありません" }, { status: 403 });
    }
    const rows = await sb(
      `responses?store_id=eq.${encodeURIComponent(storeId)}&select=*&order=created_at.desc&limit=500`
    );
    return Response.json({
      responses: (rows || []).map((r) => ({
        id: r.id, storeId: r.store_id, answers: r.answers, generated: r.generated, at: r.created_at,
      })),
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// DELETE /api/responses?id=xxx … 回答の削除
export async function DELETE(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth) return Response.json({ error: "ログインが必要です" }, { status: 401 });
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return Response.json({ error: "id が必要です" }, { status: 400 });
    if (auth.role !== "service") {
      const rows = await sb(`responses?id=eq.${encodeURIComponent(id)}&select=store_id`);
      if (rows?.[0]?.store_id !== auth.storeId) return Response.json({ error: "権限がありません" }, { status: 403 });
    }
    await sb(`responses?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
