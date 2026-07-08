import { sb } from "../../../lib/db";
import { requireAuth } from "../../../lib/auth";

function uid(p) {
  return p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
// 紛らわしい文字を除いた6桁コード
function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
async function canManage(req, storeId) {
  const auth = await requireAuth(req);
  if (!auth) return null;
  if (auth.role !== "service" && auth.storeId !== storeId) return null;
  return auth;
}

// GET /api/coupons?storeId=X            … 公開：有効なクーポン一覧（お客様画面用）
// GET /api/coupons?storeId=X&view=admin … 管理：全クーポン＋発行済一覧
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const storeId = url.searchParams.get("storeId");
    const view = url.searchParams.get("view");
    if (!storeId) return Response.json({ error: "storeId が必要です" }, { status: 400 });

    if (view === "admin") {
      if (!(await canManage(req, storeId))) return Response.json({ error: "権限がありません" }, { status: 403 });
      const coupons = await sb(`coupons?store_id=eq.${encodeURIComponent(storeId)}&select=*&order=created_at.desc`);
      const issued = await sb(`coupon_issued?store_id=eq.${encodeURIComponent(storeId)}&select=*&order=created_at.desc&limit=500`);
      return Response.json({
        coupons: (coupons || []).map((c) => ({ id: c.id, name: c.name, desc: c.descr, validDays: c.valid_days, active: c.active !== false, createdAt: c.created_at })),
        issued: (issued || []).map((r) => ({ id: r.id, code: r.code, name: r.name, expiresAt: r.expires_at, usedAt: r.used_at, at: r.created_at })),
      });
    }

    const rows = await sb(`coupons?store_id=eq.${encodeURIComponent(storeId)}&active=eq.true&select=id,name,descr,valid_days&order=created_at.asc`);
    return Response.json({ coupons: (rows || []).map((c) => ({ id: c.id, name: c.name, desc: c.descr, validDays: c.valid_days })) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// POST … action: "issue"（お客様・認証不要） / "create"（管理）
export async function POST(req) {
  try {
    const body = await req.json();
    const { storeId, action } = body;
    if (!storeId) return Response.json({ error: "storeId が必要です" }, { status: 400 });

    if (action === "gacha") {
      // サーバー側で抽選（不正防止のため確率判定はここで行う）
      const st = await sb(`stores?id=eq.${encodeURIComponent(storeId)}&select=gacha`);
      const g = st?.[0]?.gacha;
      const prizes = g && g.enabled && Array.isArray(g.prizes) ? g.prizes.filter((p) => p && p.name) : [];
      if (!prizes.length) return Response.json({ error: "現在ガチャは開催されていません" }, { status: 404 });
      const total = prizes.reduce((s, p) => s + (Number(p.rate) || 0), 0);
      if (total <= 0) return Response.json({ error: "ガチャの設定に誤りがあります" }, { status: 500 });
      let r = Math.random() * total;
      let chosen = prizes[prizes.length - 1];
      for (const p of prizes) { r -= Number(p.rate) || 0; if (r < 0) { chosen = p; break; } }
      if (!chosen.couponId) {
        return Response.json({ win: false, prizeName: chosen.name || "はずれ" });
      }
      const rows = await sb(`coupons?id=eq.${encodeURIComponent(chosen.couponId)}&store_id=eq.${encodeURIComponent(storeId)}&select=*`);
      const cp = rows?.[0];
      if (!cp) return Response.json({ error: "賞品のクーポンが見つかりません。店舗にお問い合わせください。" }, { status: 500 });
      const expires = new Date(Date.now() + (cp.valid_days || 30) * 24 * 60 * 60 * 1000);
      const rec = {
        id: uid("ci"), coupon_id: cp.id, store_id: storeId,
        code: genCode(), name: cp.name, expires_at: expires.toISOString(),
      };
      await sb("coupon_issued", { method: "POST", body: rec });
      return Response.json({ win: true, prizeName: chosen.name, code: rec.code, name: cp.name, desc: cp.descr || "", expiresAt: rec.expires_at });
    }

    if (action === "issue") {
      // 有効なクーポンの先頭を発行
      const rows = await sb(`coupons?store_id=eq.${encodeURIComponent(storeId)}&active=eq.true&select=*&order=created_at.asc&limit=1`);
      const cp = rows?.[0];
      if (!cp) return Response.json({ error: "現在発行できるクーポンがありません" }, { status: 404 });
      const expires = new Date(Date.now() + (cp.valid_days || 30) * 24 * 60 * 60 * 1000);
      const rec = {
        id: uid("ci"), coupon_id: cp.id, store_id: storeId,
        code: genCode(), name: cp.name, expires_at: expires.toISOString(),
      };
      await sb("coupon_issued", { method: "POST", body: rec });
      return Response.json({ code: rec.code, name: cp.name, desc: cp.descr || "", expiresAt: rec.expires_at });
    }

    if (action === "create") {
      if (!(await canManage(req, storeId))) return Response.json({ error: "権限がありません" }, { status: 403 });
      const { name, desc, validDays } = body;
      if (!name) return Response.json({ error: "クーポン名は必須です" }, { status: 400 });
      const rec = { id: uid("cp"), store_id: storeId, name, descr: desc || "", valid_days: Number(validDays) || 30 };
      await sb("coupons", { method: "POST", body: rec });
      return Response.json({ ok: true });
    }

    return Response.json({ error: "不明なアクションです" }, { status: 400 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// PATCH … 管理：toggle / delete / use / check
export async function PATCH(req) {
  try {
    const body = await req.json();
    const { storeId, action } = body;
    if (!storeId || !(await canManage(req, storeId))) return Response.json({ error: "権限がありません" }, { status: 403 });

    if (action === "toggle" || action === "delete") {
      const { couponId } = body;
      if (!couponId) return Response.json({ error: "couponId が必要です" }, { status: 400 });
      if (action === "delete") {
        await sb(`coupons?id=eq.${encodeURIComponent(couponId)}&store_id=eq.${encodeURIComponent(storeId)}`, { method: "DELETE" });
        return Response.json({ ok: true });
      }
      const rows = await sb(`coupons?id=eq.${encodeURIComponent(couponId)}&select=active`);
      const cur = rows?.[0]?.active !== false;
      await sb(`coupons?id=eq.${encodeURIComponent(couponId)}&store_id=eq.${encodeURIComponent(storeId)}`, { method: "PATCH", body: { active: !cur } });
      return Response.json({ ok: true });
    }

    if (action === "check" || action === "use") {
      const code = String(body.code || "").trim().toUpperCase();
      if (!code) return Response.json({ error: "コードを入力してください" }, { status: 400 });
      const rows = await sb(`coupon_issued?store_id=eq.${encodeURIComponent(storeId)}&code=eq.${encodeURIComponent(code)}&select=*`);
      const r = rows?.[0];
      if (!r) return Response.json({ error: "このコードは見つかりません" }, { status: 404 });
      const expired = r.expires_at && new Date(r.expires_at).getTime() < Date.now();
      const status = r.used_at ? "used" : expired ? "expired" : "valid";
      if (action === "use") {
        if (status !== "valid") return Response.json({ error: status === "used" ? "このクーポンは使用済みです" : "このクーポンは期限切れです" }, { status: 400 });
        await sb(`coupon_issued?id=eq.${encodeURIComponent(r.id)}`, { method: "PATCH", body: { used_at: new Date().toISOString() } });
        return Response.json({ ok: true, name: r.name });
      }
      return Response.json({ status, name: r.name, expiresAt: r.expires_at, usedAt: r.used_at });
    }

    return Response.json({ error: "不明なアクションです" }, { status: 400 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
