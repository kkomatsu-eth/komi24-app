import { sb } from "../../../../lib/db";
import { signToken } from "../../../../lib/auth";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export async function POST(req) {
  try {
    const { storeId, password } = await req.json();
    if (!password) return Response.json({ error: "パスワードを入力してください" }, { status: 400 });

    // サービス管理者ログイン（店舗ID空欄）
    if (!storeId) {
      if (password === process.env.SERVICE_ADMIN_PASSWORD && password) {
        const token = await signToken({ role: "service", exp: Date.now() + WEEK });
        return Response.json({ token, role: "service", name: "サービス管理者" });
      }
      return Response.json({ error: "パスワードが違います" }, { status: 401 });
    }

    // クライアント（店舗）ログイン
    const rows = await sb(`stores?id=eq.${encodeURIComponent(storeId)}&select=id,name,client_password,active`);
    const st = rows?.[0];
    if (!st || st.active === false) return Response.json({ error: "店舗IDが見つかりません" }, { status: 401 });
    if (st.client_password !== password) return Response.json({ error: "パスワードが違います" }, { status: 401 });

    const token = await signToken({ role: "client", storeId: st.id, exp: Date.now() + WEEK });
    return Response.json({ token, role: "client", storeId: st.id, name: st.name });
  } catch (e) {
    return Response.json({ error: e.message || "ログインに失敗しました" }, { status: 500 });
  }
}
