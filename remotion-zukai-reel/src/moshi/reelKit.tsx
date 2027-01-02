import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { GenSlot } from "../MileLifePlan";
import { F, K } from "../components/zukaiKit";
import { clamp, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  図解リールの共通部品（相続×認知症 SouzokuReel から切り出し 2026-12-19）
//  ※ゆっくりズーム・全体の揺れ・ループで走る丸は入れない（TAICHI_REQUESTS.md 12/16）
// ════════════════════════════════════════════════════════════════════
export { F, K, clamp, INK, RED, SUB };
export const GRN = BND, GOLD = "#F0BC3E", GOLDD = "#C8921A", DEP = "#4F9BDB", PINK = "#E8789A", CREAM = "#FFFDF6", PURP = "#7B5CF0";
export const tt = (f: number) => f / 30;
export const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const spr = (f: number, at: number, damping = 11, stiffness = 140) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness, mass: 0.9 } });
export const fadeIn = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [0, 1], clamp);
export const fadeOut = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [1, 0], clamp);
export const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const punch = (f: number, at: number, amp = 0.12) => { const d = f - F(at); if (d < 0) return 1; return interpolate(d, [0, 3, 7, 12], [1, 1 + amp, 1 - amp * 0.35, 1], clamp); };
export const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;

