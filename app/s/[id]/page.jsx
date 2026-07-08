"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { C, F, Box, PBtn, Bar, Stars, Radio, Checks, TA } from "../../../components/ui";
import { KOMILOGO } from "../../../components/logo";

function reviewUrl(store) {
  if (store.mapsUrl && store.mapsUrl.startsWith("http")) return store.mapsUrl;
  return `https://www.google.com/search?q=${encodeURIComponent(store.name + " 口コミ")}`;
}

// ── プロンプト生成（事実に忠実・特徴ワード・スタイル変化） ──
function buildPrompt(store, answers) {
  const qsArr = store.qs || [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pickSome = (arr, n) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, Math.min(n, a.length));
  };

  // 回答済み項目
  const items = qsArr.map((q) => {
    const a = answers[q.id];
    if (!a || (Array.isArray(a) && !a.length)) return null;
    return { text: q.text, val: q.type === "stars" ? `${a}つ星` : Array.isArray(a) ? a.join("、") : String(a), isText: q.type === "text" };
  }).filter(Boolean);

  // 文章の型（長さ×話題の数）をランダムに決める：たまった口コミが似ないための核
  const LMIN = Math.max(50, Number(store.lenMin) || 100);
  const LMAX = Math.max(LMIN + 40, Number(store.lenMax) || 330);
  const seg = Math.round((LMAX - LMIN) / 4);
  const arch = pick([
    { len: `${LMIN}〜${LMIN + seg}字`, n: 1, form: "短めの感想。全部に触れず、いちばん印象的だった1点を中心に書く。" },
    { len: `${LMIN + seg}〜${LMIN + seg * 2}字`, n: 2, form: "やや短めの感想。2〜4文程度。" },
    { len: `${LMIN + seg * 2}〜${LMIN + seg * 3}字`, n: 3, form: "ふつうの長さの感想。" },
    { len: `${LMIN + seg * 3}〜${LMAX}字`, n: 3, form: "ややしっかりめの感想。体験の流れがすこし伝わる程度。" },
  ]);

  // 今回スポットを当てる回答（毎回ランダムに選ぶ→話題の重複を防ぐ）
  const textItems = items.filter((x) => x.isText);
  const otherItems = items.filter((x) => !x.isText);
  let featured = pickSome(otherItems, arch.n);
  if (textItems.length && Math.random() < 0.7) featured = featured.concat(pickSome(textItems, 1));
  if (!featured.length) featured = items.slice(0, 1);
  const featLines = featured.map((x) => `・【${x.text}】${x.val}`).join("\n");
  const allLines = items.map((x) => `・【${x.text}】${x.val}`).join("\n");

  // 特徴ワード：回答に一致した場合のみ・最大1個・使わなくてもよい
  const ansVals = items.map((x) => x.val);
  let pool = [];
  (store.hints || []).forEach((h) => { if (h.match && ansVals.some((v) => v.includes(h.match))) pool = pool.concat(h.words || []); });
  pool = [...new Set(pool)];
  const hintWord = pool.length && Math.random() < 0.6 ? pick(pool) : "";

  const defaultTones = [
    "です・ます調のていねいな文体",
    "です・ます調だが、ところどころ砕けた言い回しが混じる文体",
    "常体（〜だ・〜だった）中心の淡々とした文体",
    "感嘆符をたまに使う、テンションがすこし高めの文体",
    "体言止めや短い文を多用する、常連の投稿らしい文体",
  ];
  const storeTones = (store.tones || []).filter((t) => t && String(t).trim());
  const tone = pick(storeTones.length ? storeTones : defaultTones);
  const randPool = (store.randPrompts || []).filter((t) => t && String(t).trim());
  const extraPrompt = randPool.length ? pick(randPool) : "";
  const flavor = pick([
    "書き出しは体験の中身からいきなり入る",
    "書き出しは結論・総評から",
    "書き出しは一番印象に残った瞬間から",
    "書き出しは施設や場所の話から",
  ]);
  const areaWords = (store.keywords || "").split(",").map((s) => s.trim()).filter(Boolean).slice(1, 4).join("、") || "地域名";

  return `あなたは、実際に来店したお客様のアンケート回答をもとに、そのお客様がGoogleマップに書き込む口コミを1つ代筆します。

## 絶対に守ること（事実について）
- 書いてよい事実は、下の「アンケート回答」にあることだけ。想像・創作・盛り・言い足しは一切禁止。
- 回答にない出来事・人物・来店経緯・数値・感想を追加しない。回答を自分の言葉に言い換えるのはよいが、別の事実に作り変えてはいけない。
- 同行者・来店のきっかけは、回答にあればその通りに、なければ一切触れない。
- 迷ったら書かない。短くなっても構わない。

## 自然さ（最重要の品質基準）
- 宣伝コピーやサクラではなく、ふつうの人がスマホで書いた口コミに見えること。
- アンケートの選択肢の文言をそのままコピーしない。必ず自分の言葉に言い換える。
- 完璧に整いすぎた文章にしない。多少ラフでよい（誤字はダメ）。
- 過剰な敬語（〜させていただきました等）、絵文字、ハッシュタグ、箇条書きは使わない。

## 今回の口コミの型（毎回変える指定。たまった口コミが似ないために厳守）
- 文体: ${tone}
- ${flavor}
- 長さ: ${arch.len}。${arch.form}
- どの型でも必ず${LMIN}文字以上にする（${LMIN}文字未満は不可）。
- 下の「今回スポットを当てる回答」を中心に書く。それ以外の回答には無理に触れない（触れなくてよい）。

## キーワード（最低限のMEO・AIO対策）
- 店舗名「${store.name}」か、地域の言葉（例: ${areaWords}）の、どちらか一方だけを1回、自然に入れる。両方は詰め込まない。
${hintWord ? `- 可能なら「${hintWord}」という印象を、自分の言葉に言い換えて自然に混ぜてよい（今回の話題に合わなければ使わない）。` : "- それ以外のキーワードの追加は不要。"}

## 店舗情報（背景理解のみ。ここから体験を作らない）
${store.name}／${store.desc}${store.note ? `\n※この店の注意: ${store.note}` : ""}

## 今回スポットを当てる回答
${featLines}

## アンケート回答の全体（事実の確認用。全部使う必要はない）
${allLines}

## 評価の扱い
- 星の数は数字のまま書かず、満足度が伝わる言い方に変える。低い評価の項目には触れない。${extraPrompt ? `

