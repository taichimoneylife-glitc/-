import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { K, INK, Coin } from "./reelKit";
// 背景の見本3案（黄色×緑）12/25
const YEL = "#FFD43B", GRN = "#2FA65A";
const Cap: React.FC<{ s: string }> = ({ s }) => <div style={{ position: "absolute", left: 70, right: 70, top: 815, textAlign: "center" }}>{s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: 84, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `17px ${INK}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${INK}` }}>{x}</span>)}</div>;
const Pile = () => <div style={{ position: "absolute", left: 540, top: 690 }}>{[7, 6, 5, 4, 3, 2].flatMap((n, r) => Array.from({ length: n }).map((_, c) => <div key={`${r}${c}`} style={{ position: "absolute", left: (c - (n - 1) / 2) * 52 - 36, top: -r * 30 - 36, transform: "scaleY(0.62)" }}><Coin s={72} /></div>))}</div>;
const Big = ({ c }: { c: string }) => <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 170, color: c, WebkitTextStroke: `30px ${INK}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${INK}` }}>500<span style={{ fontSize: 100 }}>万円</span></div>;
const Taichi = () => <Img src={staticFile("gen/taichi_full_present.png")} style={{ position: "absolute", left: 540, top: 1500, height: 430, transform: "translate(-50%,-100%)" }} />;

export const BgSample: React.FC<{ v: "note" | "wave" | "board" }> = ({ v }) => {
  const t = useCurrentFrame() / 30;
  let bg: React.ReactNode = null;
  if (v === "note") bg = <>
    {/* たいちのノート：黄色い方眼紙＋緑のリング＋手描きの線 */}
    <div style={{ position: "absolute", inset: 0, background: "#FFE45C", backgroundImage: "linear-gradient(rgba(47,166,90,0.22) 3px, transparent 3px), linear-gradient(90deg, rgba(47,166,90,0.22) 3px, transparent 3px)", backgroundSize: "72px 72px", backgroundPosition: `0 ${(t * 20) % 72}px` }} />
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 70, background: GRN, borderRight: `6px solid ${INK}` }} />
    {Array.from({ length: 14 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 30, top: 120 + i * 130, width: 64, height: 34, borderRadius: 17, border: `7px solid ${INK}`, background: "#E9E9E9" }} />)}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d="M150 260 q 380 -40 820 10" fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeDasharray="30 20" /><path d="M140 1070 q 400 30 840 -10" fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" /></svg>
  </>;
  if (v === "wave") bg = <>
    {/* 黄色の空間＋下から緑の波が重なってゆれる＋大きな丸 */}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 38%, #FFF3A6 0, #FFD43B 55%, #F5B800 100%)" }} />
    <div style={{ position: "absolute", left: 540 - 430, top: 520 - 430, width: 860, height: 860, borderRadius: "50%", border: `24px solid rgba(255,255,255,0.45)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      {[0, 1, 2].map((k) => { const y = 1120 + k * 70, o = (t * (60 + k * 25)) % 540; return <path key={k} d={`M ${-o - 540} ${y} ${Array.from({ length: 5 }).map(() => "q 135 -70 270 0 t 270 0").join(" ")} V 1920 H -1200 Z`} fill={["#7CD38F", "#45B866", GRN][k]} stroke={INK} strokeWidth={6} />; })}
    </svg>
  </>;
  if (v === "board") bg = <>
    {/* たいち先生の黒板：緑の黒板＋黄色のチョーク＋木のふち */}
    <div style={{ position: "absolute", inset: 0, background: "#8B5A2B" }} />
    <div style={{ position: "absolute", left: 40, top: 200, right: 40, bottom: 380, background: "radial-gradient(circle at 50% 40%, #3E8E5E, #23613D)", border: `10px solid ${INK}`, borderRadius: 16 }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.25 }}>{Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M ${80 + (i * 97) % 900} ${260 + (i * 211) % 1200} q 40 -10 90 4`} stroke="#fff" strokeWidth={4} fill="none" />)}</svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1540, height: 40, background: "#C98F4D", borderTop: `8px solid ${INK}` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d="M160 280 h 760" stroke={YEL} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" /><path d="M300 640 q 240 70 480 0" stroke={YEL} strokeWidth={9} fill="none" strokeLinecap="round" /></svg>
  </>;
  return <AbsoluteFill style={{ overflow: "hidden" }}>{bg}<Big c={v === "board" ? YEL : "#fff"} /><Pile /><Cap s="子どもの*教育資金*" /><Taichi /></AbsoluteFill>;
};
