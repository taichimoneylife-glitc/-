import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, EXPO, spr, rnd, Coin, Burst, TypeCap, Paper, buildTiming } from "../moshi/reelKit";
import { LINES, VOICE, Closing, CL, FOL } from "./FurusatoReel";

// ════════════════════════════════════════════════════════════════════
//  ふるさと納税 v8（1/2）＝育休v4・源泉徴収票v3と同じ部品で作り直し
//  設計：assets/furusato_v8_blueprint.md ／ 画像：fs_ で始まる画像だけ（このリール専用）
// ════════════════════════════════════════════════════════════════════
const { T, SUBS } = buildTiming(LINES, VOICE, 78.82, 8, 0.3);
export const FR8_END = 79.17;
export const FR8_FRAMES = Math.ceil(FR8_END * 30);
const TR = 19.0;
const DAI = 1.46;
const useT = () => useCurrentFrame() / 30;

const W = 1080;
const S1 = 0, S2 = 1920, S3 = 3840, S4 = 5760;
const FLOOR = 1140;

// ── 小道具 ──
const IO = Easing.inOut(Easing.cubic);
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const ez = (t: number, a: number, b: number, from: number, to: number, e = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
const pick = (...ns: string[]) => ns.find((n) => GEN_AVAILABLE.has(n)) ?? ns[0];
const Pic: React.FC<{ n: string; h?: number; w?: number; style?: React.CSSProperties }> = ({ n, h, w, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h ?? "auto", width: w ?? "auto", display: "block", ...style }} />
  : <div style={{ width: w ?? h ?? 200, height: h ?? 200, border: `4px dashed ${SUB}`, borderRadius: 20, ...K, fontSize: 24, color: SUB, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.6)" }}>{n}</div>;
const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };
const dropY = (t: number, at: number, hgt = 380) => { const p = (t - at) / 0.3; return p >= 1 ? 0 : p < 0 ? -hgt : -hgt * (1 - p * p); };
const arc = (t: number, at: number, dur: number, x0: number, y0: number, x1: number, y1: number, h: number) => {
  const k = ez(t, at, at + dur, 0, 1, IO);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h, k };
};
const YEL = "#FFD43B";