## この店からの追加の指示（今回の生成で守る）
${extraPrompt}` : ""}

口コミ本文のみを出力（前置き・引用符・タイトル不要）。`;
}

// ── 生成中画面 ─────────────────────────────
function Generating() {
  const [d, setD] = useState("");
  useEffect(() => {
    const t = setInterval(() => setD((x) => (x.length >= 3 ? "" : x + ".")), 500);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`@keyframes komiHop{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-22px) scale(1.06,0.94)}55%{transform:translateY(0) scale(1.04,0.96)}70%{transform:translateY(-8px) scale(1)}}`}</style>
      <div style={{ textAlign: "center", padding: 40 }}>
        <div style={{ height: 92, marginBottom: 24, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <img src={KOMILOGO} alt="口コミ24" style={{ width: 154, height: "auto", animation: "komiHop 0.9s ease-in-out infinite", transformOrigin: "center bottom" }} />
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.t, marginBottom: 10 }}>AIが口コミを生成中{d}</div>
      </div>
    </div>
  );
}

// ── 完了・結果画面 ───────────────────────────
function GoogleGuide() {
  return (
    <div style={{ background: "#fff", border: `1px solid ${C.b}`, borderRadius: 16, padding: "16px", marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: C.t, marginBottom: 10 }}>📱 Googleマップでの投稿手順</div>
      <div style={{ border: `1px solid ${C.b}`, borderRadius: 12, padding: "14px", background: "#FAFBFC" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span style={{ background: C.R, color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 800, padding: "2px 8px", flexShrink: 0 }}>1</span>
          <span style={{ fontSize: 13, color: C.t, fontWeight: 700 }}>星を選択</span>
          <span style={{ fontSize: 18, letterSpacing: 2 }}>☆☆☆☆☆</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
          <span style={{ background: C.R, color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 800, padding: "2px 8px", flexShrink: 0 }}>2</span>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 13, color: C.t, fontWeight: 700 }}>コピーした口コミを貼り付け</span>
            <div style={{ border: `1px dashed ${C.b}`, borderRadius: 8, padding: "8px 10px", fontSize: 12, color: C.l, marginTop: 4 }}>長押し → ペースト</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span style={{ background: C.R, color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 800, padding: "2px 8px", flexShrink: 0 }}>3</span>
          <span style={{ fontSize: 13, color: C.t, fontWeight: 700 }}>写真があれば添付</span>
          <span style={{ fontSize: 12, color: C.l }}>（任意）</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: C.R, color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 800, padding: "2px 8px", flexShrink: 0 }}>4</span>
          <span style={{ fontSize: 13, color: C.t, fontWeight: 700 }}>「投稿」ボタンを押して完了</span>
          <span style={{ marginLeft: "auto", background: C.P, color: "#fff", borderRadius: 8, fontSize: 12, fontWeight: 700, padding: "4px 14px" }}>投稿</span>
        </div>
      </div>
    </div>
  );
}

