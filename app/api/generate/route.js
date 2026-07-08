// AI生成の中継。店舗設定に応じて Claude / ChatGPT / Gemini を切り替える。
// APIキーはすべてサーバーの環境変数（ブラウザには絶対に出ない）。
export const runtime = "edge";

async function callClaude(prompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { error: "サーバーにClaudeのAPIキー（ANTHROPIC_API_KEY）が設定されていません。" };
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1500, temperature: 1, messages: [{ role: "user", content: prompt }] }),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) return { error: d?.error?.message || `Claude APIエラー(${r.status})`, status: r.status };
  const text = (Array.isArray(d?.content) ? d.content : []).filter((c) => c?.type === "text" && c.text).map((c) => c.text).join("\n").trim();
  return { text };
}

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { error: "サーバーにOpenAIのAPIキー（OPENAI_API_KEY）が設定されていません。" };
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: "gpt-4o-mini", temperature: 1, messages: [{ role: "user", content: prompt }] }),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) return { error: d?.error?.message || `OpenAI APIエラー(${r.status})`, status: r.status };
  return { text: (d?.choices?.[0]?.message?.content || "").trim() };
}

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "サーバーにGeminiのAPIキー（GEMINI_API_KEY）が設定されていません。" };
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 1 } }),
    }
  );
  const d = await r.json().catch(() => null);
  if (!r.ok) return { error: d?.error?.message || `Gemini APIエラー(${r.status})`, status: r.status };
  return { text: (d?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim() };
}

export async function POST(req) {
  try {
    const { prompt, provider = "claude" } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return Response.json({ error: "プロンプトが指定されていません。" }, { status: 400 });
    }
    let result;
    if (provider === "openai") result = await callOpenAI(prompt);
    else if (provider === "gemini") result = await callGemini(prompt);
    else result = await callClaude(prompt);

    if (result.error) return Response.json({ error: result.error }, { status: result.status || 500 });
    if (!result.text) return Response.json({ error: "AIから文章が返ってきませんでした。もう一度お試しください。" }, { status: 500 });
    return Response.json({ text: result.text });
  } catch (e) {
    return Response.json({ error: "サーバーエラーが発生しました。" }, { status: 500 });
  }
}