// ── 立体の積み木 ──
type Pal = { b: string; t: string; s: string; ink: string };
const PG: Pal = { b: "#F3BC3A", t: "#FCE08F", s: "#C68A10", ink: INK };
const PK: Pal = { b: "#55B97C", t: "#A3E0B9", s: "#2F8A55", ink: "#fff" };
const PA: Pal = { b: "#1F8A55", t: "#5BC48E", s: "#126640", ink: "#fff" };
const PR: Pal = { b: "#EE8B78", t: "#F9CDC3", s: "#C35A45", ink: "#fff" };
const DEP = 22;
const Block3D: React.FC<{ x: number; bottom: number; w: number; h: number; p: Pal; label?: React.ReactNode; amt?: React.ReactNode; fs?: number; tf?: string; o?: number; glow?: number; shadow?: boolean; dash?: boolean; seed?: number; stripe?: boolean }> = ({ x, bottom, w, h, p, label, amt, fs = 36, tf = "", o = 1, glow = 0, shadow = true, dash = false, seed = 0, stripe = false }) => {
  const t = useT();
  if (h <= 0.5 || o <= 0) return null;
  const sh = ((t * 0.45 + seed * 0.37) % 1.6) / 1.6;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: tf, transformOrigin: `${x}px ${bottom}px`, opacity: o, filter: glow > 0 ? `drop-shadow(0 0 ${glow * 22}px rgba(255,214,90,${0.9 * glow}))` : undefined, pointerEvents: "none" }}>
    {shadow ? <div style={{ position: "absolute", left: x - w / 2 - 14, top: bottom - 8, width: w + DEP + 28, height: 22, borderRadius: "50%", background: "radial-gradient(rgba(60,40,10,0.28), rgba(60,40,10,0) 70%)" }} /> : null}
    <svg width={w + DEP + 8} height={h + DEP + 8} style={{ position: "absolute", left: x - w / 2 - 4, top: bottom - h - DEP - 4, overflow: "visible" }}>
      <g transform="translate(4 4)" stroke={INK} strokeWidth={4} strokeLinejoin="round" strokeDasharray={dash ? "14 9" : undefined}>
        <polygon points={`0,${DEP} ${DEP},0 ${w + DEP},0 ${w},${DEP}`} fill={dash ? "rgba(255,255,255,0.5)" : p.t} />
        <polygon points={`${w},${DEP} ${w + DEP},0 ${w + DEP},${h} ${w},${h + DEP}`} fill={dash ? "rgba(255,255,255,0.35)" : p.s} />
        <rect x={0} y={DEP} width={w} height={h} fill={dash ? "rgba(255,255,255,0.45)" : p.b} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: x - w / 2, top: bottom - h, width: w, height: h, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundImage: stripe ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 12px, transparent 12px 24px)" : undefined }}>
      {!dash ? <div style={{ position: "absolute", top: 0, bottom: 0, width: 46, left: `${-30 + sh * 260}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.38), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} /> : null}
      {!dash ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "rgba(255,255,255,0.22)" }} /> : null}
      {label ? <div style={{ position: "relative", ...K, fontSize: fs, color: dash ? SUB : p.ink, lineHeight: 1.12, whiteSpace: "nowrap", textAlign: "center" }}>{label}</div> : null}
      {amt ? <div style={{ position: "relative", ...K, fontSize: fs * 1.3, color: p.ink, lineHeight: 1.12, whiteSpace: "nowrap" }}>{amt}</div> : null}
    </div>
  </div>;
};
const Dust: React.FC<{ t: number; at: number; x: number; y: number; w: number }> = ({ t, at, x, y, w }) => {
  const q = t - at; if (q < 0 || q > 0.6) return null;
  return <>{Array.from({ length: 8 }, (_, i) => {
    const dir = i < 4 ? -1 : 1, r = rnd(i + at * 7);
    const k = ez(t, at, at + 0.55, 0, 1, Easing.out(Easing.quad));
    const s = 16 + r * 18 + k * 20;
    return <div key={i} style={{ position: "absolute", left: x + dir * (w / 2 + 6 + k * (40 + r * 70)) - s / 2, top: y - s * 0.7 - k * (8 + r * 26), width: s, height: s, borderRadius: "50%", background: "#E6D6B4", opacity: (1 - k) * 0.85 }} />;
  })}</>;
};
const Shatter: React.FC<{ t: number; at: number; x: number; bottom: number; w: number; h: number; p: Pal }> = ({ t, at, x, bottom, w, h, p }) => {
  const q = t - at; if (q < 0 || q > 1.1) return null;
  const cols = 3, rows = Math.max(1, Math.round(h / 70)), pw = w / cols, ph = h / rows;
  return <>{Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), s = rnd(i * 3.1 + at);
    const vx = (c - 1) * 150 + (s - 0.5) * 200, vy = -160 - s * 220, g = 2600;
    return <div key={i} style={{ position: "absolute", left: x - w / 2 + c * pw + vx * q, top: bottom - h + r * ph + vy * q + 0.5 * g * q * q, width: pw - 4, height: ph - 4, background: p.b, border: `3px solid ${INK}`, borderRadius: 6, transform: `rotate(${(s - 0.5) * 540 * q}deg)`, opacity: interpolate(q, [0.6, 1.1], [1, 0], clamp) }} />;
  })}</>;
};
const Cracks: React.FC<{ t: number; at: number; x: number; bottom: number; w: number; h: number }> = ({ t, at, x, bottom, w, h }) => {
  const k = ez(t, at, at + 0.15, 0, 1); if (k <= 0) return null;
  const l = x - w / 2, tp = bottom - h;
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[`M ${l + w * 0.5} ${tp} L ${l + w * 0.42} ${tp + h * 0.3} L ${l + w * 0.6} ${tp + h * 0.55} L ${l + w * 0.48} ${tp + h}`, `M ${l} ${tp + h * 0.4} L ${l + w * 0.28} ${tp + h * 0.48} L ${l + w * 0.42} ${tp + h * 0.3}`, `M ${l + w * 0.6} ${tp + h * 0.55} L ${l + w * 0.85} ${tp + h * 0.5} L ${l + w} ${tp + h * 0.65}`].map((d, i) =>
      <path key={i} d={d} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />)}
  </svg>;
};
const Sparks: React.FC<{ t: number; at: number; x: number; y: number; c?: string; n?: number; r?: number }> = ({ t, at, x, y, c = GOLD, n = 10, r = 120 }) => {
  const q = t - at; if (q < 0 || q > 0.55) return null;
  const k = ez(t, at, at + 0.5, 0, 1, Easing.out(Easing.cubic));
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; const r0 = r * 0.35 + k * r * 0.5, r1 = r * 0.55 + k * r; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={9 * (1 - k) + 2} strokeLinecap="round" />; })}
  </svg>;
};
const Slam: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = -4, children }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const q = t - at;
  const s = interpolate(q, [0, 0.1, 0.17, 0.26], [2.3, 0.92, 1.05, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, opacity: Math.min(1, q / 0.06) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const BigTxt: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 92, children }) => (
  <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.16)}px #fff`, paintOrder: "stroke fill", lineHeight: 1.05, textAlign: "center", filter: "drop-shadow(0 8px 0 rgba(60,40,10,0.15))" }}>{children}</div>
);
const Pill: React.FC<{ bg: string; fs?: number; c?: string; children: React.ReactNode }> = ({ bg, fs = 40, c = "#fff", children }) => (
  <div style={{ display: "inline-block", background: bg, color: c, borderRadius: 999, padding: "8px 28px", ...K, fontSize: fs, whiteSpace: "nowrap", border: `4px solid ${INK}`, boxShadow: "0 7px 0 rgba(46,44,38,0.85)" }}>{children}</div>
);
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; origin?: string; children: React.ReactNode }> = ({ t, at, out, x, y, origin = "50% 50%", children }) => {
  const k = popK(t, at), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, transformOrigin: origin, opacity: Math.min(1, k * 2) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const Who: React.FC<{ t: number; at: number; x: number; bottom: number; h: number; seq: [string, number][]; from?: -1 | 1 | 0; out?: number }> = ({ t, at, x, bottom, h, seq, from = 0, out }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const k = popK(t, at, 12, 120);
  const cur = [...seq].reverse().find(([, s]) => t >= s) ?? seq[0];
  const idx = seq.indexOf(cur), prev = idx > 0 ? seq[idx - 1] : null;
  const sw = prev ? popK(t, cur[1], 10, 170) : 1;
  const fl = Math.sin(t * 2.3 + x * 0.01) * 5;
  const one = (n: string, s: number, op: number) => <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${s})`, transformOrigin: "50% 100%", opacity: op }}>
    <Pic n={n} h={h} style={{ filter: "drop-shadow(0 12px 10px rgba(90,70,20,0.2))" }} /></div>;
  return <div style={{ position: "absolute", left: x - h * 0.6, top: bottom - h, width: h * 1.2, height: h, transform: `translateX(${(1 - k) * from * 260}px) translateY(${fl}px) scale(${0.6 + 0.4 * k}, ${(0.6 + 0.4 * k) * (1 + 0.008 * Math.sin(t * 3.1))})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) * o }}>
    {prev && sw < 1 ? one(prev[0], 1 + 0.1 * sw, 1 - sw) : null}
    {one(cur[0], prev ? 0.85 + 0.15 * sw : 1, prev ? Math.min(1, sw * 1.6) : 1)}
  </div>;
};
// 弧を描いて飛ぶコインの列
const Stream: React.FC<{ t: number; at: number; n: number; a: [number, number]; b: [number, number]; h?: number; gap?: number; s?: number; dur?: number }> = ({ t, at, n, a, b, h = 260, gap = 0.05, s = 54, dur = 0.42 }) => (
  <>{Array.from({ length: n }).map((_, k) => {
    const d = t - at - k * gap; if (d < 0 || d > dur) return null;
    const p = d / dur, e = eo(p);
    const jx = (rnd(k * 2.7) - 0.5) * 160;
    const x = a[0] + (b[0] + jx - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * p) * h;
    return <div key={k} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${1 - 0.35 * p})`, opacity: p > 0.8 ? (1 - p) * 5 : 1 }}><Coin s={s} spin={d * 28 + k} /></div>;
  })}</>
);

// ── カレンダー（1日＝日曜・31日まで） ──
const calPos = (d: number) => ({ c: (d - 1) % 7, r: Math.floor((d - 1) / 7) });
const Cal: React.FC<{ x: number; y: number; w: number; ch: number; fs: number; title?: string; band?: string; hl: (d: number) => number; hc?: string; dim?: number }> = ({ x, y, w, ch, fs, title = "1か月", band = GRN, hl, hc = GOLD, dim = 0 }) => {
  const cw = w / 7, hh = Math.round(ch * 0.9);
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: hh + ch * 5 + 10, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, boxShadow: "0 10px 0 rgba(46,44,38,0.85)", overflow: "hidden", opacity: 1 - dim * 0.55 }}>
    <div style={{ height: hh, background: band, color: "#fff", ...K, fontSize: hh * 0.55, display: "flex", alignItems: "center", justifyContent: "center", borderBottom: `4px solid ${INK}` }}>{title}</div>
    {Array.from({ length: 31 }, (_, i) => {
      const d = i + 1, { c, r } = calPos(d), h = hl(d);
      return <div key={d} style={{ position: "absolute", left: c * cw + 3, top: hh + 5 + r * ch, width: cw - 6, height: ch - 6, borderRadius: 10, background: h > 0 ? hc : "transparent", transform: `scale(${h > 0 ? 0.7 + 0.3 * Math.min(1, h) : 1})`, ...K, fontSize: fs, color: h > 0 ? INK : c === 0 ? RED : INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{d}</div>;
    })}
  </div>;
};
const calXY = (x: number, y: number, w: number, ch: number, d: number) => { const cw = w / 7, hh = Math.round(ch * 0.9), { c, r } = calPos(d); return { x: x - w / 2 + c * cw + cw / 2 + 5, y: y + 5 + hh + 5 + r * ch + ch / 2 - 3 }; };
const Ring: React.FC<{ t: number; at: number; x: number; y: number; r: number; c?: string }> = ({ t, at, x, y, r, c = RED }) => {
  const k = ez(t, at, at + 0.35, 0, 1); if (k <= 0) return null;
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <ellipse cx={x} cy={y} rx={r * 1.15} ry={r} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} transform={`rotate(-8 ${x} ${y})`} />
  </svg>;
};
const PGY: Pal = { b: "#D6CFC0", t: "#ECE7DC", s: "#ABA290", ink: INK };

// ══════════ 冒頭 ══════════
type BgK = "sun" | "dots" | "stripe" | "check" | "rings" | "wave" | "grid" | "coins";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "sun") { const n = 20, rot = lt * 20; const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -500, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />; }
  if (k === "dots") { const o = (lt * 60) % 80; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 10px, transparent 11px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "stripe") { const o = (lt * 90) % 113; return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />; }
  if (k === "check") { const o = (lt * 70) % 120; return <div style={{ position: "absolute", inset: 0, backgroundColor: c, backgroundImage: `linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%), linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%)`, backgroundSize: "120px 120px", backgroundPosition: `${o}px ${o}px, ${o + 60}px ${o + 60}px` }} />; }
  if (k === "grid") { const o = (lt * 40) % 72; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `linear-gradient(${c2} 4px, transparent 4px), linear-gradient(90deg, ${c2} 4px, transparent 4px)`, backgroundSize: "72px 72px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "wave") return <div style={{ position: "absolute", inset: 0, background: c }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{Array.from({ length: 9 }).map((_, j) => { const y = 120 + j * 220, o = (lt * (70 + (j % 3) * 20) + j * 90) % 540;
      return <path key={j} d={`M ${-o - 540} ${y} ${Array.from({ length: 5 }).map(() => "q 135 -60 270 0 t 270 0").join(" ")}`} fill="none" stroke={c2} strokeWidth={44} strokeLinecap="round" />; })}</svg></div>;
  if (k === "coins") { const o = (lt * 70) % 150;
    return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>{Array.from({ length: 16 * 9 }).map((_, j) => { const r = Math.floor(j / 9), q = j % 9; const x = q * 150 - 150 + (r % 2) * 75 + o, y = r * 150 - 150 + o;
      return <div key={j} style={{ position: "absolute", left: x, top: y, width: 66, height: 66, borderRadius: "50%", border: `9px solid ${c2}`, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 14, top: 14, width: 20, height: 20, borderRadius: "50%", border: `6px solid ${c2}`, boxSizing: "border-box" }} /></div>; })}</div>; }
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>
    {Array.from({ length: 7 }).map((_, i) => { const r = ((lt * 260 + i * 220) % 1540); return <div key={i} style={{ position: "absolute", left: 540 - r, top: 700 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `60px solid ${c2}`, opacity: 0.6 }} />; })}
  </div>;
};
const IB: [number, BgK, string, string, "iris" | "slash" | "up"][] = [
  [0, "sun", "#FFD43B", "#FFE36E", "iris"], [2.08, "stripe", "#2FA65A", "#45B866", "slash"], [4.14, "dots", "#FFD43B", "#FFE98A", "up"],
  [5.92, "rings", "#22995A", "#3DB872", "iris"], [7.22, "grid", "#FFE14D", "#F5C518", "slash"], [9.36, "wave", "#8BCB3A", "#A3DA55", "up"],
  [12.32, "check", "#2FA65A", "#45B866", "slash"], [15.12, "sun", "#1E8C4E", "#2FA65A", "iris"], [16.82, "coins", "#FFD43B", "#F2BC1B", "up"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
const ICAP: [number, [string, number][], number?][] = [
  [0, []],
  [2.08, [["*ふるさと納税*", 2.08], ["した方がいいって", 2.98], ["聞くけど", 3.72]], 74],
  [4.14, [["やり方が", 4.14], ["*分からなくて*", 4.82], ["まだやってない", 5.32]], 74],
  [5.92, [["そんな人も", 5.92], ["*多い*と思います", 6.68]], 80],
  [7.22, [["実は ", 7.22], ["*同じ税金*を", 7.94], ["払っていても", 8.74]], 74],
  [9.36, [["ただ払うだけの人と", 9.36], ["*返礼品*までもらう人", 10.66]], 70],
  [12.32, [["やらないままだと", 12.32], ["毎年その分 *損*", 13.44]], 76],
  [15.12, [["でもやり方は", 15.12], ["*意外と簡単*", 15.84]], 80],
  [16.82, [["しくみとやり方を", 16.82], ["*解説します*", 18.5]], 76],
];
const Cap: React.FC<{ t: number }> = ({ t }) => {
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  if (ci < 0) return null;
  const [, chunks, fs0] = ICAP[ci], fs = fs0 ?? 76;
  const out = ci + 1 < ICAP.length ? interpolate(t, [ICAP[ci + 1][0] - 0.08, ICAP[ci + 1][0]], [1, 0], clamp) : interpolate(t, [TR - 0.25, TR - 0.05], [1, 0], clamp);
  return <div style={{ position: "absolute", left: 80, right: 80, top: 285, textAlign: "center", lineHeight: 1.22, opacity: out }}>
    {chunks.map(([s, at], i) => {
      if (t < at) return null;
      const p = spr(F(t), at, 8, 260);
      return <span key={i} style={{ display: "inline-block", transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: "50% 80%" }}>
        {s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: j % 2 ? fs * 1.12 : fs, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `${Math.round(fs * 0.2)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.09}px 0 ${INK}` }}>{x}</span>)}
      </span>;
    })}
  </div>;
};
const FG: [number, string, number][] = [
  [0.0, "point_viewer", 0], [DAI, "scream", 0], [2.08, "ear_listen", 0], [4.14, "scratch_head", 0], [5.92, "one_finger", 0], [7.22, "explain_both", 0],
  [9.36, "open_arms", 0], [12.32, "head_hold", 0], [15.08, "idea_clap", 0], [15.84, "open_arms", 0], [16.8, "present", 0], [18.5, "thumbs_up", 0],
];
const useAmp = () => {
  const f = useCurrentFrame();
  const ad = useAudioData(staticFile("furusato-narration.wav"));
  if (!ad) return 0;
  const v = visualizeAudio({ fps: 30, frame: f, audioData: ad, numberOfSamples: 16 });
  return Math.min(1, (v.reduce((x, y) => x + y, 0) / v.length) * 6);
};
const Taichi: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  if (t > TR + 0.4) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want, dx] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const talkOK = GEN_AVAILABLE.has("taichi_full_talk_closed") && next - at0 > 2.0 && t > at0 + 1.3 && !["head_hold", "thumbs_up", "scream", "idea_clap"].includes(want);
  const pose = talkOK ? (amp > 0.45 ? "full_talk_open" : amp > 0.18 ? "full_talk_mid" : "full_talk_closed") : `full_${want}`;
  const p = spr(F(t), talkOK ? at0 + 1.3 : at0, 7, 260);
  const prevDx = k > 0 ? FG[k - 1][2] : 0;
  const x = 540 + prevDx + (dx - prevDx) * eo((t - at0) / 0.25);
  const enter = (1 - eo((t - 0.05) / 0.3)) * 600 + eo((t - (TR - 0.15)) / 0.3) * 700;
  const lean = Math.sin(t * 2.3) * 2.5 + (dx > 0 ? 3 : dx < 0 ? -3 : 0);
  return <div style={{ position: "absolute", left: x, top: 1490 + enter - amp * 18, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={400} style={{ position: "relative" }} />
  </div>;
};
// 白い板（冒頭の絵をのせる）
const Board: React.FC<{ x: number; y: number; w: number; h: number; s?: number; r?: number; children?: React.ReactNode; bg?: string }> = ({ x, y, w, h, s = 1, r = 0, children, bg = "#fff" }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: bg, border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}`, transform: `scale(${s}) rotate(${r}deg)`, overflow: "hidden" }}>{children}</div>
);
const Shell: React.FC<{ k: number; x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode }> = ({ k, x, y, w, h, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: `scale(${0.5 + 0.5 * k}) rotate(${rot}deg)`, opacity: Math.min(1, k * 2), overflow: "hidden" }}>{children}</div>
);

