import React from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// ════════════════════════════════════════════════════════════════════
//  クリスマスの家族動画（12/24 たいちさん）：実写に、聞こえる言葉をポップな文字で入れるだけ
//  動画：public/private/xmas_1224.mp4（家族の動画なのでリポジトリに入れない／.gitignore 済み）
//  文字：Mochiy Pop One（ポップな丸文字）・白文字＋赤のふち。字は天井のあたり（y300〜700）に出す（人に重ならない・Instagramで隠れない）
// ════════════════════════════════════════════════════════════════════
// レンダー環境では Google Fonts を直接読めないので、public/fonts に置いたファイルを使う（OFLフォント）
const fontFamily = "Mochiy Pop One";
if (typeof window !== "undefined" && typeof FontFace !== "undefined") {
  const h = delayRender("Mochiy Pop One");
  const ff = new FontFace(fontFamily, `url(${staticFile("fonts/MochiyPopOne-Regular.ttf")}) format('truetype')`);
  ff.load().then((l) => { (document.fonts as any).add(l); continueRender(h); }).catch(() => continueRender(h));
}
const RED = "#E23B3B", GRN = "#1E9E5A", YEL = "#FFD84A";

type Cap = { a: number; b: number; text: string; c?: string; size?: number; y?: number; rot?: number };
// 声の時刻（秒）は文字起こし（whisper）から
const CAPS: Cap[] = [
  { a: 9.15, b: 11.6, text: "ぬーちゃん\n誰 来たの？", rot: -3 },
  { a: 11.7, b: 12.4, text: "サンタさん！", c: YEL, size: 120, rot: 4 },
  { a: 12.4, b: 13.7, text: "サンタさん\n来たね！", rot: -2 },
  { a: 13.7, b: 15.9, text: "ありがとうは？", rot: 3 },
  { a: 16.4, b: 17.7, text: "ありがとうは？", rot: -3 },
  { a: 23.4, b: 27.0, text: "ぬーちゃん\nありがとうって", rot: 2 },
  { a: 27.0, b: 28.4, text: "よかったね！", c: YEL, size: 116, rot: -4 },
  { a: 28.4, b: 30.6, text: "サンタさん\nバイバイしよ", rot: 3 },
  { a: 30.6, b: 33.6, text: "バイバイ！", c: YEL, size: 140, rot: -5 },
  { a: 46.1, b: 99, text: "バイバイ！", c: YEL, size: 140, rot: 5 },
];

const Pop: React.FC<{ cap: Cap; i: number }> = ({ cap, i }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < cap.a || t > cap.b + 0.25) return null;
  const s = spring({ frame: f - Math.round(cap.a * fps), fps, config: { damping: 9, stiffness: 190, mass: 0.7 } });
  const out = interpolate(t, [cap.b, cap.b + 0.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const size = cap.size ?? 96;
  const lines = cap.text.split("\n");
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: cap.y ?? 330, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, s * 2) * out, transform: `scale(${(0.3 + 0.7 * s) * (0.9 + 0.1 * out)}) rotate(${(cap.rot ?? 0) * s}deg)`, transformOrigin: "50% 50%" }}>
      {lines.map((l, k) => (
        <div key={k} style={{ fontFamily, fontSize: size, lineHeight: 1.2, color: cap.c ?? "#fff", whiteSpace: "nowrap", WebkitTextStroke: `${Math.round(size * 0.16)}px ${RED}`, paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(120,20,20,0.35), 0 0 24px rgba(0,0,0,0.25)" }}>{l}</div>
      ))}
      {/* はじける星（出てくる時に1回だけ） */}
      {Array.from({ length: 8 }).map((_, k) => {
        const d = t - cap.a;
        if (d > 0.6) return null;
        const ang = (k / 8) * Math.PI * 2 + i;
        const r = 120 + d * 520;
        return <div key={k} style={{ position: "absolute", left: "50%", top: "50%", width: 26, height: 26, marginLeft: -13 + Math.cos(ang) * r * 1.6, marginTop: -13 + Math.sin(ang) * r * 0.7, background: k % 2 ? YEL : GRN, clipPath: "polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)", opacity: 1 - d / 0.6, transform: `scale(${1 - d})` }} />;
      })}
    </div>
  );
};

// 最初の「メリークリスマス！」（1文字ずつ赤・緑で跳ねる）
const Merry: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t > 2.9) return null;
  const out = interpolate(t, [2.4, 2.8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rows = ["メリー", "クリスマス！"];
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", opacity: out }}>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: "flex" }}>
          {r.split("").map((ch) => {
            const k = n++;
            const s = spring({ frame: f - k * 2, fps, config: { damping: 8, stiffness: 200, mass: 0.6 } });
            return <span key={k} style={{ fontFamily, fontSize: ri ? 118 : 130, lineHeight: 1.2, color: "#fff", display: "inline-block", WebkitTextStroke: `20px ${k % 2 ? GRN : RED}`, paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.22)", transform: `translateY(${(1 - s) * -80}px) scale(${0.4 + 0.6 * s}) rotate(${(k % 2 ? 6 : -6) * s}deg)`, opacity: Math.min(1, s * 3) }}>{ch}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

export const XMAS1224_FRAMES = Math.round(47.86 * 30);
export const Xmas1224: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("private/xmas_1224.mp4")} />
    <Merry />
    {CAPS.map((c, i) => <Pop key={i} cap={c} i={i} />)}
  </AbsoluteFill>
);
