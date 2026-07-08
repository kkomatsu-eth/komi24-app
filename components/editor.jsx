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
        hotpepperUrl: form.hotpepperUrl || "", tripadvisorUrl: form.tripadvisorUrl || "",
        keywords: form.keywords, note: form.note, lineUrl: form.lineUrl,
        lineKeyword: form.lineKeyword, logo: form.logo,
        welcomeTitle: form.welcomeTitle, welcomeTip: form.welcomeTip,
        qs: form.qs, hints: form.hints,
        tones: form.tones || [], randPrompts: form.randPrompts || [],
        lenMin: Number(form.lenMin) || 100, lenMax: Number(form.lenMax) || 330,
        aiProvider: form.aiProvider || "claude",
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

  const tabs = [["basic", "基本情報"], ["texts", "画面の文言"], ["questions", "アンケート"], ["ai", "🤖 AI設定"], ["hints", "特徴ワード"], ["qr", "QR・URL"]];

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
            <label style={lS}>ホットペッパー レビューURL（任意）</label>
            <input value={form.hotpepperUrl || ""} onChange={(e) => upd("hotpepperUrl", e.target.value)} placeholder="https://beauty.hotpepper.jp/..." style={iS} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={lS}>トリップアドバイザー レビューURL（任意）</label>
            <input value={form.tripadvisorUrl || ""} onChange={(e) => upd("tripadvisorUrl", e.target.value)} placeholder="https://www.tripadvisor.jp/..." style={iS} />
            <div style={{ fontSize: 12, color: C.l, marginTop: 4 }}>入力すると、お客様の完了画面に「こちらにも投稿する」ボタンが表示されます。</div>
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

      {tab === "ai" && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <label style={lS}>口コミ生成に使用するAI</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[["claude", "Claude（標準・日本語が自然）"], ["openai", "ChatGPT（OpenAI）"], ["gemini", "Gemini（Google・低コスト）"]].map(([v, l]) => (
                <button key={v} onClick={() => upd("aiProvider", v)} style={{
                  border: `2px solid ${(form.aiProvider || "claude") === v ? C.P : C.b}`,
                  borderRadius: 12, padding: "12px 16px", fontFamily: F, fontSize: 14, cursor: "pointer",
                  background: (form.aiProvider || "claude") === v ? C.pLight : "#fff",
                  color: (form.aiProvider || "claude") === v ? C.P : C.t,
                  fontWeight: (form.aiProvider || "claude") === v ? 700 : 400, textAlign: "left",
                }}>{l}</button>
              ))}
            </div>
            <div style={{ fontSize: 12, color: C.l, marginTop: 6, lineHeight: 1.6 }}>※ 選んだAIのAPIキーがサーバー（Vercelの環境変数）に設定されている必要があります。ChatGPTは OPENAI_API_KEY、Geminiは GEMINI_API_KEY。未設定のAIを選ぶと生成時にエラーになります。</div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={lS}>文字数の目安（最小〜最大）</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input type="number" value={form.lenMin ?? 100} onChange={(e) => upd("lenMin", e.target.value)} style={{ ...iS, width: 110 }} />
              <span style={{ color: C.m }}>〜</span>
              <input type="number" value={form.lenMax ?? 330} onChange={(e) => upd("lenMax", e.target.value)} style={{ ...iS, width: 110 }} />
              <span style={{ fontSize: 13, color: C.m }}>文字</span>
            </div>
            <div style={{ fontSize: 12, color: C.l, marginTop: 6 }}>この範囲の中で、生成のたびに長さがランダムに変わります（口コミが似ないための仕組み）。</div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={lS}>口コミの口調サンプル（任意）</label>
            <div style={{ background: C.pLight, borderRadius: 12, padding: "10px 14px", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: C.P, lineHeight: 1.6 }}>💡 AIが生成のたびにこの中からランダムに1つ選んで文体にします。空の場合は標準の5種類が使われます。例：「常連っぽい親しみのある口調」「初来店の驚きが伝わる口調」</span>
            </div>
            {(form.tones || []).map((t, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input value={t} onChange={(e) => upd("tones", form.tones.map((x, xi) => (xi === i ? e.target.value : x)))} placeholder="口調を入力してください" style={{ ...iS, flex: 1 }} />
                <button onClick={() => upd("tones", form.tones.filter((_, xi) => xi !== i))} style={{ background: "none", border: "1px solid #F4C7C3", borderRadius: 8, padding: "0 12px", cursor: "pointer", color: C.R, fontFamily: F }}>削除</button>
              </div>
            ))}
            <button onClick={() => upd("tones", [...(form.tones || []), ""])} style={{ background: C.pLight, border: `2px dashed ${C.P}`, borderRadius: 12, padding: "10px", cursor: "pointer", color: C.P, fontFamily: F, fontSize: 14, fontWeight: 700, width: "100%" }}>＋ 口調を追加</button>
          </div>

          <div style={{ marginBottom: 8 }}>
            <label style={lS}>ランダム追加プロンプト（任意・生成ごとに1つ抽選）</label>
            <div style={{ background: C.pLight, borderRadius: 12, padding: "10px 14px", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: C.P, lineHeight: 1.6 }}>💡 生成のたびに、この中から1つがランダムに選ばれてAIへの指示に加わります。例：「季節の話題にひとこと触れる」「駐車場のことに触れてもよい」</span>
            </div>
            {(form.randPrompts || []).map((t, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input value={t} onChange={(e) => upd("randPrompts", form.randPrompts.map((x, xi) => (xi === i ? e.target.value : x)))} placeholder="追加の指示を入力してください" style={{ ...iS, flex: 1 }} />
                <button onClick={() => upd("randPrompts", form.randPrompts.filter((_, xi) => xi !== i))} style={{ background: "none", border: "1px solid #F4C7C3", borderRadius: 8, padding: "0 12px", cursor: "pointer", color: C.R, fontFamily: F }}>削除</button>
              </div>
            ))}
            <button onClick={() => upd("randPrompts", [...(form.randPrompts || []), ""])} style={{ background: C.pLight, border: `2px dashed ${C.P}`, borderRadius: 12, padding: "10px", cursor: "pointer", color: C.P, fontFamily: F, fontSize: 14, fontWeight: 700, width: "100%" }}>＋ プロンプトを追加</button>
          </div>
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