// 台本の行 → 声の始まり（声が届くまでは文字数から見積もる）
export const buildTiming = (lines: [string, string][], voice: Record<string, number> | null, voiceEnd: number | null, cps = 7.2, gap = 0.3) => {
  const V: Record<string, number> = {};
  let t = 0.15;
  lines.forEach(([k, s]) => { V[k] = voice ? voice[k] : t; t += s.replace(/[|*!]/g, "").length / cps + gap; });
  const vEnd = voice && voiceEnd ? voiceEnd : t - gap;
  const TM: Record<string, number> = {}, TE: Record<string, number> = {};
  const SUBS: [number, string][] = [];
  lines.forEach(([k, s], i) => { TM[k] = V[k]; SUBS.push([V[k], s]); const nx = i + 1 < lines.length ? V[lines[i + 1][0]] : vEnd + 0.2; TE[k] = nx - 0.2; });
  return { T: (k: string) => TM[k], TEND: (k: string) => TE[k], SUBS, VOICE_END: vEnd };
};
export const Pop: React.FC<{ at: number; children: React.ReactNode; out?: number; from?: number; origin?: string; rot?: number }> = ({ at, children, out, from = 0.4, origin = "50% 50%", rot = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at);
  const o = Math.min(1, s * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1);
  return <div style={{ transform: `scale(${from + (1 - from) * s}) rotate(${(1 - s) * rot}deg)`, transformOrigin: origin, opacity: o }}>{children}</div>;
};
// 手前に倒れてくるカード（3D）
export const FlipIn: React.FC<{ at: number; children: React.ReactNode; out?: number }> = ({ at, children, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 13, 120);
  return <div style={{ perspective: 900 }}><div style={{ transform: `rotateX(${(1 - s) * -75}deg) translateY(${(1 - s) * -30}px)`, transformOrigin: "50% 0%", opacity: Math.min(1, s * 2.5) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>{children}</div></div>;
};
// 1字ずつ下からせり上がる文字
export const Rise: React.FC<{ at: number; text: string; style: React.CSSProperties; step?: number }> = ({ at, text, style, step = 0.035 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <span style={{ display: "inline-block", whiteSpace: "nowrap", ...style }}>{[...text].map((ch, i) => {
    const s = spr(f, at + i * step, 12, 170);
    return <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}><span style={{ display: "inline-block", transform: `translateY(${(1 - s) * 110}%)`, opacity: Math.min(1, s * 3) }}>{ch === " " ? " " : ch}</span></span>;
  })}</span>;
};
// メーターのように回る数字
export const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string; unitFs?: number }> = ({ value, fs, color, unit = "万円", unitFs }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  let place = [...s].filter((d) => d !== ",").length - 1;
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1 }}>
      {[...s].map((d, i) => {
        if (d === ",") return <span key={i} style={{ width: fs * 0.28, textAlign: "center" }}>,</span>;
        const p = place--;
        const v = raw / 10 ** p;
        const frac = p === 0 ? 0 : Math.max(0, (v % 1) - 0.85) / 0.15;
        const cur = Math.floor(v) % 10;
        return <span key={i} style={{ position: "relative", display: "inline-block", width: fs * 0.62, height: fs * 1.08, overflow: "hidden" }}>
          <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: -frac * fs * 1.08 }}>{cur}</span>
          <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: (1 - frac) * fs * 1.08 }}>{(cur + 1) % 10}</span>
        </span>;
      })}
      <span style={{ fontSize: unitFs ?? fs * 0.5, marginLeft: 6, marginBottom: fs * 0.08 }}>{unit}</span>
    </span>
  );
};
export const Coin: React.FC<{ s?: number; spin?: number }> = ({ s = 70, spin = 0 }) => {
  const sx = Math.cos(spin);
  const face = sx >= 0;
  return <div style={{ width: s, height: s, transform: `scaleX(${Math.max(0.12, Math.abs(sx))})`, borderRadius: "50%", background: face ? `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, ${GOLDD})` : `radial-gradient(circle at 60% 40%, #F7D77A, ${GOLDD})`, border: `${Math.max(3, s * 0.06)}px solid #8A5E0B`, boxShadow: `inset 0 -${s * 0.06}px 0 rgba(0,0,0,0.18), 0 ${s * 0.08}px ${s * 0.12}px rgba(120,80,0,0.25)`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: "#7A520A", boxSizing: "border-box" }}>{face ? "¥" : ""}</div>;
};
export const Burst: React.FC<{ at: number; x: number; y: number; c?: string; n?: number; r?: number; seed?: number }> = ({ at, x, y, c = GOLD, n = 12, r = 90, seed = 1 }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0 || d > 0.7) return null;
  const p = Easing.out(Easing.cubic)(d / 0.7);
  return <>{Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(i + seed) * 0.4;
    const rr = r * (0.6 + rnd(i * 3 + seed) * 0.6) * p;
    const s = (1 - p) * (8 + rnd(i * 7 + seed) * 8);
    return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * rr - s / 2, top: y + Math.sin(a) * rr - s / 2, width: s, height: s, borderRadius: i % 3 === 0 ? 2 : "50%", background: i % 2 ? c : "#fff", transform: `rotate(${a}rad)`, boxShadow: `0 0 8px ${c}` }} />;
  })}
    <div style={{ position: "absolute", left: x - r * p, top: y - r * p, width: r * 2 * p, height: r * 2 * p, borderRadius: "50%", border: `${Math.max(1, 6 * (1 - p))}px solid ${c}`, opacity: 1 - p }} />
  </>;
};
export const CoinArc: React.FC<{ at: number; x0: number; y0: number; x1: number; y1: number; h?: number; dur?: number; s?: number; label?: string; seed?: number; lc?: string }> = ({ at, x0, y0, x1, y1, h = 200, dur = 0.6, s = 56, label, seed = 1, lc = GOLDD }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0) return null;
  const p = Math.min(1, d / dur);
  const e = Easing.inOut(Easing.quad)(p);
  const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * h;
  const landed = d >= dur;
  const after = d - dur;
  if (after > 1.1) return null;
  return <>
    {!landed ? <>
      {[1, 2, 3, 4].map((k) => { const pe = Math.max(0, e - k * 0.04); const tx = x0 + (x1 - x0) * pe, ty = y0 + (y1 - y0) * pe - Math.sin(Math.PI * pe) * h; return <div key={k} style={{ position: "absolute", left: tx - 5, top: ty - 5, width: 10, height: 10, borderRadius: "50%", background: GOLD, opacity: 0.5 - k * 0.1, boxShadow: `0 0 10px ${GOLD}` }} />; })}
      <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 }}><Coin s={s} spin={d * 14} /></div>
    </> : <div style={{ position: "absolute", left: x1 - s / 2, top: y1 - s / 2 + Math.sin(Math.min(1, after / 0.25) * Math.PI) * -14, opacity: fadeOut(f, at + dur + 0.25, 6) }}><Coin s={s} spin={0} /></div>}
    <Burst at={at + dur} x={x1} y={y1} seed={seed} />
    {label && landed ? <div style={{ position: "absolute", left: x1 - 100, top: y1 - 74 - after * 60, width: 200, textAlign: "center", opacity: Math.min(1, (1.1 - after) * 2), ...K, fontSize: 34, color: lc, textShadow: "0 3px 0 #fff, 2px 0 0 #fff, -2px 0 0 #fff", whiteSpace: "nowrap" }}>{label}</div> : null}
  </>;
};
// 付箋の見出し
export const Sticky: React.FC<{ at: number; c: string; children: React.ReactNode; size?: number; out?: number }> = ({ at, c, children, size = 46, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 10, 160);
  return <div style={{ transform: `translateY(${(1 - s) * -120}px) rotate(${-3 + (1 - s) * -12}deg) scale(${0.7 + 0.3 * s})`, transformOrigin: "20% 0%", opacity: Math.min(1, s * 3) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>
    <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 28px 8px", boxShadow: `3px ${6 + (1 - s) * 20}px ${12 + (1 - s) * 20}px rgba(90,70,20,0.22)`, ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
      {children}
    </div>
  </div>;
};
// テープで留めた写真カード（落ちてきて、ふわっと揺れる）
// きらっと横切る光（2秒に1回くらい・0.5秒で通り抜ける）
export const Shine: React.FC<{ period?: number; off?: number; w?: number; op?: number }> = ({ period = 2.2, off = 0, w = 90, op = 0.7 }) => {
  const f = useCurrentFrame();
  const ph = (((f / 30 + off) % period) + period) % period;
  if (ph > 0.55) return null;
  const x = interpolate(ph, [0, 0.55], [-30, 130]);
  return <div style={{ position: "absolute", top: "-20%", bottom: "-20%", left: `${x}%`, width: w, background: `linear-gradient(90deg, transparent, rgba(255,255,255,${op}), transparent)`, transform: "skewX(-20deg)", pointerEvents: "none" }} />;
};
export const March: React.FC<{ c: string; r?: number; w?: number }> = ({ c, r = 22, w = 5 }) => {
  const f = useCurrentFrame();
  return <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}><rect x={w / 2} y={w / 2} width="calc(100% - 5px)" height="calc(100% - 5px)" rx={r} fill="none" stroke={c} strokeWidth={w} strokeDasharray="14 10" strokeDashoffset={-f * 2.4} /></svg>;
};
export const Photo: React.FC<{ n: string; s: number; at: number; out?: number; rot?: number; cap?: string; capC?: string; k?: number }> = ({ n, s, at, out, rot = -3, cap, capC = INK, k = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const p = spr(f, at, 12, 120);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  const sway = 0;
  return <div style={{ opacity: Math.min(1, p * 2.5) * o, transform: `translateY(${(1 - p) * -70}px) rotate(${rot + (1 - p) * rot * 3 + sway}deg) scale(${0.85 + 0.15 * p})`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "relative", background: "#fff", padding: `16px 16px ${cap ? 12 : 16}px`, boxShadow: `0 ${18 + (1 - p) * 20}px ${34 + (1 - p) * 20}px rgba(90,70,20,0.20), 0 3px 0 rgba(90,70,20,0.08)`, borderRadius: 6 }}>
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, marginLeft: -60, background: "rgba(255,229,138,0.85)", transform: `rotate(${-rot * 1.5 + 2}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,0.06)" }} />
      <div style={{ position: "relative", width: s, height: s, background: "linear-gradient(180deg, #FFF8E8, #F6EBD0)", borderRadius: 2, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}><GenSlot name={n} size={s * 0.96} /><Shine off={k * 0.5 + at} w={s * 0.22} period={1.5} /></div>
      {cap ? <div style={{ ...K, fontSize: 32, color: capC, textAlign: "center", marginTop: 10, whiteSpace: "nowrap" }}>{cap}</div> : null}
    </div>
  </div>;
};
export const Card: React.FC<{ children: React.ReactNode; w?: number; c?: string; pad?: string; bw?: number; dash?: boolean }> = ({ children, w, c = INK, pad = "14px 24px", bw = 4, dash }) => (
  <div style={{ width: w, background: "#fff", border: `${bw}px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 22, padding: pad, boxSizing: "border-box", boxShadow: "0 16px 34px rgba(90,70,20,0.14), 0 4px 0 rgba(90,70,20,0.08)" }}>{children}</div>
);
export const Block: React.FC<{ w: number; h: number; c: string; children?: React.ReactNode; fs?: number; ink?: string; shine?: number }> = ({ w, h, c, children, fs = 40, ink = "#fff", shine = 0 }) => (
  <div style={{ position: "relative", width: w, height: Math.max(0, h), borderRadius: 18, background: `linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink, whiteSpace: "nowrap", overflow: "hidden", boxShadow: "0 14px 28px rgba(90,70,20,0.18)" }}>
    {children}
    <div style={{ position: "absolute", top: -20, bottom: -20, width: 60, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)" }} />
  </div>
);
// 枠が線で描かれてから、中身が入る
export const DrawIn: React.FC<{ at: number; w: number; h: number; c: string; children: React.ReactNode; r?: number; out?: number }> = ({ at, w, h, c, children, r = 18, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.4)) return null;
  const p = grow(f, at, 8);
  const s = spr(f, at + 0.22, 12, 170);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  return <div style={{ position: "relative", width: w, height: h, opacity: o }}>
    <svg width={w + 8} height={h + 8} style={{ position: "absolute", left: -4, top: -4, overflow: "visible" }}><rect x={4} y={4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={4} pathLength={1} style={{ strokeDasharray: `${p} 1` }} opacity={1 - Math.min(1, s)} /></svg>
    <div style={{ opacity: Math.min(1, s * 2), transform: `scale(${0.92 + 0.08 * s})` }}>{children}</div>
  </div>;
};
// 線で描くアイコン
export type IconK = "car" | "bag" | "school" | "lock" | "gift" | "plane" | "pen";
export const Icon: React.FC<{ k: IconK; s?: number; c?: string; at: number }> = ({ k, s = 120, c = INK, at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 14);
  const paths: Record<IconK, string[]> = {
    car: ["M6 80 L6 64 Q6 56 16 54 L32 52 L44 36 Q48 31 56 31 L80 31 Q88 31 92 37 L104 52 Q114 54 114 64 L114 80 L100 80 M76 80 L48 80 M24 80 L6 80", "M24 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M76 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M48 52 L56 40 L86 40 L96 52 Z"],
    bag: ["M25 40 L95 40 L105 108 L15 108 Z", "M42 40 Q42 14 60 14 Q78 14 78 40"],
    school: ["M15 108 L15 52 L60 22 L105 52 L105 108 Z", "M48 108 L48 78 L72 78 L72 108", "M60 22 L60 6 L80 12 L60 16"],
    lock: ["M32 55 L32 38 Q32 14 60 14 Q88 14 88 38 L88 55", "M22 55 L98 55 L98 108 L22 108 Z", "M60 75 L60 90"],
    gift: ["M18 50 L102 50 L102 70 L18 70 Z", "M26 70 L26 108 L94 108 L94 70", "M60 50 L60 108", "M60 50 Q40 20 30 36 Q26 48 60 50 Q94 48 90 36 Q80 20 60 50"],
    plane: ["M14 74 L100 42 Q116 37 112 50 L30 86 Z", "M64 62 L50 98 L62 96 L84 56", "M30 84 L20 62 L32 62 L44 78"],
    pen: ["M30 96 L84 22 L100 34 L46 108 L26 112 Z", "M76 34 L92 46"],
  };
  return <svg width={s} height={s} viewBox="0 0 120 120" style={{ overflow: "visible" }}>{paths[k].map((d, i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />)}</svg>;
};
export const Chip: React.FC<{ c?: string; bg?: string; fs?: number; children: React.ReactNode; dash?: boolean }> = ({ c = INK, bg = "#fff", fs = 32, children, dash }) => (
  <span style={{ display: "inline-block", background: bg, border: `4px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 14, padding: "4px 16px", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", boxShadow: "0 8px 18px rgba(90,70,20,0.12)", lineHeight: 1.25, textAlign: "center" }}>{children}</span>
);
// 吹き出し
export const Bubble: React.FC<{ children: React.ReactNode; c?: string; tail?: "l" | "r" | "b" }> = ({ children, c = INK, tail = "b" }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#fff", border: `4px solid ${c}`, borderRadius: 26, padding: "10px 24px", ...K, fontSize: 38, color: c, whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(90,70,20,0.14)" }}>
    {children}
    <div style={{ position: "absolute", width: 26, height: 26, background: "#fff", borderRight: `4px solid ${c}`, borderBottom: `4px solid ${c}`, transform: "rotate(45deg)", ...(tail === "b" ? { left: "50%", bottom: -16, marginLeft: -13 } : tail === "l" ? { left: 30, bottom: -16 } : { right: 30, bottom: -16 }) }} />
  </div>
);
export const Arrow: React.FC<{ at: number; d: string; c?: string; w?: number }> = ({ at, d, c = INK, w = 7 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 12);
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><marker id={`ah${c.replace("#", "")}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={c} /></marker></defs>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} markerEnd={p > 0.97 ? `url(#ah${c.replace("#", "")})` : undefined} />
  </svg>;
};
// 注意書き（30px以上・背景つき）
export const Note: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = SUB }) => (
  <div style={{ display: "inline-block", background: CREAM, border: `3px solid ${c}`, borderRadius: 14, padding: "6px 18px", ...K, fontSize: 30, color: INK, lineHeight: 1.4, boxShadow: "0 8px 18px rgba(90,70,20,0.10)" }}>{children}</div>
);
// ×を線で描く
export const Cross: React.FC<{ x: number; y: number; s: number; at: number; c?: string }> = ({ x, y, s, at, c = RED }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p1 = grow(f, at, 5), p2 = grow(f, at + 0.15, 5);
  return <svg width={s} height={s} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, overflow: "visible" }}>
    <line x1={s * 0.1} y1={s * 0.1} x2={s * 0.1 + s * 0.8 * p1} y2={s * 0.1 + s * 0.8 * p1} stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
    <line x1={s * 0.9} y1={s * 0.1} x2={s * 0.9 - s * 0.8 * p2} y2={s * 0.1 + s * 0.8 * p2} stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
  </svg>;
};

