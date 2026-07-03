"use client";
import { C, F, Box } from "../components/ui";
import { KOMILOGO } from "../components/logo";

export default function Landing() {
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F }}>
      <div style={{ background: "#F1F3F5", padding: "48px 24px 36px", textAlign: "center", borderBottom: `1px solid ${C.b}` }}>
        <img src={KOMILOGO} alt="口コミ24" style={{ display: "block", width: "60%", maxWidth: 280, height: "auto", margin: "0 auto 14px" }} />
        <p style={{ fontSize: 15, color: C.m, margin: 0 }}>AIが最適な口コミを自動生成する、店舗向け口コミ促進サービス</p>
      </div>
      <div style={{ padding: "28px 20px", maxWidth: 560, margin: "0 auto" }}>
        <Box style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: C.t, margin: "0 0 12px" }}>口コミ24とは</h2>
          <p style={{ fontSize: 15, color: C.m, lineHeight: 1.8, margin: 0 }}>
            お客様が店内のQRコードを読み取り、かんたんなアンケートに答えるだけ。AIがMEO・AIO対策済みの自然な口コミ文章を自動生成し、そのままGoogleマップに投稿できます。店舗ごとにロゴ・文言・アンケートを自由にカスタマイズできます。
          </p>
        </Box>
        <Box style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: C.t, margin: "0 0 12px" }}>ご利用中の店舗様</h2>
          <p style={{ fontSize: 14, color: C.m, lineHeight: 1.7, margin: "0 0 16px" }}>
            店舗ID・パスワードでログインすると、店舗情報・アンケート・LINEクーポン設定などを編集できます。
          </p>
          <a href="/login" style={{ display: "block", background: C.P, color: "#fff", borderRadius: 14, padding: "15px", fontSize: 16, fontWeight: 700, textAlign: "center", textDecoration: "none", fontFamily: F }}>
            店舗ログイン
          </a>
        </Box>
        <p style={{ fontSize: 12, color: C.l, textAlign: "center", lineHeight: 1.6 }}>
          口コミ24の導入をご検討の店舗様は、運営までお問い合わせください。
        </p>
      </div>
    </div>
  );
}
