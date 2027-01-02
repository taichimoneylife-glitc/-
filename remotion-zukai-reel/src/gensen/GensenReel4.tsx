import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, EXPO, spr, rnd, Coin, Burst, TypeCap, Paper, buildTiming } from "../moshi/reelKit";
import { LINES, VOICE, Closing, FOL, Crop, KISO, ROW2, HAIG, FUYO, U16, SEIHO, R, Form, Cam, HL } from "./GensenReel";
import { A2 } from "../components/kit2";
import { GenSlot } from "../MileLifePlan";
import { Board as MapBoard, Panel, Stop, Stepper } from "../components/board";
import { At, Arrow, SER } from "../components/zukaiKit";
import { Camera, CamKey } from "../components/cam";
import { HandCircle } from "../components/marke";
import { BHead, BTag, BPill, BStamp, BBig, BBurst, BAlarm, BDarkSlam, BGap, BFlip, bswoop } from "../BondReel2";

// ════════════════════════════════════════════════════════════════════
//  2026年の源泉徴収票 v4（1/2）＝冒頭はv3のまま／図解は教育資金×債券（BondReel2）の作りで組み直し
//  設計：assets/gensen_blueprint.md ／ 画像：assets/image_brief_gensen.md（gs_ で始まる画像はこのリール専用）
//  冒頭 0〜20.2秒：全身たいちが口パクで話す＋黄緑の動く柄＋真ん中に大きな絵＋画面いっぱいの字
//  20.2秒〜：ピッピッ → 白いカード4枚（ポイント札）＋立体の積み木＋重さのある動き＋寄り
// ════════════════════════════════════════════════════════════════════
const { T, SUBS } = buildTiming(LINES, VOICE, 74.95, 8, 0.3);
export const GS4_END = 75.35;
export const GS4_FRAMES = Math.ceil(GS4_END * 30);
const TR = 20.22;
const n2o = (t: number) => t;
const o2n = (t: number) => t;
const useT = () => useCurrentFrame() / 30;
const FW = 1671, FH = 2448;

const W = 1080;
const S1 = 0, S2 = 1920, S3 = 3840, S4 = 5760;
const FLOOR = 1140;