// 字幕：1字ずつ光って定着 → 次の行の直前にぼけて消える（| 手動改行・*緑*・!赤!）
const splitAt = (plain: string) => {
  if (plain.length <= 17) return -1;
  const ci = [...plain].map((c, i) => (c === "、" ? i + 1 : -1)).filter((i) => i > 5 && i < plain.length - 3);
  if (ci.length) return ci.reduce((a, b) => (Math.abs(b - plain.length / 2) < Math.abs(a - plain.length / 2) ? b : a));
  const P = "はをにでがのてらもや";
  let best = -1, bd = 99;
  for (let i = 4; i < plain.length - 3; i++) { if (!P.includes(plain[i - 1])) continue; const d = Math.abs(i - plain.length / 2); if (d < bd) { bd = d; best = i; } }
  return best;
};
export const TypeCap: React.FC<{ subs: [number, string][]; end: number; from?: number; top?: number }> = ({ subs, end, from = 0, top = 1340 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  subs.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > end || t < from) return null;
  const [st, raw] = subs[i];
  const nx = i + 1 < subs.length ? subs[i + 1][0] : end + 1;
  const out = interpolate(t, [nx - 0.14, nx], [0, 1], clamp);
  const chars: { ch: string; m: string }[] = [];
  let m = "";
  let mbr = -1;
  for (const ch of raw) { if (ch === "|") { mbr = chars.length; continue; } if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m }); }
  const br = mbr >= 0 ? mbr : splitAt(chars.map((c) => c.ch).join(""));
  const lines = br < 0 ? [chars] : [chars.slice(0, br), chars.slice(br)];
  const longest = Math.max(...lines.map((l) => l.reduce((a, c) => a + (c.m ? 1.1 : 1), 0)));
  const fs = Math.min(48, Math.floor(840 / Math.max(1, longest)));
  let idx = 0;
  return <div style={{ position: "absolute", left: 100, right: 100, top, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const d = t - (st + (idx++) * 0.035);
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: fs, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? Math.round(fs * 1.1) : fs, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)` }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};
// 数字が数えながら増える（小数OK）
export const Count: React.FC<{ at: number; from?: number; to: number; dur?: number; dp?: number; style?: React.CSSProperties; unit?: string; unitStyle?: React.CSSProperties }> = ({ at, from = 0, to, dur = 0.7, dp = 0, style, unit, unitStyle }) => {
  const f = useCurrentFrame();
  const v = interpolate(tt(f), [at, at + dur], [from, to], { ...clamp, easing: EXPO });
  return <span style={{ ...K, whiteSpace: "nowrap", ...style }}>{v.toFixed(dp).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}{unit ? <span style={unitStyle}>{unit}</span> : null}</span>;
};
// 黄色いノートの背景（罫線）
export const Paper: React.FC<{ bg: string }> = ({ bg }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />;
// 背景を抜いた絵を、図の部品として直接置く（写真カードは人物の場面だけ・12/19）
export const Part: React.FC<{ n: string; s: number; at: number; out?: number; rot?: number; cap?: string; capC?: string; from?: "drop" | "pop" }> = ({ n, s, at, out, rot = 0, cap, capC = INK, from = "pop" }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.3)) return null;
  const p = spr(f, at, 10, 150);
  const o = Math.min(1, p * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1);
  const tr = from === "drop" ? `translateY(${(1 - p) * -90}px) rotate(${rot + (1 - p) * 8}deg)` : `scale(${0.5 + 0.5 * p}) rotate(${rot + (1 - p) * -10}deg)`;
  return <div style={{ width: s, textAlign: "center", opacity: o, transform: tr, transformOrigin: "50% 100%" }}>
    <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.22))", display: "flex", justifyContent: "center" }}><GenSlot name={n} size={s} /></div>
    {cap ? <div style={{ display: "inline-block", marginTop: 4, background: "#fff", border: `3px solid ${capC}`, borderRadius: 12, padding: "2px 14px", ...K, fontSize: 30, color: capC, whiteSpace: "nowrap" }}>{cap}</div> : null}
  </div>;
};
