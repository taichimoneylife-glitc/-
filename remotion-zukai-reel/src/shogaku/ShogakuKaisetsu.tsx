import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MINCHO, minchoCss } from "../components/mincho";

// ════════════════════════════════════════════════════════════════════
//  奨学金：実写トーク「ってことで今回は奨学金の基本的な全体像について解説します」（4.63秒）
//  v1：キャップカットの参考（白の明朝・パッと切り替え）
//  v2（1/2）：トークリールの型（references/talk-reel-telop.md）から中身に合うものだけ
//   ・ふつうの白は1コマ空けて約4コマでふわっと出る（少し大きめ・ぼけ→くっきり）
//   ・「ってことで」は合いの手なのでパッと
//   ・「奨学金」は黄（金）、「奨学金の／基本的な」は行を積み上げる
//   ・「全体像」は白い箱に黒字
//  実写 public/private/shogaku-kaisetsu.mp4 は個人素材なので GitHub に入れない
// ════════════════════════════════════════════════════════════════════
const END = 4.63;
const Y = 1245; // 1行のときの字の中心
const SH = "4px 5px 10px rgba(0,0,0,0.85), 0 0 20px rgba(0,0,0,0.5)";
// 金の字：後ろに影つきのこげ茶の字、上にグラデの字を重ねる（透明な字に影をつけると中が濁るため）
const Gold: React.FC<{ children: string }> = ({ children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ color: "#6B4300", WebkitTextStroke: "6px #6B4300", textShadow: SH }}>{children}</span>
    <span style={{ position: "absolute", left: 0, top: 0, textShadow: "none", background: "linear-gradient(180deg, #FFF8C2 10%, #FFE14A 50%, #F0B320 90%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</span>
  </span>
);

// ふわっと出る：at の1コマあとから4コマ
const fadeIn = (t: number, at: number) => {
  const p = interpolate(t, [at + 1 / 30, at + 5 / 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity: p, transform: `scale(${1.06 - 0.06 * p})`, filter: `blur(${(1 - p) * 6}px)` };
};

const Row: React.FC<{ y: number; fs: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, fs, style, children }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top: y - fs * 0.6, textAlign: "center", fontFamily: MINCHO, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", textShadow: SH, ...style }}>{children}</div>
);

const T = { kimi: 0.66, shogaku: 1.27, kihon: 2.03, zentai: 2.64, kaisetsu: 3.78 };

export const SHOGAKU_KAISETSU_FRAMES = Math.round(END * 30);
export const ShogakuKaisetsu: React.FC = () => {
  const t = useCurrentFrame() / 30;
  let body: React.ReactNode = null;
  if (t < T.kimi) body = <Row y={Y} fs={137}>ってことで</Row>;
  else if (t < T.shogaku) body = <Row y={Y} fs={137} style={fadeIn(t, T.kimi)}>今回は</Row>;
  else if (t < T.zentai) {
    const two = t >= T.kihon;
    const y1 = two ? Y - 80 : Y;
    body = <>
      <Row y={y1} fs={150} style={t < T.kihon ? fadeIn(t, T.shogaku) : undefined}><Gold>奨学金</Gold><span style={{ fontSize: 137 }}>の</span></Row>
      {two ? <Row y={Y + 90} fs={122} style={fadeIn(t, T.kihon)}>基本的な</Row> : null}
    </>;
  } else if (t < T.kaisetsu) {
    // 全体像：白い箱に黒字はパッと、「について」はふわっと
    const p = fadeIn(t, T.zentai);
    body = <Row y={Y} fs={118} style={{ textShadow: "none" }}>
      <span style={{ display: "inline-block", background: "#fff", color: "#111", padding: "0 14px", marginRight: 10, lineHeight: 1.15, boxShadow: "4px 6px 12px rgba(0,0,0,0.5)" }}>全体像</span>
      <span style={{ display: "inline-block", textShadow: SH, ...p }}>について</span>
    </Row>;
  } else body = <Row y={Y} fs={137} style={fadeIn(t, T.kaisetsu)}>解説します</Row>;
  return <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <style>{minchoCss}</style>
    <OffthreadVideo src={staticFile("private/shogaku-kaisetsu.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    {body}
  </AbsoluteFill>;
};