// ── 小道具 ──
const IO = Easing.inOut(Easing.cubic);
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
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
  [0, "sun", "#1E8C4E", "#2FA65A", "iris"], [2.3, "coins", "#FFD43B", "#F2BC1B", "slash"], [4.36, "stripe", "#2FA65A", "#45B866", "up"],
  [5.5, "grid", "#FFE14D", "#F5C518", "iris"], [8.18, "rings", "#22995A", "#3DB872", "slash"], [9.64, "dots", "#FFD43B", "#FFE98A", "up"],
  [13.52, "wave", "#8BCB3A", "#A3DA55", "iris"], [15.12, "sun", "#FFC20E", "#FFDD55", "slash"], [16.88, "check", "#2FA65A", "#45B866", "up"],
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
  [2.3, [["税金を", 2.3], ["*払い過ぎて*", 2.98], ["いるかも", 3.56]]],
  [4.14, [["しれないから", 4.14], ["*ここだけは*", 4.36]], 74],
  [4.92, [["*確認*して", 4.92]], 84],
  [5.5, [["源泉徴収票って", 5.5], ["もらっても", 6.74]], 72],
  [7.28, [["*見ないで*", 7.28], ["しまってる", 7.66]]],
  [8.18, [["そんな人も", 8.18], ["*多い*と思います", 8.86]]],
  [9.64, [["しかも", 9.64], ["*2026年*は", 10.14]], 84],
  [11.38, [["税金のルールが", 11.38], ["*大きく変わった*", 12.3]], 70],
  [13.52, [["気づかないまま", 13.52], ["*損*してることも", 14.28]], 72],
  [15.12, [["でも 見るところは", 15.12], ["*3つだけ*", 16.04]], 72],
  [16.88, [["源泉徴収票を", 16.88], ["手元に置いて", 18.12]], 72],
  [18.8, [["*一緒に確認*", 18.8], ["していきましょう", 19.56]], 72],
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
  [0.0, "point_viewer", 0], [2.3, "explain_both", 0], [2.98, "jaw_drop", 0], [4.36, "one_finger", 0], [5.5, "scratch_head", 0],
  [8.18, "open_arms", 0], [9.64, "point_upright", 0], [13.52, "head_hold", 0], [15.12, "three_fingers", 0], [16.88, "present", 0], [19.46, "thumbs_up", 0],
];
const useAmp = () => {
  const f = useCurrentFrame();
  const ad = useAudioData(staticFile("gensen-narration.wav"));
  if (!ad) return 0;
  const v = visualizeAudio({ fps: 30, frame: f, audioData: ad, numberOfSamples: 16 });
  return Math.min(1, (v.reduce((x, y) => x + y, 0) / v.length) * 6);
};
const Taichi: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  if (t > TR + 0.4) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want, dx] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const talkOK = GEN_AVAILABLE.has("taichi_full_talk_closed") && next - at0 > 2.0 && t > at0 + 1.3 && want !== "head_hold" && want !== "thumbs_up";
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
const win = (t: number, a: number, b: number) => (t < a || t >= b ? 0 : interpolate(t, [b - 0.1, b], [1, 0], clamp));
// 本物の源泉徴収票（国税庁 令和8年分）
const FormPic: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => (
  <div style={{ width: w, height: (w * FH) / FW, background: "#fff", border: `6px solid ${INK}`, borderRadius: 12, boxShadow: `0 10px 0 ${INK}`, overflow: "hidden", ...style }}>
    <Img src={staticFile("gensen/form_r8.png")} style={{ width: "100%", display: "block" }} /></div>
);
const Drawer: React.FC<{ open: number; sq?: number }> = ({ open, sq = 0 }) => (
  <div style={{ position: "relative", width: 360, height: 300, transform: `scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", inset: 0, background: "#C89B6A", border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `0 10px 0 ${INK}` }} />
    <div style={{ position: "absolute", left: 26, top: 40, width: 308, height: 100, background: "#DDB483", border: `6px solid ${INK}`, borderRadius: 12, boxSizing: "border-box", transform: `translateY(${open * 70}px) scale(${1 + open * 0.06})` }}><div style={{ position: "absolute", left: 118, top: 36, width: 60, height: 16, borderRadius: 8, background: INK }} /></div>
    <div style={{ position: "absolute", left: 26, top: 170, width: 308, height: 100, background: "#DDB483", border: `6px solid ${INK}`, borderRadius: 12, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 118, top: 36, width: 60, height: 16, borderRadius: 8, background: INK }} /></div>
  </div>
);
const Shell: React.FC<{ k: number; x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode }> = ({ k, x, y, w, h, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: `scale(${0.5 + 0.5 * k}) rotate(${rot}deg)`, opacity: Math.min(1, k * 2), overflow: "hidden" }}>{children}</div>
);

const Intro: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.5) return null;
  const el: React.ReactNode[] = [];
  // S0 緑の黒板に「2026年の／源泉徴収票」を打ち込む＋受け取る会社員
  let o = win(t, 0, 2.3);
  if (o > 0) {
    const s = popK(t, 0.0, 9, 200);
    const word = (txt: string, at: number, y: number, fs: number, c: string, rot: number) => {
      if (t < at) return null;
      const q = t - at, sc = interpolate(q, [0, 0.09, 0.16, 0.24], [3.2, 0.9, 1.06, 1], clamp);
      return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${sc}) rotate(${rot}deg)`, opacity: Math.min(1, q / 0.05), ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.12)}px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: `0 ${fs * 0.07}px 0 ${INK}` }}>{txt}</div>;
    };
    el.push(<div key="s0" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 100, top: 430, width: 880, height: 560, background: "#1F6B45", border: `16px solid #B98C4E`, outline: `6px solid ${INK}`, borderRadius: 28, boxShadow: `0 16px 0 ${INK}`, transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 3px)", backgroundSize: "30px 30px" }} />
      {word("2026年の", 0.02, 590, 150, YEL, -4)}
      {word("源泉徴収票", 1.2, 800, 150, "#fff", 2)}
      <Burst at={0.1} x={540} y={600} c={YEL} n={16} r={420} />
      <Burst at={1.25} x={540} y={820} c={YEL} n={14} r={420} seed={3} />
      <div style={{ position: "absolute", left: 230 - 160, top: 1345 - 300, width: 320, height: 300, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${popK(t, 1.5, 9, 180)}) rotate(${Math.sin(t * 3) * 3}deg)`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_receive" h={280} /></div>
    </div>);
  }
  // S1 税金を払い過ぎているかも → 「払い過ぎ」画面いっぱい → ここだけは確認（書式に3つの輪）
  o = win(t, 2.3, 5.5);
  if (o > 0) {
    const s = popK(t, 2.32, 11, 160);
    const hit = 2.98, blown = ez(t, hit, hit + 0.25, 0, 1) * (1 - ez(t, 4.2, 4.4, 0, 1));
    const FX = 330, FY = 450, FWd = 420, sc = FWd / FW;
    const cell = (r: R) => ({ x: FX + 6 + ((r[0] + r[2]) / 2) * sc, y: FY + 6 + ((r[1] + r[3]) / 2) * sc });
    const big = t >= hit && t < 4.4;
    el.push(<div key="s1" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `scale(${(0.5 + 0.5 * s) * (1 - 0.1 * blown)}) rotate(${(1 - s) * 8 - 3 * blown}deg)`, transformOrigin: "540px 760px", filter: blown > 0 ? `brightness(${1 - 0.25 * blown})` : undefined }}>
        <div style={{ position: "absolute", left: FX, top: FY, transform: `rotate(-2deg) scale(${1 + squash(t, hit, 0.06)})` }}><FormPic w={FWd} /></div>
        {([[cell(KISO), 4.45], [cell(FUYO), 4.6], [cell(SEIHO), 4.75]] as const).map(([p, at], i) => <Ring key={i} t={t} at={at} x={p.x} y={p.y} r={30} />)}
      </div>
      <Stream t={t} at={2.6} n={10} a={[540, 760]} b={[860, 1160]} h={260} gap={0.05} s={58} dur={0.5} />
      {big ? (() => {
        const q = t - hit, k = interpolate(q, [0, 0.1, 0.18, 0.28], [4, 0.88, 1.08, 1], clamp) * (1 + 0.025 * Math.sin(q * 14));
        return <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,-50%) scale(${k}) rotate(${interpolate(q, [0, 0.12], [-20, -6], clamp)}deg)`, opacity: Math.min(1, q / 0.04) * (1 - ez(t, 4.15, 4.35, 0, 1)) }}>
          <div style={{ ...K, fontSize: 230, color: RED, WebkitTextStroke: `30px #fff`, paintOrder: "stroke fill", lineHeight: 1, whiteSpace: "nowrap", filter: `drop-shadow(0 16px 0 ${INK})` }}>払い過ぎ</div></div>;
      })() : null}
      <Sparks t={t} at={hit + 0.05} x={540} y={800} c={RED} n={18} r={700} />
      <Sparks t={t} at={hit + 0.12} x={540} y={800} c="#fff" n={12} r={520} />
      {Array.from({ length: 16 }, (_, i) => { const q = t - hit - 0.05; if (q < 0 || q > 0.8) return null; const a = (i / 16) * Math.PI * 2 + 0.2, v = 900 + rnd(i) * 500;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * q - 30, top: 800 + Math.sin(a) * v * q + 900 * q * q - 30, opacity: 1 - q / 0.8 }}><Coin s={60} spin={q * 20 + i} /></div>; })}
      <Slam t={t} at={4.92} x={540} y={1010} rot={-5}><div style={{ background: "#fff", border: `9px solid ${GRN}`, borderRadius: 22, padding: "2px 28px" }}><BigTxt c={GRN} fs={100}>ここだけ確認</BigTxt></div></Slam>
    </div>);
  }
  // S2 もらっても見ないでしまってる：会社員 → 書類が引き出しへ → バタン
  o = win(t, 5.5, 8.18);
  if (o > 0) {
    const s = popK(t, 5.52, 11, 150);
    const fly = arc(t, 7.3, 0.45, 210, 720, 560, 920, 240);
    const open = ez(t, 6.9, 7.2, 0, 1) * (1 - ez(t, 7.78, 7.9, 0, 1, Easing.in(Easing.quad)));
    el.push(<div key="s2" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 540 - 260, top: 1080 - 480, width: 520, height: 480, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${(0.5 + 0.5 * s) * (1 + squash(t, 7.8, 0.06) + 0 * open)}, ${(0.5 + 0.5 * s) * (1 - squash(t, 7.8, 0.06))})`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_drawer" h={480} /></div>
      <Dust t={t} at={7.8} x={600} y={1080} w={340} />
      {t < 7.76 ? <div style={{ position: "absolute", left: t < 7.3 ? 210 : fly.x, top: t < 7.3 ? 720 : fly.y, transform: `translate(-50%,-50%) rotate(${-10 + fly.k * 380}deg) scale(${(t < 7.3 ? popK(t, 6.0) : 1) * (1 - 0.5 * fly.k)})` }}><FormPic w={130} /></div> : null}
      <Slam t={t} at={7.3} x={770} y={540} rot={-8}><div style={{ background: "#fff", border: `9px solid ${RED}`, borderRadius: 20, padding: "0 26px" }}><BigTxt fs={96}>見ないで</BigTxt></div></Slam>
    </div>);
  }
  // S3 そんな人も多い：首をかしげる人が3人
  o = win(t, 8.18, 9.64);
  if (o > 0) {
    el.push(<div key="s3" style={{ opacity: o }}>
      {([[540, 8.2, 470, 0, "gs_people_shrug_1"], [235, 8.5, 340, -1, "gs_people_shrug_2"], [845, 8.86, 340, 1, "gs_people_shrug_3"]] as const).map(([x, at, h, side, n], i) => {
        const k = popK(t, at, 10, 170); if (k <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: x - h * 0.55, top: 1080 - h, width: h * 1.1, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateX(${(1 - k) * side * 200}px) scale(${0.4 + 0.6 * k}) translateY(${Math.sin(t * 3 + i) * 5}px)`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "12%", bottom: 0, borderRadius: "50%", background: "rgba(255,255,255,0.85)", border: `6px solid ${INK}` }} />
          <Pic n={n} h={h * 0.92} style={{ position: "relative" }} />
          <div style={{ position: "absolute", right: 0, top: -30, ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${Math.sin(t * 5 + i) * 10}deg) scale(${popK(t, at + 0.2)})` }}>？</div>
        </div>;
      })}
    </div>);
  }
  // S4 しかも2026年は → カレンダーがめくれる → 積み木2つが落ちて↑ → 大きく変わった
  o = win(t, 9.64, 13.52);
  if (o > 0) {
    const s = popK(t, 9.66, 11, 160);
    const flip = ez(t, 10.14, 10.4, 0, 1, IO);
    const up = ez(t, 11.6, 12.0, 0, 1);
    const yr = flip < 0.5 ? "2025" : "2026";
    const blkB = 1080;
    el.push(<div key="s4" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 540, top: 700 - 125 * up, transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * s) * (1 - 0.58 * up)})` }}>
        <div style={{ width: 560, height: 460, background: "#fff", border: `8px solid ${INK}`, borderRadius: 30, boxShadow: `0 14px 0 ${INK}`, overflow: "hidden", transform: `scaleY(${Math.abs(1 - 2 * flip) * 0.9 + 0.1})` }}>
          <div style={{ height: 110, background: flip < 0.5 ? "#A8A294" : GRN, borderBottom: `7px solid ${INK}`, ...K, fontSize: 60, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>税金のルール</div>
          <div style={{ ...K, fontSize: 200, color: flip < 0.5 ? "#A8A294" : INK, textAlign: "center", lineHeight: "330px" }}>{yr}</div>
        </div>
      </div>
      <Sparks t={t} at={10.4} x={540} y={700} c={YEL} n={14} r={420} />
      {([[300, 12.3, PG, "基礎控除"], [780, 12.72, PK, "生命保険料控除"]] as const).map(([x, at, p, lab], i) => t >= at ? <React.Fragment key={i}>
        <Block3D x={x} bottom={blkB} w={i ? 380 : 300} h={150} p={p} label={lab} fs={44} tf={`translateY(${dropY(t, at, 380)}px) scale(${1 + squash(t, at + 0.3)}, ${1 - squash(t, at + 0.3)})`} seed={i} />
        <Dust t={t} at={at + 0.3} x={x} y={blkB} w={i ? 380 : 300} />
        {t > at + 0.35 ? <div style={{ position: "absolute", left: x + 10, top: blkB - 195 - (t - at - 0.35) * 20, transform: `translate(-50%,-50%) scale(${spr(F(t), at + 0.35, 8, 220)})`, ...K, fontSize: 90, color: RED, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>↑</div> : null}
      </React.Fragment> : null)}
      <Slam t={t} at={13.06} x={540} y={735} rot={-4}><BigTxt fs={92}>大きく変わった</BigTxt></Slam>
    </div>);
  }
  // S5 気づかないまま → 小銭がこぼれる会社員 → 「損」画面いっぱい
  o = win(t, 13.52, 15.12);
  if (o > 0) {
    const hit = 14.28;
    const walk = ez(t, 13.52, 14.2, 0, 1, Easing.out(Easing.quad));
    const x = 180 + 700 * walk;
    const blown = ez(t, hit, hit + 0.25, 0, 1);
    el.push(<div key="s5" style={{ opacity: o }}>
      <div style={{ position: "absolute", inset: 0, filter: blown > 0 ? `grayscale(${0.7 * blown}) brightness(${1 - 0.2 * blown})` : undefined }}>
        <div style={{ position: "absolute", left: x - 220, top: 1080 - 440, width: 440, height: 440, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateY(${Math.abs(Math.sin(t * 9)) * -14 * (1 - walk)}px)`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_unaware" h={380} /></div>
        {Array.from({ length: 9 }, (_, i) => { const at = 13.6 + i * 0.09; const q = t - at; if (q < 0) return null; const x0 = 180 + 700 * ez(at, 13.52, 14.2, 0, 1, Easing.out(Easing.quad)) - 60;
          const y = Math.min(1070, 900 + 1400 * q * q); return <div key={i} style={{ position: "absolute", left: x0 - 80 * q - 26, top: y - 26 }}><Coin s={48} spin={q * 18 + i} /></div>; })}
      </div>
      {t >= hit ? (() => { const q = t - hit, k = interpolate(q, [0, 0.1, 0.18, 0.28], [4, 0.88, 1.08, 1], clamp);
        return <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%,-50%) scale(${k}) rotate(${interpolate(q, [0, 0.12], [-22, -8], clamp)}deg)`, opacity: Math.min(1, q / 0.04) }}>
          <div style={{ ...K, fontSize: 440, color: RED, WebkitTextStroke: `46px #fff`, paintOrder: "stroke fill", lineHeight: 1, filter: `drop-shadow(0 18px 0 ${INK})` }}>損</div></div>; })() : null}
      <Sparks t={t} at={hit + 0.05} x={540} y={760} c={RED} n={18} r={640} />
    </div>);
  }
  // S6 見るところは3つだけ：白いカード3枚（はじめは？ → 中身にめくれる）
  o = win(t, 15.12, 16.88);
  if (o > 0) {
    const cards: [string, string, string, number][] = [["1", "基礎控除の額", "gs_icon_base", GRN], ["2", "配偶者と扶養の欄", "gs_icon_family", GOLDD], ["3", "生命保険料の控除額", "gs_icon_insurance", RED]].map(([n, l, ic, c], i) => [n as string, l as string, ic as string, i] as [string, string, string, number]);
    const cols = [GRN, GOLDD, RED];
    el.push(<div key="s6">
      {cards.map(([n, lab, ic, i]) => {
        const k = popK(t, 15.3 + i * 0.12, 10, 170); if (k <= 0) return null;
        const rev = ez(t, 16.04 + i * 0.14, 16.2 + i * 0.14, 0, 1, IO);
        const y = 540 + i * 200;
        return <div key={i} style={{ position: "absolute", left: 110, top: y - 85, width: 860, height: 170, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: `translateX(${(1 - k) * (i % 2 ? 300 : -300)}px) scale(${0.6 + 0.4 * k}) rotate(${i % 2 ? 1.5 : -1.5}deg) scaleY(${Math.abs(1 - 2 * rev) * 0.9 + 0.1})`, opacity: Math.min(1, k * 2), display: "flex", alignItems: "center", gap: 26, paddingLeft: 26, overflow: "hidden" }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: cols[i], border: `6px solid ${INK}`, ...K, fontSize: 70, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
          {rev < 0.5 ? <div style={{ ...K, fontSize: 80, color: "#C9C2B2" }}>？？？</div> : <>
            <div style={{ ...K, fontSize: 56, color: INK, whiteSpace: "nowrap", flex: 1 }}>{lab}</div>
            <div style={{ marginRight: 20 }}><Pic n={ic} h={130} /></div></>}
        </div>;
      })}
      <Slam t={t} at={16.44} x={810} y={1065} rot={-6}><div style={{ background: RED, border: `6px solid ${INK}`, borderRadius: 20, padding: "2px 26px", ...K, fontSize: 64, color: "#fff", boxShadow: `0 8px 0 ${INK}` }}>3つだけ</div></Slam>
    </div>);
  }
  // S7 手元に置いて → 机に本物の書式 → 一緒に確認 ✓
  o = t >= 16.88 && t < TR + 0.5 ? 1 : 0;
  if (o > 0) {
    const s = popK(t, 16.9, 11, 150);
    const land = arc(t, 17.9, 0.5, 1100, 300, 560, 740, 160);
    const shine = ez(t, 18.8, 19.4, 0, 1);
    el.push(<div key="s7">
      <div style={{ position: "absolute", left: 540 - 330, top: 760 - 330, width: 660, height: 660, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.5 + 0.5 * s})` }}><Pic n="gs_desk_form" h={640} /></div>
      {t >= 17.9 ? <div style={{ position: "absolute", left: land.x, top: land.y, transform: `translate(-50%,-50%) rotate(${(1 - land.k) * 40 - 6}deg) scale(${1 + squash(t, 18.4, 0.08)})` }}>
        <div style={{ position: "relative", overflow: "hidden", borderRadius: 12 }}><FormPic w={300} />
          {shine > 0 && shine < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, width: 110, left: `${-30 + shine * 140}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,240,170,0.95), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} /> : null}</div></div> : null}
      <Dust t={t} at={18.4} x={560} y={960} w={300} />
      <Slam t={t} at={19.46} x={820} y={560} rot={10}><div style={{ width: 170, height: 170, borderRadius: "50%", background: GRN, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 110, color: "#fff" }}>✓</div></Slam>
      <Sparks t={t} at={19.5} x={820} y={560} c={YEL} n={12} r={200} />
    </div>);
  }
  const hits: [number, number][] = [[0.02, 10], [1.2, 10], [2.98, 30], [4.92, 10], [7.3, 10], [7.9, 14], [10.4, 8], [12.6, 8], [13.0, 8], [12.86, 10], [14.28, 30], [16.44, 10], [19.46, 10]];
  let sh = 0; hits.forEach(([h, a]) => { const d = t - h; if (d > 0 && d < 0.35) sh += Math.sin(d * 60) * a * (1 - d / 0.35); });
  let si = 0; IB.forEach((b, j) => { if (t >= b[0]) si = j; });
  const pq = t - IB[si][0], punch = si === 0 ? 0 : Math.exp(-pq * 7) * (pq < 0 ? 0 : 1);
  const fl = [[2.98, 0.75], [14.28, 0.6], [12.86, 0.3]].reduce((a, [at, m]) => { const q = t - at; return q < 0 || q > 0.25 ? a : Math.max(a, m * (1 - q / 0.25)); }, 0);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${sh}px, ${sh * 0.4}px) scale(${1 + 0.1 * punch}) rotate(${(si % 2 ? 1.5 : -1.5) * punch}deg)`, transformOrigin: "540px 800px" }}>{el}
    {fl > 0 ? <div style={{ position: "absolute", left: -100, top: -100, right: -100, bottom: -100, background: "#fff", opacity: fl }} /> : null}</div>;
};

// ══════════ 図解（20.2〜）＝教育資金×債券（BondReel2）の作り ══════════
//  1枚の地図（ページ7枚）をカメラが渡る／付箋の見出し＋打ち込まれる題／場面ごとに中身に合った見せ方
//  ①本物の票に寄る＋2本の柱 ②早見表 ③票の行に寄る＋チェックリスト ④夫婦2枚＋暗転 ⑤票に寄る＋横のメーター ⑥3つを見比べる ⑦流れ図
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
  return <>{el}</>;
};
const BINK = A2.ink, BG4 = "#2E9E6B";
const Img4: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
// 注（30px以上）
const Foot4: React.FC<{ at: number; y?: number; until?: number; children: React.ReactNode }> = ({ at, y = 1240, until = 999, children }) => (
  <At at={at} until={until} x={60} y={y} mode="rise"><div style={{ maxWidth: 960, display: "inline-block", background: "#FFF8E3", border: "3px solid #E8D9A8", borderRadius: 14, padding: "4px 16px", fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.35, color: SUB }}>{children}</div></At>
);
// 本物の票をのぞく窓（カメラが票の上を動く）
const FormWin: React.FC<{ at: number; y: number; h: number; cams: Cam[]; hls: HL[]; until?: number; dimOut?: R; dimAt?: number }> = ({ at, y, h, cams, hls, until = 999, dimOut, dimAt }) => {
  const f = useCurrentFrame(); const t = f / 30;
  if (t < at || t > until + 0.3) return null;
  const k = interpolate(f - F(at), [0, 4, 8], [0.6, 1.04, 1], clamp), o = interpolate(f - F(at), [0, 3], [0, 1], clamp) * (1 - interpolate(t, [until, until + 0.25], [0, 1], clamp));
  return <div style={{ position: "absolute", left: 60, top: y, width: 960, height: h, overflow: "hidden", borderRadius: 28, border: `6px solid ${BINK}`, background: "#EDE8DA", boxShadow: `8px 10px 0 ${BINK}`, transform: `scale(${k})`, opacity: o }}>
    <Form t={t} cams={cams} hls={hls} sx={480} sy={h / 2} dimOut={dimOut} dimAt={dimAt} />
  </div>;
};
// 縦の柱（中身がたまる・数字は段で上がる）
const Pillar: React.FC<{ at: number; x: number; base: number; w: number; u: number; from: number; to: number; grow?: number; c: string; label: string; big?: boolean }> = ({ at, x, base, w, u, from, to, grow = 0.8, c, label, big }) => {
  const f = useCurrentFrame();
  if (f < F(at)) return null;
  const fs = Math.floor(f / 3) * 3;
  const v = interpolate(fs, [F(at), F(at + grow)], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  const h = v * u;
  const k = interpolate(f - F(at), [0, 4, 8], [0.5, 1.06, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: base - h, width: w, height: h, transform: `scaleY(${k})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", inset: 0, background: c, border: `6px solid ${BINK}`, borderRadius: "18px 18px 6px 6px", boxShadow: big ? `7px 0 0 ${BINK}` : "none" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: -92, textAlign: "center", ...K, fontSize: big ? 74 : 56, color: big ? BG4 : SUB, whiteSpace: "nowrap", WebkitTextStroke: "8px #FBF6D8", paintOrder: "stroke fill" }}>{Math.round(v)}<span style={{ fontSize: big ? 40 : 32 }}>万円</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: h + 14, textAlign: "center", ...K, fontSize: 36, color: big ? BG4 : BINK }}>{label}</div>
  </div>;
};