function GachaBox({ store, coupons }) {
  const [state, setState] = useState("idle"); // idle | spinning | done
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("komi24_gacha_" + store.id);
      if (saved) { setResult(JSON.parse(saved)); setState("done"); }
    } catch (e) {}
  }, [store.id]);

  const spin = async () => {
    setState("spinning"); setErr("");
    const started = Date.now();
    try {
      const r = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id, action: "gacha" }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "抽選に失敗しました");
      const wait = Math.max(0, 2000 - (Date.now() - started));
      setTimeout(() => {
        setResult(d);
        setState("done");
        try { localStorage.setItem("komi24_gacha_" + store.id, JSON.stringify(d)); } catch (e) {}
      }, wait);
    } catch (e) {
      setErr(e.message);
      setState("idle");
    }
  };

  return (
    <div style={{ background: "#F5F0FF", border: "1px solid #C9B8F0", borderRadius: 16, padding: "18px", marginBottom: 20, textAlign: "center" }}>
      <style>{`@keyframes gachaShake{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-10deg)}80%{transform:rotate(8deg)}}`}</style>
      <div style={{ fontWeight: 800, color: "#5B3FA6", fontSize: 15, marginBottom: 6 }}>🎰 口コミ投稿でガチャに挑戦！</div>
      {state !== "done" && (
        <div>
          <div style={{ fontSize: 13, color: "#5B3FA6", lineHeight: 1.7, marginBottom: 12 }}>投稿が終わったら、下のガチャを回してください。当たりが出たらその場でクーポンをプレゼント！</div>
          <div style={{ fontSize: 64, marginBottom: 12, display: "inline-block", animation: state === "spinning" ? "gachaShake 0.4s ease-in-out infinite" : "none" }}>🎰</div>
          {err && <div style={{ color: C.R, fontSize: 13, marginBottom: 8 }}>{err}</div>}
          <button onClick={spin} disabled={state === "spinning"} style={{
            background: state === "spinning" ? "#B7A5E8" : "#7C5CD6", color: "#fff", border: "none", borderRadius: 14,
            padding: "15px 24px", fontSize: 16, fontFamily: F, fontWeight: 800, cursor: "pointer", width: "100%",
            boxShadow: "0 4px 14px rgba(124,92,214,0.35)",
          }}>
            {state === "spinning" ? "抽選中..." : "🎲 ガチャを回す"}
          </button>
        </div>
      )}
      {state === "done" && result && (
        result.win ? (
          <div>
            <div style={{ fontSize: 40, marginBottom: 4 }}>🎉</div>
            <div style={{ fontSize: 17, fontWeight: 900, color: "#5B3FA6", marginBottom: 10 }}>当たり！「{result.prizeName}」</div>
            <CouponCard coupon={result} />
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 40, marginBottom: 4 }}>😢</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: C.m, marginBottom: 4 }}>残念、{result.prizeName || "はずれ"}でした</div>
            <div style={{ fontSize: 12, color: C.l }}>またのご来店をお待ちしています！</div>
          </div>
        )
      )}
      {state === "done" && <div style={{ fontSize: 11, color: "#8B7BB8", marginTop: 10 }}>※ おひとり様1回までの抽選です</div>}
    </div>
  );
}

