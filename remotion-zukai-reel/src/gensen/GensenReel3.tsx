import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, EXPO, spr, rnd, Coin, Burst, TypeCap, Paper, buildTiming } from "../moshi/reelKit";
import { LINES, VOICE, Closing, FOL, Crop, KISO, ROW2, HAIG, FUYO, U16, SEIHO, R } from "./GensenReel";

// ════════════════════════════════════════════════════════════════════
//  2026年の源泉徴収票 v3（1/1）＝育休v4の部品で組み直し
//  設計：assets/gensen_blueprint.md ／ 画像：assets/image_brief_gensen.md（gs_ で始まる画像はこのリール専用）
//  冒頭 0〜20.2秒：全身たいちが口パクで話す＋黄緑の動く柄＋真ん中に大きな絵＋画面いっぱいの字
//  20.2秒〜：ピッピッ → 白いカード4枚（ポイント札）＋立体の積み木＋重さのある動き＋寄り
// ════════════════════════════════════════════════════════════════════
const { T, SUBS } = buildTiming(LINES, VOICE, 74.95, 8, 0.3);
export const GS3_END = 75.35;
export const GS3_FRAMES = Math.ceil(GS3_END * 30);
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
      <div style={{ position: "absolute", left: 860 - 130, top: 1130 - 260, width: 260, height: 260, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${popK(t, 1.5, 9, 180)}) rotate(${Math.sin(t * 3) * 3}deg)`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_receive" h={240} /></div>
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
    const fly = arc(t, 7.3, 0.45, 330, 700, 760, 820, 220);
    const open = ez(t, 6.9, 7.2, 0, 1) * (1 - ez(t, 7.78, 7.9, 0, 1, Easing.in(Easing.quad)));
    el.push(<div key="s2" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 320 - 240, top: 1090 - 480, width: 480, height: 480, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${0.5 + 0.5 * s})`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_drawer" h={460} /></div>
      <div style={{ position: "absolute", left: 760 - 180, top: 1080 - 300, transform: `scale(${popK(t, 5.8)})`, transformOrigin: "50% 100%" }}><Drawer open={open} sq={squash(t, 7.9, 0.12)} /></div>
      <Dust t={t} at={7.9} x={760} y={1080} w={360} />
      {t < 7.82 ? <div style={{ position: "absolute", left: t < 7.3 ? 330 : fly.x, top: t < 7.3 ? 700 : fly.y, transform: `translate(-50%,-50%) rotate(${-10 + fly.k * 380}deg) scale(${(t < 7.3 ? popK(t, 6.0) : 1) * (1 - 0.5 * fly.k)})` }}><FormPic w={130} /></div> : null}
      <Slam t={t} at={7.3} x={700} y={560} rot={-8}><div style={{ background: "#fff", border: `9px solid ${RED}`, borderRadius: 20, padding: "0 26px" }}><BigTxt fs={96}>見ないで</BigTxt></div></Slam>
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
        {t > at + 0.35 ? <div style={{ position: "absolute", left: x + 10, top: blkB - 225 - (t - at - 0.35) * 20, transform: `translate(-50%,-50%) scale(${spr(F(t), at + 0.35, 8, 220)})`, ...K, fontSize: 90, color: RED, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>↑</div> : null}
      </React.Fragment> : null)}
      <Slam t={t} at={12.86} x={540} y={735} rot={-4}><BigTxt fs={100}>大きく変わった</BigTxt></Slam>
    </div>);
  }
  // S5 気づかないまま → 小銭がこぼれる会社員 → 「損」画面いっぱい
  o = win(t, 13.52, 15.12);
  if (o > 0) {
    const hit = 14.28;
    const walk = ez(t, 13.52, 14.2, 0, 1, Easing.out(Easing.quad));
    const x = 220 + 320 * walk;
    const blown = ez(t, hit, hit + 0.25, 0, 1);
    el.push(<div key="s5" style={{ opacity: o }}>
      <div style={{ position: "absolute", inset: 0, filter: blown > 0 ? `grayscale(${0.7 * blown}) brightness(${1 - 0.2 * blown})` : undefined }}>
        <div style={{ position: "absolute", left: x - 220, top: 1080 - 440, width: 440, height: 440, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateY(${Math.abs(Math.sin(t * 9)) * -14 * (1 - walk)}px)`, transformOrigin: "50% 100%" }}><Pic n="gs_worker_unaware" h={420} /></div>
        {Array.from({ length: 9 }, (_, i) => { const at = 13.6 + i * 0.09; const q = t - at; if (q < 0) return null; const x0 = 220 + 320 * ez(at, 13.52, 14.2, 0, 1, Easing.out(Easing.quad)) - 60;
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

// ── 冒頭 → 図解：ピッピッ（白いスピード線 → カメラが一気に図解へ → 輪がポン）──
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

// ══════════ 図解（20.1〜）══════════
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

// ══════════ 図解 ══════════
// 本物の書式の欄：切り抜きの左上(cx,cy)と倍率sから、欄の画面上の四角を出す
const cellBox = (crop: R, s: number, cx: number, cy: number, r: R, pad = 20) => ({ x: cx + 6 + (r[0] - crop[0] + pad) * s, y: cy + 6 + (r[1] - crop[1] + pad) * s, w: (r[2] - r[0]) * s, h: (r[3] - r[1]) * s });
const CropAt: React.FC<{ t: number; at: number; r: R; s: number; x: number; y: number; k?: number; children?: React.ReactNode }> = ({ t, at, r, s, x, y, children }) => {
  const k = popK(t, at, 11, 150); if (k <= 0) return null;
  const w = (r[2] - r[0] + 40) * s + 12, h = (r[3] - r[1] + 40) * s + 12;
  return <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, transform: `scale(${0.5 + 0.5 * k}) rotate(${(1 - k) * -6}deg)`, opacity: Math.min(1, k * 2) }}><Crop r={r} s={s} />{children}</div>;
};
const Mark: React.FC<{ t: number; at: number; b: { x: number; y: number; w: number; h: number }; c: string; out?: number }> = ({ t, at, b, c, out }) => {
  const k = ez(t, at, at + 0.3, 0, 1), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  const pulse = 1 + 0.04 * Math.sin((t - at) * 8);
  return <div style={{ position: "absolute", left: b.x - 8, top: b.y - 8, width: b.w + 16, height: b.h + 16, border: `8px solid ${c}`, borderRadius: 12, background: `${c}33`, transform: `scale(${(0.6 + 0.4 * k) * pulse})`, opacity: o }} />;
};
const Draw: React.FC<{ t: number; at: number; d: string; c?: string; w?: number; dash?: boolean; head?: [number, number, number] }> = ({ t, at, d, c = INK, w = 9, dash, head }) => {
  const k = ez(t, at, at + 0.7, 0, 1, IO); if (k <= 0) return null;
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ? undefined : "1 1"} strokeDashoffset={dash ? undefined : 1 - k} style={dash ? { strokeDasharray: "18 12", opacity: k } : undefined} />
    {head && k > 0.95 ? <polygon points="0,-18 30,0 0,18" fill={c} transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} /> : null}
  </svg>;
};
const HayaTable: React.FC<{ t: number; at: number; x: number; y: number; w: number; rows: [string, string][]; blank?: boolean; hl?: number; hlAt?: number }> = ({ t, at, x, y, w, rows, blank, hl, hlAt = 99 }) => {
  const k = popK(t, at, 11, 150); if (k <= 0) return null;
  const rh = blank ? 56 : 84;
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, boxShadow: `0 10px 0 ${INK}`, overflow: "hidden", transform: `scale(${0.5 + 0.5 * k})`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
    <div style={{ height: 76, background: GRN, borderBottom: `5px solid ${INK}`, ...K, fontSize: 40, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>早見表{blank ? null : <span style={{ fontSize: 28, opacity: 0.9 }}>（給与だけ・2026年分）</span>}</div>
    {rows.map(([a, b], i) => { const rk = ez(t, at + 0.3 + i * 0.25, at + 0.5 + i * 0.25, 0, 1); const on = hl === i && t >= hlAt;
      return <div key={i} style={{ height: rh, display: "flex", alignItems: "center", borderTop: i ? `3px solid #E6DFCE` : undefined, background: on ? "#FFF0B8" : undefined, opacity: rk, transform: `translateX(${(1 - rk) * 40}px)` }}>
        {blank ? <><div style={{ flex: 1.3, margin: "0 24px", height: 14, borderRadius: 7, background: "#DCD5C4" }} /><div style={{ flex: 1, margin: "0 24px", height: 14, borderRadius: 7, background: "#DCD5C4" }} /></> : <>
          <div style={{ flex: 1.3, ...K, fontSize: 40, color: INK, paddingLeft: 30 }}>{a}</div>
          <div style={{ flex: 1, ...K, fontSize: 48, color: i === 0 ? RED : INK, textAlign: "right", paddingRight: 30 }}>{b}</div></>}
      </div>; })}
    {hl !== undefined && t >= hlAt ? <div style={{ position: "absolute", left: 6, right: 6, top: 76 + hl * rh + 4, height: rh - 8, border: `7px solid ${RED}`, borderRadius: 14, transform: `scale(${popK(t, hlAt, 9, 200)})` }} /> : null}
  </div>;
};

