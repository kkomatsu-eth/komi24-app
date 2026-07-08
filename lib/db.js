// Supabase(PostgREST)へのサーバー側アクセス。サービスキーは絶対にブラウザへ出さない。
const URL_ = () => process.env.SUPABASE_URL;
const KEY = () => process.env.SUPABASE_SERVICE_KEY;

export async function sb(path, { method = "GET", body, prefer } = {}) {
  if (!URL_() || !KEY()) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_KEY が未設定です");
  const r = await fetch(`${URL_()}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: KEY(),
      Authorization: `Bearer ${KEY()}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!r.ok) {
    const msg = (data && (data.message || data.hint || data.details)) || `DBエラー(${r.status})`;
    throw new Error(msg);
  }
  return data;
}

// DBの snake_case ⇔ アプリの camelCase 変換
export function toApp(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    desc: row.desc_text || "",
    mapsUrl: row.maps_url || "",
    hotpepperUrl: row.hotpepper_url || "",
    tripadvisorUrl: row.tripadvisor_url || "",
    keywords: row.keywords || "",
    note: row.note || "",
    lineUrl: row.line_url || "",
    lineKeyword: row.line_keyword || "口コミ完了",
    logo: row.logo || "",
    welcomeTitle: row.welcome_title || "本日はご来店いただき、誠にありがとうございます！",
    welcomeTip: row.welcome_tip || "口コミ投稿が、お店の励みになります。ぜひご協力をお願いします！",
    qs: row.qs || [],
    hints: row.hints || [],
    tones: row.tones || [],
    randPrompts: row.rand_prompts || [],
    lenMin: row.len_min || 100,
    lenMax: row.len_max || 330,
    aiProvider: row.ai_provider || "claude",
    gacha: row.gacha || { enabled: false, prizes: [] },
    active: row.active !== false,
    createdAt: row.created_at,
  };
}

export function toDb(fields) {
  const map = {
    name: "name", desc: "desc_text", mapsUrl: "maps_url", keywords: "keywords",
    hotpepperUrl: "hotpepper_url", tripadvisorUrl: "tripadvisor_url",
    note: "note", lineUrl: "line_url", lineKeyword: "line_keyword", logo: "logo",
    welcomeTitle: "welcome_title", welcomeTip: "welcome_tip", qs: "qs", hints: "hints",
    tones: "tones", randPrompts: "rand_prompts", lenMin: "len_min", lenMax: "len_max", aiProvider: "ai_provider",
    gacha: "gacha",
    active: "active", clientPassword: "client_password",
  };
  const out = {};
  for (const [k, v] of Object.entries(fields)) {
    if (map[k] !== undefined && v !== undefined) out[map[k]] = v;
  }
  return out;
}