// ── ダッシュボード（自前データの統計） ─────────────────
export function StatsView({ store }) {
  const [list, setList] = useState(null);
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    try {
      const d = await api(`/api/responses?storeId=${encodeURIComponent(store.id)}`);
      setList(d.responses || []);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  if (err) return <div style={{ color: C.R, fontSize: 14 }}>{err}</div>;
  if (!list) return <div style={{ color: C.m, fontSize: 14 }}>読み込み中...</div>;

  const now = new Date();
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ key: dayKey(d), label: `${d.getMonth() + 1}/${d.getDate()}`, count: 0 });
  }
  const dayMap = {};
  days.forEach((d) => (dayMap[d.key] = d));
  let c7 = 0, c30 = 0, cToday = 0;
  const todayKey = dayKey(now);
  const t7 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime();
  const t30 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29).getTime();
  list.forEach((r) => {
    const d = new Date(r.at);
    const k = dayKey(d);
    if (dayMap[k]) dayMap[k].count++;
    const t = d.getTime();
    if (t >= t30) c30++;
    if (t >= t7) c7++;
    if (k === todayKey) cToday++;
  });
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  // 質問ごとの集計
  const qs = store.qs || [];
  const starQs = qs.filter((q) => q.type === "stars");
  const choiceQs = qs.filter((q) => q.type === "radio" || q.type === "check");
  const starStats = starQs.map((q) => {
    let sum = 0, n = 0;
    const dist = [0, 0, 0, 0, 0];
    list.forEach((r) => {
      const v = Number(r.answers?.[q.id]);
      if (v >= 1 && v <= 5) { sum += v; n++; dist[v - 1]++; }
    });
    return { q, avg: n ? (sum / n) : 0, n, dist };
  });
  const choiceStats = choiceQs.map((q) => {
    const counts = {};
    (q.opts || []).forEach((o) => (counts[o] = 0));
    let n = 0;
    list.forEach((r) => {
      const v = r.answers?.[q.id];
      const arr = Array.isArray(v) ? v : v ? [v] : [];
      if (arr.length) n++;
      arr.forEach((x) => {
        const base = typeof x === "string" && x.includes("：") ? x.split("：")[0] : x;
        if (counts[base] !== undefined) counts[base]++;
        else if (counts["その他"] !== undefined && typeof base === "string" && base.startsWith("その他")) counts["その他"]++;
      });
    });
    return { q, counts, n };
  });

  const card = { flex: 1, minWidth: 130, background: "#FAFBFC", border: `1px solid ${C.b}`, borderRadius: 14, padding: "14px 16px" };
  const num = { fontSize: 26, fontWeight: 900, color: C.t };
  const lbl = { fontSize: 12, color: C.l, marginBottom: 4 };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: C.t }}>📈 アンケート・口コミ生成の状況</span>
        <button onClick={load} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 10, padding: "6px 12px", cursor: "pointer", color: C.m, fontFamily: F, fontSize: 13 }}>🔄 更新</button>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
        <div style={card}><div style={lbl}>累計回答数</div><div style={num}>{list.length}<span style={{ fontSize: 13, fontWeight: 400, color: C.l }}> 件</span></div></div>
        <div style={card}><div style={lbl}>直近30日</div><div style={num}>{c30}<span style={{ fontSize: 13, fontWeight: 400, color: C.l }}> 件</span></div></div>
        <div style={card}><div style={lbl}>直近7日</div><div style={num}>{c7}<span style={{ fontSize: 13, fontWeight: 400, color: C.l }}> 件</span></div></div>
        <div style={card}><div style={lbl}>今日</div><div style={num}>{cToday}<span style={{ fontSize: 13, fontWeight: 400, color: C.l }}> 件</span></div></div>
      </div>

      <div style={{ background: "#FAFBFC", border: `1px solid ${C.b}`, borderRadius: 14, padding: "16px", marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.t, marginBottom: 12 }}>回答数の推移（直近30日）</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 90 }}>
          {days.map((d) => (
            <div key={d.key} title={`${d.label}：${d.count}件`} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div style={{ width: "100%", height: Math.max(2, (d.count / maxDay) * 80), background: d.count ? C.P : C.b, borderRadius: 3, transition: "height 0.3s" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 11, color: C.l }}>{days[0].label}</span>
          <span style={{ fontSize: 11, color: C.l }}>{days[14].label}</span>
          <span style={{ fontSize: 11, color: C.l }}>{days[29].label}</span>
        </div>
      </div>

      {starStats.map(({ q, avg, n, dist }) => (
        <div key={q.id} style={{ background: "#FAFBFC", border: `1px solid ${C.b}`, borderRadius: 14, padding: "16px", marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.t, marginBottom: 10 }}>{q.text}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 30, fontWeight: 900, color: C.t }}>{n ? avg.toFixed(1) : "-"}</span>
            <span style={{ fontSize: 20 }}>⭐</span>
            <span style={{ fontSize: 12, color: C.l }}>（{n}件の回答）</span>
          </div>
          {[5, 4, 3, 2, 1].map((s) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: C.m, width: 28 }}>{s}⭐</span>
              <div style={{ flex: 1, height: 10, background: C.b, borderRadius: 5, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${n ? (dist[s - 1] / n) * 100 : 0}%`, background: s >= 4 ? C.G : s === 3 ? C.Y : C.R, borderRadius: 5 }} />
              </div>
              <span style={{ fontSize: 12, color: C.m, width: 40, textAlign: "right" }}>{dist[s - 1]}件</span>
            </div>
          ))}
        </div>
      ))}

      {choiceStats.map(({ q, counts, n }) => {
        const maxC = Math.max(1, ...Object.values(counts));
        return (
          <div key={q.id} style={{ background: "#FAFBFC", border: `1px solid ${C.b}`, borderRadius: 14, padding: "16px", marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.t, marginBottom: 10 }}>{q.text} <span style={{ fontWeight: 400, color: C.l, fontSize: 12 }}>（{n}件）</span></div>
            {Object.entries(counts).map(([o, c]) => (
              <div key={o} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: C.m, width: "38%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={o}>{o}</span>
                <div style={{ flex: 1, height: 10, background: C.b, borderRadius: 5, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(c / maxC) * 100}%`, background: C.P, borderRadius: 5 }} />
                </div>
                <span style={{ fontSize: 12, color: C.m, width: 40, textAlign: "right" }}>{c}件</span>
              </div>
            ))}
          </div>
        );
      })}

      {!list.length && <div style={{ color: C.l, fontSize: 14, textAlign: "center", padding: "20px 0" }}>まだ回答がありません。回答が集まると、ここに統計が表示されます。</div>}
    </div>
  );
}