function CouponCard({ coupon }) {
  const fmt = (s) => {
    const d = new Date(s);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  };
  return (
    <div style={{ background: "#fff", border: `2px dashed ${C.Y}`, borderRadius: 14, padding: "16px", textAlign: "center" }}>
      <div style={{ fontSize: 13, color: "#854D0E", fontWeight: 700, marginBottom: 6 }}>🎁 クーポンを獲得しました！</div>
      <div style={{ fontSize: 17, fontWeight: 800, color: C.t, marginBottom: 4 }}>{coupon.name}</div>
      {coupon.desc ? <div style={{ fontSize: 13, color: C.m, marginBottom: 8 }}>{coupon.desc}</div> : null}
      <div style={{ background: "#FFF8E1", borderRadius: 10, padding: "10px", margin: "8px 0" }}>
        <div style={{ fontSize: 11, color: C.l, marginBottom: 2 }}>クーポンコード</div>
        <div style={{ fontFamily: "monospace", fontSize: 26, fontWeight: 900, letterSpacing: "0.25em", color: C.t }}>{coupon.code}</div>
      </div>
      <div style={{ fontSize: 12, color: C.m }}>有効期限：{fmt(coupon.expiresAt)}</div>
      <div style={{ fontSize: 12, color: "#854D0E", marginTop: 8, lineHeight: 1.6 }}>ご利用時に、この画面をスタッフにご提示ください。<br />スクリーンショットの保存をおすすめします。</div>
    </div>
  );
}