// ════════ p1 ①基礎控除の額（20.22–26.9） ════════
const KC = [(KISO[0] + KISO[2]) / 2, (KISO[1] + KISO[3]) / 2];
const P1: React.FC = () => (
  <>
    <BHead at={20.22} tag="ポイント①" title={<>基礎控除の<span style={{ color: RED }}>額</span></>} />
    <FormWin at={20.3} y={400} h={440} cams={[[20.3, FW / 2, FH / 2 - 60, 0.15], [21.25, KC[0] - 40, KC[1], 1.25]]} hls={[{ at: 21.3, r: KISO, c: RED, n: 1 }]} />
    <At at={21.72} x={30} y={880} mode="spring"><Img4 n="gs_worker_600" s={400} /></At>
    <At at={22.2} x={60} y={1215} mode="drop"><BTag c={GOLDD} size={38}>年収600万円</BTag></At>
    {/* 2025年 → 2026年：柱が伸びる */}
    <div style={{ position: "absolute", left: 420, top: 1195, width: 560, height: 8, borderRadius: 4, background: BINK, opacity: interpolate(useCurrentFrame(), [F(23.8), F(24.0)], [0, 1], clamp) }} />
    <Pillar at={23.92} x={450} base={1195} w={190} u={2.7} from={0} to={68} c="#D6CFC0" label="2025年" />
    <Pillar at={24.9} x={760} base={1195} w={190} u={2.7} from={0} to={104} grow={1.1} c="#55B97C" label="2026年" big />
    <BGap at={25.6} x={855} y0={1195 - 104 * 2.7} y1={1195 - 68 * 2.7} w={150} until={26.7} />
    <At at={25.7} until={26.8} x={600} y={1195 - 88 * 2.7} mode="pop"><BPill c={BG4} size={36}>＋36万円</BPill></At>
    <BBurst at={26.04} dur={20} cx={855} cy={1195 - 104 * 2.7 - 50} r0={190} />
  </>
);

