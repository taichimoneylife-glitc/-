import React from "react";
import { AbsoluteFill, interpolate, Easing, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";

// ════════════════════════════════════════════════════════════════════
//  たいちFX（1/1）：参考5の「技」を、たいちさんのノートの道具で作り変えた部品
//   ※参考の目印（赤い丸バッジ・白い輪・画面の白/赤フラッシュ・放射背景の色替え）は使わない
//   ハンコ押し／ペンのピッ線／蛍光ペン／鉛筆の斜線／付箋のタブ／紙の色替え／点の流れ・揺れ／積む・崩れる
//   時間はすべて秒（t）。at＝出る瞬間（声の単語の頭に合わせる）
// ════════════════════════════════════════════════════════════════════

export const FPS = 30;
export const INK = "#2E2C26";
export const PAPER = { yellow: "#FBF6D8", green: "#EAF5E1", blue: "#E6F0F8", pink: "#FBE8E2" } as const;
export type PaperKey = keyof typeof PAPER;
export const HL = "rgba(255,224,70,0.78)"; // 蛍光ペン
const K: React.CSSProperties = { fontFamily: FONT, fontWeight: 900 };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number, at: number) => (t - at) * FPS; // 何コマ目か

// ── ① ハンコ押し：1.55倍・-7°から4コマで押し付け、着地でつぶれて戻る ──
//   大きさ 1.55 → 1.12 → 0.97 → 1.0 ／ 傾き -7 → -3 → 0 ／ 着地 横1.05・縦0.93 → 2コマで戻る
export const hanko = (t: number, at: number) => {
  const f = fr(t, at);
  if (f < 0) return { s: 0, sx: 1, sy: 1, r: 0, o: 0 };
  const s = interpolate(f, [0, 1, 2, 3], [1.55, 1.12, 0.97, 1], cl);
  const r = interpolate(f, [0, 1, 2], [-7, -3, 0], cl);
  const sq = interpolate(f, [2, 3, 4, 5], [0, 1, 0.35, 0], cl);
  return { s, sx: 1 + 0.05 * sq, sy: 1 - 0.07 * sq, r, o: interpolate(f, [0, 1], [0.6, 1], cl) };
};
export const Hanko: React.FC<{ t: number; at: number; x: number; y: number; out?: number; children: React.ReactNode; burst?: boolean }> = ({ t, at, x, y, out, children, burst = true }) => {
  if (t < at) return null;
  const h = hanko(t, at);
  const oo = out === undefined ? 1 : interpolate(t, [out - 0.2, out], [1, 0], cl);
  return <>
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${h.r}deg) scale(${h.s * h.sx}, ${h.s * h.sy})`, opacity: h.o * oo }}>{children}</div>
    {burst ? <PenBurst t={t} at={at + 2 / FPS} x={x} y={y} r={150} /> : null}
  </>;
};

// ── ② ペンのピッ線：押した所のまわりに、手描きの短い線が6本ピッと出て消える ──
//   線は3コマで外へ伸び、4コマで先から縮んで消える（輪ではなく線）
export const PenBurst: React.FC<{ t: number; at: number; x: number; y: number; r?: number; n?: number; c?: string }> = ({ t, at, x, y, r = 140, n = 6, c = INK }) => {
  const f = fr(t, at);
  if (f < 0 || f > 8) return null;
  const grow = interpolate(f, [0, 3], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const cut = interpolate(f, [4, 8], [0, 1], cl);
  return <svg width={r * 3} height={r * 3} style={{ position: "absolute", left: x - r * 1.5, top: y - r * 1.5, overflow: "visible" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = (-90 + 20 + i * (360 / n) + (i % 2) * 9) * Math.PI / 180;
      const r0 = r * 0.78, len = r * (i % 2 ? 0.28 : 0.4);
      const p0 = r0 + len * cut, p1 = r0 + len * grow;
      return <line key={i} x1={r * 1.5 + Math.cos(a) * p0} y1={r * 1.5 + Math.sin(a) * p0} x2={r * 1.5 + Math.cos(a) * p1} y2={r * 1.5 + Math.sin(a) * p1} stroke={c} strokeWidth={9} strokeLinecap="round" />;
    })}
  </svg>;
};

// ── ③ 蛍光ペン：大事な言葉の後ろを、左から右へ6コマで塗る（少し斜め・端がかすれる） ──
export const Marker: React.FC<{ t: number; at: number; w: number; h?: number; dur?: number; c?: string; children: React.ReactNode }> = ({ t, at, w, h = 0.55, dur = 6, c = HL, children }) => {
  const p = interpolate(fr(t, at), [0, dur], [0, 1], { ...cl, easing: Easing.out(Easing.quad) });
  return <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -10, bottom: "6%", height: `${h * 100}%`, width: (w + 20) * p, background: c, borderRadius: "6px 14px 10px 4px", transform: "rotate(-1.2deg)", transformOrigin: "0 50%" }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>;
};

// ── ④ 鉛筆の斜線（悪い時）：灰色の斜線が左上から右下へ4コマで走り、紙が少し暗くなる ──
//   暗さ 0 → 0.32（4コマ）→ そのまま → out で6コマかけて戻る。赤く光らせない
export const PencilHatch: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => {
  const f = fr(t, at);
  if (f < 0 || t > out + 0.25) return null;
  const inP = interpolate(f, [0, 4], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const o = interpolate(t, [out, out + 0.2], [1, 0], cl);
  const lines = Array.from({ length: 26 }, (_, i) => i);
  return <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `rgba(46,44,38,${0.32 * inP})` }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="hatchwipe"><rect x={0} y={0} width={1080 * 1.6 * inP} height={1920} transform="skewX(-28)" /></clipPath></defs>
      <g clipPath="url(#hatchwipe)" stroke="rgba(60,58,52,0.22)" strokeWidth={7} strokeLinecap="round">
        {lines.map((i) => <line key={i} x1={-400 + i * 90} y1={-40} x2={-400 + i * 90 + 1000} y2={1960} />)}
      </g>
    </svg>
  </AbsoluteFill>;
};
/** 悪い物を灰色にする（鉛筆の斜線と同時に） */
export const grayOf = (t: number, at: number) => interpolate(fr(t, at), [0, 4], [0, 1], cl);

// ── ⑤ 紙の色替え：言葉ごとにノートの紙の色を変える。太い蛍光ペンで斜めに塗り替える（4コマ） ──
export const PaperTint: React.FC<{ t: number; steps: [number, PaperKey][]; dots?: boolean }> = ({ t, steps, dots = true }) => {
  let i = 0; steps.forEach(([at], k) => { if (t >= at) i = k; });
  const [at, key] = steps[i];
  const prev = i > 0 ? steps[i - 1][1] : key;
  const p = i > 0 ? interpolate(fr(t, at), [0, 4], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) }) : 1;
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: PAPER[prev] }} />
    <AbsoluteFill style={{ background: PAPER[key], clipPath: `polygon(0 0, ${p * 170}% 0, ${p * 170 - 70}% 100%, 0 100%)` }} />
    {dots ? <DotDrift t={t} /> : null}
  </AbsoluteFill>;
};

// ── ⑥ 点の流れ：ノートの点（方眼の点）が、ずっとゆっくり右下へ流れる（1秒に18px） ──
export const DotDrift: React.FC<{ t: number; gap?: number; speed?: number }> = ({ t, gap = 54, speed = 18 }) => {
  const off = (t * speed) % gap;
  return <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(46,44,38,0.13) 3.2px, transparent 3.6px)`, backgroundSize: `${gap}px ${gap}px`, backgroundPosition: `${off}px ${off * 0.6}px` }} />;
};

