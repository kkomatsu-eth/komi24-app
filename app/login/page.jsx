"use client";
import { useState } from "react";
import { C, F, Box, PBtn, iS, lS, setAuth } from "../../components/ui";
import { KOMILOGO } from "../../components/logo";

export default function Login() {
  const [storeId, setStoreId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: storeId.trim(), password: pw }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "ログインに失敗しました");
      setAuth(d);
      window.location.href = d.role === "service" ? "/admin" : "/dashboard";
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <img src={KOMILOGO} alt="口コミ24" style={{ width: 180, height: "auto" }} />
        </div>
        <Box>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.t, margin: "0 0 6px", textAlign: "center" }}>店舗ログイン</h2>
          <p style={{ fontSize: 13, color: C.l, textAlign: "center", margin: "0 0 20px" }}>店舗ID・パスワードを入力してください</p>
          <div style={{ marginBottom: 14 }}>
            <label style={lS}>店舗ID</label>
            <input value={storeId} onChange={(e) => setStoreId(e.target.value)} placeholder="例：nanahoshi" style={iS}
              onFocus={(e) => (e.target.style.borderColor = C.P)} onBlur={(e) => (e.target.style.borderColor = C.b)} />
            <div style={{ fontSize: 12, color: C.l, marginTop: 4 }}>※ サービス管理者は空欄のままにしてください</div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>パスワード</label>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} style={iS}
              onFocus={(e) => (e.target.style.borderColor = C.P)} onBlur={(e) => (e.target.style.borderColor = C.b)} />
          </div>
          {err && <div style={{ color: C.R, fontSize: 14, marginBottom: 12 }}>{err}</div>}
          <PBtn onClick={go} disabled={busy || !pw}>{busy ? "確認中..." : "ログイン"}</PBtn>
        </Box>
      </div>
    </div>
  );
}
