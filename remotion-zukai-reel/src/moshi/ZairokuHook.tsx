import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, GOLD, GOLDD, CREAM, tt, spr, grow, punch, Burst } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  在職老齢年金：冒頭の実写フック（2.4秒）に、図解の部品でテロップを重ねる（12/20 新しい試み）
//  声：「年金をもらいながら 働くと損するのか」（実写の声そのまま）
//  ・Qカードを画面の真ん中に置く（顔に少しかかってOK：12/20 たいちさん）。色は黄・緑
//  ・左のドアの前に、本編と同じ色の小さな棒（年金→給料が積み上がる→上限の線→はみ出た年金が割れる）
//  実写 public/zairoku-hook.mp4 は個人素材なので GitHub に入れない（.gitignore 済み）
// ════════════════════════════════════════════════════════════════════
const BLUE = "#9AD08C"; // 働く・給料（青はやめて 黄・緑で：12/20 たいちさん）
const QB = "#3E8E3A", QD = "#24622A"; // Qカードの緑・影の濃い緑（インスタの緑の帯の色）
const QMARKS = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='74' height='74'><text x='16' y='60' font-size='62' font-weight='900' font-family='sans-serif' fill='#5BA552'>?</text></svg>`);
// 言葉の始まり（文字起こしの時刻）
const W = { nenkin: 0.0, morai: 0.46, hataraku: 1.08, to: 1.44, son: 1.6, suru: 1.88, ka: 2.08, q: 2.2 };
const END = 2.42;

// 1文字ずつ出る字（弾む）
const Chars: React.FC<{ text: string; at: number; step: number; fs: number; c?: string }> = ({ text, at, step, fs, c = INK }) => {
  const f = useCurrentFrame();
  return <>{[...text].map((ch, i) => {
    const a = at + i * step;
    const p = tt(f) < a ? 0 : spr(f, a, 8, 200);
    return <span key={i} style={{ display: "inline-block", ...K, fontSize: fs, color: c, opacity: Math.min(1, p * 2.5), transform: `translateY(${(1 - p) * 26}px) scale(${0.6 + 0.4 * Math.min(1, p)})` }}>{ch}</span>;
  })}</>;
};
// 色ブロックの言葉（本編の棒と同じ色）
const Chip: React.FC<{ text: string; at: number; bg: string; fs: number; ink?: string }> = ({ text, at, bg, fs, ink = INK }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return <span style={{ display: "inline-block", width: 0 }} />;
  const p = spr(f, at, 9, 190);
  return <span style={{ display: "inline-block", margin: "0 6px", padding: "0 16px", borderRadius: 14, border: `5px solid ${INK}`, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${bg}`, ...K, fontSize: fs, color: ink, lineHeight: 1.25, transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -12}deg)`, boxShadow: "0 8px 0 rgba(0,0,0,0.18)" }}>{text}</span>;
};

const Telop: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const card = spr(f, 0, 10, 160);
  // 損：2倍の大きさからドンと落ちて止まる（行き過ぎない）
  const sonP = interpolate(t, [W.son, W.son + 0.14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shake = t > W.son && t < W.son + 0.25 ? Math.sin(f * 3.1) * 7 * (1 - (t - W.son) / 0.25) : 0;
  const badge = t < 0.08 ? 0 : spr(f, 0.08, 8, 190);
  // Qカード（12/20 たいちさんの画像のデザイン）：青地に「？」柄・白いドット柄のカード・上に「Q」バッジ・濃い青の影
  return <div style={{ position: "absolute", left: 84, top: 880, width: 912, transform: `translateY(${(1 - card) * 80}px) scale(${0.85 + 0.15 * Math.min(1, card)})`, opacity: Math.min(1, card * 2) }}>
    <div style={{ background: `url("data:image/svg+xml,${QMARKS}") 0 0 / 74px 74px, ${QB}`, borderRadius: 34, padding: "52px 30px 40px", boxShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>
    <div style={{ position: "relative", background: `radial-gradient(circle, #F1E6B4 3.2px, transparent 3.8px) 0 0 / 22px 22px, #FFFBEA`, borderRadius: 26, padding: "46px 18px 22px", boxShadow: `12px 12px 0 ${QD}`, textAlign: "center" }}>
      {/* Q バッジ */}
      <div style={{ position: "absolute", left: "50%", top: -66, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: -62, top: 0, width: 124, height: 124, transform: `scale(${badge}) rotate(${(1 - Math.min(1, badge)) * -40}deg)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: GOLD, border: "7px solid #fff", outline: `4px solid ${QD}`, boxShadow: `4px 6px 0 ${QD}88`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 80, color: QD, lineHeight: 1 }}>Q</div>
          <div style={{ position: "absolute", left: 104, top: 70, width: 46, height: 46, borderRadius: "50%", background: GOLD, border: "6px solid #fff", outline: `4px solid ${QD}`, transform: `scale(${t < 0.16 ? 0 : spr(f, 0.16, 8, 200)})` }} />
        </div>
      </div>
      {/* 1行目：［年金］をもらいながら */}
      <div style={{ whiteSpace: "nowrap", lineHeight: 1.2 }}>
        <Chip text="年金" at={W.nenkin + 0.02} bg={GOLD} fs={78} />
        <Chars text="をもらいながら" at={W.morai} step={0.07} fs={72} />
      </div>
      {/* 2行目：［働く］と 損 するのか？ */}
      <div style={{ whiteSpace: "nowrap", marginTop: 10, lineHeight: 1.05, transform: `translateX(${shake}px)` }}>
        <Chip text="働く" at={W.hataraku} bg={BLUE} fs={78} />
        <Chars text="と" at={W.to} step={0.06} fs={72} />
        <span style={{ display: "inline-block", ...K, fontSize: 136, color: RED, lineHeight: 0.95, margin: "0 4px", opacity: Math.min(1, sonP * 3), transform: `scale(${t < W.son ? 0 : (2.1 - 1.1 * sonP) * punch(f, W.son + 0.14, 0.12)}) rotate(${(1 - sonP) * 14 - 4}deg)`, textShadow: `0 6px 0 ${INK}22` }}>損</span>
        <Chars text="するのか" at={W.suru} step={0.06} fs={72} />
        <span style={{ display: "inline-block", ...K, fontSize: 110, color: RED, lineHeight: 0.95, transform: `scale(${t < W.q ? 0 : spr(f, W.q, 6, 220)}) rotate(${12 - 12 * Math.min(1, spr(f, W.q, 6, 220))}deg) translateY(${t > W.q ? Math.sin((t - W.q) * 14) * 6 : 0}px)` }}>？</span>
      </div>
    </div>
    </div>
  </div>;
};

// カードの下・左：小さな棒（本編のチャートの予告）
const MiniChart: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const X = 96, Wd = 215, BASE = 1800; // カードの下（左）
  const pen = t < 0.1 ? 0 : spr(f, 0.1, 10, 170); // 年金
  const pay = t < W.hataraku ? 0 : spr(f, W.hataraku, 11, 160); // 給料（下から押し上げる）
  const payH = 300 * Math.min(1, pay), penH = 130 * Math.min(1, pen);
  const lineY = BASE - 300 - 60; // 上限の線（年金の途中）
  const crack = t < W.son ? 0 : Math.min(1, (t - W.son) / 0.12);
  const fall = t < W.son + 0.15 ? 0 : Easing.in(Easing.quad)(Math.min(1, (t - W.son - 0.15) / 0.55));
  const appear = Math.min(1, pen * 2);
  return <div style={{ position: "absolute", inset: 0, opacity: appear }}>
    {/* 給料 */}
    {pay > 0 ? <div style={{ position: "absolute", left: X, top: BASE - payH, width: Wd, height: payH, boxSizing: "border-box", border: `5px solid ${INK}`, borderRadius: 14, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${BLUE}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 46, color: INK, overflow: "hidden" }}>{pay > 0.8 ? "給料" : ""}</div> : null}
    {/* 年金（下の半分は残る） */}
    <div style={{ position: "absolute", left: X, top: BASE - payH - penH, width: Wd, height: penH * (t >= W.son ? 60 / 130 : 1), boxSizing: "border-box", border: `5px solid ${INK}`, borderRadius: 14, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${GOLD}`, transform: t >= W.son ? `translateY(${penH * 70 / 130}px)` : undefined, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: t >= W.son ? 34 : 44, color: INK, overflow: "hidden" }}>{pen > 0.8 ? "年金" : ""}</div>
    {/* はみ出た年金：割れて落ちる */}
    {t >= W.son && fall < 1 ? <div style={{ position: "absolute", left: X + fall * 40, top: BASE - payH - penH + fall * 420, width: Wd, height: penH * 70 / 130, boxSizing: "border-box", border: `5px solid ${RED}`, borderRadius: 14, background: `repeating-linear-gradient(-45deg, #F7B8AC 0 12px, ${RED} 12px 24px)`, transform: `rotate(${fall * -30 + (crack < 1 ? Math.sin(f * 3) * 3 : 0)}deg)`, opacity: 1 - Math.max(0, fall - 0.6) / 0.4 }} /> : null}
    {/* 上限の線 */}
    {t >= W.to ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={X - 20} x2={X - 20 + (Wd + 60) * grow(f, W.to, 6)} y1={lineY} y2={lineY} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 10" /></svg> : null}
    <Burst at={W.son} x={X + Wd / 2} y={lineY} c={RED} n={12} r={110} />
    {/* 床の線 */}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={X - 20} x2={X + Wd + 20} y1={BASE + 4} y2={BASE + 4} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.85} /></svg>
  </div>;
};

const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
export const ZAIROKU_HOOK_FRAMES = F(END);
export const ZairokuHook: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
    <OffthreadVideo src={staticFile("zairoku-hook.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    {/* 図解（小さな棒）は入れない：12/20 たいちさん「ほかの図解はいらない」 */}
    <Telop />
    {/* 最初の1秒は効果音なし（決まり）。働く・損・？ にだけ */}
    <SfxTrack cues={[sf("u02s", W.hataraku, 0.1), sf("u04", W.son, 0.1), sf("u02s", W.q, 0.1)]} />
  </AbsoluteFill>
);