// ── ⑦ 揺れ：置いた物がかすかに揺れる（傾き±1.2°・上下±4px・2.6秒で1周・物ごとにずらす） ──
export const Sway: React.FC<{ t: number; seed?: number; amp?: number; children: React.ReactNode }> = ({ t, seed = 0, amp = 1, children }) => {
  const w = (t / 2.6 + seed * 0.37) * Math.PI * 2;
  return <div style={{ transform: `translateY(${Math.sin(w) * 4 * amp}px) rotate(${Math.sin(w * 0.9 + 1.3) * 1.2 * amp}deg)` }}>{children}</div>;
};

// ── ⑧ 付箋のタブ（章の番号）：真ん中に付箋をハンコ押し → 0.35秒見せる → 5コマで左のノートの耳（タブ）へ ──
export const TabChapter: React.FC<{ t: number; at: number; n: string; title: string; color?: string; tabY?: number }> = ({ t, at, n, title, color = "#F6D74A", tabY = 300 }) => {
  if (t < at) return null;
  const h = hanko(t, at);
  const go = interpolate(fr(t, at + 0.35 + 4 / FPS), [0, 5], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const titleO = interpolate(go, [0, 0.4], [1, 0], cl);
  const x = interpolate(go, [0, 1], [540, 80]), y = interpolate(go, [0, 1], [860, tabY]);
  const sc = interpolate(go, [0, 1], [1, 0.42]);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(${-50 * (1 - go)}%,-50%) rotate(${h.r + 3 * (1 - go)}deg) scale(${h.s * h.sx * sc}, ${h.s * h.sy * sc})`, transformOrigin: go > 0 ? "0% 50%" : "50% 50%" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 26, background: color, padding: "26px 44px 26px 36px", borderRadius: "6px 6px 26px 6px", boxShadow: "0 10px 0 rgba(46,44,38,0.18)", border: `6px solid ${INK}` }}>
      <div style={{ ...K, fontSize: 150, color: INK, lineHeight: 1 }}>{n}</div>
      <div style={{ ...K, fontSize: 76, color: INK, whiteSpace: "nowrap", opacity: titleO, maxWidth: 700 * titleO + 1, overflow: "hidden" }}>{title}</div>
    </div>
  </div>;
};

// ── ⑨ 積む：コインが1枚ずつ上から落ちて積まれる（1枚4コマ・間は2コマ）／崩す：上の n 枚が傾いて外へ落ちる ──
export const CoinStack: React.FC<{ t: number; at: number; n: number; x: number; y: number; per?: number; tumbleAt?: number; tumbleN?: number; w?: number }> = ({ t, at, n, x, y, per = 2, tumbleAt, tumbleN = 0, w = 150 }) => {
  const H = w * 0.16;
  return <>{Array.from({ length: n }, (_, i) => {
    const f = fr(t, at) - i * per;
    if (f < 0) return null;
    const drop = interpolate(f, [0, 4], [-180, 0], { ...cl, easing: Easing.in(Easing.quad) });
    let dx = 0, dy = drop, r = 0, o = 1;
    if (tumbleAt !== undefined && i >= n - tumbleN && t >= tumbleAt) {
      const q = t - tumbleAt - (n - 1 - i) * 0.03;
      if (q > 0) { dx = q * 520; dy = drop + q * q * 2600 - q * 160; r = q * 260; o = interpolate(q, [0.35, 0.55], [1, 0], cl); }
    }
    return <div key={i} style={{ position: "absolute", left: x - w / 2 + dx, top: y - (i + 1) * H + dy, width: w, height: H * 1.7, transform: `rotate(${r}deg)`, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#E9B22E", border: `5px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 14, right: 14, top: 4, height: H * 0.9, borderRadius: "50%", background: "#F8D56A" }} />
    </div>;
  })}</>;
};

