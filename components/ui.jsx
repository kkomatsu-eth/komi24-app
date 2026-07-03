"use client";
import { useState } from "react";

// ── デザイントークン ─────────────────────────────
export const C = {
  bg: "#F8F9FA", s: "#FFFFFF", b: "#E3E6EA",
  t: "#202124", m: "#5F6368", l: "#9AA0A6",
  P: "#1A73E8", pLight: "#E8F0FE",
  G: "#34A853", Y: "#FBBC04", R: "#EA4335",
};
export const F = "'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif";

// ── 基本部品 ─────────────────────────────────────
export function Box({ children, style }) {
  return (
    <div style={{ background: C.s, borderRadius: 18, padding: "22px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", ...style }}>
      {children}
    </div>
  );
}

export function PBtn({ children, onClick, disabled, color = C.P, outline, icon }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? "#DADCE0" : outline ? "transparent" : color,
        color: disabled ? "#9AA0A6" : outline ? color : "#fff",
        border: outline ? `2px solid ${disabled ? "#DADCE0" : color}` : "none",
        borderRadius: 14, padding: "15px 24px", fontSize: 16, fontFamily: F,
        fontWeight: 700, cursor: disabled ? "default" : "pointer", width: "100%",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        transition: "all 0.15s", WebkitTapHighlightColor: "transparent",
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
}