// ════════ p2 年収で違う → 早見表（26.9–32.3） ════════
const HAYA: [string, string][] = [["約665万円まで", "104万円"], ["約850万円まで", "67万円"], ["約2,545万円まで", "62万円"]];
const P2: React.FC = () => {
  const f = useCurrentFrame();
  const TY2 = 430, RH2 = 104, TW2 = 960;
  return (
    <>
      <BHead at={26.92} tag="ただし" title={<>年収で<span style={{ color: RED }}>金額が違う</span></>} />
      <div style={{ position: "absolute", left: 60, top: TY2, width: TW2, background: "#fff", border: `5px solid ${BINK}`, borderRadius: 22, boxShadow: `8px 10px 0 ${BINK}`, overflow: "hidden", ...bswoop(f, 27.1, 1) }}>
        <div style={{ display: "flex", background: BINK, color: "#fff", ...K, fontSize: 34, height: 72, alignItems: "center" }}>
          <div style={{ flex: 1.3, paddingLeft: 30 }}>年収（給与だけ）</div><div style={{ flex: 1, textAlign: "right", paddingRight: 30 }}>基礎控除</div>
        </div>
        {HAYA.map(([a, b], i) => {
          const k = interpolate(f - F(27.5 + i * 0.22), [0, 7], [0, 1], clamp);
          const on = i === 0 && f >= F(30.5);
          return <div key={a} style={{ display: "flex", alignItems: "center", height: RH2, borderTop: "2px solid #EEE6CC", background: on ? "#FFF6D8" : "#fff", opacity: k, transform: `translateX(${(1 - k) * 80}px)` }}>
            <div style={{ flex: 1.3, paddingLeft: 30, ...K, fontSize: 46, color: BINK }}>{a}</div>
            <div style={{ flex: 1, textAlign: "right", paddingRight: 30, ...SER, fontSize: on ? 64 : 54, color: i === 0 ? RED : BINK }}>{b}</div>
          </div>;
        })}
      </div>
      <HandCircle at={30.5} x={60 + TW2 / 2} y={TY2 + 72 + RH2 / 2} r={470} ry={62} />
      {/* 自分の票の欄と見比べる */}
      <At at={29.3} x={60} y={900} mode="spring"><Img4 n="gs_worker_compare" s={330} /></At>
      <At at={29.7} x={430} y={960} mode="pop"><Crop r={KISO} s={1.5} hl={RED} /></At>
      <At at={29.9} x={560} y={900} mode="drop"><BTag c={RED} size={34}>自分の票の欄</BTag></At>
      <Arrow at={30.9} x1={650} y1={950} x2={650} y2={TY2 + 72 + RH2 + 8} color={RED} />
      <At at={31.2} x={700} y={1130} mode="slam"><BPill c={RED} size={40}>見比べる</BPill></At>
      <Foot4 at={27.5}>※給与だけの場合・2026年分。基礎控除は合計所得で決まります</Foot4>
    </>
  );
};