// ── 見本の画面（FxDemo）：部品を1つずつ並べて確かめる用 ──
export const TFX_FRAMES = 10 * FPS;
export const TaichiFxDemo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cap = (s: string, at: number, out: number) => t >= at && t < out ? <div style={{ position: "absolute", left: 80, right: 80, top: 1560, textAlign: "center", ...K, fontSize: 40, color: "#8C8471" }}>{s}</div> : null;
  return <AbsoluteFill>
    <PaperTint t={t} steps={[[0, "yellow"], [1.6, "green"], [4.8, "blue"], [6.2, "yellow"], [7.4, "pink"]]} />
    {/* 1. ハンコ押し＋ピッ線 */}
    {t < 1.6 ? <Sway t={t} seed={1}><Hanko t={t} at={0.3} x={540} y={820}><div style={{ ...K, fontSize: 170, color: "#E8553B", WebkitTextStroke: `10px #fff`, paintOrder: "stroke fill" }}>2,000円</div></Hanko></Sway> : null}
    {cap("① ハンコ押し＋ペンのピッ線", 0, 1.6)}
    {/* 2. 蛍光ペン */}
    {t >= 1.6 && t < 3.2 ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", ...K, fontSize: 96, color: INK }}><Marker t={t} at={1.85} w={610}>税金から控除</Marker></div> : null}
    {cap("② 紙の色替え（斜めに塗る）＋蛍光ペン", 1.6, 3.2)}
    {/* 3. 鉛筆の斜線（悪い時） */}
    {t >= 3.2 && t < 4.8 ? <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 740, textAlign: "center", filter: `grayscale(${grayOf(t, 3.4)})` }}><span style={{ ...K, fontSize: 96, color: "#fff", background: "#55B97C", border: `7px solid ${INK}`, borderRadius: 24, padding: "10px 36px" }}>58,000円</span></div>
      <PencilHatch t={t} at={3.4} out={4.5} />
      <Hanko t={t} at={3.55} x={540} y={1060}><div style={{ ...K, fontSize: 90, color: "#fff", background: INK, borderRadius: 18, padding: "6px 30px", border: "6px solid #fff" }}>控除されない</div></Hanko>
    </> : null}
    {cap("③ 悪い時：鉛筆の斜線で暗く・灰色に（赤く光らせない）", 3.2, 4.8)}
    {/* 4. 付箋のタブ */}
    {t >= 4.8 && t < 6.2 ? <TabChapter t={t} at={4.9} n="①" title="上限額を調べる" /> : null}
    {cap("④ 章の番号＝付箋 → 左のタブへ", 4.8, 6.2)}
    {/* 5. 積む → 崩れる */}
    {t >= 6.2 ? <>
      <CoinStack t={t} at={6.3} n={12} x={540} y={1150} w={200} tumbleAt={7.5} tumbleN={5} />
      {t >= 7.5 ? <Hanko t={t} at={7.55} x={540} y={620}><div style={{ ...K, fontSize: 120, color: INK }}>−5枚</div></Hanko> : null}
    </> : null}
    {cap("⑤ 1枚ずつ積む → 上が崩れ落ちる（紙はピンクへ）", 6.2, 10)}
  </AbsoluteFill>;
};