function Result({ store, text, onRegen, onRestart, onEdited, coupons }) {
  const [cp, setCp] = useState(false);
  const [kwCp, setKwCp] = useState(false);
  const [val, setVal] = useState(text);
  const [coupon, setCoupon] = useState(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponErr, setCouponErr] = useState("");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("komi24_coupon_" + store.id);
      if (saved) setCoupon(JSON.parse(saved));
    } catch (e) {}
  }, [store.id]);
  const getCoupon = async () => {
    setCouponBusy(true); setCouponErr("");
    try {
      const r = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id, action: "issue" }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || "発行に失敗しました");
      setCoupon(d);
      try { localStorage.setItem("komi24_coupon_" + store.id, JSON.stringify(d)); } catch (e) {}
    } catch (e) { setCouponErr(e.message); }
    setCouponBusy(false);
  };
  useEffect(() => { setVal(text); }, [text]);
  const go = () => {
    try { navigator.clipboard?.writeText(val); } catch (e) {}
    try { const el = document.getElementById("rvta"); if (el) { el.focus(); el.select(); document.execCommand("copy"); } } catch (e) {}
    setCp(true);
    window.open(reviewUrl(store), "_blank");
    setTimeout(() => setCp(false), 3000);
  };
  const kw = store.lineKeyword || "口コミ完了";
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <div style={{ background: C.G, padding: "32px 24px 24px", textAlign: "center", color: "#fff" }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>口コミ文章が完成しました！</div>
        <div style={{ fontSize: 14, opacity: 0.9 }}>内容を編集してからコピーできます</div>
      </div>
      <div style={{ padding: "20px", maxWidth: 520, margin: "0 auto" }}>
        <Box style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.m }}>✏️ 自由に編集できます</span>
            <span style={{ fontSize: 13, color: C.G, fontWeight: 700 }}>{val.length}文字</span>
          </div>
          <textarea
            id="rvta"
            value={val}
            onChange={(e) => { setVal(e.target.value); if (onEdited) onEdited(e.target.value); }}
            style={{
              width: "100%", minHeight: 180, border: `2px solid ${C.b}`,
              borderRadius: 12, padding: "14px 16px", fontSize: 15, fontFamily: F,
              color: C.t, background: "#F6FDF8", resize: "vertical",
              outline: "none", boxSizing: "border-box", lineHeight: 1.8,
            }}
            onFocus={(e) => (e.target.style.borderColor = C.G)}
            onBlur={(e) => (e.target.style.borderColor = C.b)}
          />
          <div style={{ fontSize: 12, color: C.l, marginTop: 8, lineHeight: 1.6 }}>
            上記はアンケート結果を元にAIが作成した文章案です。必ず内容をチェックし、ご自身の体験や感じたことを反映させたうえで、編集してからご投稿ください。
          </div>
        </Box>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: store.lineUrl ? 20 : 0 }}>
          <button
            onClick={go}
            style={{
              background: cp ? "#0C5BC4" : C.P,
              color: "#fff", border: "none", borderRadius: 16, padding: "18px 24px",
              fontSize: 18, fontFamily: F, fontWeight: 800, cursor: "pointer", width: "100%",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              boxShadow: "0 4px 20px rgba(26,115,232,0.32)", transition: "all 0.25s",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {cp ? "✅ コピーしました！Googleマップへ…" : "📋 コピーしてGoogleマップへ"}
          </button>
          <PBtn onClick={onRegen} outline color={C.m} icon="🔄">別の文章を生成する</PBtn>
          <button onClick={() => { setVal(""); if (onEdited) onEdited(""); try { const el = document.getElementById("rvta"); if (el) el.focus(); } catch (e) {} }}
            style={{ background: "none", border: "none", color: C.P, fontSize: 14, cursor: "pointer", fontFamily: F, padding: 4, textDecoration: "underline" }}>
            自分で文章を考えて投稿する
          </button>
          {store.hotpepperUrl && (
            <button onClick={() => { try { navigator.clipboard?.writeText(val); } catch (e) {} window.open(store.hotpepperUrl, "_blank"); }}
              style={{ background: "#fff", color: "#E9530E", border: "2px solid #E9530E", borderRadius: 14, padding: "13px 24px", fontSize: 15, fontFamily: F, fontWeight: 700, cursor: "pointer", width: "100%" }}>
              ホットペッパーにも投稿する
            </button>
          )}
          {store.tripadvisorUrl && (
            <button onClick={() => { try { navigator.clipboard?.writeText(val); } catch (e) {} window.open(store.tripadvisorUrl, "_blank"); }}
              style={{ background: "#fff", color: "#00AA6C", border: "2px solid #00AA6C", borderRadius: 14, padding: "13px 24px", fontSize: 15, fontFamily: F, fontWeight: 700, cursor: "pointer", width: "100%" }}>
              トリップアドバイザーにも投稿する
            </button>
          )}
        </div>
        {store.lineUrl && (
          <div style={{ background: "#E9F9EE", border: "1px solid #4EC27E", borderRadius: 16, padding: "18px 18px", marginBottom: 20 }}>
            <div style={{ fontWeight: 800, color: "#06773C", fontSize: 15, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ background: "#06C755", color: "#fff", borderRadius: 6, padding: "2px 8px", fontSize: 13, fontWeight: 800 }}>LINE</span>
              口コミ投稿でクーポンプレゼント🎁
            </div>
            <div style={{ fontSize: 14, color: "#0B5C36", lineHeight: 1.7, marginBottom: 14 }}>
              口コミのご投稿ありがとうございます！下のボタンからLINEを開き、トーク画面で「<strong style={{ color: "#06773C" }}>{kw}</strong>」とメッセージをお送りください。確認後、特別クーポンをお届けします。
            </div>
            <div style={{ background: "#fff", borderRadius: 12, padding: "12px 14px", marginBottom: 14, border: "1px dashed #4EC27E" }}>
              <div style={{ fontSize: 11, color: C.l, marginBottom: 4 }}>送信するメッセージ</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ flex: 1, fontSize: 16, fontWeight: 800, color: "#06773C" }}>{kw}</span>
                <button
                  onClick={() => { try { navigator.clipboard?.writeText(kw); setKwCp(true); setTimeout(() => setKwCp(false), 2000); } catch (e) {} }}
                  style={{ background: kwCp ? C.G : "#EDEDED", color: kwCp ? "#fff" : C.m, border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontFamily: F, fontWeight: 700 }}
                >
                  {kwCp ? "✅ コピー済" : "コピー"}
                </button>
              </div>
            </div>
            <button
              onClick={() => window.open(store.lineUrl, "_blank")}
              style={{
                background: "#06C755", color: "#fff", border: "none", borderRadius: 14,
                padding: "16px 24px", fontSize: 17, fontFamily: F, fontWeight: 800,
                cursor: "pointer", width: "100%", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 8, boxShadow: "0 4px 16px rgba(6,199,85,0.3)",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              💬 LINEを開いてクーポンを受け取る
            </button>
            <div style={{ fontSize: 12, color: "#0B5C36", lineHeight: 1.6, marginTop: 10, textAlign: "center" }}>
              ※ 友だち追加がお済みでない方は、追加後に「{kw}」とお送りください
            </div>
          </div>
        )}
        <GoogleGuide />
        {store.gacha && store.gacha.enabled && (store.gacha.prizes || []).length > 0 && (
          <GachaBox store={store} coupons={coupons} />
        )}
        {!(store.gacha && store.gacha.enabled && (store.gacha.prizes || []).length > 0) && coupons && coupons.length > 0 && (
          <div style={{ background: "#FFF8E1", border: "1px solid #F0D264", borderRadius: 16, padding: "18px", marginBottom: 20 }}>
            {coupon ? (
              <CouponCard coupon={coupon} />
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 800, color: "#854D0E", fontSize: 15, marginBottom: 6 }}>🎁 口コミ投稿でクーポンプレゼント</div>
                <div style={{ fontSize: 14, color: "#854D0E", lineHeight: 1.7, marginBottom: 12 }}>「{coupons[0].name}」がもらえます。投稿が終わったら、下のボタンで受け取ってください。</div>
                {couponErr && <div style={{ color: C.R, fontSize: 13, marginBottom: 8 }}>{couponErr}</div>}
                <button onClick={getCoupon} disabled={couponBusy} style={{
                  background: C.Y, color: "#5C4300", border: "none", borderRadius: 14,
                  padding: "15px 24px", fontSize: 16, fontFamily: F, fontWeight: 800,
                  cursor: "pointer", width: "100%", boxShadow: "0 4px 14px rgba(251,188,4,0.35)",
                }}>
                  {couponBusy ? "発行中..." : "🎟 クーポンを受け取る"}
                </button>
              </div>
            )}
          </div>
        )}
        <div style={{ textAlign: "center" }}>
          <button onClick={onRestart} style={{ background: "none", border: "none", color: C.l, fontSize: 14, cursor: "pointer", fontFamily: F, padding: 8 }}>
            最初に戻る
          </button>
        </div>
      </div>
    </div>
  );
}

