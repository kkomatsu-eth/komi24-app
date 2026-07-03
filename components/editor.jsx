"use client";
import { useState, useEffect } from "react";
import { C, F, Box, PBtn, iS, lS, api } from "./ui";

// ── アンケート編集 ─────────────────────────────
function QEd({ qs, setQs }) {
  const upd = (i, patch) => setQs(qs.map((q, x) => (x === i ? { ...q, ...patch } : q)));
  const del = (i) => setQs(qs.filter((_, x) => x !== i));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= qs.length) return;
    const a = [...qs];
    [a[i], a[j]] = [a[j], a[i]];
    setQs(a);
  };
  const add = () => {
    if (qs.length >= 10) return;
    setQs([...qs, { id: "q_" + Date.now().toString(36), text: "", type: "stars", req: true, opts: [] }]);
  };
  return (
    <div>
      {qs.map((q, i) => (
        <div key={q.id} style={{ border: `1px solid ${C.b}`, borderRadius: 14, padding: 16, marginBottom: 12, background: "#FAFBFC" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: C.P }}>Q{i + 1}</span>
            <div style={{ flex: 1 }} />
            <button onClick={() => move(i, -1)} disabled={i === 0} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 8, padding: "4px 10px", cursor: i === 0 ? "default" : "pointer", color: i === 0 ? C.l : C.m, fontFamily: F }}>↑</button>
            <button onClick={() => move(i, 1)} disabled={i === qs.length - 1} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 8, padding: "4px 10px", cursor: i === qs.length - 1 ? "default" : "pointer", color: i === qs.length - 1 ? C.l : C.m, fontFamily: F }}>↓</button>
            <button onClick={() => del(i)} style={{ background: "none", border: `1px solid #F4C7C3`, borderRadius: 8, padding: "4px 10px", cursor: "pointer", color: C.R, fontFamily: F }}>削除</button>
          </div>
          <input value={q.text} onChange={(e) => upd(i, { text: e.target.value })} placeholder="質問文を入力" style={{ ...iS, marginBottom: 10 }} />
          <div style={{ display: "flex", gap: 8, marginBottom: q.type === "radio" || q.type === "check" ? 10 : 0 }}>
            {[["stars", "⭐ 星評価"], ["radio", "◉ 選択式"], ["check", "☑ 複数選択"], ["text", "✏️ 自由記述"]].map(([tt, l]) => (
              <button key={tt} onClick={() => upd(i, { type: tt })} style={{
                flex: 1, padding: "8px 4px", borderRadius: 10, fontFamily: F, fontSize: 13, cursor: "pointer",
                border: `2px solid ${q.type === tt ? C.P : C.b}`,
                background: q.type === tt ? C.pLight : "#fff",
                color: q.type === tt ? C.P : C.m, fontWeight: q.type === tt ? 700 : 400,
              }}>{l}</button>
            ))}
          </div>
          {(q.type === "radio" || q.type === "check") && (
            <div>
              {(q.opts || []).map((o, oi) => (
                <div key={oi} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <input value={o} onChange={(e) => upd(i, { opts: q.opts.map((x, xi) => (xi === oi ? e.target.value : x)) })} placeholder={`選択肢${oi + 1}`} style={{ ...iS, flex: 1 }} />
                  <button onClick={() => upd(i, { opts: q.opts.filter((_, xi) => xi !== oi) })} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 8, padding: "0 12px", cursor: "pointer", color: C.m, fontFamily: F }}>×</button>
                </div>
              ))}
              <button onClick={() => upd(i, { opts: [...(q.opts || []), ""] })} style={{ background: "none", border: `1px dashed ${C.P}`, borderRadius: 10, padding: "8px 14px", cursor: "pointer", color: C.P, fontFamily: F, fontSize: 13, width: "100%" }}>＋ 選択肢を追加（「その他」と入れると自由記述欄が付きます）</button>
            </div>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 13, color: C.m, cursor: "pointer" }}>
            <input type="checkbox" checked={q.req === false} onChange={(e) => upd(i, { req: !e.target.checked })} />
            任意回答にする（未回答でも次へ進める）
          </label>
        </div>
      ))}
      {qs.length < 10 && (
        <button onClick={add} style={{ background: C.pLight, border: `2px dashed ${C.P}`, borderRadius: 14, padding: "14px", cursor: "pointer", color: C.P, fontFamily: F, fontSize: 15, fontWeight: 700, width: "100%" }}>＋ 質問を追加（最大10問）</button>
      )}
    </div>
  );
}