// ════════ p3 ②配偶者と扶養の欄（32.3–40.5）：票の行に寄る＋チェックリスト ════════
const rc = (r: R) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
const CHK: [number, string, string][] = [[34.3, "配偶者", GOLDD], [35.0, "扶養している子ども", BG4], [37.48, "16歳未満の子ども", RED]];
const P3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <BHead at={32.3} tag="ポイント②" title={<>配偶者と<span style={{ color: RED }}>扶養</span>の欄</>} />
      <FormWin at={32.5} y={400} h={330} cams={[[32.5, FW / 2, FH / 2 - 60, 0.15], [33.4, rc(ROW2)[0], rc(ROW2)[1], 0.7], [34.3, rc(HAIG)[0] + 200, rc(HAIG)[1], 1.0], [35.0, rc(FUYO)[0], rc(FUYO)[1], 0.95], [37.48, rc(U16)[0] - 100, rc(U16)[1], 1.2]]}
        hls={[{ at: 34.3, r: HAIG, c: GOLDD }, { at: 35.0, r: FUYO, c: BG4 }, { at: 37.48, r: U16, c: RED }]} />
      <At at={34.4} x={40} y={790} mode="spring"><Img4 n="gs_family_4" s={400} /></At>
      {CHK.map(([at, lab, c], i) => {
        const on = f >= F(at);
        return on ? <BFlip key={lab} at={at} x={470} y={800 + i * 130}><div style={{ display: "flex", alignItems: "center", gap: 18, background: "#fff", border: `5px solid ${BINK}`, borderRadius: 18, padding: "12px 24px", boxShadow: `6px 7px 0 ${BINK}`, width: 480, boxSizing: "border-box" }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, border: `5px solid ${c}`, ...K, fontSize: 44, color: c, lineHeight: "40px", textAlign: "center", boxSizing: "border-box" }}>{f >= F(at + 0.5) ? "✓" : ""}</div>
          <div style={{ ...K, fontSize: 38, color: BINK, whiteSpace: "nowrap" }}>{lab}</div>
        </div></BFlip> : null;
      })}
      <At at={36.2} until={37.4} x={500} y={1200} mode="slam"><BStamp size={44}>人数 合ってる？</BStamp></At>
      <At at={37.9} x={840} y={1150} mode="spring"><Img4 n="gs_kid_small" s={190} /></At>
      <At at={38.3} x={120} y={1200} mode="slam"><BBig bg="#fff" fg={RED} size={44}>16歳未満も 忘れずに</BBig></At>
    </>
  );
};