// ── メイン ─────────────────────────────────────
export default function SurveyPage() {
  const params = useParams();
  const storeId = decodeURIComponent(String(params?.id || ""));
  const [store, setStore] = useState(null);
  const [loadErr, setLoadErr] = useState("");
  const [step, setStep] = useState(0); // 0=welcome, 1..N=questions
  const [ans, setAns] = useState({});
  const [view, setView] = useState("survey"); // survey | gen | result
  const [gt, setGt] = useState("");
  const [rid, setRid] = useState(null);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/store?id=${encodeURIComponent(storeId)}`);
        const d = await r.json();
        if (!r.ok) throw new Error(d?.error || "読み込みに失敗しました");
        setStore(d.store);
        try {
          const cr = await fetch(`/api/coupons?storeId=${encodeURIComponent(storeId)}`);
          const cd = await cr.json();
          if (cr.ok) setCoupons(cd.coupons || []);
        } catch (e) {}
      } catch (e) {
        setLoadErr(e.message);
      }
    })();
  }, [storeId]);

  if (loadErr)
    return (
      <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ textAlign: "center", color: C.m }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>😢</div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{loadErr}</div>
        </div>
      </div>
    );
  if (!store) return <Generating />;

  const qs = store.qs || [];
  const q = step > 0 ? qs[step - 1] : null;
  const cur = q ? ans[q.id] : null;
  const answered = q ? (q.req === false ? true : (q.type === "text" ? !!(cur && String(cur).trim()) : q.type === "check" ? Array.isArray(cur) && cur.length > 0 : !!cur)) : true;

  const gen = async (answers, existingRid) => {
    setView("gen");
    const prompt = buildPrompt(store, answers);
    let text = "";
    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, provider: store.aiProvider || "claude" }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        text = `生成に失敗しました（${r.status}）。\n${d?.error ? String(d.error).slice(0, 200) : "もう一度お試しください。"}`;
      } else {
        text = (d?.text || "").trim() || "生成に失敗しました。もう一度お試しください。";
      }
    } catch (e) {
      text = "生成に失敗しました（通信エラー）。電波状況をご確認のうえ、もう一度お試しください。";
    }
    setGt(text);
    // 回答をサーバーに保存（再生成は同じレコードを更新）
    try {
      if (existingRid) {
        await fetch("/api/responses", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: existingRid, generated: text }) });
      } else {
        const r2 = await fetch("/api/responses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storeId: store.id, answers, generated: text }) });
        const d2 = await r2.json().catch(() => null);
        if (d2?.id) setRid(d2.id);
      }
    } catch (e) {}
    setView("result");
  };

  if (view === "gen") return <Generating />;
  if (view === "result")
    return (
      <Result
        store={store}
        coupons={coupons}
        text={gt}
        onRegen={() => gen(ans, rid)}
        onRestart={() => { setAns({}); setGt(""); setRid(null); setStep(0); setView("survey"); }}
        onEdited={(t) => {
          setGt(t);
          if (rid) {
            fetch("/api/responses", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: rid, generated: t }) }).catch(() => {});
          }
        }}
      />
    );

  // ── アンケート開始画面 ──
  if (step === 0)
    return (
      <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
        <div style={{ background: "#F1F3F5", padding: "44px 24px 36px", textAlign: "center", color: C.t, borderBottom: `1px solid ${C.b}` }}>
          {store.logo ? (
            <img src={store.logo} alt={store.name} style={{ display: "block", width: "55%", maxWidth: 250, height: "auto", margin: "0 auto 14px" }} />
          ) : (
            <div>
              <div style={{ fontSize: 32, marginBottom: 10 }}>⭐⭐⭐⭐⭐</div>
              <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 6px", color: C.t }}>{store.name}</h2>
            </div>
          )}
          <p style={{ fontSize: 14, color: C.m, margin: 0 }}>お客様アンケート</p>
        </div>
        <div style={{ padding: "24px 20px", maxWidth: 520, margin: "0 auto" }}>
          <Box>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: C.t, margin: "0 0 12px" }}>{store.welcomeTitle}</h3>
            <p style={{ color: C.m, fontSize: 15, lineHeight: 1.7, margin: "0 0 20px" }}>
              {qs.length}個の質問にお答えいただくと、AIが口コミ文章を自動生成します。Googleマップに貼り付けるだけで投稿完了！所用時間は１分程です。
            </p>
            <div style={{ background: "#FFF8E1", borderRadius: 12, padding: "12px 16px", display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 20 }}>
              <span style={{ fontSize: 18 }}>💡</span>
              <span style={{ fontSize: 14, color: "#854D0E", lineHeight: 1.6 }}>{store.welcomeTip}</span>
            </div>
            <PBtn onClick={() => setStep(1)} color={C.G} icon="📝">アンケートを始める</PBtn>
          </Box>
        </div>
      </div>
    );

  // ── 質問画面 ──
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <div style={{ background: C.s, borderBottom: `1px solid ${C.b}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={() => setStep((s) => s - 1)} style={{ background: "none", border: "none", cursor: "pointer", color: C.m, fontSize: 20, padding: "4px 8px 4px 0" }}>←</button>
        <span style={{ color: C.m, fontSize: 14, flex: 1 }}>{store.name}</span>
      </div>
      <div style={{ padding: "20px", maxWidth: 520, margin: "0 auto" }}>
        <Bar n={step} total={qs.length} />
        <Box>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.P, letterSpacing: "0.08em", marginBottom: 10 }}>
            Q{step} {q.req === false ? <span style={{ color: C.l, marginLeft: 4 }}>任意</span> : <span style={{ color: C.R, marginLeft: 4 }}>必須</span>}
          </div>
          <h3 style={{ fontSize: 18, fontWeight: 800, color: C.t, margin: "0 0 20px", lineHeight: 1.5 }}>{q.text}</h3>
          {q.type === "stars" && <Stars value={Number(cur) || 0} onChange={(v) => setAns((p) => ({ ...p, [q.id]: v }))} />}
          {q.type === "radio" && <Radio opts={q.opts || []} value={cur} onChange={(v) => setAns((p) => ({ ...p, [q.id]: v }))} />}
          {q.type === "check" && <Checks opts={q.opts || []} value={cur} onChange={(v) => setAns((p) => ({ ...p, [q.id]: v }))} />}
          {q.type === "text" && <TA value={cur} onChange={(v) => setAns((p) => ({ ...p, [q.id]: v }))} />}
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            <PBtn
              onClick={() => (step === qs.length ? gen(ans, null) : setStep((s) => s + 1))}
              disabled={!answered}
              color={step === qs.length ? C.G : C.P}
              icon={step === qs.length ? "✨" : undefined}
            >
              {step === qs.length ? "アンケートを完了する" : "次へ"}
            </PBtn>
            <PBtn onClick={() => setStep((s) => s - 1)} outline color={C.m}>← 一つ前に戻る</PBtn>
          </div>
        </Box>
      </div>
    </div>
  );
}
