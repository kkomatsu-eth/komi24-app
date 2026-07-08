"use client";
import { useState, useEffect } from "react";
import { C, F, Box, getAuth, setAuth, api } from "../../components/ui";
import { StoreEditor, ResponsesViewer, StatsView, CouponsView } from "../../components/editor";

export default function Dashboard() {
  const [auth, setA] = useState(undefined);
  const [store, setStore] = useState(null);
  const [tab, setTab] = useState("stats"); // edit | responses
  const [err, setErr] = useState("");

  useEffect(() => {
    const a = getAuth();
    if (!a || a.role !== "client") { window.location.href = "/login"; return; }
    setA(a);
    (async () => {
      try {
        const d = await api(`/api/store?id=${encodeURIComponent(a.storeId)}`);
        setStore(d.store);
      } catch (e) { setErr(e.message); }
    })();
  }, []);

  const logout = () => { setAuth(null); window.location.href = "/login"; };

  if (auth === undefined) return null;
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <div style={{ background: C.t, color: "#fff", padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 800, flex: 1 }}>🏪 {auth?.name || "店舗"} 管理画面</div>
        <button onClick={logout} style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "none", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontFamily: F, fontSize: 13 }}>ログアウト</button>
      </div>
      <div style={{ padding: "20px", maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {[["stats", "📈 ダッシュボード"], ["edit", "⚙️ 店舗設定"], ["coupons", "🎟 クーポン"], ["responses", "📊 アンケート結果"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              flex: 1, padding: "12px", borderRadius: 12, fontFamily: F, fontSize: 14, fontWeight: 700, cursor: "pointer",
              border: `2px solid ${tab === k ? C.P : C.b}`,
              background: tab === k ? C.pLight : "#fff", color: tab === k ? C.P : C.m,
            }}>{l}</button>
          ))}
        </div>
        {err && <div style={{ color: C.R, fontSize: 14, marginBottom: 12 }}>{err}</div>}
        {!store && !err && <div style={{ color: C.m, fontSize: 14 }}>読み込み中...</div>}
        {store && (
          <Box>
            {tab === "stats" && <StatsView store={store} />}
            {tab === "edit" && <StoreEditor store={store} isService={false} onSaved={(s) => setStore(s)} />}
            {tab === "coupons" && <CouponsView store={store} />}
            {tab === "responses" && <ResponsesViewer store={store} />}
          </Box>
        )}
      </div>
    </div>
  );
}