// ── ① 基礎控除の額 ──
const Point1: React.FC<{ t: number }> = ({ t }) => {
  if (t > T("g13") + 0.8) return null;
  const mv = ez(t, 26.92, 27.4, 0, 1, IO);
  const cy = 580 + (1050 - 580) * mv, cs = 1.9 - 0.5 * mv;
  const blocksO = 1 - ez(t, 26.7, 27.0, 0, 1);
  const U = 3.0, AX = 470, BX = 790, CWB = 220;
  const kb = cellBox(KISO, cs, 540 - ((KISO[2] - KISO[0] + 40) * cs + 12) / 2, cy - ((KISO[3] - KISO[1] + 40) * cs + 12) / 2, KISO);
  return <>
    <SecCard t={t} at={TR + 0.05} tag="ポイント①" title="基礎控除の額" band="#CDEBD3" />
    <CropAt t={t} at={20.9} r={KISO} s={cs} x={540} y={cy} />
    <Mark t={t} at={21.3} b={kb} c={RED} out={26.9} />
    <div style={{ opacity: blocksO }}>
      <Who t={t} at={22.24} x={200} bottom={FLOOR} h={270} seq={[["gs_worker_600", 0]]} />
      <Pop t={t} at={22.7} x={200} y={800}><Pill bg={GOLDD} fs={38}>年収600万円</Pill></Pop>
      {t >= 23.92 ? <>
        <Block3D x={AX} bottom={FLOOR} w={CWB} h={68 * U} p={PGY} label="68万円" fs={46} tf={`translateY(${dropY(t, 23.92, 420)}px) scale(${1 + squash(t, 24.22)}, ${1 - squash(t, 24.22)})`} />
        <Dust t={t} at={24.22} x={AX} y={FLOOR} w={CWB} />
      </> : null}
      <Pop t={t} at={24.0} x={AX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: INK }}>2025年</div></Pop>
      {t >= 25.18 ? <>
        <Block3D x={BX} bottom={FLOOR} w={CWB} h={68 * U} p={PK} label="68万円" fs={46} tf={`translateY(${dropY(t, 25.18, 420)}px) scale(${1 + squash(t, 25.48)}, ${1 - squash(t, 25.48)})`} seed={1} />
        <Dust t={t} at={25.48} x={BX} y={FLOOR} w={CWB} />
      </> : null}
      <Pop t={t} at={25.2} x={BX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: GRN }}>2026年</div></Pop>
      {t >= 25.66 ? <>
        <Block3D x={BX} bottom={FLOOR - 68 * U} w={CWB} h={36 * U} p={PA} label="＋36万" fs={40} shadow={false} tf={`translateY(${dropY(t, 25.66, 380)}px) scale(${1 + squash(t, 25.96)}, ${1 - squash(t, 25.96)})`} seed={2} />
        <Sparks t={t} at={25.96} x={BX} y={FLOOR - 104 * U} n={10} r={130} />
      </> : null}
      <Slam t={t} at={26.04} x={BX - 20} y={FLOOR - 104 * U - 90} rot={-4}><BigTxt c={GRN} fs={92}>104万円</BigTxt></Slam>
      <Pop t={t} at={26.3} x={AX} y={FLOOR - 68 * U - 70}><div style={{ ...K, fontSize: 50, color: SUB, WebkitTextStroke: "8px #fff", paintOrder: "stroke fill" }}>これまで</div></Pop>
    </div>
    {/* 年収で違う → 早見表と自分の欄を見比べる */}
    <HayaTable t={t} at={27.3} x={540} y={470} w={820} rows={[["約665万円まで", "104万円"], ["約850万円まで", "67万円"], ["約2,545万円まで", "62万円"]]} hl={0} hlAt={30.5} />
    <Slam t={t} at={28.3} x={290} y={880} rot={-6}><Pill bg={RED} fs={40}>年収で違う</Pill></Slam>
    <Draw t={t} at={30.9} d="M 900 870 L 900 990" c={RED} w={10} head={[900, 1000, 90]} />
    <Draw t={t} at={30.9} d="M 900 990 L 900 870" c={RED} w={10} head={[900, 860, -90]} />
    <Pop t={t} at={31.2} x={760} y={900}><Pill bg={RED} fs={40}>見比べる</Pill></Pop>
  </>;
};

