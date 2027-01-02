import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { MINCHO, minchoCss } from "../components/mincho";

// ════════════════════════════════════════════════════════════════════
//  奨学金：実写トーク「ってことで今回は奨学金の基本的な全体像について解説します」（4.63秒）（1/2）
//  テロップ＝たいちさんのキャップカットの参考動画（教育資金×NISA）を1コマずつ測って合わせる
//   ・太い明朝の白文字＋うすい黒のぼかし影、胸の前（y中心≈1245）、1字≈137px
//   ・言葉のかたまりごとにパッと切り替わる（出る動き・消える動きなし）、0秒から出ている
//  実写 public/private/shogaku-kaisetsu.mp4 は個人素材なので GitHub に入れない
// ════════════════════════════════════════════════════════════════════
// 声の切れ目（音の大きさの谷から）。切り替えは声より1コマ早く
const LINES: [number, string][] = [
  [0, "ってことで"],
  [0.66, "今回は"],
  [1.27, "奨学金の"],
  [2.03, "基本的な"],
  [2.64, "全体像について"],
  [3.78, "解説します"],
];
const END = 4.63;
const FS = 137, MAXW = 920;

export const SHOGAKU_KAISETSU_FRAMES = Math.round(END * 30);
export const ShogakuKaisetsu: React.FC = () => {
  const t = useCurrentFrame() / 30;
  let cur = LINES[0][1];
  for (const [a, s] of LINES) if (t >= a) cur = s;
  const fs = Math.min(FS, Math.floor(MAXW / [...cur].length));
  return <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <style>{minchoCss}</style>
    <OffthreadVideo src={staticFile("private/shogaku-kaisetsu.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1245 - fs * 0.6, textAlign: "center", fontFamily: MINCHO, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", textShadow: "4px 5px 10px rgba(0,0,0,0.85), 0 0 20px rgba(0,0,0,0.5)" }}>{cur}</div>
  </AbsoluteFill>;
};