const win = (t: number, a: number, b: number) => (t < a || t >= b ? 0 : interpolate(t, [b - 0.1, b], [1, 0], clamp));
const Intro: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.5) return null;
  const el: React.ReactNode[] = [];
  // S0 緑の黒板に「ふるさと納税」→「大損」画面いっぱい＋コイン
  let o = win(t, 0, 2.08);
  if (o > 0) {
    const s = popK(t, 0.0, 9, 200);
    const word = (txt: string, at: number, y: number, fs: number, c: string, rot: number) => {
      if (t < at) return null;
      const q = t - at, sc = interpolate(q, [0, 0.09, 0.16, 0.24], [3.2, 0.9, 1.06, 1], clamp);
      return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${sc}) rotate(${rot}deg)`, opacity: Math.min(1, q / 0.05), ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.12)}px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: `0 ${fs * 0.07}px 0 ${INK}` }}>{txt}</div>;
    };
    const blown = ez(t, DAI, DAI + 0.25, 0, 1);
    el.push(<div key="s0" style={{ opacity: o }}>
      <div style={{ position: "absolute", inset: 0, filter: blown > 0 ? `brightness(${1 - 0.25 * blown})` : undefined, transform: `scale(${1 - 0.08 * blown})`, transformOrigin: "540px 760px" }}>
        <div style={{ position: "absolute", left: 100, top: 430, width: 880, height: 560, background: "#1F6B45", border: `16px solid #B98C4E`, outline: `6px solid ${INK}`, borderRadius: 28, boxShadow: `0 16px 0 ${INK}`, transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 3px)", backgroundSize: "30px 30px" }} />
        {word("ふるさと", 0.02, 600, 160, YEL, -4)}
        {word("納税", 0.36, 800, 170, "#fff", 2)}
        <Burst at={0.1} x={540} y={600} c={YEL} n={16} r={420} />
        <div style={{ position: "absolute", left: 230 - 150, top: 1330 - 280, width: 300, height: 280, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${popK(t, 0.7, 9, 180)}) rotate(${Math.sin(t * 3) * 4}deg)`, transformOrigin: "50% 100%" }}><Pic n="fs_gift_box" h={240} /></div>
      </div>
      {t >= DAI ? (() => { const q = t - DAI, k = interpolate(q, [0, 0.1, 0.18, 0.28], [4, 0.88, 1.08, 1], clamp) * (1 + 0.025 * Math.sin(q * 14));
        return <div style={{ position: "absolute", left: 540, top: 780, transform: `translate(-50%,-50%) scale(${k}) rotate(${interpolate(q, [0, 0.12], [-20, -6], clamp)}deg)`, opacity: Math.min(1, q / 0.04) }}>
          <div style={{ ...K, fontSize: 330, color: RED, WebkitTextStroke: `38px #fff`, paintOrder: "stroke fill", lineHeight: 1, whiteSpace: "nowrap", filter: `drop-shadow(0 16px 0 ${INK})` }}>大損</div></div>; })() : null}
      <Sparks t={t} at={DAI + 0.05} x={540} y={780} c={RED} n={18} r={700} />
      {Array.from({ length: 16 }, (_, i) => { const q = t - DAI - 0.05; if (q < 0 || q > 0.8) return null; const a = (i / 16) * Math.PI * 2 + 0.2, v = 900 + rnd(i) * 500;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * q - 30, top: 780 + Math.sin(a) * v * q + 900 * q * q - 30, opacity: 1 - q / 0.8 }}><Coin s={60} spin={q * 20 + i} /></div>; })}
    </div>);
  }
  // S1 した方がいいって聞くけど：うわさ話の2人＋吹き出し
  o = win(t, 2.08, 4.14);
  if (o > 0) {
    const s = popK(t, 2.1, 11, 160);
    el.push(<div key="s1" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 540 - 330, top: 1070 - 506, width: 660, height: 506, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${0.5 + 0.5 * s}) rotate(${(1 - s) * 6}deg)`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", border: `8px solid ${INK}`, borderRadius: 36, boxShadow: `0 12px 0 ${INK}` }} />
        <Pic n="fs_people_rumor" w={620} style={{ position: "relative", marginBottom: 20 }} /></div>
      <Pop t={t} at={2.98} x={760} y={540} origin="20% 100%">
        <div style={{ position: "relative", background: "#fff", border: `7px solid ${INK}`, borderRadius: 40, padding: "14px 30px", ...K, fontSize: 52, color: INK, boxShadow: `0 8px 0 ${INK}` }}>
          <span style={{ color: GRN }}>ふるさと納税</span>いいよ
          <div style={{ position: "absolute", left: 60, bottom: -40, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: `40px solid ${INK}` }} />
        </div></Pop>
    </div>);
  }
  // S2 やり方が分からなくてまだやってない：スマホで困る会社員＋？＋「まだ…」
  o = win(t, 4.14, 5.92);
  if (o > 0) {
    el.push(<div key="s2" style={{ opacity: o }}>
      <Who t={t} at={4.16} x={470} bottom={1080} h={560} seq={[["fs_man_phone_confused", 0]]} />
      {([[4.82, 720, 560, -12], [5.04, 830, 690, 10], [5.18, 250, 620, -6]] as const).map(([at, x, y, r], i) => t >= at ? <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${popK(t, at, 9, 200)}) rotate(${r + Math.sin(t * 5 + i) * 8}deg)`, ...K, fontSize: 120, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>？</div> : null)}
      <Slam t={t} at={5.32} x={780} y={900} rot={-10}><div style={{ background: "#fff", border: `9px solid ${RED}`, borderRadius: 20, padding: "0 26px" }}><BigTxt fs={96}>まだ…</BigTxt></div></Slam>
    </div>);
  }
  // S3 そんな人も多い：3人ぽん＋？
  o = win(t, 5.92, 7.22);
  if (o > 0) {
    el.push(<div key="s3" style={{ opacity: o }}>
      {([[540, 5.94, 470, 0, "fs_people_1"], [235, 6.38, 340, -1, "fs_people_2"], [845, 6.68, 340, 1, "fs_people_3"]] as const).map(([x, at, h, side, n], i) => {
        const k = popK(t, at, 10, 170); if (k <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: x - h * 0.55, top: 1080 - h, width: h * 1.1, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateX(${(1 - k) * side * 200}px) scale(${0.4 + 0.6 * k}) translateY(${Math.sin(t * 3 + i) * 5}px)`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "12%", bottom: 0, borderRadius: "50%", background: "rgba(255,255,255,0.85)", border: `6px solid ${INK}` }} />
          <Pic n={n} h={h * 0.92} style={{ position: "relative" }} />
          <div style={{ position: "absolute", right: 0, top: -30, ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${Math.sin(t * 5 + i) * 10}deg) scale(${popK(t, at + 0.2)})` }}>？</div>
        </div>;
      })}
    </div>);
  }
  // S4 同じ税金を払っていても → 払うだけの人と返礼品までもらう人
  o = win(t, 7.22, 12.32);
  if (o > 0) {
    const LB = 1080, LX = 210, RX = 870, BW = 200, BH = 170;
    const gift = arc(t, 10.66, 0.5, 1150, 300, RX - 20, 800, 220);
    el.push(<div key="s4" style={{ opacity: o }}>
      <Who t={t} at={7.3} x={LX} bottom={LB} h={420} from={-1} seq={[["fs_person_plain", 0]]} />
      <Who t={t} at={7.5} x={RX} bottom={LB} h={420} from={1} seq={[["fs_person_plain", 0], ["fs_person_gift", 11.16]]} />
      {([[LX + 190, 8.32], [RX - 190, 8.44]] as const).map(([x, at], i) => t >= at ? <React.Fragment key={i}>
        <Block3D x={x} bottom={LB} w={BW} h={BH} p={PGY} label="税金" fs={50} tf={`translateY(${dropY(t, at, 420)}px) scale(${1 + squash(t, at + 0.3)}, ${1 - squash(t, at + 0.3)})`} seed={i} />
        <Dust t={t} at={at + 0.3} x={x} y={LB} w={BW} />
      </React.Fragment> : null)}
      <Slam t={t} at={8.74} out={9.5} x={540} y={600} rot={-4}><BigTxt fs={100}>同じ税金</BigTxt></Slam>
      <Pop t={t} at={9.92} x={LX + 90} y={610}><Pill bg={SUB} fs={44}>払うだけ</Pill></Pop>
      {t >= 10.9 ? <div style={{ position: "absolute", left: LX + 190 - 95, top: LB - BH - 190, width: 190, height: 150, border: `6px dashed ${SUB}`, borderRadius: 20, background: "rgba(255,255,255,0.5)", transform: `scale(${popK(t, 10.9, 10, 180)})`, ...K, fontSize: 50, color: SUB, display: "flex", alignItems: "center", justifyContent: "center" }}>なし</div> : null}
      {t >= 10.66 && t < 11.16 ? <div style={{ position: "absolute", left: gift.x - 80, top: gift.y - 80, transform: `rotate(${gift.k * 360}deg)` }}><Pic n="fs_gift_box" h={160} /></div> : null}
      <Sparks t={t} at={11.16} x={RX} y={860} c={YEL} n={12} r={200} />
      <Slam t={t} at={11.14} x={680} y={560} rot={-4}><div style={{ background: "#fff", border: `9px solid ${GRN}`, borderRadius: 22, padding: "2px 28px" }}><BigTxt c={GRN} fs={100}>返礼品</BigTxt></div></Slam>
    </div>);
  }
  // S5 やらないままだと毎年その分損：空の箱が3年分 →「損」
  o = win(t, 12.32, 15.12);
  if (o > 0) {
    const hit = 14.24, blown = ez(t, hit, hit + 0.25, 0, 1);
    el.push(<div key="s5" style={{ opacity: o }}>
      <div style={{ position: "absolute", inset: 0, filter: blown > 0 ? `grayscale(${0.7 * blown}) brightness(${1 - 0.2 * blown})` : undefined }}>
        {([[250, 13.44, "1年目"], [540, 13.74, "2年目"], [830, 14.0, "3年目"]] as const).map(([x, at, lab], i) => { const k = popK(t, at, 10, 180); if (k <= 0) return null;
          return <div key={i} style={{ position: "absolute", left: x - 125, top: 640, width: 250, height: 330, transform: `scale(${0.4 + 0.6 * k}) translateY(${(1 - k) * 80}px)`, opacity: Math.min(1, k * 2) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 80, background: "#fff", border: `6px solid ${INK}`, borderRadius: 18, ...K, fontSize: 50, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{lab}</div>
            <div style={{ position: "absolute", left: 20, right: 20, top: 110, bottom: 0, border: `7px dashed #fff`, borderRadius: 24, background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ opacity: 0.35, filter: "grayscale(1)" }}><Pic n="fs_gift_box" h={150} /></div></div>
          </div>; })}
      </div>
      {t >= hit ? (() => { const q = t - hit, k = interpolate(q, [0, 0.1, 0.18, 0.28], [4, 0.88, 1.08, 1], clamp);
        return <div style={{ position: "absolute", left: 540, top: 780, transform: `translate(-50%,-50%) scale(${k}) rotate(${interpolate(q, [0, 0.12], [-22, -8], clamp)}deg)`, opacity: Math.min(1, q / 0.04) }}>
          <div style={{ ...K, fontSize: 440, color: RED, WebkitTextStroke: `46px #fff`, paintOrder: "stroke fill", lineHeight: 1, filter: `drop-shadow(0 18px 0 ${INK})` }}>損</div></div>; })() : null}
      <Sparks t={t} at={hit + 0.05} x={540} y={780} c={RED} n={18} r={640} />
    </div>);
  }
  // S6 でもやり方は意外と簡単：スマホで笑顔＋✓＋かんたん
  o = win(t, 15.12, 16.82);
  if (o > 0) {
    el.push(<div key="s6" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 540 - 230, top: 1020 - 460, width: 460, height: 460, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: `8px solid ${INK}`, transform: `scale(${popK(t, 15.14, 11, 160)})` }} />
      <Who t={t} at={15.2} x={540} bottom={1030} h={500} seq={[["fs_man_phone_happy", 0]]} />
      <Slam t={t} at={15.84} x={830} y={620} rot={10}><div style={{ width: 170, height: 170, borderRadius: "50%", background: GRN, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 110, color: "#fff" }}>✓</div></Slam>
      <Sparks t={t} at={15.9} x={830} y={620} c={YEL} n={12} r={200} />
      <Slam t={t} at={16.22} x={270} y={760} rot={-8}><div style={{ background: "#fff", border: `9px solid ${GRN}`, borderRadius: 22, padding: "2px 24px" }}><BigTxt c={GRN} fs={90}>かんたん</BigTxt></div></Slam>
    </div>);
  }
  // S7 しくみとやり方を解説します：白いカード2枚
  o = t >= 16.82 && t < TR + 0.5 ? 1 : 0;
  if (o > 0) {
    el.push(<div key="s7">
      {([["しくみ", "fs_city_hall", 17.68, GRN], ["やり方 3つ", "fs_phone_input", 18.08, GOLDD]] as const).map(([lab, ic, at, c], i) => {
        const k = popK(t, at, 10, 170); if (k <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: 130, top: 560 + i * 250, width: 820, height: 200, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: `translateX(${(1 - k) * (i ? 300 : -300)}px) scale(${0.6 + 0.4 * k}) rotate(${i ? 1.5 : -1.5}deg)`, opacity: Math.min(1, k * 2), display: "flex", alignItems: "center", gap: 30, paddingLeft: 30 }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: c, border: `6px solid ${INK}`, ...K, fontSize: 70, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
          <div style={{ ...K, fontSize: 80, color: INK, whiteSpace: "nowrap", flex: 1 }}>{lab}</div>
          <div style={{ marginRight: 30 }}><Pic n={ic} h={150} /></div>
        </div>;
      })}
    </div>);
  }
  const hits: [number, number][] = [[0.02, 10], [0.36, 10], [DAI, 30], [5.32, 10], [8.62, 8], [8.74, 10], [11.14, 12], [14.24, 30], [15.84, 10], [16.22, 10]];
  let sh = 0; hits.forEach(([h, a]) => { const d = t - h; if (d > 0 && d < 0.35) sh += Math.sin(d * 60) * a * (1 - d / 0.35); });
  let si = 0; IB.forEach((b, j) => { if (t >= b[0]) si = j; });
  const pq = t - IB[si][0], punch = si === 0 ? 0 : Math.exp(-pq * 7) * (pq < 0 ? 0 : 1);
  const fl = [[DAI, 0.75], [14.24, 0.6]].reduce((a, [at, m]) => { const q = t - at; return q < 0 || q > 0.25 ? a : Math.max(a, m * (1 - q / 0.25)); }, 0);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${sh}px, ${sh * 0.4}px) scale(${1 + 0.1 * punch}) rotate(${(si % 2 ? 1.5 : -1.5) * punch}deg)`, transformOrigin: "540px 800px" }}>{el}
    {fl > 0 ? <div style={{ position: "absolute", left: -100, top: -100, right: -100, bottom: -100, background: "#fff", opacity: fl }} /> : null}</div>;
};

// ── 冒頭 → 図解：ピッピッ ──
const WH0 = TR - 0.12, WHD = 0.3;
const whip = (t: number) => IO(Math.max(0, Math.min(1, (t - WH0) / WHD)));
const Speed: React.FC<{ t: number }> = ({ t }) => {
  const el: React.ReactNode[] = [];
  [WH0 - 0.3, WH0 - 0.15, WH0, WH0 + 0.13].forEach((at, b) => {
    for (let j = 0; j < 4; j++) {
      const d = t - at - j * 0.025; if (d < 0 || d > 0.2) continue;
      const y = 300 + rnd(b * 9 + j) * 1150, L = 300 + rnd(b * 5 + j + 40) * 500;
      const x = 1180 - (d / 0.2) * (1180 + L + 200);
      el.push(<div key={`${b}${j}`} style={{ position: "absolute", left: x, top: y, width: L, height: 8 + (j % 2) * 6, borderRadius: 8, background: "#fff", boxShadow: `0 0 0 4px ${INK}` }} />);
    }
  });
  const r = t - (WH0 + WHD);
  if (r > 0 && r < 0.45) { const q = eo(r / 0.45); el.push(<div key="ring" style={{ position: "absolute", left: 540 - 520 * q, top: 800 - 520 * q, width: 1040 * q, height: 1040 * q, borderRadius: "50%", border: `${18 * (1 - q) + 2}px solid ${GOLD}`, opacity: 1 - q }} />); }
  return <>{el}</>;
};

const SecCard: React.FC<{ t: number; at: number; tag: string; title: string; band: string; tagBg?: string }> = ({ t, at, tag, title, band, tagBg = RED }) => {
  const k = ez(t, at, at + 0.45, 0, 1);
  if (k <= 0) return null;
  const tk = interpolate(t - at - 0.2, [0, 0.1, 0.18], [1.8, 0.94, 1], clamp);
  const n = Math.max(0, Math.floor((t - at - 0.35) * 15));
  const fl = ez(t, at + 0.3, at + 0.8, 0, 1);
  return <>
    <div style={{ position: "absolute", left: 92, top: 340, width: 896, height: 990, borderRadius: 40, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 16px 0 rgba(46,44,38,0.12), 0 26px 40px rgba(90,70,20,0.14)", transform: `translateY(${(1 - k) * 120}px)`, opacity: k, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 128, background: band, borderBottom: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 128, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.13) 2px, transparent 2.6px)", backgroundSize: "26px 26px" }} />
    </div>
    <div style={{ position: "absolute", left: 112, top: 372, display: "flex", alignItems: "center", gap: 22, transform: `translateY(${(1 - k) * 120}px)`, opacity: k }}>
      {t > at + 0.2 ? <div style={{ position: "relative", background: tagBg, color: "#fff", padding: "8px 24px", ...K, fontSize: 40, transform: `rotate(-5deg) scale(${tk})`, boxShadow: "3px 6px 0 rgba(46,44,38,0.85)", border: `4px solid ${INK}`, borderRadius: 10 }}>
        <div style={{ position: "absolute", left: "50%", top: -16, width: 70, height: 24, marginLeft: -35, background: "rgba(255,255,255,0.7)", transform: "rotate(6deg)" }} />{tag}</div> : null}
      <div style={{ ...K, fontSize: 60, color: INK, whiteSpace: "nowrap" }}>{title.slice(0, n)}</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 420 * fl, width: 840 * fl, top: FLOOR, height: 16, borderRadius: 8, background: "linear-gradient(#D9B27A, #B98C4E)", border: `4px solid ${INK}`, boxSizing: "border-box", opacity: fl > 0 ? 1 : 0 }} />
  </>;
};
const Link: React.FC<{ t: number; at: number; y0: number }> = ({ t, at, y0 }) => {
  const k = ez(t, at, at + 0.5, 0, 1); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 537, top: y0 + 1330, height: (1920 + 340 - 1330) * k, borderLeft: `8px dashed ${GRN}`, opacity: 0.6 }} />;
};
const Draw: React.FC<{ t: number; at: number; d: string; c?: string; w?: number; head?: [number, number, number] }> = ({ t, at, d, c = INK, w = 9, head }) => {
  const k = ez(t, at, at + 0.5, 0, 1, IO); if (k <= 0) return null;
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
    {head && k > 0.95 ? <polygon points="0,-18 30,0 0,18" fill={c} transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} /> : null}
  </svg>;
};
const Tag: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = INK, fs = 32, children }) => (
  <div style={{ background: "#fff", border: `4px solid ${c}`, borderRadius: 12, padding: "0 14px", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", boxShadow: `0 5px 0 ${c}` }}>{children}</div>
);
const Drop: React.FC<{ t: number; at: number; x: number; bottom: number; h: number; n: string; rot?: number }> = ({ t, at, x, bottom, h, n, rot = 0 }) => {
  if (t < at) return null;
  const sq = squash(t, at + 0.3, 0.14);
  return <div style={{ position: "absolute", left: x - h, top: bottom - h, width: h * 2, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateY(${dropY(t, at, 500)}px) scale(${1 + sq}, ${1 - sq}) rotate(${rot}deg)`, transformOrigin: "50% 100%" }}><Pic n={n} h={h} style={{ filter: "drop-shadow(0 8px 6px rgba(90,70,20,0.2))" }} /></div>;
};