// ── ② 配偶者と扶養の欄 ──
const RS2 = 0.6, R2X = 540 - ((ROW2[2] - ROW2[0] + 40) * RS2 + 12) / 2, R2Y = 470;
const Point2: React.FC<{ t: number }> = ({ t }) => {
  const a = T("g13");
  if (t < a - 0.5 || t > T("g18") + 0.8) return null;
  const hb = cellBox(ROW2, RS2, R2X, R2Y, HAIG), fb = cellBox(ROW2, RS2, R2X, R2Y, FUYO), ub = cellBox(ROW2, RS2, R2X, R2Y, U16);
  const famO = 1 - ez(t, 40.4, 40.7, 0, 1);
  const ch = ((ROW2[3] - ROW2[1] + 40) * RS2 + 12);
  return <>
    <SecCard t={t} at={a - 0.2} tag="ポイント②" title="配偶者と扶養の欄" band="#FCE3A0" tagBg={GOLDD} />
    <CropAt t={t} at={32.9} r={ROW2} s={RS2} x={540} y={R2Y + ch / 2} />
    <Mark t={t} at={34.3} b={hb} c={GOLDD} />
    <Mark t={t} at={35.0} b={fb} c={GRN} />
    <Mark t={t} at={37.6} b={ub} c={RED} />
    <div style={{ opacity: famO }}>
      <Who t={t} at={34.6} x={470} bottom={FLOOR} h={360} seq={[["gs_family_4", 0]]} />
      <Draw t={t} at={34.9} d={`M ${hb.x + hb.w / 2} ${hb.y + hb.h + 10} L ${hb.x + hb.w / 2} 820 L 300 820`} c={GOLDD} w={9} head={[300, 820, 180]} />
      <Draw t={t} at={35.4} d={`M ${fb.x + fb.w / 2} ${fb.y + fb.h + 10} L ${fb.x + fb.w / 2} 740`} c={GRN} w={9} head={[fb.x + fb.w / 2, 750, 90]} />
      <Slam t={t} at={36.2} out={37.4} x={800} y={720} rot={6}><Pill bg={INK} fs={40}>人数 合ってる？</Pill></Slam>
      <Draw t={t} at={37.8} d={`M ${ub.x + ub.w / 2} ${ub.y + ub.h + 10} L ${ub.x + ub.w / 2} 800`} c={RED} w={9} head={[ub.x + ub.w / 2, 810, 90]} />
      <Who t={t} at={38.1} x={850} bottom={1110} h={230} seq={[["gs_kid_small", 0]]} />
      <Pop t={t} at={38.3} x={760} y={760}><Pill bg={RED} fs={40}>16歳未満も</Pill></Pop>
    </div>
    {/* 夫婦どちらの票にも書いてない → 申告漏れ？ */}
    {([[300, 40.8, "gs_husband_form", "夫の源泉徴収票", 41.7], [780, 41.1, "gs_wife_form", "妻の源泉徴収票", 42.3]] as const).map(([x, at, n, lab, xat], i) => {
      const k = popK(t, at, 11, 150); if (k <= 0) return null;
      return <React.Fragment key={i}>
        <Shell k={k} x={x} y={890} w={420} h={420} rot={i ? 1.5 : -1.5}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, background: i ? "#F9CDC3" : "#CDEBD3", borderBottom: `5px solid ${INK}`, ...K, fontSize: 36, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{lab}</div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", justifyContent: "center" }}><Pic n={n} h={330} /></div>
        </Shell>
        <Slam t={t} at={xat} x={x + 110} y={960} rot={-8}><div style={{ ...K, fontSize: 190, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", lineHeight: 1 }}>✕</div></Slam>
      </React.Fragment>;
    })}
    <Slam t={t} at={43.54} x={540} y={730} rot={-4}><div style={{ background: "#fff", border: `10px solid ${RED}`, borderRadius: 24, padding: "4px 30px" }}><BigTxt fs={110}>申告漏れ？</BigTxt></div></Slam>
  </>;
};

// ── ③ 生命保険料の控除額 ──
const Point3: React.FC<{ t: number }> = ({ t }) => {
  const a = T("g18");
  if (t < a - 0.5 || t > T("g24") + 0.8) return null;
  const cs = 1.3, cy = 560;
  const sb = cellBox(SEIHO, cs, 540 - ((SEIHO[2] - SEIHO[0] + 40) * cs + 12) / 2, cy - ((SEIHO[3] - SEIHO[1] + 40) * cs + 12) / 2, SEIHO);
  const famO = 1 - ez(t, 55.0, 55.3, 0, 1);
  const blkO = 1 - ez(t, 57.4, 57.7, 0, 1);
  const U = 45, AX = 380, BX = 720, CWB = 230;
  const card = arc(t, 57.9, 0.55, 1150, 500, 300, 900, 200);
  return <>
    <SecCard t={t} at={a - 0.2} tag="ポイント③" title="生命保険料の控除額" band="#CDEBD3" />
    <CropAt t={t} at={46.0} r={SEIHO} s={cs} x={540} y={cy} />
    <Mark t={t} at={46.5} b={sb} c={RED} out={60.9} />
    <div style={{ opacity: famO }}>
      <Slam t={t} at={47.75} x={200} y={760} rot={-8}><Pill bg={GRN} fs={46}>2026年</Pill></Slam>
      <Who t={t} at={48.4} x={300} bottom={FLOOR} h={330} seq={[["gs_parent_teen", 0]]} />
      <Pop t={t} at={49.2} x={720} y={860}><div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "10px 24px", ...K, fontSize: 40, color: INK, textAlign: "center", lineHeight: 1.3, boxShadow: `0 8px 0 ${INK}` }}><span style={{ color: RED }}>23歳未満</span>の子どもなどを<br />扶養している人</div></Pop>
      <Pop t={t} at={52.4} x={720} y={1040}><Pill bg={GOLDD} fs={36}>一般生命保険料控除の上限</Pill></Pop>
    </div>
    <div style={{ opacity: blkO }}>
      {t >= 55.42 ? <>
        <Block3D x={AX} bottom={FLOOR} w={CWB} h={4 * U} p={PGY} label="4万円" fs={48} tf={`translateY(${dropY(t, 55.42, 420)}px) scale(${1 + squash(t, 55.72)}, ${1 - squash(t, 55.72)})`} />
        <Dust t={t} at={55.72} x={AX} y={FLOOR} w={CWB} />
      </> : null}
      <Pop t={t} at={55.5} x={AX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: INK }}>これまで</div></Pop>
      {t >= 56.0 ? <>
        <Block3D x={BX} bottom={FLOOR} w={CWB} h={4 * U} p={PK} label="4万円" fs={48} tf={`translateY(${dropY(t, 56.0, 420)}px) scale(${1 + squash(t, 56.3)}, ${1 - squash(t, 56.3)})`} seed={1} />
        <Dust t={t} at={56.3} x={BX} y={FLOOR} w={CWB} />
      </> : null}
      <Pop t={t} at={56.05} x={BX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: GRN }}>2026年</div></Pop>
      {t >= 56.5 ? <>
        <Block3D x={BX} bottom={FLOOR - 4 * U} w={CWB} h={2 * U} p={PA} label="＋2万" fs={38} shadow={false} tf={`translateY(${dropY(t, 56.5, 380)}px) scale(${1 + squash(t, 56.8)}, ${1 - squash(t, 56.8)})`} seed={2} />
        <Sparks t={t} at={56.8} x={BX} y={FLOOR - 6 * U} n={10} r={130} />
      </> : null}
      <Slam t={t} at={56.9} x={BX} y={FLOOR - 6 * U - 100} rot={-4}><BigTxt c={GRN} fs={100}>6万円</BigTxt></Slam>
    </div>
    {/* 控除のはがき＋早見表を見比べる */}
    {t >= 57.9 ? <div style={{ position: "absolute", left: card.x, top: card.y, transform: `translate(-50%,-50%) rotate(${(1 - card.k) * 50 - 6}deg) scale(${1 + squash(t, 58.45, 0.1)})` }}><Pic n="gs_postcard" h={300} /></div> : null}
    <Pop t={t} at={58.6} x={300} y={720}><Pill bg={GOLDD} fs={40}>控除のはがき</Pill></Pop>
    <HayaTable t={t} at={60.1} x={770} y={740} w={360} rows={[["", ""], ["", ""], ["", ""]]} blank />
    <Draw t={t} at={60.6} d="M 470 900 L 570 900" c={RED} w={10} head={[580, 900, 0]} />
    <Draw t={t} at={60.6} d="M 570 900 L 470 900" c={RED} w={10} head={[460, 900, 180]} />
    <Slam t={t} at={61.2} x={sb.x + sb.w + 40} y={sb.y + sb.h + 10} rot={10}><div style={{ width: 120, height: 120, borderRadius: "50%", background: GRN, border: `7px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 80, color: "#fff" }}>✓</div></Slam>
  </>;
};

// ── まとめ：おかしいな → 会社に確認 → 確定申告で取り戻せることも ──
const Point4: React.FC<{ t: number }> = ({ t }) => {
  const a = T("g24");
  if (t < a - 0.5 || t > 69.2) return null;
  const p1o = 1 - ez(t, 64.8, 65.1, 0, 1);
  return <>
    <SecCard t={t} at={a - 0.2} tag="もしも" title="おかしいなと思ったら" band="#FCE3A0" tagBg={RED} />
    <div style={{ opacity: p1o }}>
      <Who t={t} at={62.5} x={540} bottom={FLOOR} h={440} seq={[["gs_worker_ask", 0]]} />
      <Slam t={t} at={63.6} x={540} y={560} rot={-3}><Pill bg={GRN} fs={60}>まずは 会社に確認</Pill></Slam>
    </div>
    <Who t={t} at={65.1} x={300} bottom={FLOOR} h={340} seq={[["gs_worker_laptop", 0], ["gs_worker_relief", 67.3]]} />
    <Pop t={t} at={65.9} x={300} y={730}><Pill bg={GOLDD} fs={46}>確定申告</Pill></Pop>
    <Who t={t} at={66.3} x={800} bottom={FLOOR} h={240} seq={[["gs_wallet", 0]]} />
    <Stream t={t} at={66.6} n={10} a={[330, 860]} b={[800, 990]} h={200} gap={0.07} s={56} dur={0.5} />
    <Slam t={t} at={67.3} x={540} y={560} rot={-3}><BigTxt c={GRN} fs={92}>取り戻せることも</BigTxt></Slam>
    <Sparks t={t} at={67.35} x={540} y={560} c={YEL} n={14} r={360} />
  </>;
};

// ── カメラ ──
type CK = { at: number; y: number; z: number; fx: number; fy: number; d: number };
const CAM: CK[] = [
  { at: 0, y: S1, z: 1, fx: 540, fy: 900, d: 0.01 },
  { at: 26.0, y: S1, z: 1.06, fx: 700, fy: 900, d: 0.4 },
  { at: 26.9, y: S1, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("g13") - 0.35, y: S2, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: 43.5, y: S2, z: 1.06, fx: 540, fy: 760, d: 0.4 },
  { at: 44.6, y: S2, z: 1, fx: 540, fy: 760, d: 0.5 },
  { at: T("g18") - 0.35, y: S3, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: 56.85, y: S3, z: 1.06, fx: 720, fy: 900, d: 0.4 },
  { at: 57.6, y: S3, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("g24") - 0.35, y: S4, z: 1, fx: 540, fy: 900, d: 0.5 },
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
const SHAKES: [number, number][] = [[24.22, 7], [25.48, 7], [25.96, 9], [26.04, 12], [36.2, 7], [41.7, 9], [42.3, 9], [43.54, 12], [55.72, 7], [56.3, 7], [56.8, 9], [56.9, 12], [58.45, 7], [63.6, 8], [67.3, 10]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);
const FLASHES = [26.04, 43.54, 56.9];

const World: React.FC = () => {
  const t = useT();
  if (t < WH0 || t > 69.2) return null;
  const c = camAt(t);
  const sh = shakeAt(t);
  const drift = Math.sin(t * 0.7) * 4;
  const w = whip(t);
  const leave = ez(t, 68.55, 68.85, 0, 1, IO);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w) - 1920 * leave}px)` }}>
    <Paper bg="#FBF6D8" />
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transformOrigin: "0 0", transform: `translate(${c.fx}px, ${c.fy}px) scale(${c.z * (1 + 0.006 * Math.sin(t * 0.5))}) translate(${-c.fx + sh}px, ${-c.fy - c.y + drift + sh * 0.4}px)` }}>
      <Link t={t} at={T("g13") - 0.45} y0={S1} />
      <Link t={t} at={T("g18") - 0.45} y0={S2} />
      <Link t={t} at={T("g24") - 0.45} y0={S3} />
      <div style={{ position: "absolute", left: 0, top: S1, width: W, height: 1920 }}><Point1 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S2, width: W, height: 1920 }}><Point2 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S3, width: W, height: 1920 }}><Point3 t={t} /></div>
      <div style={{ position: "absolute", left: 0, top: S4, width: W, height: 1920 }}><Point4 t={t} /></div>
    </div>
  </div>;
};
const End: React.FC = () => { const t = useT(); if (t < 68.5) return null; return <><Paper bg="#FBF6D8" /><Closing t={t} /></>; };