export function Bar({ n, total }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: C.m, fontWeight: 700 }}>質問 {n} / {total}</span>
        <span style={{ fontSize: 13, color: C.P, fontWeight: 700 }}>{Math.round((n / total) * 100)}%</span>
      </div>
      <div style={{ height: 8, background: C.b, borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(n / total) * 100}%`, background: C.P, borderRadius: 4, transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

export function Stars({ value = 0, onChange }) {
  const [hov, setHov] = useState(0);
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "center", padding: "8px 0" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHov(n)}
          onMouseLeave={() => setHov(0)}
          style={{
            background: "none", border: "none", cursor: "pointer", fontSize: 40,
            padding: 2, transition: "transform 0.1s",
            transform: (hov || value) >= n ? "scale(1.08)" : "scale(1)",
            filter: (hov || value) >= n ? "none" : "grayscale(1) opacity(0.35)",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          ⭐
        </button>
      ))}
    </div>
  );
}

export function isOther(o) {
  return typeof o === "string" && (o === "その他" || o.startsWith("その他"));
}

export function Radio({ opts, value, onChange }) {
  const otherOpt = opts.find(isOther);
  const otherSelected = otherOpt != null && typeof value === "string" && (value === otherOpt || value.startsWith(otherOpt + "："));
  const otherText = otherSelected && value.includes("：") ? value.split("：").slice(1).join("：") : "";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {opts.map((o) => {
        const sel = isOther(o) ? otherSelected : value === o;
        return (
          <div key={o}>
            <button
              onClick={() => onChange(o)}
              style={{
                width: "100%",
                border: `2px solid ${sel ? C.P : C.b}`,
                borderRadius: 14, padding: "14px 18px", fontFamily: F,
                background: sel ? C.pLight : C.s,
                color: sel ? C.P : C.t, fontSize: 16,
                fontWeight: sel ? 700 : 400, cursor: "pointer",
                textAlign: "left", transition: "all 0.15s",
                display: "flex", alignItems: "center", gap: 12,
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <span style={{
                width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                border: `2px solid ${sel ? C.P : C.b}`,
                background: sel ? C.P : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {sel && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />}
              </span>
              {o}
            </button>
            {isOther(o) && otherSelected && (
              <input
                value={otherText}
                onChange={(e) => onChange(e.target.value ? `${o}：${e.target.value}` : o)}
                placeholder="よろしければ詳しくお書きください（任意）"
                style={{
                  width: "100%", marginTop: 8, border: `2px solid ${C.b}`,
                  borderRadius: 12, padding: "12px 14px", fontSize: 15, fontFamily: F,
                  color: C.t, background: C.s, outline: "none", boxSizing: "border-box",
                }}
                onFocus={(e) => (e.target.style.borderColor = C.P)}
                onBlur={(e) => (e.target.style.borderColor = C.b)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Checks({ opts, value, onChange }) {
  const vals = Array.isArray(value) ? value : [];
  const otherOpt = opts.find(isOther);
  const otherEntry = otherOpt != null ? vals.find((v) => v === otherOpt || v.startsWith(otherOpt + "：")) : undefined;
  const otherText = otherEntry && otherEntry.includes("：") ? otherEntry.split("：").slice(1).join("：") : "";
  const toggle = (o) => {
    if (isOther(o)) {
      if (otherEntry !== undefined) onChange(vals.filter((v) => v !== otherEntry));
      else onChange([...vals, o]);
      return;
    }
    if (vals.includes(o)) onChange(vals.filter((v) => v !== o));
    else onChange([...vals, o]);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 12, color: C.l }}>当てはまるものをすべて選んでください（複数選択可）</div>
      {opts.map((o) => {
        const sel = isOther(o) ? otherEntry !== undefined : vals.includes(o);
        return (
          <div key={o}>
            <button onClick={() => toggle(o)} style={{
              width: "100%", border: `2px solid ${sel ? C.P : C.b}`,
              borderRadius: 14, padding: "14px 18px", fontFamily: F,
              background: sel ? C.pLight : C.s, color: sel ? C.P : C.t, fontSize: 16,
              fontWeight: sel ? 700 : 400, cursor: "pointer", textAlign: "left",
              display: "flex", alignItems: "center", gap: 12, WebkitTapHighlightColor: "transparent",
            }}>
              <span style={{
                width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                border: `2px solid ${sel ? C.P : C.b}`, background: sel ? C.P : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 13, fontWeight: 800,
              }}>{sel ? "✓" : ""}</span>
              {o}
            </button>
            {isOther(o) && sel && (
              <input value={otherText}
                onChange={(e) => onChange(vals.map((v) => (v === otherEntry ? (e.target.value ? `${o}：${e.target.value}` : o) : v)))}
                placeholder="よろしければ詳しくお書きください（任意）"
                style={{ width: "100%", marginTop: 8, border: `2px solid ${C.b}`, borderRadius: 12, padding: "12px 14px", fontSize: 15, fontFamily: F, color: C.t, background: C.s, outline: "none", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = C.P)} onBlur={(e) => (e.target.style.borderColor = C.b)} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function TA({ value, onChange, placeholder }) {
  return (
    <textarea
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "ご自由にお書きください"}
      style={{
        width: "100%", minHeight: 120, border: `2px solid ${C.b}`,
        borderRadius: 12, padding: "14px 16px", fontSize: 16, fontFamily: F,
        color: C.t, background: C.s, resize: "vertical", outline: "none",
        boxSizing: "border-box", lineHeight: 1.7,
      }}
      onFocus={(e) => (e.target.style.borderColor = C.P)}
      onBlur={(e) => (e.target.style.borderColor = C.b)}
    />
  );
}

// ── 入力スタイル（管理画面用） ─────────────────────
export const iS = {
  width: "100%", border: `2px solid ${C.b}`, borderRadius: 12,
  padding: "12px 14px", fontSize: 15, fontFamily: F, color: C.t,
  background: C.s, outline: "none", boxSizing: "border-box",
};
export const lS = { display: "block", fontSize: 13, fontWeight: 700, color: C.m, marginBottom: 6 };

// ── 認証ヘルパー（ブラウザ側） ─────────────────────
export function getAuth() {
  try { return JSON.parse(localStorage.getItem("komi24_auth") || "null"); } catch (e) { return null; }
}
export function setAuth(a) {
  try { a ? localStorage.setItem("komi24_auth", JSON.stringify(a)) : localStorage.removeItem("komi24_auth"); } catch (e) {}
}
export async function api(path, opts = {}) {
  const auth = getAuth();
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (auth?.token) headers["Authorization"] = "Bearer " + auth.token;
  const r = await fetch(path, { ...opts, headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  let d = null;
  try { d = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(d?.error || `エラーが発生しました（${r.status}）`);
  return d;
}
