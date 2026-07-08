"use client";
import { useState, useEffect } from "react";
import { C, F, Box, PBtn, iS, lS, getAuth, setAuth, api } from "../../components/ui";
import { StoreEditor, ResponsesViewer, StatsView, CouponsView } from "../../components/editor";

export default function ServiceAdmin() {
  const [auth, setA] = useState(undefined);
  const [stores, setStores] = useState(null);
  const [sel, setSel] = useState(null); // 選択中の店舗
  const [selTab, setSelTab] = useState("edit");
  const [err, setErr] = useState("");
  const [nf, setNf] = useState({ id: "", name: "", clientPassword: "" });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const d = await api("/api/admin/stores");
      setStores(d.stores || []);
    } catch (e) { setErr(e.message); }
  };

  useEffect(() => {
    const a = getAuth();
    if (!a || a.role !== "service") { window.location.href = "/login"; return; }
    setA(a);
    load();
  }, []);

  const logout = () => { setAuth(null); window.location.href = "/login"; };

  const create = async () => {
    setCreating(true); setErr("");
    try {
      await api("/api/admin/stores", { method: "POST", body: nf });
      setNf({ id: "", name: "", clientPassword: "" });
      await load();
    } catch (e) { setErr(e.message); }
    setCreating(false);
  };

  const del = async (s) => {
    if (!confirm(`「${s.name}」を削除しますか？\n※この店舗の回答データもすべて削除されます。元に戻せません。`)) return;
    try { await api(`/api/admin/stores?id=${encodeURIComponent(s.id)}`, { method: "DELETE" }); setSel(null); await load(); } catch (e) { setErr(e.message); }
  };

  if (auth === undefined) return null;
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <div style={{ background: C.t, color: "#fff", padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 800, flex: 1 }}>🛠 口コミ24 サービス管理</div>
        <button onClick={logout} style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "none", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontFamily: F, fontSize: 13 }}>ログアウト</button>
      </div>
      <div style={{ padding: "20px", maxWidth: 680, margin: "0 auto" }}>
        {err && <div style={{ color: C.R, fontSize: 14, marginBottom: 12 }}>{err}</div>}

        {sel ? (
          <div>
            <button onClick={() => { setSel(null); load(); }} style={{ background: "none", border: "none", color: C.P, cursor: "pointer", fontFamily: F, fontSize: 14, fontWeight: 700, marginBottom: 12, padding: 0 }}>← 店舗一覧に戻る</button>
            <Box style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: C.t }}>{sel.name}</div>
                  <div style={{ fontSize: 12, color: C.l }}>店舗ID: {sel.id}</div>
                </div>
                <button onClick={() => del(sel)} style={{ background: "none", border: `1px solid #F4C7C3`, borderRadius: 10, padding: "8px 12px", cursor: "pointer", color: C.R, fontFamily: F, fontSize: 13 }}>店舗を削除</button>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[["stats", "📈 分析"], ["edit", "⚙️ 設定"], ["coupons", "🎟 クーポン"], ["responses", "📊 回答"]].map(([k, l]) => (
                  <button key={k} onClick={() => setSelTab(k)} style={{
                    flex: 1, padding: "10px", borderRadius: 12, fontFamily: F, fontSize: 14, fontWeight: 700, cursor: "pointer",
                    border: `2px solid ${selTab === k ? C.P : C.b}`,
                    background: selTab === k ? C.pLight : "#fff", color: selTab === k ? C.P : C.m,
                  }}>{l}</button>
                ))}
              </div>
              {selTab === "stats" && <StatsView store={sel} />}
              {selTab === "edit" && <StoreEditor store={sel} isService={true} onSaved={() => {}} />}
              {selTab === "coupons" && <CouponsView store={sel} />}
              {selTab === "responses" && <ResponsesViewer store={sel} />}
            </Box>
          </div>
        ) : (
          <div>
            <Box style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: C.t, margin: "0 0 14px" }}>➕ 新しい店舗（クライアント）を追加</h2>
              <div style={{ marginBottom: 12 }}>
                <label style={lS}>店舗ID（半角英数字・URLとログインに使用）</label>
                <input value={nf.id} onChange={(e) => setNf((p) => ({ ...p, id: e.target.value }))} placeholder="例：nanahoshi" style={iS} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={lS}>店舗名</label>
                <input value={nf.name} onChange={(e) => setNf((p) => ({ ...p, name: e.target.value }))} placeholder="例：ななほしサウナ" style={iS} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={lS}>クライアント用パスワード</label>
                <input value={nf.clientPassword} onChange={(e) => setNf((p) => ({ ...p, clientPassword: e.target.value }))} placeholder="店舗オーナーに渡すパスワード" style={iS} />
              </div>
              <PBtn onClick={create} disabled={creating || !nf.name || !nf.clientPassword}>{creating ? "作成中..." : "店舗を作成する"}</PBtn>
            </Box>

            <h2 style={{ fontSize: 17, fontWeight: 800, color: C.t, margin: "0 0 12px" }}>店舗一覧{stores ? `（${stores.length}件）` : ""}</h2>
            {!stores && <div style={{ color: C.m, fontSize: 14 }}>読み込み中...</div>}
            {stores?.map((s) => (
              <div key={s.id} onClick={() => { setSel(s); setSelTab("edit"); }} style={{
                background: C.s, borderRadius: 16, padding: "16px 18px", marginBottom: 10,
                cursor: "pointer", boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: C.t }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: C.l }}>ID: {s.id} ／ パスワード: {s.clientPassword}</div>
                </div>
                <span style={{ color: C.P, fontSize: 22 }}>›</span>
              </div>
            ))}
            {stores && !stores.length && <div style={{ color: C.l, fontSize: 14, textAlign: "center", padding: "20px 0" }}>まだ店舗がありません。上のフォームから追加してください。</div>}
          </div>
        )}
      </div>
    </div>
  );
}