const Note: React.FC<{ t: number; at: number; out: number; children: React.ReactNode }> = ({ t, at, out, children }) => {
  const o = interpolate(t, [at, at + 0.3, out - 0.3, out], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, width: 920, top: 258, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ background: "rgba(255,255,255,0.95)", border: `3px solid ${INK}`, borderRadius: 14, padding: "4px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 31, color: INK, lineHeight: 1.3, textAlign: "center" }}>{children}</div>
  </div>;
};
const Notes: React.FC = () => {
  const t = useT();
  return <>
    <Note t={t} at={21.72} out={26.9}>※給与だけの例（2025年分→2026年分）</Note>
    <Note t={t} at={27.0} out={32.2}>※基礎控除は合計所得で決まる（2026年分）</Note>
    <Note t={t} at={47.7} out={57.5}>※所得税・2026年分の話（合計上限は同じ）</Note>
    <Note t={t} at={65.04} out={68.6}>※取り戻す申告は5年以内にできます</Note>
  </>;
};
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
    sf("u03s", 1.2, 0.13), sf("u02s", 1.5, 0.1), sf("u05s", 2.3, 0.1), ...Array.from({ length: 5 }, (_, k) => sf("u06", 2.6 + k * 0.08, 0.05)), sf("u04", 2.98, 0.18),
    sf("u02s", 4.45, 0.1), sf("u02s", 4.6, 0.1), sf("u02s", 4.75, 0.1), sf("u03s", 4.92, 0.13),
    sf("u05s", 5.5, 0.1), sf("u02s", 6.0, 0.1), sf("u03s", 7.3, 0.13), sf("u05s", 7.35, 0.08), sf("u03s", 7.9, 0.15),
    sf("u02s", 8.2, 0.1), sf("u02s", 8.5, 0.1), sf("u02s", 8.86, 0.1),
    sf("u05s", 9.64, 0.1), sf("u08", 10.3, 0.11), sf("u03s", 12.6, 0.13), sf("u03s", 13.02, 0.13), sf("u03s", 12.86, 0.12),
    ...Array.from({ length: 6 }, (_, k) => sf("u06", 13.7 + k * 0.1, 0.05)), sf("u03", 14.28, 0.16),
    sf("u02s", 15.3, 0.1), sf("u02s", 15.42, 0.1), sf("u02s", 15.54, 0.1), sf("u08", 16.04, 0.1), sf("u08", 16.18, 0.1), sf("u08", 16.32, 0.1), sf("u03s", 16.44, 0.12),
    sf("u05s", 17.9, 0.1), sf("u03s", 18.4, 0.12), sf("u08", 19.46, 0.12),
    sf("u05s", WH0 - 0.3, 0.12), sf("u03", WH0 + WHD, 0.11),
    sf("u02s", 20.9, 0.1), sf("u02s", 21.3, 0.1), sf("u02s", 22.24, 0.1), sf("u02s", 22.7, 0.1), sf("u03s", 24.22, 0.13), sf("u03s", 25.48, 0.13), sf("u03s", 25.96, 0.14), sf("u04", 26.04, 0.18),
    sf("u05s", 26.92, 0.1), sf("u02s", 27.3, 0.1), ...Array.from({ length: 3 }, (_, k) => sf("u06", 27.6 + k * 0.25, 0.05)), sf("u03s", 28.3, 0.12), sf("u02s", 30.5, 0.1), sf("u05s", 30.9, 0.08),
    sf("u05s", T("g13") - 0.35, 0.12), sf("u02s", 32.9, 0.1), sf("u02s", 34.3, 0.1), sf("u02s", 35.0, 0.1), sf("u03s", 36.2, 0.12), sf("u02s", 37.6, 0.1), sf("u02s", 38.1, 0.1),
    sf("u02s", 40.8, 0.1), sf("u02s", 41.1, 0.1), sf("u03s", 41.7, 0.13), sf("u03s", 42.3, 0.13), sf("u03", 43.54, 0.15),
    sf("u05s", T("g18") - 0.35, 0.12), sf("u02s", 46.0, 0.1), sf("u03s", 47.75, 0.12), sf("u02s", 48.4, 0.1), sf("u02s", 49.2, 0.1), sf("u02s", 52.4, 0.1),
    sf("u03s", 55.72, 0.13), sf("u03s", 56.3, 0.13), sf("u03s", 56.8, 0.14), sf("u04", 56.9, 0.18),
    sf("u05s", 57.9, 0.1), sf("u03s", 58.45, 0.12), sf("u02s", 60.1, 0.1), sf("u08", 61.2, 0.11),
    sf("u05s", T("g24") - 0.35, 0.12), sf("u02s", 62.5, 0.1), sf("u03s", 63.6, 0.12), sf("u02s", 65.1, 0.1), sf("u02s", 65.9, 0.1), ...Array.from({ length: 6 }, (_, k) => sf("u06", 66.6 + k * 0.08, 0.05)), sf("u08", 67.3, 0.12),
    sf("u05s", 68.8, 0.1), sf("u02s", 70.36, 0.1), sf("u02s", 70.9, 0.1), sf("u04", FOL + 0.3, 0.16),
  ].filter((x) => x.at >= 30),
];

export const GensenReel3: React.FC = () => {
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
    <End />
    <Speed t={t} />
    <Flash />
    <Notes />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)", opacity: capO(t) }}><TypeCap subs={SUBS} end={GS3_END} from={TR} top={1372} /></div>
  </AbsoluteFill>;
};