// ── しくみ：2000円で返礼品（19.0〜34.2）──
const Point1: React.FC<{ t: number }> = ({ t }) => {
  if (t > T("l15") + 0.8) return null;
  const aO = 1 - ez(t, 24.2, 24.45, 0, 1);
  const bO = t < 24.4 ? 0 : 1 - ez(t, 27.75, 27.98, 0, 1);
  const U = 5.6, BX = 300, TXX = 780, BW = 250;
  const split = ez(t, 25.28, 25.5, 0, 1);
  const cut = ez(t, 27.24, 27.5, 0, 1);
  const taxH = 380 - 290 * cut;
  return <>
    <SecCard t={t} at={TR + 0.05} tag="しくみ" title="2000円で返礼品" band="#CDEBD3" />
    {/* 上限額以内なら 自己負担2000円で返礼品 */}
    <div style={{ opacity: aO }}>
      <Slam t={t} at={20.22} out={23.45} x={540} y={540} rot={-3}><Pill bg={GOLDD} fs={50}>上限額以内なら</Pill></Slam>
      {t >= 22.18 ? <>
        <Block3D x={BX} bottom={FLOOR} w={230} h={120} p={PR} label="2000円" fs={50} tf={`translateY(${dropY(t, 22.18, 420)}px) scale(${1 + squash(t, 22.48)}, ${1 - squash(t, 22.48)})`} />
        <Dust t={t} at={22.48} x={BX} y={FLOOR} w={230} />
      </> : null}
      <Pop t={t} at={22.3} x={BX} y={FLOOR - 170}><Pill bg={RED} fs={40}>自己負担</Pill></Pop>
      <Who t={t} at={21.7} x={770} bottom={FLOOR} h={300} seq={[["fs_city_hall", 0]]} />
      <Pop t={t} at={22.0} x={770} y={FLOOR + 44}><div style={{ ...K, fontSize: 34, color: INK }}>寄附先の自治体</div></Pop>
      {t >= 23.06 ? (() => { const g = arc(t, 23.06, 0.5, 770, 760, BX, 700, 240); const land = t >= 23.56;
        return <div style={{ position: "absolute", left: (land ? BX : g.x) - 90, top: (land ? 700 : g.y) - 90 + (land ? Math.sin((t - 23.56) * 4) * 6 : 0), transform: `rotate(${land ? 0 : g.k * 360}deg) scale(${1 + squash(t, 23.56, 0.1)})` }}><Pic n="fs_gift_box" h={180} /></div>; })() : null}
      <Sparks t={t} at={23.56} x={BX} y={700} c={YEL} n={12} r={180} />
      <Slam t={t} at={23.5} x={560} y={560} rot={4}><BigTxt c={GRN} fs={86}>返礼品</BigTxt></Slam>
    </div>
    {/* 寄附6万円 → 2000円と控除に割れる → 税金が減る */}
    <div style={{ opacity: bO }}>
      {t >= 24.48 ? <>
        <Block3D x={BX} bottom={FLOOR} w={BW} h={split > 0 ? 290 : 360} p={t >= 26.0 ? PK : PG} label={t >= 26.0 ? "控除" : "寄附"} amt={t >= 26.0 ? "5.8万円" : "6万円"} fs={46} tf={`translateY(${dropY(t, 24.48, 460)}px) scale(${1 + squash(t, 24.78) + squash(t, 26.0, 0.08)}, ${1 - squash(t, 24.78) - squash(t, 26.0, 0.08)})`} />
        <Dust t={t} at={24.78} x={BX} y={FLOOR} w={BW} />
      </> : null}
      {split > 0 ? <Block3D x={BX} bottom={FLOOR - 290 - 30 * split} w={BW} h={70} p={PR} label="2000円" fs={44} shadow={false} tf={`rotate(${-4 * split}deg)`} /> : null}
      <Pop t={t} at={25.4} x={BX + 250} y={FLOOR - 340}><Pill bg={RED} fs={34}>自己負担</Pill></Pop>
      {t >= 26.58 ? <>
        <Block3D x={TXX} bottom={FLOOR} w={BW} h={taxH} p={PGY} label="税金" fs={50} tf={`translateY(${dropY(t, 26.58, 420)}px)`} seed={1} />
        <Shatter t={t} at={27.24} x={TXX} bottom={FLOOR - 90} w={BW} h={290} p={PGY} />
      </> : null}
      <Draw t={t} at={26.9} d={`M ${BX + 140} ${FLOOR - 150} Q 540 ${FLOOR - 330} ${TXX - 150} ${FLOOR - 250}`} c={GRN} w={10} head={[TXX - 140, FLOOR - 245, 20]} />
      <Slam t={t} at={27.42} x={TXX} y={FLOOR - 200} rot={-6}><div style={{ background: "#fff", border: `8px solid ${GRN}`, borderRadius: 20, padding: "0 20px" }}><BigTxt c={GRN} fs={70}>控除</BigTxt></div></Slam>
    </div>
    {/* 年収600万円の会社員 → 上限は6〜7万円 */}
    <Who t={t} at={28.0} x={250} bottom={FLOOR} h={420} seq={[["fs_worker_600", 0]]} />
    <Pop t={t} at={28.94} x={250} y={660}><Pill bg={GOLDD} fs={40}>年収600万円</Pill></Pop>
    <Pop t={t} at={30.9} x={285} y={570}><Tag fs={32}>家族構成でも変わる</Tag></Pop>
    {t >= 30.6 ? (() => {
      const k = popK(t, 30.6, 11, 150), top = 560, bot = FLOOR - 20, H = bot - top, yv = (v: number) => bot - (v / 10) * H;
      const fill = ez(t, 31.0, 33.9, 0, 6.5, IO);
      return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, opacity: Math.min(1, k * 2), transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: `700px ${bot}px` }}>
        <div style={{ position: "absolute", left: 640, top: top, width: 120, height: H, background: "#fff", border: `7px solid ${INK}`, borderRadius: 60, overflow: "hidden", boxShadow: `0 10px 0 ${INK}` }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: (fill / 10) * H, background: GRN }} />
        </div>
        {t >= 32.7 ? <div style={{ position: "absolute", left: 610, top: yv(7), width: 180, height: yv(6) - yv(7), background: "rgba(255,212,59,0.55)", border: `6px solid ${RED}`, borderRadius: 10, transform: `scaleX(${ez(t, 32.7, 32.95, 0, 1)})` }} /> : null}
        {([[6, 32.7], [7, 33.42]] as const).map(([v, at]) => <Pop key={v} t={t} at={at} x={880} y={yv(v)}><div style={{ ...K, fontSize: 48, color: RED, WebkitTextStroke: "8px #fff", paintOrder: "stroke fill" }}>{v}万円</div></Pop>)}
        <Pop t={t} at={30.7} x={700} y={bot + 50}><div style={{ ...K, fontSize: 34, color: INK }}>上限</div></Pop>
      </div>;
    })() : null}
    <Slam t={t} at={33.42} x={660} y={522} rot={-4}><BigTxt c={RED} fs={72}>上限6〜7万円</BigTxt></Slam>
  </>;
};