// ════════ p4 夫婦どちらの票にもない → 申告漏れ（40.5–45.4） ════════
const P4: React.FC = () => (
  <>
    <BHead at={40.56} tag="注意" title={<>夫婦<span style={{ color: RED }}>どちらにも</span>ない</>} />
    {([[70, 40.8, "gs_husband_form", "夫の票", 41.7, "#CDEBD3"], [540, 41.1, "gs_wife_form", "妻の票", 42.3, "#F9CDC3"]] as const).map(([x, at, n, lab, xat, bg], i) => (
      <React.Fragment key={n}>
        <At at={at} x={x} y={440} mode="spring"><div style={{ width: 430, height: 620, background: "#fff", border: `6px solid ${BINK}`, borderRadius: 26, boxShadow: `8px 10px 0 ${BINK}`, overflow: "hidden", transform: `rotate(${i ? 1.5 : -1.5}deg)` }}>
          <div style={{ height: 80, background: bg, borderBottom: `5px solid ${BINK}`, ...K, fontSize: 42, color: BINK, display: "flex", alignItems: "center", justifyContent: "center" }}>{lab}</div>
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 10 }}><Img4 n={n} s={360} /></div>
          <div style={{ margin: "0 30px", height: 70, border: `5px dashed ${RED}`, borderRadius: 14, ...K, fontSize: 32, color: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>扶養の欄：空っぽ</div>
        </div></At>
        <At at={xat} x={x + 210} y={560} mode="slam"><div style={{ ...K, fontSize: 200, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", lineHeight: 1 }}>✕</div></At>
      </React.Fragment>
    ))}
    <BAlarm at={43.54} until={45.1} x={880} y={330} />
    <BDarkSlam t0={43.54} t1={45.15}><span style={{ ...K, fontSize: 66, color: "#fff" }}>記載がなければ</span><span style={{ ...K, fontSize: 150, color: "#FF6B57", lineHeight: 1.1 }}>申告漏れ</span><span style={{ ...K, fontSize: 66, color: "#fff" }}>かもしれません</span></BDarkSlam>
  </>
);

// ════════ p5 ③生命保険料の控除額（45.4–57.6）：票に寄る＋上限メーター ════════
const SC = rc(SEIHO);
const Gauge: React.FC<{ at: number; up: number; y: number }> = ({ at, up, y }) => {
  const f = useCurrentFrame();
  if (f < F(at)) return null;
  const X0 = 120, GW = 840, u = GW / 6;
  const fs = Math.floor(f / 3) * 3;
  const a = interpolate(fs, [F(at), F(at + 0.5)], [0, 4], { ...clamp, easing: Easing.out(Easing.cubic) });
  const b = interpolate(fs, [F(up), F(up + 0.6)], [4, 6], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = f >= F(up) ? b : a;
  const k = interpolate(f - F(at), [0, 4, 8], [0.6, 1.04, 1], clamp);
  return <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 300, transform: `scale(${k})` }}>
    <div style={{ position: "absolute", left: X0, top: 110, width: GW, height: 160, background: "#fff", border: `6px solid ${BINK}`, borderRadius: 24, boxShadow: `7px 9px 0 ${BINK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.min(4, v) * u, background: "#D6CFC0" }} />
      {v > 4 ? <div style={{ position: "absolute", left: 4 * u, top: 0, bottom: 0, width: (v - 4) * u, background: "#55B97C" }} /> : null}
      {[1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: i * u - 2, top: 0, bottom: 0, width: 4, background: "rgba(46,44,38,0.25)" }} />)}
    </div>
    {[0, 2, 4, 6].map((i) => <div key={i} style={{ position: "absolute", left: X0 + i * u - 60, width: 120, top: 290, textAlign: "center", ...K, fontSize: 38, color: SUB }}>{i}万</div>)}
    <div style={{ position: "absolute", left: X0 + 4 * u - 160, top: 40, width: 320, textAlign: "center", ...K, fontSize: 40, color: SUB, opacity: f >= F(up) ? 0.55 : 1 }}>これまで 4万円</div>
  </div>;
};
const P5: React.FC = () => (
  <>
    <BHead at={45.42} tag="ポイント③" title={<>生命保険料の<span style={{ color: RED }}>控除額</span></>} />
    <FormWin at={45.6} y={400} h={330} cams={[[45.6, FW / 2, FH / 2 - 60, 0.15], [46.4, SC[0], SC[1], 1.55]]} hls={[{ at: 46.5, r: SEIHO, c: RED, n: 3 }]} />
    <At at={47.75} until={55.2} x={70} y={770} mode="slam"><BStamp c={BG4} bg="#EEF8F0" size={50}>2026年〜</BStamp></At>
    <At at={48.4} until={55.2} x={60} y={870} mode="spring"><Img4 n="gs_parent_teen" s={340} /></At>
    <At at={49.2} until={55.2} x={440} y={900} mode="pop"><div style={{ background: "#fff", border: `5px solid ${BINK}`, borderRadius: 20, padding: "14px 26px", ...K, fontSize: 42, color: BINK, textAlign: "center", lineHeight: 1.35, boxShadow: `6px 8px 0 ${BINK}`, whiteSpace: "nowrap" }}><span style={{ color: RED }}>23歳未満</span>の子どもなどを<br />扶養している人</div></At>
    <At at={51.94} until={55.2} x={400} y={1120} mode="drop"><BTag c={GOLDD} size={30}>死亡保障など 一般生命保険料控除の上限</BTag></At>
    <At at={55.3} x={150} y={790} mode="drop"><BTag c={GOLDD} size={38}>一般生命保険料控除の上限</BTag></At>
    <Gauge at={55.42} up={56.2} y={820} />
    <At at={56.9} x={120} y={1200} mode="slam"><BBig bg="#fff" fg={BG4} size={64}>上限 6万円に アップ</BBig></At>
    <Foot4 at={47.7} until={56.7} y={1250}>※所得税・2026年分の話（合計の上限は同じ）</Foot4>
  </>
);

// ════════ p6 はがき・早見表と見比べる（57.6–62.1） ════════
const P6: React.FC = () => (
  <>
    <BHead at={57.64} tag="確認" title={<>はがきと<span style={{ color: RED }}>見比べる</span></>} />
    <At at={57.9} x={40} y={400} mode="spring"><Img4 n="gs_worker_postcard" s={470} /></At>
    <At at={58.6} x={90} y={880} mode="drop"><BTag c={GOLDD} size={38}>控除のはがき</BTag></At>
    <At at={60.02} x={560} y={430} mode="pop"><div style={{ width: 420, background: "#fff", border: `5px solid ${BINK}`, borderRadius: 22, boxShadow: `7px 9px 0 ${BINK}`, overflow: "hidden" }}>
      <div style={{ height: 66, background: BG4, ...K, fontSize: 38, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>早見表</div>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 64, borderTop: "2px solid #EEE6CC", display: "flex", alignItems: "center", gap: 24, padding: "0 26px" }}><div style={{ flex: 1.4, height: 14, borderRadius: 7, background: "#DCD5C4" }} /><div style={{ flex: 1, height: 14, borderRadius: 7, background: "#DCD5C4" }} /></div>)}
    </div></At>
    <At at={58.2} x={250} y={980} mode="pop"><Crop r={SEIHO} s={1.75} hl={RED} /></At>
    <Arrow at={59.0} x1={200} y1={950} x2={300} y2={1010} color={RED} />
    <Arrow at={60.6} x1={770} y1={760} x2={700} y2={990} color={RED} />
    <At at={61.2} x={830} y={1020} mode="slam"><div style={{ width: 150, height: 150, borderRadius: "50%", background: BG4, border: `7px solid ${BINK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 100, color: "#fff", boxShadow: `6px 8px 0 ${BINK}` }}>✓</div></At>
  </>
);

// ════════ p7 おかしいなと思ったら（62.1–68.6）：流れ図 ════════
const P7: React.FC = () => (
  <>
    <BHead at={62.12} tag="もしも" title={<>おかしいなと<span style={{ color: RED }}>思ったら</span></>} />
    <At at={62.3} x={60} y={420} mode="spring"><Img4 n="gs_worker_ask" s={330} /></At>
    <At at={63.6} x={400} y={520} mode="slam"><BBig bg="#fff" fg={BINK} size={50}>① まずは 会社に確認</BBig></At>
    <Arrow at={65.04} x1={540} y1={760} x2={540} y2={860} color={BINK} />
    <At at={65.1} x={600} y={780} mode="drop"><BTag c={RED} size={34}>払い過ぎていたら</BTag></At>
    <At at={65.4} x={60} y={880} mode="spring"><Img4 n="gs_worker_laptop" s={320} /></At>
    <At at={65.9} x={420} y={940} mode="slam"><BBig bg={YEL4} fg={BINK} size={56}>② 確定申告</BBig></At>
    <At at={66.6} x={440} y={1090} mode="spring"><Img4 n="gs_wallet" s={150} /></At>
    <At at={67.3} x={600} y={1110} mode="slam"><BPill c={BG4} size={44}>取り戻せることも</BPill></At>
    <BBurst at={67.3} dur={18} cx={700} cy={1150} r0={230} />
    <Foot4 at={65.04} y={1260}>※取り戻す申告は5年以内にできます</Foot4>
  </>
);
const YEL4 = "#F2C14E";

// ════════ 地図 ════════
const PANELS4: Panel[] = [
  { id: "p1", col: 0, row: 0 }, { id: "p2", col: 1, row: 0 }, { id: "p3", col: 2, row: 0 },
  { id: "p4", col: 2, row: 1 }, { id: "p5", col: 1, row: 1 }, { id: "p6", col: 0, row: 1 }, { id: "p7", col: 0, row: 2 },
];
const STOPS4: Stop[] = [
  { id: "p1", trans: 0 }, { id: "p2", trans: 26.6, kind: "fast" }, { id: "p3", trans: 31.95, kind: "kick" }, { id: "p4", trans: 40.2, kind: "fast" },
  { id: "p5", trans: 45.05, kind: "kick" }, { id: "p6", trans: 57.3, kind: "fast" }, { id: "p7", trans: 61.75, kind: "kick" }, { id: "__map", trans: 68.6, scale: 0.27 },
];
const LINKS4: [string, string][] = PANELS4.slice(1).map((p, i) => [PANELS4[i].id, p.id]);
const BODY4: Record<string, React.FC> = { p1: P1, p2: P2, p3: P3, p4: P4, p5: P5, p6: P6, p7: P7 };
const HOME4 = { x: 540, y: 960, s: 1 };
const PUNCH4: Record<string, CamKey[]> = {
  p5: [{ t: 56.9, x: 540, y: 1000, s: 1.05, d: 5 }],
  p7: [{ t: 67.3, x: 600, y: 1000, s: 1.04, d: 5 }],
};
// 右下のたいち：気持ちが動く所だけひょこっと
const APPEAR4: [number, number, string][] = [[43.54, 45.2, "taichi_worry"], [56.9, 59.0, "taichi_thumbs_up"], [67.3, 68.5, "taichi_ok_circle"]];
const Chara4: React.FC = () => {
  const f = useCurrentFrame();
  const a = APPEAR4.find(([s0, e]) => f >= F(s0) - 2 && f < F(e) + 8);
  if (!a) return null;
  const [s0, e, name] = a;
  const inP = interpolate(f, [F(s0) - 2, F(s0) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const outP = interpolate(f, [F(e), F(e) + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sq = interpolate(f - F(s0), [6, 10, 14], [1, 0.94, 1], clamp);
  return <div style={{ position: "absolute", left: 770 + (1 - inP) * 380 + outP * 380, top: 1130 + Math.sin(f / 10) * 3, width: 210, height: 210, transform: `scaleY(${sq}) scaleX(${2 - sq})`, transformOrigin: "50% 100%" }}><GenSlot name={name} size={210} /></div>;
};
const SAFE4 = 0.9, SAFE_X4 = 540 - 540 * 0.9, SAFE_Y4 = 300 - 280 * 0.9;
const STEP_S4 = 0.6;
const World: React.FC = () => {
  const t = useT();
  if (t < WH0) return null;
  const w = whip(t);
  const leave = 0;
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w) - 1920 * leave}px)` }}>
    <MapBoard streaks panels={PANELS4} stops={STOPS4} links={LINKS4} paper={{ background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }}>
      {(id) => { const C = BODY4[id]; const body = <div style={{ position: "absolute", inset: 0, transform: `translate(${SAFE_X4}px, ${SAFE_Y4}px) scale(${SAFE4})`, transformOrigin: "0 0" }}><C /></div>; return PUNCH4[id] ? <Camera keys={PUNCH4[id]}>{body}</Camera> : <AbsoluteFill>{body}</AbsoluteFill>; }}
    </MapBoard>
    <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${STEP_S4})`, transformOrigin: "0 0", opacity: 1 - ez(t, 68.5, 68.8, 0, 1) }}><Stepper labels={["基礎控除", "扶養", "生命保険", "確認"]} steps={[20.22, 32.3, 45.42, 62.12]} x={560 / STEP_S4} y={140 / STEP_S4} color={RED} /></div>
    <Chara4 />
  </div>;
};

// ── 最後：地図を全部見せて保存 → プロフィール → フォローのボタンを押す ──
const Bookmark: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const y = dropY(t, at, 700), sq = squash(t, at + 0.3, 0.2);
  return <div style={{ position: "absolute", left: 790, top: 290 + y, width: 200, transform: `scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%" }}>
    <svg width={200} height={254} viewBox="0 0 220 280"><path d="M 30 20 Q 30 6 44 6 L 176 6 Q 190 6 190 20 L 190 266 L 110 204 L 30 266 Z" fill={GOLD} stroke={INK} strokeWidth={12} strokeLinejoin="round" /></svg>
  </div>;
};
const FollowBtn: React.FC<{ t: number }> = ({ t }) => {
  const at = FOL - 0.2; if (t < at) return null;
  const k = popK(t, at, 10, 170), done = t >= FOL + 0.75;
  const press = t >= FOL + 0.6 && t < FOL + 0.75 ? 0.9 : 1;
  return <div style={{ position: "absolute", left: 400, top: 800, width: 560, height: 130, transform: `scale(${k * press})`, borderRadius: 30, background: done ? "#fff" : "#3B82F6", border: `7px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 64, color: done ? INK : "#fff" }}>{done ? "フォロー中 ✓" : "フォローする"}</div>;
};
const TaichiEnd: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  if (t < 70.7) return null;
  const en = eo((t - 70.7) / 0.35);
  const cheer = t >= FOL + 0.75;
  const pose = cheer ? "full_thumbs_up" : amp > 0.45 ? "full_talk_open" : amp > 0.18 ? "full_talk_mid" : "full_talk_closed";
  const p = spr(F(t), cheer ? FOL + 0.75 : 70.7, 7, 260);
  return <div style={{ position: "absolute", left: 210, top: 1345 + (1 - en) * 700 - amp * 14, transform: `translate(-50%,-100%) scaleY(${0.85 + 0.15 * p}) scaleX(${1.1 - 0.1 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -12, width: 200, height: 30, marginLeft: -100, borderRadius: "50%", background: "rgba(0,0,0,0.18)" }} />
    <Pic n={`taichi_${pose}`} h={440} style={{ position: "relative" }} />
  </div>;
};
const End: React.FC<{ amp: number }> = ({ amp }) => {
  const t = useT(); if (t < 68.6) return null;
  const dim = ez(t, 70.8, 71.1, 0, 0.82);
  const prof = eo(lin01(t, 70.9, 71.3));
  const tap = FOL + 0.6;
  return <>
    <div style={{ position: "absolute", inset: 0, background: "#FBF6D8", opacity: dim }} />
    {t < 70.9 ? <>
      <Bookmark t={t} at={68.95} />
      <Pop t={t} at={69.5} x={430} y={360}><div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 22, padding: "8px 34px", ...K, fontSize: 56, color: INK, boxShadow: `7px 9px 0 ${INK}`, whiteSpace: "nowrap" }}>3つの確認ポイント</div></Pop>
      <Pop t={t} at={70.36} x={540} y={1180}><div style={{ background: GRN, border: `7px solid ${INK}`, borderRadius: 22, padding: "6px 34px", ...K, fontSize: 64, color: "#fff", boxShadow: `7px 9px 0 ${INK}`, whiteSpace: "nowrap", transform: "rotate(-3deg)" }}>保存して 見返してね</div></Pop>
    </> : null}
    {prof > 0 ? <div style={{ position: "absolute", left: 90, top: 380, width: 900, transform: `translateY(${(1 - prof) * 120}px) rotate(-1deg)`, opacity: prof }}>
      <div style={{ width: 900, height: 330, borderRadius: 16, overflow: "hidden", background: "#fff", border: `6px solid ${INK}`, boxShadow: `8px 10px 0 ${INK}` }}><img src={staticFile("cta_common/igprofile.jpg")} style={{ width: 888, display: "block" }} /></div>
    </div> : null}
    <FollowBtn t={t} />
    {t >= FOL ? (() => { const q = eo(lin01(t, FOL, FOL + 0.35)); const d = t < tap ? (1 - q) * 120 + Math.sin((t - FOL) * 14) * 6 : Math.max(0, 1 - (t - tap) / 0.15) * 0;
      const gone = t > tap + 0.5 ? eo((t - tap - 0.5) / 0.3) : 0;
      return <div style={{ position: "absolute", left: 780, top: 900 + d + gone * 400, opacity: q * (1 - gone) }}>
        <svg width={120} height={160} viewBox="0 0 90 120" style={{ overflow: "visible" }}><path d="M 18 8 Q 18 0 26 0 Q 34 0 34 8 L 34 50 L 62 54 Q 76 58 74 72 L 68 108 L 22 108 L 6 70 Q 2 60 12 58 L 18 62 Z" fill="#FCE3C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg></div>; })() : null}
    <Sparks t={t} at={FOL + 0.75} x={680} y={865} c={GOLD} n={14} r={330} />
    {t >= FOL + 1.0 ? <Pop t={t} at={FOL + 1.0} x={680} y={1160}><div style={{ ...K, fontSize: 50, color: "#fff", background: GRN, border: `6px solid ${INK}`, borderRadius: 20, padding: "4px 26px", whiteSpace: "nowrap", boxShadow: `0 8px 0 ${INK}` }}>下のボタンから フォロー</div></Pop> : null}
    <TaichiEnd t={t} amp={amp} />
  </>;
};

const capO = (t: number) => interpolate(t, [TR, TR + 0.25], [0, 1], clamp) * interpolate(t, [FOL - 0.15, FOL + 0.05], [1, 0], clamp);
const CapBox: React.FC = () => { const t = useT(); const o = capO(t); return o > 0 ? <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)", opacity: o }} /> : null; };

const sf = (file: string, t: number, volume = 0.13) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  { file: "user/u11", at: 0, volume: 0.15 },
  ...[
    sf("u03s", 1.2, 0.13), sf("u02s", 1.5, 0.1), sf("u05s", 2.3, 0.1), ...Array.from({ length: 5 }, (_, k) => sf("u06", 2.6 + k * 0.08, 0.05)), sf("u04", 2.98, 0.18),
    sf("u02s", 4.45, 0.1), sf("u02s", 4.6, 0.1), sf("u02s", 4.75, 0.1), sf("u03s", 4.92, 0.13),
    sf("u05s", 5.5, 0.1), sf("u02s", 6.0, 0.1), sf("u03s", 7.3, 0.13), sf("u05s", 7.35, 0.08), sf("u03s", 7.9, 0.15),
    sf("u02s", 8.2, 0.1), sf("u02s", 8.5, 0.1), sf("u02s", 8.86, 0.1),
    sf("u05s", 9.64, 0.1), sf("u08", 10.3, 0.11), sf("u03s", 12.6, 0.13), sf("u03s", 13.02, 0.13), sf("u03s", 12.86, 0.12),
    ...Array.from({ length: 6 }, (_, k) => sf("u06", 13.7 + k * 0.1, 0.05)), sf("u03", 14.28, 0.16),
    sf("u02s", 15.3, 0.1), sf("u02s", 15.42, 0.1), sf("u02s", 15.54, 0.1), sf("u08", 16.04, 0.1), sf("u08", 16.18, 0.1), sf("u08", 16.32, 0.1), sf("u03s", 16.44, 0.12),
    sf("u05s", 17.9, 0.1), sf("u03s", 18.4, 0.12), sf("u08", 19.46, 0.12),
    sf("u05s", WH0 - 0.3, 0.12), sf("u03", WH0 + WHD, 0.11),
    sf("u02s", 20.3, 0.1), sf("u05s", 21.25, 0.1), sf("u02s", 21.72, 0.1), sf("u02s", 22.2, 0.1), sf("u02s", 23.92, 0.11), sf("u02s", 24.9, 0.11), sf("u05s", 25.6, 0.11), sf("u04", 26.04, 0.18),
    sf("u03s", 26.6, 0.12), sf("u02s", 27.1, 0.1), ...Array.from({ length: 3 }, (_, k) => sf("u06", 27.5 + k * 0.22, 0.05)), sf("u02s", 29.3, 0.1), sf("u02s", 29.7, 0.1), sf("u05s", 30.5, 0.1), sf("u03s", 31.2, 0.12),
    sf("u03s", 31.95, 0.13), sf("u02s", 32.5, 0.1), sf("u02s", 34.3, 0.1), sf("u02s", 35.0, 0.1), sf("u03s", 36.2, 0.12), sf("u02s", 37.48, 0.1), sf("u03s", 38.3, 0.12),
    sf("u03s", 40.2, 0.12), sf("u02s", 40.8, 0.1), sf("u02s", 41.1, 0.1), sf("u03s", 41.7, 0.13), sf("u03s", 42.3, 0.13), sf("u07", 43.54, 0.14),
    sf("u03s", 45.05, 0.13), sf("u02s", 45.6, 0.1), sf("u05s", 46.4, 0.1), sf("u03s", 47.75, 0.12), sf("u02s", 48.4, 0.1), sf("u02s", 49.2, 0.1), sf("u02s", 51.94, 0.1),
    sf("u02s", 55.42, 0.11), sf("u05s", 56.2, 0.11), sf("u10", 56.9, 0.16),
    sf("u03s", 57.3, 0.12), sf("u02s", 57.9, 0.1), sf("u02s", 58.2, 0.1), sf("u05s", 59.0, 0.08), sf("u02s", 60.02, 0.1), sf("u05s", 60.6, 0.08), sf("u08", 61.2, 0.11),
    sf("u03s", 61.75, 0.13), sf("u02s", 62.3, 0.1), sf("u03s", 63.6, 0.12), sf("u05s", 65.04, 0.08), sf("u02s", 65.4, 0.1), sf("u03s", 65.9, 0.12), sf("u02s", 66.6, 0.1), sf("u10", 67.3, 0.15),
    sf("u05s", 68.8, 0.1), sf("u02s", 70.36, 0.1), sf("u02s", 70.9, 0.1), sf("u04", FOL + 0.3, 0.16),
  ].filter((x) => x.at >= 30),
];

export const GensenReel4: React.FC = () => {
  const t = useT();
  const amp = useAmp();
  return <AbsoluteFill style={{ backgroundColor: "#1E8C4E", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("gensen-narration.wav")} />
    <SfxTrack cues={CUES()} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * whip(t)}px)` }}>
      <IntroBg t={t} />
      <Intro t={t} />
      <Cap t={t} />
    </div> : null}
    <Taichi t={t} amp={amp} />
    <World />
    <End amp={amp} />
    <Speed t={t} />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)", opacity: capO(t) }}><TypeCap subs={SUBS} end={GS4_END} from={TR} top={1372} /></div>
  </AbsoluteFill>;
};
