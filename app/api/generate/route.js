// サーバー側でのみ実行される。APIキーはここ（環境変数）に隠れ、ブラウザには絶対に出ない。
export const runtime = "edge";

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return Response.json({ error: "プロンプトが指定されていません。" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "サーバーにAPIキーが設定されていません。Vercelの環境変数 ANTHROPIC_API_KEY を確認してください。" },
        { status: 500 }
      );
    }

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1500,
        temperature: 1,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!r.ok) {
      let info = "";
      try {
        const ej = await r.json();
        info = ej?.error?.message || JSON.stringify(ej);
      } catch (e) {
        info = await r.text().catch(() => "");
      }
      return Response.json({ error: info || "AI生成に失敗しました。" }, { status: r.status });
    }

    const d = await r.json();
    const blocks = Array.isArray(d.content) ? d.content : [];
    const text = blocks
      .filter((c) => c && c.type === "text" && c.text)
      .map((c) => c.text)
      .join("\n")
      .trim();

    return Response.json({ text });
  } catch (e) {
    return Response.json({ error: "サーバーエラーが発生しました。" }, { status: 500 });
  }
}