// ── 例えば：6万円分なら（34.2〜45.8）──
const Point2: React.FC<{ t: number }> = ({ t }) => {
  const a = T("l15");
  if (t < a - 0.5 || t > T("l19") + 0.8) return null;
  const cO = 1 - ez(t, 40.25, 40.5, 0, 1);
  const wO = t < 40.4 ? 0 : 1 - ez(t, 42.95, 43.15, 0, 1);
  return <>
    <SecCard t={t} at={a - 0.2} tag="例えば" title="6万円分の寄附なら" band="#FCE3A0" tagBg={GOLDD} />
    <div style={{ opacity: cO }}>
      <Who t={t} at={34.3} x={540} bottom={FLOOR} h={400} seq={[["fs_cart", 0]]} />
      <Drop t={t} at={34.5} x={400} bottom={920} h={190} n="fs_toilet_paper" rot={-4} />
      <Drop t={t} at={36.12} x={660} bottom={920} h={150} n="fs_salmon" rot={5} />
      <Drop t={t} at={37.1} x={410} bottom={760} h={110} n="fs_gyutan" rot={-6} />
      <Drop t={t} at={38.0} x={660} bottom={770} h={120} n="fs_scallop" rot={4} />
      {([[34.8, 250, 860, "96ロール"], [36.42, 830, 860, "鮭 2kg"], [37.4, 240, 700, "牛タン 1kg"], [38.3, 840, 700, "ホタテ 1kg"]] as const).map(([at, x, y, l], i) => <Pop key={i} t={t} at={at} x={x} y={y}><Tag fs={34}>{l}</Tag></Pop>)}
      <Slam t={t} at={39.08} x={540} y={540} rot={-4}><div style={{ background: "#fff", border: `9px solid ${RED}`, borderRadius: 22, padding: "0 26px" }}><BigTxt fs={90}>全部 2000円</BigTxt></div></Slam>
    </div>
    <div style={{ opacity: wO }}>
      <Who t={t} at={40.5} x={540} bottom={980} h={300} seq={[["fs_wallet_saved", 0]]} />
      <Stream t={t} at={41.0} n={12} a={[540, 480]} b={[540, 820]} h={120} gap={0.1} s={56} dur={0.45} />
      <Pop t={t} at={41.2} x={260} y={1060}><Pill bg={GOLDD} fs={40}>食費</Pill></Pop>
      <Pop t={t} at={41.74} x={820} y={1060}><Pill bg={GOLDD} fs={40}>日用品</Pill></Pop>
      <Slam t={t} at={42.52} x={540} y={580} rot={-4}><BigTxt c={GRN} fs={110}>浮く</BigTxt></Slam>
      <Sparks t={t} at={42.56} x={540} y={580} c={YEL} n={14} r={300} />
    </div>
    <Who t={t} at={43.2} x={540} bottom={1040} h={460} seq={[["fs_phone_shopping", 0]]} />
    <Slam t={t} at={45.0} x={540} y={1090} rot={-3}><Pill bg={GRN} fs={50}>ネットで買い物と同じ</Pill></Slam>
  </>;
};