// ── クーポン管理 ─────────────────────────────────
export function CouponsView({ store }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [nf, setNf] = useState({ name: "", desc: "", validDays: 30 });
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [checkResult, setCheckResult] = useState(null);

  const load = async () => {
    setErr("");
    try {
      const d = await api(`/api/coupons?storeId=${encodeURIComponent(store.id)}&view=admin`);
      setData(d);
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!nf.name) return;
    setBusy(true); setErr("");
    try {
      await api("/api/coupons", { method: "POST", body: { storeId: store.id, action: "create", ...nf } });
      setNf({ name: "", desc: "", validDays: 30 });
      await load();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const toggle = async (c) => {
    try { await api("/api/coupons", { method: "PATCH", body: { storeId: store.id, action: "toggle", couponId: c.id } }); await load(); } catch (e) { setErr(e.message); }
  };
  const del = async (c) => {
    if (!confirm(`「${c.name}」を削除しますか？発行済みのクーポンも無効になります。`)) return;
    try { await api("/api/coupons", { method: "PATCH", body: { storeId: store.id, action: "delete", couponId: c.id } }); await load(); } catch (e) { setErr(e.message); }
  };
  const check = async (action) => {
    if (!code.trim()) return;
    setBusy(true); setErr(""); setCheckResult(null);
    try {
      const d = await api("/api/coupons", { method: "PATCH", body: { storeId: store.id, action, code } });
      if (action === "use") { setCheckResult({ status: "consumed", name: d.name }); await load(); }
      else setCheckResult(d);
    } catch (e) { setCheckResult({ status: "error", message: e.message }); }
    setBusy(false);
  };

  const fmtDate = (s) => {
    if (!s) return "-";
    const d = new Date(s);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  };

  if (err && !data) return <div style={{ color: C.R, fontSize: 14 }}>{err}</div>;
  if (!data) return <div style={{ color: C.m, fontSize: 14 }}>読み込み中...</div>;

  const statusLabel = (r) => {
    if (r.usedAt) return <span style={{ color: C.l, fontSize: 12 }}>使用済み（{fmtDate(r.usedAt)}）</span>;
    if (r.expiresAt && new Date(r.expiresAt).getTime() < Date.now()) return <span style={{ color: C.R, fontSize: 12 }}>期限切れ</span>;
    return <span style={{ color: C.G, fontSize: 12, fontWeight: 700 }}>有効</span>;
  };

  return (
    <div>
      {err && <div style={{ color: C.R, fontSize: 14, marginBottom: 10 }}>{err}</div>}

      <div style={{ background: "#FFF8E1", border: "1px solid #F0D264", borderRadius: 14, padding: 16, marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: "#854D0E", marginBottom: 10 }}>🔍 クーポンコード確認（お客様が提示した画面のコードを入力）</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="例：A3F7K2" maxLength={6}
            style={{ ...iS, flex: 1, fontSize: 18, letterSpacing: "0.2em", fontWeight: 700, textTransform: "uppercase" }} />
          <button onClick={() => check("check")} disabled={busy} style={{ background: C.pLight, color: C.P, border: "none", borderRadius: 12, padding: "0 18px", cursor: "pointer", fontFamily: F, fontWeight: 700, fontSize: 14 }}>確認</button>
          <button onClick={() => check("use")} disabled={busy} style={{ background: C.G, color: "#fff", border: "none", borderRadius: 12, padding: "0 18px", cursor: "pointer", fontFamily: F, fontWeight: 700, fontSize: 14 }}>使用済みにする</button>
        </div>
        {checkResult && (
          <div style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6 }}>
            {checkResult.status === "valid" && <span style={{ color: C.G, fontWeight: 700 }}>✅ 有効です：「{checkResult.name}」（期限 {fmtDate(checkResult.expiresAt)}）</span>}
            {checkResult.status === "used" && <span style={{ color: C.l }}>このコードは使用済みです（{fmtDate(checkResult.usedAt)}）</span>}
            {checkResult.status === "expired" && <span style={{ color: C.R }}>このコードは期限切れです</span>}
            {checkResult.status === "consumed" && <span style={{ color: C.G, fontWeight: 700 }}>✅ 「{checkResult.name}」を使用済みにしました</span>}
            {checkResult.status === "error" && <span style={{ color: C.R }}>{checkResult.message}</span>}
          </div>
        )}
      </div>

      <div style={{ background: "#FAFBFC", border: `1px solid ${C.b}`, borderRadius: 14, padding: 16, marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.t, marginBottom: 12 }}>➕ 新しいクーポンを作成</div>
        <div style={{ marginBottom: 10 }}>
          <label style={lS}>クーポン名</label>
          <input value={nf.name} onChange={(e) => setNf((p) => ({ ...p, name: e.target.value }))} placeholder="例：次回2000円引きクーポン" style={iS} />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label style={lS}>説明（任意）</label>
          <input value={nf.desc} onChange={(e) => setNf((p) => ({ ...p, desc: e.target.value }))} placeholder="例：次回の貸切利用時に2,000円引き" style={iS} />
        </div>
        <div style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ ...lS, marginBottom: 0 }}>有効期限：発行から</label>
          <input type="number" value={nf.validDays} onChange={(e) => setNf((p) => ({ ...p, validDays: e.target.value }))} style={{ ...iS, width: 90 }} />
          <span style={{ fontSize: 13, color: C.m }}>日間</span>
        </div>
        <PBtn onClick={create} disabled={busy || !nf.name}>クーポンを作成する</PBtn>
        <div style={{ fontSize: 12, color: C.l, marginTop: 8, lineHeight: 1.6 }}>💡 有効なクーポンがあると、口コミ完了画面に「クーポンを受け取る」が表示されます。複数ある場合は一番古い有効なクーポンが発行されます。</div>
      </div>

      <div style={{ fontSize: 14, fontWeight: 800, color: C.t, marginBottom: 10 }}>クーポン一覧（{data.coupons.length}件）</div>
      {!data.coupons.length && <div style={{ color: C.l, fontSize: 14, marginBottom: 16 }}>まだクーポンがありません</div>}
      {data.coupons.map((c) => (
        <div key={c.id} style={{ border: `1px solid ${C.b}`, borderRadius: 14, padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: c.active ? C.t : C.l }}>{c.name} {!c.active && <span style={{ fontSize: 11, color: C.l }}>（停止中）</span>}</div>
            <div style={{ fontSize: 12, color: C.l }}>発行から{c.validDays}日間有効{c.desc ? ` ／ ${c.desc}` : ""}</div>
          </div>
          <button onClick={() => toggle(c)} style={{ background: "none", border: `1px solid ${C.b}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: C.m, fontFamily: F, fontSize: 12 }}>{c.active ? "停止" : "再開"}</button>
          <button onClick={() => del(c)} style={{ background: "none", border: "1px solid #F4C7C3", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: C.R, fontFamily: F, fontSize: 12 }}>削除</button>
        </div>
      ))}

      <GachaSettings store={store} coupons={data.coupons} />

      <div style={{ fontSize: 14, fontWeight: 800, color: C.t, margin: "18px 0 10px" }}>発行済み（{data.issued.length}件）</div>
      {!data.issued.length && <div style={{ color: C.l, fontSize: 14 }}>まだ発行されていません</div>}
      {data.issued.map((r) => (
        <div key={r.id} style={{ border: `1px solid ${C.b}`, borderRadius: 12, padding: "10px 14px", marginBottom: 6, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 800, letterSpacing: "0.15em", color: C.t }}>{r.code}</span>
          <span style={{ flex: 1, fontSize: 13, color: C.m, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
          <span style={{ fontSize: 12, color: C.l }}>期限 {fmtDate(r.expiresAt)}</span>
          {statusLabel(r)}
        </div>
      ))}
    </div>
  );
}

// ── 抽選ガチャ設定 ─────────────────────────────
function GachaSettings({ store, coupons }) {
  const init = store.gacha && typeof store.gacha === "object" ? store.gacha : { enabled: false, prizes: [] };
  const [enabled, setEnabled] = useState(!!init.enabled);
  const [prizes, setPrizes] = useState(Array.isArray(init.prizes) ? init.prizes : []);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState("");

  const total = prizes.reduce((s, p) => s + (Number(p.rate) || 0), 0);
  const upd = (i, patch) => setPrizes(prizes.map((p, x) => (x === i ? { ...p, ...patch } : p)));

  const save = async () => {
    if (enabled && total !== 100) { setErr("当選率の合計を100%にしてください（現在" + total + "%）"); return; }
    setSaving(true); setErr(""); setOk(false);
    try {
      await api("/api/store", { method: "PUT", body: { id: store.id, gacha: { enabled, prizes } } });
      setOk(true);
      setTimeout(() => setOk(false), 2500);
    } catch (e) { setErr(e.message); }
    setSaving(false);
  };

  return (
    <div style={{ background: "#F5F0FF", border: "1px solid #C9B8F0", borderRadius: 14, padding: 16, margin: "18px 0" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: "#5B3FA6", marginBottom: 8 }}>🎰 抽選ガチャ設定</div>
      <div style={{ fontSize: 12, color: "#5B3FA6", lineHeight: 1.6, marginBottom: 12 }}>
        有効にすると、口コミ完了画面が「クーポンを受け取る」ではなく「ガチャに挑戦」になります。当たった賞品に応じてクーポンが自動発行されます（同じ端末では1回だけ）。
      </div>
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, fontSize: 14, fontWeight: 700, color: C.t, cursor: "pointer" }}>
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        ガチャを有効にする
      </label>

      {prizes.map((p, i) => (
        <div key={i} style={{ background: "#fff", border: `1px solid ${C.b}`, borderRadius: 12, padding: 12, marginBottom: 8 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input value={p.name || ""} onChange={(e) => upd(i, { name: e.target.value })} placeholder="賞品名（例：スパークリング1杯無料）" style={{ ...iS, flex: 1 }} />
            <button onClick={() => setPrizes(prizes.filter((_, x) => x !== i))} style={{ background: "none", border: "1px solid #F4C7C3", borderRadius: 8, padding: "0 12px", cursor: "pointer", color: C.R, fontFamily: F }}>削除</button>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <label style={{ fontSize: 13, color: C.m, display: "flex", alignItems: "center", gap: 6 }}>
              当選率
              <input type="number" min="0" max="100" value={p.rate ?? 0} onChange={(e) => upd(i, { rate: Number(e.target.value) })} style={{ ...iS, width: 80 }} />
              %
            </label>
            <select value={p.couponId || ""} onChange={(e) => upd(i, { couponId: e.target.value })} style={{ ...iS, flex: 1, minWidth: 180 }}>
              <option value="">はずれ（クーポンなし）</option>
              {coupons.filter((c) => c.active).map((c) => (
                <option key={c.id} value={c.id}>当たり → {c.name}</option>
              ))}
            </select>
          </div>
        </div>
      ))}
      <button onClick={() => setPrizes([...prizes, { name: "", rate: 0, couponId: "" }])} style={{ background: "#fff", border: "2px dashed #8B6FD8", borderRadius: 12, padding: "10px", cursor: "pointer", color: "#5B3FA6", fontFamily: F, fontSize: 14, fontWeight: 700, width: "100%", marginBottom: 10 }}>＋ 賞品を追加</button>

      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10, color: total === 100 ? C.G : C.R }}>
        当選率の合計: {total}% / 100%{total !== 100 ? "（100%にしてください）" : " ✅"}
      </div>
      {err && <div style={{ color: C.R, fontSize: 13, marginBottom: 8 }}>{err}</div>}
      <PBtn onClick={save} disabled={saving} color={ok ? C.G : "#7C5CD6"}>{saving ? "保存中..." : ok ? "✅ 保存しました" : "🎰 ガチャ設定を保存"}</PBtn>
    </div>
  );
}