// ── 特徴ワード編集 ─────────────────────────────
function HintsEd({ hints, setHints }) {
  const upd = (i, patch) => setHints(hints.map((h, x) => (x === i ? { ...h, ...patch } : h)));
  return (
    <div>
      <div style={{ background: C.pLight, borderRadius: 12, padding: "12px 14px", marginBottom: 14 }}>
        <span style={{ fontSize: 13, color: C.P, lineHeight: 1.6 }}>
          💡 アンケートの回答に「一致ワード」が含まれていたら、その「特徴ワード」からランダムに1〜2個を口コミへ自然に織り込みます。例：一致ワード「1号棟」→ 特徴ワード「ヒノキの香り, 熱々のサウナ」
        </span>
      </div>
      {hints.map((h, i) => (
        <div key={i} style={{ border: `1px solid ${C.b}`, borderRadius: 14, padding: 14, marginBottom: 10, background: "#FAFBFC" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input value={h.match || ""} onChange={(e) => upd(i, { match: e.target.value })} placeholder="一致ワード（例：1号棟）" style={{ ...iS, flex: 1 }} />
            <button onClick={() => setHints(hints.filter((_, x) => x !== i))} style={{ background: "none", border: `1px solid #F4C7C3`, borderRadius: 8, padding: "0 12px", cursor: "pointer", color: C.R, fontFamily: F }}>削除</button>
          </div>
          <textarea value={(h.words || []).join(", ")} onChange={(e) => upd(i, { words: e.target.value.split(",").map((w) => w.trim()).filter(Boolean) })} placeholder="特徴ワードをカンマ区切りで（例：ヒノキの香り, 熱々のサウナ, 窓からの景色が綺麗）" style={{ ...iS, minHeight: 64, resize: "vertical" }} />
        </div>
      ))}
      <button onClick={() => setHints([...hints, { match: "", words: [] }])} style={{ background: C.pLight, border: `2px dashed ${C.P}`, borderRadius: 14, padding: "12px", cursor: "pointer", color: C.P, fontFamily: F, fontSize: 14, fontWeight: 700, width: "100%" }}>＋ 特徴ワード設定を追加</button>
    </div>
  );
}

// ── ロゴアップロード（自動リサイズ→base64） ─────────
function LogoUp({ logo, onChange }) {
  const [err, setErr] = useState("");
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setErr("");
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      try {
        const w = Math.min(500, img.width);
        const h = Math.round(img.height * (w / img.width));
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        const b64 = cv.toDataURL("image/png");
        if (b64.length > 400000) { setErr("画像が大きすぎます。よりシンプルな画像でお試しください。"); return; }
        onChange(b64);
      } catch (e2) { setErr("画像の読み込みに失敗しました"); }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { setErr("画像の読み込みに失敗しました"); URL.revokeObjectURL(url); };
    img.src = url;
  };
  return (
    <div>
      {logo ? (
        <div style={{ textAlign: "center", marginBottom: 10, background: "#F1F3F5", borderRadius: 12, padding: 16 }}>
          <img src={logo} alt="ロゴ" style={{ maxWidth: "60%", maxHeight: 120 }} />
        </div>
      ) : (
        <div style={{ textAlign: "center", marginBottom: 10, background: "#F1F3F5", borderRadius: 12, padding: 20, color: C.l, fontSize: 13 }}>ロゴ未設定（お客様画面には ⭐⭐⭐⭐⭐ と店名が表示されます）</div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <label style={{ flex: 1, textAlign: "center", background: C.pLight, color: C.P, borderRadius: 12, padding: "12px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: F }}>
          📁 画像を選択（自動で縮小されます）
          <input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
        </label>
        {logo && (
          <button onClick={() => onChange("")} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 12, padding: "0 16px", cursor: "pointer", color: C.m, fontFamily: F, fontSize: 13 }}>削除</button>
        )}
      </div>
      {err && <div style={{ color: C.R, fontSize: 13, marginTop: 6 }}>{err}</div>}
    </div>
  );
}

// ── 店舗設定エディタ本体 ─────────────────────────
export function StoreEditor({ store, isService, onSaved }) {
  const [form, setForm] = useState({ ...store, hints: store.hints || [] });
  const [tab, setTab] = useState("basic");
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");
  const upd = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true); setErr(""); setOk(false);
    try {
      const payload = {
        id: form.id, name: form.name, desc: form.desc, mapsUrl: form.mapsUrl,
        keywords: form.keywords, note: form.note, lineUrl: form.lineUrl,
        lineKeyword: form.lineKeyword, logo: form.logo,
        welcomeTitle: form.welcomeTitle, welcomeTip: form.welcomeTip,
        qs: form.qs, hints: form.hints,
      };
      if (isService && form.clientPassword) payload.clientPassword = form.clientPassword;
      if (!isService && form.newPassword) payload.clientPassword = form.newPassword;
      await api("/api/store", { method: "PUT", body: payload });
      setOk(true);
      setTimeout(() => setOk(false), 2500);
      if (onSaved) onSaved(form);
    } catch (e) {
      setErr(e.message);
    }
    setSaving(false);
  };

  const surveyUrl = typeof window !== "undefined" ? `${window.location.origin}/s/${form.id}` : `/s/${form.id}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent(surveyUrl)}`;

  const tabs = [["basic", "基本情報"], ["texts", "画面の文言"], ["questions", "アンケート"], ["hints", "特徴ワード"], ["qr", "QR・URL"]];

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 16, overflowX: "auto" }}>
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            padding: "10px 14px", borderRadius: 12, fontFamily: F, fontSize: 13, fontWeight: 700,
            cursor: "pointer", whiteSpace: "nowrap",
            border: `2px solid ${tab === k ? C.P : C.b}`,
            background: tab === k ? C.pLight : "#fff", color: tab === k ? C.P : C.m,
          }}>{l}</button>
        ))}
      </div>

      {tab === "basic" && (
        <div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>店舗名</label>
            <input value={form.name || ""} onChange={(e) => upd("name", e.target.value)} style={iS} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>店舗紹介文（AIの背景理解に使われます）</label>
            <textarea value={form.desc || ""} onChange={(e) => upd("desc", e.target.value)} style={{ ...iS, minHeight: 80, resize: "vertical" }} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>店舗ロゴ</label>
            <LogoUp logo={form.logo} onChange={(v) => upd("logo", v)} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>Google口コミURL</label>
            <input value={form.mapsUrl || ""} onChange={(e) => upd("mapsUrl", e.target.value)} placeholder="https://..." style={iS} />
            <div style={{ fontSize: 12, color: C.l, marginTop: 4 }}>空欄の場合は店名でのGoogle検索が開きます</div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>MEO対策キーワード（カンマ区切り）</label>
            <input value={form.keywords || ""} onChange={(e) => upd("keywords", e.target.value)} placeholder="店名,地域,業種,特徴…" style={iS} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>AIへの補足メモ（任意）</label>
            <textarea value={form.note || ""} onChange={(e) => upd("note", e.target.value)} placeholder="例：オーナー一人で運営のため「スタッフ」ではなく「オーナーさん」と表現する 等" style={{ ...iS, minHeight: 70, resize: "vertical" }} />
          </div>
          <div style={{ borderTop: `1px solid ${C.b}`, paddingTop: 16, marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#06773C", marginBottom: 10 }}>
              <span style={{ background: "#06C755", color: "#fff", borderRadius: 5, padding: "2px 7px", fontSize: 11, fontWeight: 800, marginRight: 6 }}>LINE</span>
              クーポン配信（任意）
            </div>
            <label style={lS}>LINE公式アカウントの友だち追加URL</label>
            <input value={form.lineUrl || ""} onChange={(e) => upd("lineUrl", e.target.value)} placeholder="https://page.line.me/xxxxx" style={{ ...iS, marginBottom: 12 }} />
            <label style={lS}>お客様に送ってもらう合言葉</label>
            <input value={form.lineKeyword || ""} onChange={(e) => upd("lineKeyword", e.target.value)} placeholder="口コミ完了" style={iS} />
            <div style={{ fontSize: 12, color: C.l, marginTop: 4 }}>URLが空欄なら、お客様画面にLINEセクションは表示されません</div>
          </div>
          <div style={{ borderTop: `1px solid ${C.b}`, paddingTop: 16 }}>
            <label style={lS}>{isService ? "クライアント用パスワード" : "ログインパスワードの変更（変更する場合のみ入力）"}</label>
            {isService ? (
              <input value={form.clientPassword || ""} onChange={(e) => upd("clientPassword", e.target.value)} style={iS} />
            ) : (
              <input value={form.newPassword || ""} onChange={(e) => upd("newPassword", e.target.value)} placeholder="新しいパスワード" style={iS} />
            )}
          </div>
        </div>
      )}

      {tab === "texts" && (
        <div>
          <div style={{ background: C.pLight, borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: C.P }}>💡 お客様のアンケート開始画面に表示される文言です。お店の雰囲気に合わせて自由に変更できます。</span>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>挨拶の見出し</label>
            <input value={form.welcomeTitle || ""} onChange={(e) => upd("welcomeTitle", e.target.value)} placeholder="本日はご来店いただき、誠にありがとうございます！" style={iS} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>お願いメッセージ（💡の欄）</label>
            <input value={form.welcomeTip || ""} onChange={(e) => upd("welcomeTip", e.target.value)} placeholder="口コミ投稿が、お店の励みになります。ぜひご協力をお願いします！" style={iS} />
          </div>
        </div>
      )}

      {tab === "questions" && (
        <div>
          <div style={{ background: C.pLight, borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: C.P }}>💡 保存すると即座に全てのお客様のアンケートへ反映されます。全問回答必須です。</span>
          </div>
          <QEd qs={form.qs || []} setQs={(qs) => upd("qs", qs)} />
        </div>
      )}

      {tab === "hints" && <HintsEd hints={form.hints || []} setHints={(h) => upd("hints", h)} />}

      {tab === "qr" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 14 }}>
            <label style={lS}>お客様用URL</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input readOnly value={surveyUrl} style={{ ...iS, flex: 1, fontSize: 13 }} onFocus={(e) => e.target.select()} />
              <button onClick={() => { try { navigator.clipboard?.writeText(surveyUrl); } catch (e) {} }} style={{ background: C.pLight, color: C.P, border: "none", borderRadius: 12, padding: "0 16px", cursor: "pointer", fontFamily: F, fontWeight: 700, fontSize: 13 }}>コピー</button>
            </div>
          </div>
          <img src={qrUrl} alt="QRコード" style={{ width: 240, height: 240, border: `1px solid ${C.b}`, borderRadius: 12 }} />
          <div style={{ marginTop: 10 }}>
            <a href={qrUrl} target="_blank" rel="noreferrer" style={{ color: C.P, fontSize: 14, fontWeight: 700 }}>QRコード画像を開く（長押し・右クリックで保存）</a>
          </div>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        {err && <div style={{ color: C.R, fontSize: 14, marginBottom: 10 }}>{err}</div>}
        <PBtn onClick={save} disabled={saving} color={ok ? C.G : C.P}>
          {saving ? "保存中..." : ok ? "✅ 保存しました！全端末に反映されます" : "💾 保存する"}
        </PBtn>
      </div>
    </div>
  );
}