// ── やることは3つ ①② （45.8〜58.2）──
const Point3: React.FC<{ t: number }> = ({ t }) => {
  const a = T("l19");
  if (t < a - 0.5 || t > T("l24") + 0.8) return null;
  const act = t >= 53.16 ? 1 : t >= 47.24 ? 0 : -1;
  const o1 = t < 47.3 ? 0 : 1 - ez(t, 52.95, 53.15, 0, 1);
  const o2 = t < 53.1 ? 0 : 1;
  const yr = arc(t, 50.56, 0.5, 160, 760, 540, 820, 160), fam = arc(t, 51.22, 0.5, 920, 760, 540, 820, 160);
  return <>
    <SecCard t={t} at={a - 0.2} tag="やり方" title="やることは3つ" band="#CDEBD3" />
    {[0, 1, 2].map((i) => { const k = popK(t, 46.48 + i * 0.12, 10, 190); if (k <= 0) return null; const on = act === i;
      return <div key={i} style={{ position: "absolute", left: 300 + i * 240 - 55, top: 540 - 55, width: 110, height: 110, borderRadius: "50%", background: on ? [GRN, GOLDD, RED][i] : act >= 0 ? "#D6CFC0" : [GRN, GOLDD, RED][i], border: `6px solid ${INK}`, ...K, fontSize: 64, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(0.3 + 0.7 * k) * (on ? 1.15 + 0.03 * Math.sin(t * 6) : 1)})`, boxShadow: on ? `0 0 0 10px ${YEL}` : undefined }}>{i + 1}</div>; })}
    <Slam t={t} at={46.66} out={47.2} x={540} y={700} rot={-3}><BigTxt c={RED} fs={96}>3つだけ</BigTxt></Slam>
    <div style={{ opacity: o1 }}>
      <Pop t={t} at={47.88} x={540} y={660}><Pill bg={GRN} fs={46}>上限額を調べる</Pill></Pop>
      <Who t={t} at={49.2} x={540} bottom={FLOOR} h={380} seq={[["fs_phone_input", 0]]} />
      {t >= 50.56 && t < 51.1 ? <div style={{ position: "absolute", left: yr.x, top: yr.y, transform: `translate(-50%,-50%) scale(${1 - 0.5 * yr.k})` }}><Tag fs={38}>年収</Tag></div> : null}
      {t >= 51.22 && t < 51.76 ? <div style={{ position: "absolute", left: fam.x, top: fam.y, transform: `translate(-50%,-50%) scale(${1 - 0.5 * fam.k})` }}><Tag fs={38}>家族構成</Tag></div> : null}
      <Pop t={t} at={50.6} x={220} y={800}><Tag fs={38}>年収</Tag></Pop>
      <Pop t={t} at={51.26} x={860} y={800}><Tag fs={38}>家族構成</Tag></Pop>
      <Slam t={t} at={52.54} x={540} y={900} rot={-3}><div style={{ background: "#fff", border: `7px solid ${GRN}`, borderRadius: 18, padding: "4px 22px", ...K, fontSize: 48, color: GRN, boxShadow: `0 8px 0 ${INK}` }}>上限 ◯万円</div></Slam>
    </div>
    <div style={{ opacity: o2 }}>
      <Pop t={t} at={53.72} x={540} y={660}><Pill bg={GOLDD} fs={46}>返礼品を選んで寄附</Pill></Pop>
      <Who t={t} at={53.3} x={560} bottom={FLOOR} h={380} seq={[["fs_phone_pay", 0]]} />
      <Who t={t} at={56.04} x={240} bottom={FLOOR} h={200} seq={[["fs_gift_box", 0]]} />
      <Draw t={t} at={56.5} d="M 340 1040 L 400 1040" c={GRN} w={10} head={[410, 1040, 0]} />
      <Slam t={t} at={57.36} x={820} y={860} rot={-6}><Pill bg={GRN} fs={46}>支払うだけ</Pill></Slam>
    </div>
  </>;
};

// ── ③申請（58.2〜72.2）──
const Point4: React.FC<{ t: number }> = ({ t }) => {
  const a = T("l24");
  if (t < a - 0.5 || t > CL + 0.3) return null;
  const o1 = 1 - ez(t, 61.85, 62.05, 0, 1);
  const o2 = t < 62.0 ? 0 : 1 - ez(t, 63.6, 63.8, 0, 1);
  return <>
    <SecCard t={t} at={a - 0.2} tag="③" title="申請する" band="#F9CDC3" tagBg={RED} />
    <div style={{ opacity: o1 }}>
      {t >= 59.9 ? <>
        <Block3D x={540} bottom={FLOOR} w={300} h={240} p={PG} label="寄附" fs={60} tf={`translateY(${dropY(t, 59.9, 420)}px) scale(${1 + squash(t, 60.2)}, ${1 - squash(t, 60.2)})`} />
        <Dust t={t} at={60.2} x={540} y={FLOOR} w={300} />
      </> : null}
      <Pop t={t} at={60.4} x={540} y={800}><Pill bg={SUB} fs={40}>寄附しただけ</Pill></Pop>
      <Slam t={t} at={61.32} x={560} y={1000} rot={-8}><div style={{ ...K, fontSize: 260, color: RED, WebkitTextStroke: "16px #fff", paintOrder: "stroke fill", lineHeight: 1 }}>✕</div></Slam>
      <Slam t={t} at={61.48} x={540} y={580} rot={-4}><div style={{ background: "#fff", border: `9px solid ${RED}`, borderRadius: 22, padding: "0 24px" }}><BigTxt fs={80}>控除されない</BigTxt></div></Slam>
    </div>
    <div style={{ opacity: o2 }}>
      <Who t={t} at={62.05} x={540} bottom={FLOOR} h={460} seq={[["fs_man_forget", 0]]} />
      <Slam t={t} at={62.7} x={540} y={560} rot={-4}><BigTxt c={RED} fs={90}>一番忘れやすい</BigTxt></Slam>
    </div>
    {t >= 63.8 ? <div style={{ position: "absolute", left: 537, top: 520, height: 600 * ez(t, 63.8, 64.2, 0, 1), borderLeft: `8px dashed #D6CFC0` }} /> : null}
    <Pop t={t} at={64.0} x={310} y={540}><Pill bg={GRN} fs={44}>会社員</Pill></Pop>
    <Pop t={t} at={64.6} x={310} y={1190}><Tag fs={32}>確定申告なし</Tag></Pop>
    <Who t={t} at={64.3} x={310} bottom={FLOOR} h={360} seq={[["fs_onestop_mail", 0]]} />
    <Slam t={t} at={66.82} x={310} y={660} rot={-4}><div style={{ background: "#fff", border: `7px solid ${GRN}`, borderRadius: 16, padding: "2px 16px", ...K, fontSize: 44, color: GRN, boxShadow: `0 6px 0 ${INK}` }}>ワンストップ特例</div></Slam>
    <Pop t={t} at={68.3} x={780} y={540}><Pill bg={GOLDD} fs={44}>個人事業主</Pill></Pop>
    <Who t={t} at={68.5} x={780} bottom={FLOOR} h={320} seq={[["fs_freelancer_laptop", 0]]} />
    <Slam t={t} at={69.9} x={780} y={660} rot={4}><div style={{ background: "#fff", border: `7px solid ${GOLDD}`, borderRadius: 16, padding: "2px 16px", ...K, fontSize: 48, color: GOLDD, boxShadow: `0 6px 0 ${INK}` }}>確定申告</div></Slam>
    <Slam t={t} at={71.62} x={540} y={930} rot={8}><div style={{ width: 150, height: 150, borderRadius: "50%", background: GRN, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, color: "#fff" }}>OK</div></Slam>
    <Sparks t={t} at={71.66} x={540} y={930} c={YEL} n={12} r={200} />
  </>;
};

// ── カメラ ──
type CK = { at: number; y: number; z: number; fx: number; fy: number; d: number };
const CAM: CK[] = [
  { at: 0, y: S1, z: 1, fx: 540, fy: 900, d: 0.01 },
  { at: 27.3, y: S1, z: 1.06, fx: 700, fy: 900, d: 0.4 },
  { at: 27.9, y: S1, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("l15") - 0.35, y: S2, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: 38.95, y: S2, z: 1.06, fx: 540, fy: 700, d: 0.4 },
  { at: 40.2, y: S2, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("l19") - 0.35, y: S3, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("l24") - 0.35, y: S4, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: 61.2, y: S4, z: 1.06, fx: 540, fy: 800, d: 0.4 },
  { at: 61.9, y: S4, z: 1, fx: 540, fy: 900, d: 0.5 },
];
const camAt = (t: number) => {
  let p = { ...CAM[0] };
  for (let i = 1; i < CAM.length; i++) {
    const c = CAM[i]; if (t < c.at) break;
    const k = EXPO(Math.min(1, (t - c.at) / c.d));
    p = { ...c, y: p.y + (c.y - p.y) * k, z: p.z + (c.z - p.z) * k, fx: p.fx + (c.fx - p.fx) * k, fy: p.fy + (c.fy - p.fy) * k };
  }
  return p;
};
const SHAKES: [number, number][] = [[22.48, 7], [24.78, 9], [26.0, 7], [27.24, 9], [27.42, 10], [33.42, 10], [34.8, 6], [36.42, 6], [37.4, 6], [38.3, 6], [39.08, 12], [42.52, 10], [45.0, 7], [52.54, 7], [57.36, 7], [60.2, 7], [61.32, 12], [62.7, 9], [66.82, 7], [69.9, 7], [71.62, 9]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);
const FLASHES = [27.42, 39.08, 61.32];

const World: React.FC = () => {
  const t = useT();
  if (t < WH0 || t > CL + 0.4) return null;
  const c = camAt(t);
  const sh = shakeAt(t);
  const drift = Math.sin(t * 0.7) * 4;
  const w = whip(t);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w)}px)` }}>
    <Paper bg="#FBF6D8" />
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transformOrigin: "0 0", transform: `translate(${c.fx}px, ${c.fy}px) scale(${c.z * (1 + 0.006 * Math.sin(t * 0.5))}) translate(${-c.fx + sh}px, ${-c.fy - c.y + drift + sh * 0.4}px)` }}>
      <Link t={t} at={T("l15") - 0.45} y0={S1} />
      <Link t={t} at={T("l19") - 0.45} y0={S2} />
      <Link t={t} at={T("l24") - 0.45} y0={S3} />
      <div style={{ position: "absolute", left: 0, top: S1, width: W, height: 1920 }}><Point1 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S2, width: W, height: 1920 }}><Point2 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S3, width: W, height: 1920 }}><Point3 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S4, width: W, height: 1920 }}><Point4 t={t} /></div>
    </div>
  </div>;
};

const Note: React.FC<{ t: number; at: number; out: number; children: React.ReactNode }> = ({ t, at, out, children }) => {
  const o = interpolate(t, [at, at + 0.3, out - 0.3, out], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, width: 920, top: 258, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ background: "rgba(255,255,255,0.95)", border: `3px solid ${INK}`, borderRadius: 14, padding: "4px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 31, color: INK, lineHeight: 1.3, textAlign: "center" }}>{children}</div>
  </div>;
};
const NOTES8: [number, number, string][] = [
  [21.6, 24.4, "※上限額を超えた分は自己負担がふえます"],
  [24.5, 27.9, "※控除は所得税と住民税から（6万円は例）"],
  [30.52, 34.2, "※総務省の目安（給与収入600万円・ほかの控除なし）"],
  [34.5, 40.3, "※返礼品と必要な寄附額は自治体・品によって違います（例）"],
  [49.16, 53.1, "※上限額は医療費・住宅ローン等の控除でも変わります"],
  [55.8, 58.1, "※その年の分は1月1日〜12月31日の寄附が対象"],
  [65.96, 68.4, "※ワンストップ特例：寄附先5自治体まで・翌年1月10日必着"],
  [68.46, 72.1, "※医療費控除などで確定申告する人は確定申告で手続き"],
];
const Notes: React.FC = () => { const t = useT(); return <>{NOTES8.map(([a, b, s], i) => <Note key={i} t={t} at={a} out={b}>{s}</Note>)}</>; };
const Flash: React.FC = () => {
  const t = useT();
  const o = FLASHES.reduce((a, at) => { const q = t - at; return q < 0 || q > 0.3 ? a : Math.max(a, interpolate(q, [0, 0.05, 0.3], [0, 0.55, 0], clamp)); }, 0);
  return o > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFF8E0", opacity: o }} /> : null;
};
const capO = (t: number) => interpolate(t, [TR, TR + 0.25], [0, 1], clamp) * interpolate(t, [FOL - 0.15, FOL + 0.05], [1, 0], clamp);
const CapBox: React.FC = () => { const t = useT(); const o = capO(t); return o > 0 ? <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)", opacity: o }} /> : null; };

const sf = (file: string, t: number, volume = 0.13) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  { file: "user/u11", at: 0, volume: 0.15 },
  ...[
    sf("u03s", 0.02, 0.12), sf("u03s", 0.36, 0.12), sf("u02s", 0.7, 0.1), ...Array.from({ length: 5 }, (_, k) => sf("u06", DAI + 0.05 + k * 0.07, 0.05)), sf("u04", DAI, 0.18),
    sf("u05s", 2.08, 0.1), sf("u02s", 2.98, 0.1),
    sf("u05s", 4.14, 0.1), sf("u02s", 4.82, 0.09), sf("u02s", 5.04, 0.09), sf("u02s", 5.18, 0.09), sf("u03s", 5.32, 0.13),
    sf("u02s", 5.94, 0.1), sf("u02s", 6.38, 0.1), sf("u02s", 6.68, 0.1),
    sf("u05s", 7.22, 0.1), sf("u02s", 7.3, 0.09), sf("u02s", 7.5, 0.09), sf("u03s", 8.62, 0.12), sf("u03s", 8.74, 0.12), sf("u02s", 9.92, 0.1),
    sf("u05s", 10.66, 0.1), sf("u02s", 10.9, 0.09), sf("u08", 11.14, 0.12),
    sf("u05s", 12.32, 0.1), sf("u02s", 13.44, 0.1), sf("u02s", 13.74, 0.1), sf("u02s", 14.0, 0.1), sf("u04", 14.24, 0.16),
    sf("u05s", 15.12, 0.1), sf("u08", 15.84, 0.12), sf("u03s", 16.22, 0.12),
    sf("u02s", 17.68, 0.1), sf("u02s", 18.08, 0.1),
    sf("u05s", WH0 - 0.3, 0.12), sf("u03", WH0 + WHD, 0.11),
    sf("u03s", 20.22, 0.12), sf("u02s", 21.7, 0.1), sf("u03s", 22.48, 0.13), sf("u05s", 23.06, 0.1), sf("u08", 23.56, 0.11),
    sf("u03s", 24.78, 0.13), sf("u02s", 25.28, 0.1), sf("u02s", 26.0, 0.1), sf("u03s", 26.88, 0.12), sf("u05s", 26.9, 0.08), sf("u03", 27.24, 0.14),
    sf("u02s", 28.0, 0.1), sf("u02s", 28.94, 0.1), sf("u02s", 30.9, 0.09), sf("u02s", 30.6, 0.1), sf("u02s", 32.7, 0.1), sf("u02s", 33.42, 0.1), sf("u03s", 33.42, 0.13),
    sf("u05s", T("l15") - 0.35, 0.12), sf("u02s", 34.3, 0.1), sf("u03s", 34.8, 0.11), sf("u03s", 36.42, 0.11), sf("u03s", 37.4, 0.11), sf("u03s", 38.3, 0.11), sf("u03", 39.08, 0.15),
    sf("u02s", 40.5, 0.1), ...Array.from({ length: 8 }, (_, k) => sf("u06", 41.3 + k * 0.1, 0.05)), sf("u02s", 41.2, 0.09), sf("u02s", 41.74, 0.09), sf("u08", 42.52, 0.12),
    sf("u02s", 43.2, 0.1), sf("u03s", 45.0, 0.12),
    sf("u05s", T("l19") - 0.35, 0.12), sf("u02s", 46.48, 0.09), sf("u02s", 46.6, 0.09), sf("u02s", 46.72, 0.09), sf("u03s", 46.66, 0.12),
    sf("u02s", 47.88, 0.1), sf("u02s", 49.2, 0.1), sf("u05s", 50.56, 0.09), sf("u05s", 51.22, 0.09), sf("u08", 52.54, 0.11),
    sf("u02s", 53.3, 0.1), sf("u02s", 53.72, 0.1), sf("u02s", 56.04, 0.1), sf("u03s", 57.36, 0.12),
    sf("u05s", T("l24") - 0.35, 0.12), sf("u03s", 60.2, 0.13), sf("u02s", 60.4, 0.1), sf("u03", 61.32, 0.16), sf("u03s", 61.48, 0.12),
    sf("u02s", 62.05, 0.1), sf("u03s", 62.7, 0.13), sf("u05s", 63.8, 0.09), sf("u02s", 64.0, 0.1), sf("u02s", 64.3, 0.1), sf("u03s", 66.82, 0.12),
    sf("u02s", 68.3, 0.1), sf("u02s", 68.5, 0.1), sf("u03s", 69.9, 0.12), sf("u08", 71.62, 0.12),
    sf("u05s", CL, 0.1), sf("u02s", 72.5, 0.08), sf("u02s", 73.72, 0.08), sf("u05s", FOL, 0.1), sf("u04", 77.52, 0.14),
  ].filter((x) => x.at >= 1),
];

export const FurusatoReel8: React.FC = () => {
  const t = useT();
  const amp = useAmp();
  return <AbsoluteFill style={{ backgroundColor: "#FFD43B", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("furusato-narration.wav")} />
    <SfxTrack cues={CUES()} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * whip(t)}px)` }}>
      <IntroBg t={t} />
      <Intro t={t} />
      <Cap t={t} />
    </div> : null}
    <Taichi t={t} amp={amp} />
    <World />
    <Closing t={t} />
    <Speed t={t} />
    <Flash />
    <Notes />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)", opacity: capO(t) }}><TypeCap subs={SUBS} end={FR8_END} from={TR} top={1372} /></div>
  </AbsoluteFill>;
};