// ── 回答ビューア ─────────────────────────────────
export function ResponsesViewer({ store }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    try {
      const d = await api(`/api/responses?storeId=${encodeURIComponent(store.id)}`);
      setList(d.responses || []);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const fmtDate = (s) => {
    try {
      const d = new Date(s);
      return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    } catch (e) { return s; }
  };

  const delOne = async (id) => {
    if (!confirm("この回答を削除しますか？")) return;
    try { await api(`/api/responses?id=${encodeURIComponent(id)}`, { method: "DELETE" }); load(); } catch (e) { setErr(e.message); }
  };

  const csv = () => {
    if (!list?.length) return;
    const qMap = {};
    (store.qs || []).forEach((q) => (qMap[q.id] = q.text));
    const allQ = Object.keys(qMap);
    const head = ["回答日時", ...allQ.map((k) => qMap[k]), "生成された口コミ"];
    const rows = list.map((r) => [
      fmtDate(r.at),
      ...allQ.map((k) => { const v = r.answers?.[k]; return Array.isArray(v) ? v.join("、") : String(v ?? ""); }),
      String(r.generated || ""),
    ]);
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const body = [head, ...rows].map((row) => row.map(esc).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + body], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `responses_${store.id}.csv`;
    a.click();
  };

  if (err) return <div style={{ color: C.R, fontSize: 14 }}>{err} <button onClick={load} style={{ marginLeft: 8, color: C.P, background: "none", border: "none", cursor: "pointer", fontFamily: F }}>再読込</button></div>;
  if (!list) return <div style={{ color: C.m, fontSize: 14 }}>読み込み中...</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: C.t }}>回答一覧（{list.length}件）</span>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={load} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 10, padding: "6px 12px", cursor: "pointer", color: C.m, fontFamily: F, fontSize: 13 }}>🔄 更新</button>
          <button onClick={csv} style={{ background: C.pLight, color: C.P, border: "none", borderRadius: 10, padding: "6px 12px", cursor: "pointer", fontFamily: F, fontSize: 13, fontWeight: 700 }}>📥 CSV出力</button>
        </div>
      </div>
      {!list.length && <div style={{ color: C.l, fontSize: 14, textAlign: "center", padding: "30px 0" }}>まだ回答がありません</div>}
      {list.map((r) => (
        <div key={r.id} style={{ border: `1px solid ${C.b}`, borderRadius: 14, marginBottom: 10, overflow: "hidden" }}>
          <div onClick={() => setOpen(open === r.id ? null : r.id)} style={{ padding: "12px 14px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#FAFBFC" }}>
            <span style={{ fontSize: 13, color: C.m }}>{fmtDate(r.at)}</span>
            <span style={{ fontSize: 13, color: C.P }}>{open === r.id ? "▲ 閉じる" : "▼ 詳細"}</span>
          </div>
          {open === r.id && (
            <div style={{ padding: "12px 14px" }}>
              {(store.qs || []).map((q) =>
                r.answers?.[q.id] != null ? (
                  <div key={q.id} style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: C.l }}>{q.text}</div>
                    <div style={{ fontSize: 14, color: C.t }}>{q.type === "stars" ? "⭐".repeat(Number(r.answers[q.id]) || 0) : Array.isArray(r.answers[q.id]) ? r.answers[q.id].join("、") : String(r.answers[q.id])}</div>
                  </div>
                ) : null
              )}
              {r.generated && (
                <div style={{ background: "#F6FDF8", borderRadius: 10, padding: "10px 12px", marginTop: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#065F46", marginBottom: 4 }}>✨ 生成された口コミ</div>
                  <div style={{ fontSize: 14, color: C.t, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{r.generated}</div>
                </div>
              )}
              <div style={{ textAlign: "right", marginTop: 8 }}>
                <button onClick={() => delOne(r.id)} style={{ background: "none", border: "none", color: C.R, cursor: "pointer", fontFamily: F, fontSize: 13 }}>この回答を削除</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
