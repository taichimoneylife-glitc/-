import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, EXPO, spr, rnd, Coin, Burst, TypeCap, Paper, buildTiming } from "../moshi/reelKit";

// ════════════════════════════════════════════════════════════════════
//  2027年 育休を取るパパ（12/29）：声＝たいちクローン v4 全部（public/ikukyu-narration.wav・66.3秒）
//  設計：assets/ikukyu_blueprint.md ／ 台本と裏取り：assets/script_ikukyu.md
//  冒頭 0〜20.1秒（「解説します」まで）＝教育資金v12の型：全身のたいちが行ごとにポーズを変えて話す＋黄・緑の動く柄＋真ん中に大きな絵
//  20.1秒〜＝「ピッピッ」で図解へ：白いカード＋立体の積み木＋重さのある動き＋寄り。図解にたいちは出さない
// ════════════════════════════════════════════════════════════════════
const LINES: [string, string][] = [
  ["p1", "1つ目が|*社会保険料の免除*"], ["p2", "例えば 同じ*7日間*の育休でも"], ["p3", "*月の途中*で取るのと"], ["p4", "*月末*を含めて取るのとでは"],
  ["p5", "手取りに!数万円!の差が|出ることもあります"], ["p6", "*月末*を含めるだけで"], ["p7", "その月の社会保険料が|*免除*されるからです"],
  ["q1", "2つ目が|*産後パパ育休*"], ["q2", "子どもが生まれてから|*8週間以内*に"], ["q3", "*14日以上*取得して|条件を満たせば"], ["q4", "給付が*上乗せ*されます"],
  ["q5", "給付金には|*税金がかからない*ので"], ["q6", "社会保険料の免除と|合わせると"], ["q7", "手取りは*10割相当*になります"],
  ["q8", "さらに産後パパ育休は|普通の育休とは*別枠*なので"], ["q9", "その後も育休を|*2回*に分けて取れます"],
  ["e1", "育休は 何日休むかだけではなく"], ["e2", "*いつ* *どの制度*を使って|休むかも大切です"], ["e3", "お金の不安だけで|育休を諦めるのはもったいないので"],
  ["e4", "休む日を決める前に"], ["e5", "*夫婦で*育休の取り方を|考えてみてください"],
];
const VOICE: Record<string, number> = {
  p1: 20.14, p2: 22.16, p3: 24.6, p4: 26.1, p5: 27.86, p6: 29.7, p7: 31.28,
  q1: 33.82, q2: 35.6, q3: 37.78, q4: 40.56, q5: 41.72, q6: 44.02, q7: 45.68, q8: 47.6, q9: 51.0,
  e1: 53.84, e2: 56.0, e3: 58.86, e4: 62.06, e5: 63.36,
};
const { T, SUBS } = buildTiming(LINES, VOICE, 65.9, 8, 0.3);
// 12/29 声を録り直し版（「月の途中で取るのと」と「月末を含めて」の間が詰まった版）に差し替え。
// 絵の時刻は前の声のまま書いてあるので、言葉の始まりどうしを結んで読み替える（old → new）
const TP: [number, number][] = [
  [0, 0], [1.04, 0.98], [1.72, 1.66], [2.24, 2.14], [3.24, 3.16], [3.86, 3.8], [5.4, 5.32], [6.6, 6.42], [8.44, 8.32], [9.12, 8.94], [9.88, 9.72],
  [10.98, 11.08], [12.06, 12.02], [13.64, 13.8], [14.66, 14.78], [15.52, 15.92], [17.94, 18.2], [18.74, 18.92], [19.6, 19.78], [20.14, 20.34],
  [21.84, 22.04], [22.16, 22.42], [23.22, 23.38], [24.6, 24.54], [26.1, 26.1], [26.38, 26.38], [27.86, 27.78], [28.18, 28.36], [29.7, 29.98],
  [31.28, 31.48], [32.78, 32.98], [33.82, 34.02], [35.6, 35.82], [36.6, 36.78], [37.78, 38.26], [39.32, 39.6], [40.56, 40.82], [41.72, 42.02],
  [42.52, 42.7], [44.02, 44.22], [45.68, 45.9], [46.22, 46.46], [47.6, 47.84], [48.14, 48.36], [49.24, 49.74], [50.32, 50.62], [51.0, 51.76],
  [52.62, 52.92], [53.84, 54.1], [54.58, 54.82], [56.0, 56.32], [56.58, 56.88], [58.86, 59.04], [61.12, 61.34], [62.06, 62.38], [63.36, 63.88],
  [64.02, 64.24], [65.9, 66.18],
];
// 12/29 さらに声の間を全部 0.1秒まで詰めた（16か所・計2.97秒）。録り直し版 → 詰めた版 の読み替え（間の前後0.15秒で少しだけ速める）
const TQ: [number, number][] = [[0, 0], [1.84, 1.84], [2.264, 2.14], [3.754, 3.63], [4.181, 3.93], [6.407, 6.156], [6.767, 6.456], [8.305, 7.994], [8.753, 8.294], [13.218, 12.759], [14.034, 13.059], [22.248, 21.273], [22.632, 21.573], [24.571, 23.512], [25.071, 23.812], [29.975, 28.716], [30.398, 29.016], [35.59, 34.208], [35.958, 34.508], [37.8, 36.35], [38.509, 36.65], [47.705, 45.846], [48.113, 46.146], [51.446, 49.479], [52.011, 49.779], [53.938, 51.706], [54.416, 52.006], [56.425, 54.015], [56.784, 54.315], [58.947, 56.478], [59.301, 56.778], [61.962, 59.439], [62.71, 59.739], [70, 67.029]];
const lin = (P: [number, number][], x: number, i: 0 | 1) => { const j = 1 - i; for (let k = 1; k < P.length; k++) if (x <= P[k][i]) { const [a, b] = [P[k - 1], P[k]]; return a[j] + (b[j] - a[j]) * ((x - a[i]) / Math.max(1e-6, b[i] - a[i])); } const b = P[P.length - 1]; return b[j] + (x - b[i]); };
const n2o = (t: number) => (t <= 0 ? t : lin(TP, lin(TQ, t, 1), 1));
const o2n = (t: number) => (t <= 0 ? t : lin(TQ, lin(TP, t, 0), 0));
export const IK_END = 63.2 + 0.38;
export const IKUKYU_FRAMES = Math.ceil(IK_END * 30);
const TR = 20.14; // 図解の頭（「1つ目が」）

const W = 1080;
const S1 = 0, S2 = 1920, S3 = 3840, S4 = 5760;
const FLOOR = 1140;

// ── 小道具 ──
const IO = Easing.inOut(Easing.cubic);
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const ez = (t: number, a: number, b: number, from: number, to: number, e = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
const useT = () => n2o(useCurrentFrame() / 30);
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

// ══════════ 冒頭（0〜20.1）＝教育資金v12の型 ══════════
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
  [0, "sun", "#1E8C4E", "#2FA65A", "iris"], [2.24, "coins", "#FFD43B", "#F2BC1B", "slash"], [3.86, "stripe", "#2FA65A", "#45B866", "up"],
  [5.4, "grid", "#FFE14D", "#F5C518", "iris"], [6.6, "rings", "#22995A", "#3DB872", "slash"], [8.44, "dots", "#FFD43B", "#FFE98A", "up"],
  [10.98, "wave", "#8BCB3A", "#A3DA55", "iris"], [13.64, "sun", "#FFC20E", "#FFDD55", "slash"], [15.52, "check", "#2FA65A", "#45B866", "up"],
  [17.94, "coins", "#FFD43B", "#F2BC1B", "iris"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
// 字幕（太いフチ・*黄色*・上）
const ICAP: [number, [string, number][], number?][] = [
  [0, []],
  [2.24, [["取り方を", 2.24], ["間違えると", 2.72], ["*大損*します", 3.24]]],
  [3.86, [["育休を", 3.86], ["取りたいけど", 4.56]]],
  [5.4, [["給料が", 5.4], ["*減る*のが", 5.86], ["不安", 6.3]]],
  [6.6, [["そう思っている", 6.6], ["*パパ*も", 7.5], ["多いと思います", 7.84]], 68],
  [8.44, [["しかも", 8.44], ["*月の途中*で", 9.12], ["*数日だけ*休むと", 9.88]], 68],
  [10.98, [["社会保険料は", 10.98], ["*1円も*", 12.06], ["免除されません", 12.72]], 68],
  [13.64, [["でも 育休は", 13.64], ["*取り方*によって", 14.66]]],
  [15.52, [["*手取り*を", 15.52], ["ほとんど減らさずに", 16.02], ["休むこともできるので", 17.0]], 62],
  [17.94, [["今回は", 17.94], ["*2つのポイント*を", 18.74], ["解説します", 19.6]]],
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
// たいち（全身・行ごとにポーズ）
const FG: [number, string, number][] = [
  [0.0, "point_viewer", 0], [2.24, "cross_no", 0], [3.86, "think_chin", -20], [5.4, "head_hold", 0], [6.6, "open_arms", 0],
  [8.44, "one_finger", 20], [10.98, "jaw_drop", 0], [13.64, "idea_clap", 0], [15.52, "thumbs_up", -16], [17.94, "explain_both", 0], [19.6, "present", 0],
];
const useAmp = () => {
  const f = useCurrentFrame();
  const ad = useAudioData(staticFile("ikukyu-narration.wav"));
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

const Intro: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.5) return null;
  const el: React.ReactNode[] = [];
  const DAD = pick("ik_dad_baby", "kn18_family_baby");
  // S0 緑のボードに「2027年／育休を取る／パパへ」を1語ずつ打ち込む（12/29 冒頭を強く）
  let o = win(t, 0, 2.24);
  if (o > 0) {
    const s = popK(t, 0.0, 9, 200);
    const word = (txt: string, at: number, y: number, fs: number, c: string, rot: number) => {
      if (t < at) return null;
      const q = t - at, sc = interpolate(q, [0, 0.09, 0.16, 0.24], [3.2, 0.9, 1.06, 1], clamp);
      return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${sc}) rotate(${rot}deg)`, opacity: Math.min(1, q / 0.05), ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.12)}px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: `0 ${fs * 0.07}px 0 ${INK}` }}>{txt}</div>;
    };
    el.push(<div key="s0" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 125, top: 440, width: 830, height: 640, background: "#1F6B45", border: `16px solid #B98C4E`, outline: `6px solid ${INK}`, borderRadius: 28, boxShadow: `0 16px 0 ${INK}`, transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, transformOrigin: "50% 50%", backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 3px)", backgroundSize: "30px 30px" }} />
      {word("2027年", 0.02, 580, 190, YEL, -4)}
      {word("育休を取る", 1.04, 790, 130, "#fff", 0)}
      {word("パパへ", 1.72, 970, 150, YEL, 3)}
      <Burst at={o2n(0.1)} x={540} y={580} c={YEL} n={16} r={420} />
      <Burst at={o2n(1.75)} x={540} y={970} c={YEL} n={14} r={360} seed={3} />
      <div style={{ position: "absolute", left: 875 - 125, top: 1150 - 250, width: 250, height: 250, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${popK(t, 1.2, 9, 180)}) rotate(${Math.sin(t * 3) * 3}deg)`, transformOrigin: "50% 100%" }}><Pic n={DAD} h={235} /></div>
    </div>);
  }
  // S1 取り方を間違えると → 「大損」を画面いっぱいにパーン
  o = win(t, 2.24, 3.86);
  if (o > 0) {
    const s = popK(t, 2.26, 9, 200);
    const hit = 3.24, blown = ez(t, hit, hit + 0.25, 0, 1);
    el.push(<div key="s1" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `scale(${(0.4 + 0.6 * s) * (1 - 0.12 * blown)}) rotate(${(1 - s) * 10 - 4 * blown}deg)`, transformOrigin: "540px 760px", filter: blown > 0 ? `brightness(${1 - 0.25 * blown})` : undefined }}>
        <Cal x={400} y={500} w={580} ch={74} fs={34} title="1か月" hl={() => 0} />
        {[12, 13, 14].map((d, i) => { const at = 2.4 + i * 0.12; if (t < at) return null; const p = calXY(400, 500, 580, 74, d); const q = interpolate(t - at, [0, 0.07, 0.13], [2.6, 0.9, 1], clamp);
          return <div key={d} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${q}) rotate(-8deg)`, ...K, fontSize: 96, color: RED, WebkitTextStroke: "7px #fff", paintOrder: "stroke fill", lineHeight: 1 }}>✕</div>; })}
        <div style={{ position: "absolute", left: 840 - 130, top: 700, transform: `scale(${popK(t, 2.5)}) rotate(${t > 2.8 ? Math.sin(t * 34) * 6 : 0}deg)` }}><Pic n="ic_wallet_coins" h={250} /></div>
      </div>
      <Stream t={t} at={2.8} n={8} a={[840, 800]} b={[960, 1200]} h={300} gap={0.05} s={56} dur={0.5} />
      {/* 大損：画面いっぱい */}
      {t >= hit ? (() => {
        const q = t - hit, sc = interpolate(q, [0, 0.1, 0.18, 0.28], [4, 0.88, 1.08, 1], clamp) * (1 + 0.025 * Math.sin(q * 14));
        return <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,-50%) scale(${sc}) rotate(${interpolate(q, [0, 0.12], [-22, -6], clamp)}deg)`, opacity: Math.min(1, q / 0.04) }}>
          <div style={{ ...K, fontSize: 400, color: RED, WebkitTextStroke: `46px #fff`, paintOrder: "stroke fill", lineHeight: 1, whiteSpace: "nowrap", filter: `drop-shadow(0 18px 0 ${INK})` }}>大損</div>
        </div>;
      })() : null}
      <Sparks t={t} at={hit + 0.05} x={540} y={820} c={RED} n={18} r={700} />
      <Sparks t={t} at={hit + 0.12} x={540} y={820} c="#fff" n={12} r={520} />
      {Array.from({ length: 18 }, (_, i) => { const q = t - hit - 0.05; if (q < 0 || q > 0.8) return null; const a = (i / 18) * Math.PI * 2 + 0.2, v = 900 + rnd(i) * 500;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * v * q - 30, top: 820 + Math.sin(a) * v * q + 900 * q * q - 30, opacity: 1 - q / 0.8 }}><Coin s={60} spin={q * 20 + i} /></div>; })}
    </div>);
  }
  // S2 育休を取りたい：パパ＋カレンダーに「育休」の帯
  o = win(t, 3.86, 5.4);
  if (o > 0) {
    const s = popK(t, 3.88, 11, 150);
    el.push(<div key="s2" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 340 - 250, top: 1080 - 500, width: 500, height: 500, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `scale(${0.5 + 0.5 * s})`, transformOrigin: "50% 100%" }}><Pic n={DAD} h={470} /></div>
      {[0, 1, 2, 3].map((i) => { const d = t - 4.0 - i * 0.28; if (d < 0) return null; const y = 640 - d * 160, xx = 330 + Math.sin(d * 5 + i) * 60 + (i - 1.5) * 50;
        return <div key={i} style={{ position: "absolute", left: xx, top: y, ...K, fontSize: 64, color: "#FF6F8E", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", opacity: Math.max(0, 1 - d / 1.3), transform: `scale(${Math.min(1, d * 4)})` }}>♥</div>; })}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `scale(${popK(t, 4.0)})`, transformOrigin: "760px 700px" }}>
        <Cal x={760} y={560} w={420} ch={58} fs={26} title="育休の予定" hl={(d) => (d >= 8 && d <= 14 ? ez(t, 4.6 + (d - 8) * 0.06, 4.75 + (d - 8) * 0.06, 0, 1) : 0)} hc="#9EE0B4" />
      </div>
      <Pop t={t} at={4.95} x={760} y={920}><Pill bg={GRN} fs={44}>育休 取りたい！</Pill></Pop>
    </div>);
  }
  // S3 給料が減るのが不安：給与明細の手取りの棒が縮む
  o = win(t, 5.4, 6.6);
  if (o > 0) {
    const s = popK(t, 5.42, 11, 160);
    const shrink = ez(t, 5.9, 6.35, 1, 0.52, Easing.out(Easing.cubic));
    el.push(<div key="s3" style={{ opacity: o }}>
      <Board x={540} y={790} w={760} h={520} s={0.5 + 0.5 * s} r={-2}>
        <div style={{ height: 96, background: GRN, borderBottom: `6px solid ${INK}`, color: "#fff", ...K, fontSize: 52, display: "flex", alignItems: "center", paddingLeft: 40 }}>給与明細</div>
        {[["支給", 1, "#CFC7B8"], ["手取り", shrink, "#55B97C"]].map(([lab, k, c], i) => (
          <div key={i} style={{ position: "absolute", left: 40, top: 150 + i * 150, display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ ...K, fontSize: 44, color: INK, width: 160 }}>{lab as string}</div>
            <div style={{ width: 480 * (k as number), height: 76, background: c as string, border: `5px solid ${INK}`, borderRadius: 14 }} />
          </div>))}
      </Board>
      {t > 5.95 ? <div style={{ position: "absolute", left: 830, top: 860, transform: `translate(-50%,-50%) translateY(${(t - 5.95) * 30}px) scale(${spr(F(t), 5.95, 8, 220)})`, ...K, fontSize: 130, color: RED, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>↓</div> : null}
      <Stream t={t} at={6.0} n={6} a={[680, 860]} b={[760, 1180]} h={80} gap={0.06} s={46} dur={0.5} />
      <Slam t={t} at={5.86} x={540} y={505} rot={-5}><BigTxt fs={120}>手取りダウン</BigTxt></Slam>
    </div>);
  }
  // S4 そう思っているパパも多い：不安顔のパパが3人に
  o = win(t, 6.6, 8.44);
  if (o > 0) {
    const WOR = pick("ik_dad_worry", "mh_dad_shock");
    el.push(<div key="s4" style={{ opacity: o }}>
      {([[540, 6.65, 470, 0], [235, 7.5, 340, -1], [845, 7.84, 340, 1]] as const).map(([x, at, h, side], i) => {
        const k = popK(t, at, 10, 170); if (k <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: x - h * 0.55, top: 1080 - h, width: h * 1.1, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateX(${(1 - k) * side * 200}px) scale(${0.4 + 0.6 * k}) translateY(${Math.sin(t * 3 + i) * 5}px)`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
          <div style={{ position: "absolute", left: "8%", right: "8%", top: "12%", bottom: 0, borderRadius: "50%", background: "rgba(255,255,255,0.85)", border: `6px solid ${INK}` }} />
          <Pic n={WOR} h={h * 0.92} style={{ position: "relative" }} />
          <div style={{ position: "absolute", right: 0, top: -30, ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${Math.sin(t * 5 + i) * 10}deg) scale(${popK(t, at + 0.2)})` }}>？</div>
        </div>;
      })}
    </div>);
  }
  // S5〜S7 1か月のカレンダー：月の途中の5日 → 免除なし → 月末へずらす
  o = t >= 8.44 && t < 15.52 ? interpolate(t, [15.42, 15.52], [1, 0], clamp) : 0;
  if (o > 0) {
    const s = popK(t, 8.46, 11, 160);
    const up = ez(t, 10.98, 11.4, 0, 1);
    const slide = ez(t, 14.66, 15.1, 0, 12, IO); // 15〜19日 → 27〜31日
    const y0 = 520 - 30 * up, sc = 1 - 0.2 * up;
    const lo = 15 + slide;
    const hl = (d: number) => {
      if (t < 9.12) return 0;
      if (t < 14.66) return d >= 15 && d <= 19 ? ez(t, 9.12 + (d - 15) * 0.1, 9.27 + (d - 15) * 0.1, 0, 1) : 0;
      return d >= Math.floor(lo + 0.5) && d <= Math.floor(lo + 0.5) + 4 ? 1 : 0;
    };
    const blkB = 1080, bh = 150;
    const brk = 15.2;
    el.push(<div key="s5" style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `scale(${(0.5 + 0.5 * s) * sc})`, transformOrigin: `540px ${y0}px` }}>
        <Cal x={540} y={y0} w={780} ch={72} fs={36} title="1か月" hl={hl} hc={t >= 15.0 ? "#9EE0B4" : GOLD} />
        {t >= 10.2 ? (() => { const p = calXY(540, y0, 780, 72, 31); return <Ring t={t} at={10.2} x={p.x} y={p.y} r={46} c={t >= 14.66 ? GRN : SUB} />; })() : null}
        {t >= 10.3 ? (() => { const p = calXY(540, y0, 780, 72, 31); return <div style={{ position: "absolute", left: p.x + 60, top: p.y - 6, transform: `translate(-50%,-50%) scale(${popK(t, 10.3)})` }}><Pill bg={t >= 14.66 ? GRN : SUB} fs={30}>月末</Pill></div>; })() : null}
      </div>
      {t >= 9.88 && t < 10.98 ? <Slam t={t} at={9.88} x={540} y={990} rot={-4}><Pill bg={GOLDD} fs={64}>数日だけ</Pill></Slam> : null}
      {t >= 11.1 && t < brk ? <>
        <Block3D x={540} bottom={blkB} w={460} h={bh} p={PR} label="社会保険料" fs={44} tf={`translateY(${dropY(t, 11.1, 160)}px) scale(${1 + squash(t, 11.4)}, ${1 - squash(t, 11.4)})`} />
        <Dust t={t} at={11.4} x={540} y={blkB} w={460} />
      </> : null}
      {t >= 14.85 && t < brk ? <Cracks t={t} at={14.85} x={540} bottom={blkB} w={460} h={bh} /> : null}
      <Shatter t={t} at={brk} x={540} bottom={blkB} w={460} h={bh} p={PR} />
      <Slam t={t} at={12.4} out={13.64} x={560} y={1000} rot={-8}><div style={{ background: "#fff", border: `10px solid ${RED}`, borderRadius: 24, padding: "4px 30px" }}><BigTxt fs={150}>免除なし</BigTxt></div></Slam>
      {t >= brk + 0.1 ? <Slam t={t} at={brk + 0.1} x={540} y={1000} rot={-4}><BigTxt c={GRN} fs={150}>免除！</BigTxt></Slam> : null}
      <Sparks t={t} at={brk + 0.1} x={540} y={1000} c={YEL} n={12} r={260} />
    </div>);
  }
  // S8 手取りをほとんど減らさずに：メーターがほぼ満タン
  o = win(t, 15.52, 17.94);
  if (o > 0) {
    const s = popK(t, 15.54, 11, 160);
    const nd = t < 15.8 ? 0 : spr(F(t), 15.8, 7, 90) * 0.94;
    const ang = -180 + 180 * nd;
    const cx = 540, cy = 1000, r = 290;
    el.push(<div key="s8" style={{ opacity: o }}>
      <Board x={540} y={800} w={860} h={540} s={0.5 + 0.5 * s}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", ...K, fontSize: 56, color: INK }}>手取り</div>
      </Board>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `scale(${0.5 + 0.5 * s})`, transformOrigin: "540px 800px" }}>
        {Array.from({ length: 10 }, (_, i) => { const a0 = Math.PI + (i / 10) * Math.PI, a1 = Math.PI + ((i + 1) / 10) * Math.PI - 0.03;
          const c = i < 3 ? "#F2A08F" : i < 6 ? "#FCE08F" : "#7FD39E";
          return <path key={i} d={`M ${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}`} fill="none" stroke={c} strokeWidth={70} />; })}
        <path d={`M ${cx - r - 38} ${cy} A ${r + 38} ${r + 38} 0 0 1 ${cx + r + 38} ${cy}`} fill="none" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${ang} ${cx} ${cy})`}><line x1={cx} y1={cy} x2={cx + r - 30} y2={cy} stroke={INK} strokeWidth={16} strokeLinecap="round" /></g>
        <circle cx={cx} cy={cy} r={30} fill={INK} />
      </svg>
      <Slam t={t} at={16.6} x={810} y={650} rot={10}><div style={{ width: 170, height: 170, borderRadius: "50%", background: GRN, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 110, color: "#fff" }}>✓</div></Slam>
      <Slam t={t} at={16.1} x={330} y={650} rot={-6}><Pill bg={GRN} fs={54}>ほぼ そのまま</Pill></Slam>
    </div>);
  }
  // S9 2つのポイント
  o = t >= 17.94 && t < TR + 0.5 ? 1 : 0;
  if (o > 0) {
    const cards: [string, string, number, string][] = [["1", "社会保険料の免除", 18.74, GRN], ["2", "産後パパ育休", 18.98, GOLDD]];
    el.push(<div key="s9">
      {cards.map(([n, lab, at, c], i) => {
        const k = popK(t, at, 10, 170); if (k <= 0) return null;
        const sh = t > 19.6 ? ez(t, 19.6 + i * 0.12, 20.0 + i * 0.12, 0, 1, IO) : 0;
        return <div key={i} style={{ position: "absolute", left: 120, top: 590 + i * 240, width: 840, height: 200, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, transform: `translateX(${(1 - k) * (i ? 300 : -300)}px) scale(${0.6 + 0.4 * k}) rotate(${i ? 1.5 : -1.5}deg)`, opacity: Math.min(1, k * 2), overflow: "hidden", display: "flex", alignItems: "center", gap: 30, paddingLeft: 30 }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: c, border: `6px solid ${INK}`, ...K, fontSize: 76, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
          <div style={{ ...K, fontSize: 66, color: INK, whiteSpace: "nowrap" }}>{lab}</div>
          {sh > 0 && sh < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, width: 90, left: `${-20 + sh * 130}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,240,170,0.9), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} /> : null}
        </div>;
      })}
    </div>);
  }
  const hits: [number, number][] = [[0.02, 10], [1.04, 8], [1.72, 10], [2.4, 6], [3.24, 30], [5.86, 12], [12.4, 18], [15.2, 16], [16.6, 10]];
  let sh = 0; hits.forEach(([h, a]) => { const d = t - h; if (d > 0 && d < 0.35) sh += Math.sin(d * 60) * a * (1 - d / 0.35); });
  // 行が変わるたびにグッと寄って戻る
  let si = 0; IB.forEach((b, j) => { if (t >= b[0]) si = j; });
  const pq = t - IB[si][0], punch = si === 0 ? 0 : Math.exp(-pq * 7) * (pq < 0 ? 0 : 1);
  const fl = [[3.24, 0.75], [12.4, 0.4], [15.2, 0.4]].reduce((a, [at, m]) => { const q = t - at; return q < 0 || q > 0.25 ? a : Math.max(a, m * (1 - q / 0.25)); }, 0);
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

// ── ① 社会保険料の免除（同じ7日間：月の途中 vs 月末を含む）──
const CY = 545, CW = 400, CH = 50;
const Point1: React.FC<{ t: number }> = ({ t }) => {
  if (t > T("q1") + 0.8) return null;
  const AX = 310, BX = 770;
  const focA = t >= 24.6 && t < 26.05 ? 1 : 0, focB = t >= 26.05 && t < 27.8 ? 1 : 0;
  const hlA = (d: number) => (d >= 10 && d <= 16 ? ez(t, 23.22 + (d - 10) * 0.07, 23.36 + (d - 10) * 0.07, 0, 1) : 0);
  const hlB = (d: number) => (d >= 25 && d <= 31 ? ez(t, 23.6 + (d - 25) * 0.07, 23.74 + (d - 25) * 0.07, 0, 1) : 0);
  const calIn = (at: number) => popK(t, at, 11, 160);
  const aIn = calIn(22.3), bIn = calIn(22.5);
  const bh = 170, dA = 24.95, dB = 26.5, brk = 27.15;
  const d31 = calXY(BX, CY, CW, CH, 31);
  const pinK = ez(t, 29.95, 30.2, 0, 1, Easing.in(Easing.quad));
  return <>
    <SecCard t={t} at={TR + 0.05} tag="ポイント①" title="社会保険料の免除" band="#CDEBD3" />
    {/* 頭：社会保険料の積み木に「免除」のハンコ */}
    {t >= 20.85 && t < 22.5 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 22.15, 22.45, 0, 1) }}>
      <Block3D x={540} bottom={FLOOR} w={560} h={240} p={PR} label="社会保険料" fs={64} tf={`translateY(${dropY(t, 20.85, 420)}px) scale(${1 + squash(t, 21.15)}, ${1 - squash(t, 21.15)})`} />
      <Dust t={t} at={21.15} x={540} y={FLOOR} w={560} />
      <Slam t={t} at={21.85} x={560} y={FLOOR - 120} rot={-12}><div style={{ width: 230, height: 230, borderRadius: "50%", border: `14px solid ${GRN}`, background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 80, color: GRN }}>免除</div></Slam>
      <Pop t={t} at={21.0} x={540} y={640}><Pic n={pick("ik_dad_payslip_worry", "nencho_payslip")} h={230} /></Pop>
    </div> : null}
    {/* 2つのカレンダー */}
    {([[AX, aIn, hlA, focA, focB, "月の途中の7日", SUB], [BX, bIn, hlB, focB, focA, "月末を含む7日", GRN]] as const).map(([x, k, hl, me, other, lab, c], i) => k > 0 ? (
      <div key={i} style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `scale(${(0.5 + 0.5 * k) * (1 + 0.04 * me)})`, transformOrigin: `${x}px ${CY + 150}px`, opacity: Math.min(1, k * 2) }}>
        <Cal x={x} y={CY} w={CW} ch={CH} fs={28} title={lab} band={c} hl={hl} dim={other} hc={i === 1 && t >= 32.78 ? "#9EE0B4" : GOLD} />
      </div>) : null)}
    {/* 月末に赤丸 → ピン */}
    <Ring t={t} at={26.4} x={d31.x} y={d31.y} r={30} />
    {t >= 26.5 && t < 29.6 ? <Pop t={t} at={26.5} x={d31.x + 8} y={d31.y + 62} out={29.6}><Pill bg={RED} fs={28}>月末</Pill></Pop> : null}
    {t >= 29.95 ? <div style={{ position: "absolute", left: d31.x, top: d31.y - 30 - (1 - pinK) * 200, transform: `translate(-50%,-100%) rotate(${12 * (1 - pinK)}deg)` }}>
      <svg width={60} height={110} style={{ overflow: "visible" }}><line x1={30} y1={50} x2={30} y2={108} stroke={INK} strokeWidth={7} strokeLinecap="round" /><circle cx={30} cy={30} r={26} fill={RED} stroke={INK} strokeWidth={6} /><circle cx={22} cy={22} r={7} fill="#fff" opacity={0.7} /></svg>
    </div> : null}
    <Sparks t={t} at={30.2} x={d31.x} y={d31.y} c={RED} n={10} r={90} />
    {/* 社会保険料の積み木：Aは払う／Bは割れて0円 */}
    {t >= dA ? <>
      <Block3D x={AX} bottom={FLOOR} w={300} h={bh} p={PR} label="社会保険料" amt="払う" fs={38} tf={`translateY(${dropY(t, dA, 420)}px) scale(${1 + squash(t, dA + 0.3)}, ${1 - squash(t, dA + 0.3)})`} />
      <Dust t={t} at={dA + 0.3} x={AX} y={FLOOR} w={300} />
    </> : null}
    {t >= dB && t < brk ? <>
      <Block3D x={BX} bottom={FLOOR} w={300} h={bh} p={PR} label="社会保険料" amt="払う" fs={38} tf={`translateY(${dropY(t, dB, 420)}px) scale(${1 + squash(t, dB + 0.3)}, ${1 - squash(t, dB + 0.3)})`} />
      <Dust t={t} at={dB + 0.3} x={BX} y={FLOOR} w={300} />
      <Cracks t={t} at={brk - 0.3} x={BX} bottom={FLOOR} w={300} h={bh} />
    </> : null}
    <Shatter t={t} at={brk} x={BX} bottom={FLOOR} w={300} h={bh} p={PR} />
    {t >= brk + 0.15 ? <>
      <Block3D x={BX} bottom={FLOOR} w={300} h={bh} p={{ ...PK, ink: GRN }} dash label="免除で" amt="0円" fs={40} o={ez(t, brk + 0.15, brk + 0.45, 0, 1)} />
    </> : null}
    {/* 差：数万円 → 例 約4万円 */}
    <Slam t={t} at={28.2} out={29.7} x={540} y={902} rot={-3}><BigTxt fs={82}>数万円の差</BigTxt></Slam>
    {t >= 28.6 ? <Pop t={t} at={28.6} x={540} y={1222}><div style={{ background: "#FFF4C8", border: `4px solid ${INK}`, borderRadius: 18, padding: "6px 24px", ...K, fontSize: 38, color: INK }}>例）月給30万円なら 約<span style={{ color: RED, fontSize: 52 }}>{Math.round(ez(t, 28.7, 29.4, 0, 4, Easing.out(Easing.cubic)))}</span>万円</div></Pop> : null}
    {/* 月末に育休中ならその月は免除 */}
    {t >= 30.4 ? <Pop t={t} at={30.4} x={540} y={900}><div style={{ background: GRN, border: `5px solid ${INK}`, borderRadius: 20, padding: "8px 30px", ...K, fontSize: 44, color: "#fff", boxShadow: "0 8px 0 rgba(46,44,38,0.85)" }}>月末に育休中なら その月は<span style={{ color: YEL }}>免除</span></div></Pop> : null}
    <Slam t={t} at={32.8} x={BX} y={CY + 165} rot={-14}><div style={{ width: 200, height: 200, borderRadius: "50%", border: `12px solid ${GRN}`, background: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: GRN }}>免除</div></Slam>
  </>;
};

// ── ② 産後パパ育休（8週間以内に14日以上 → 67%＋13%＝80% → 非課税・社保0円 → 手取り10割相当）──
const Point2: React.FC<{ t: number }> = ({ t }) => {
  const a = T("q1");
  if (t < a - 0.5 || t > T("q8") + 0.8) return null;
  const tlOut = 1 - ez(t, 45.5, 45.9, 0, 1);
  const LY = 600, X0 = 170, X1 = 900;
  const band = ez(t, 36.6, 37.3, 0, 1);
  const LX = 270, RX = 760, CW2 = 220, U = 3.6;
  const lIn = ez(t, 40.0, 40.4, 0, 1), rIn = ez(t, 40.56, 40.9, 0, 1);
  const dTop = 40.95;
  const BABY = pick("ik_baby_newborn", "kn_family_baby");
  const tagIn = (at: number, x: number, y: number, lab: string, c: string) => {
    if (t < at) return null;
    const p = arc(t, at, 0.45, 1100, 700, x, y, 160);
    const o = 1 - ez(t, 45.8, 46.1, 0, 1);
    return <div style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) rotate(${(1 - p.k) * 30 - 4}deg) scale(${1 + squash(t, at + 0.45, 0.2)})`, opacity: o }}><Pill bg={c} fs={34}>{lab}</Pill></div>;
  };
  const eq = ez(t, 45.9, 46.3, 0, 1);
  return <>
    <SecCard t={t} at={a - 0.2} tag="ポイント②" title="産後パパ育休" band="#FCE3A0" tagBg={GOLDD} />
    <Who t={t} at={34.3} out={40.0} x={540} bottom={FLOOR} h={390} seq={[[pick("ik_dad_baby", "kn18_family_baby"), 0]]} />
    {/* 時間の線：誕生 → 8週間 */}
    <div style={{ opacity: tlOut }}>
      {t >= 35.6 ? <>
        <div style={{ position: "absolute", left: X0, top: LY - 4, width: (X1 - X0) * ez(t, 35.6, 36.1, 0, 1), height: 8, background: INK, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: X0 - 55, top: LY - 118, transform: `scale(${popK(t, 35.7)})`, transformOrigin: "50% 100%" }}><div style={{ width: 110, height: 110, borderRadius: "50%", background: "#fff", border: `5px solid ${INK}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}><Pic n={BABY} h={104} /></div></div>
        <Pop t={t} at={35.9} x={X0} y={LY + 34}><div style={{ ...K, fontSize: 32, color: INK }}>誕生</div></Pop>
      </> : null}
      {band > 0 ? <div style={{ position: "absolute", left: X0, top: LY - 26, width: (X1 - 60 - X0) * band, height: 52, background: "rgba(243,188,58,0.55)", border: `4px solid ${GOLDD}`, borderRadius: 14 }} /> : null}
      <Pop t={t} at={36.8} x={620} y={LY - 66}><Pill bg={GOLDD} fs={38}>8週間以内</Pill></Pop>
      {Array.from({ length: 14 }, (_, i) => { const at = 37.8 + i * 0.05; if (t < at) return null; const k = popK(t, at, 10, 220);
        return <div key={i} style={{ position: "absolute", left: 200 + (i % 7) * 40, top: LY + 70 + Math.floor(i / 7) * 40, width: 34, height: 34, borderRadius: 8, background: GRN, border: `3px solid ${INK}`, transform: `scale(${k})` }} />; })}
      <Pop t={t} at={38.4} x={610} y={LY + 110}><Pill bg={GRN} fs={40}>14日以上</Pill></Pop>
      <Pop t={t} at={39.4} x={800} y={LY + 110}><Pill bg="#fff" c={INK} fs={32}>＋条件</Pill></Pop>
    </div>
    {/* 休む前：手取り＋税・社保 ／ 育休中：給付67%＋13% */}
    {lIn > 0 ? <>
      <Block3D x={LX} bottom={FLOOR} w={CW2} h={80 * U * lIn} p={PK} label={lIn > 0.6 ? "手取り" : undefined} fs={40} seed={1} />
      <Block3D x={LX} bottom={FLOOR - 80 * U} w={CW2} h={20 * U * ez(t, 40.25, 40.5, 0, 1)} p={PR} stripe label="税・社保" fs={30} shadow={false} />
      <Pop t={t} at={40.1} x={LX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: INK }}>休む前</div></Pop>
    </> : null}
    {rIn > 0 ? <>
      <Block3D x={RX} bottom={FLOOR} w={CW2} h={67 * U * rIn} p={PG} label={rIn > 0.6 ? "給付 67%" : undefined} fs={38} seed={2} glow={ez(t, 41.3, 41.6, 0, 1) * (1 - ez(t, 41.6, 42.2, 0, 1))} />
      <Pop t={t} at={40.65} x={RX} y={FLOOR + 44}><div style={{ ...K, fontSize: 36, color: INK }}>育休中</div></Pop>
    </> : null}
    {t >= dTop ? <>
      <Block3D x={RX} bottom={FLOOR - 67 * U} w={CW2} h={13 * U} p={PA} label="＋13%" fs={30} shadow={false} tf={`translateY(${dropY(t, dTop, 380)}px) scale(${1 + squash(t, dTop + 0.3)}, ${1 - squash(t, dTop + 0.3)})`} />
      <Dust t={t} at={dTop + 0.3} x={RX} y={FLOOR - 67 * U} w={CW2} />
      <Sparks t={t} at={dTop + 0.3} x={RX} y={FLOOR - 80 * U} n={10} r={120} />
    </> : null}
    {t >= 41.3 ? <Pop t={t} at={41.3} x={RX + 10} y={FLOOR - 80 * U - 70}><div style={{ ...K, fontSize: 64, color: GOLDD, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>{Math.round(ez(t, 41.3, 41.8, 67, 80, Easing.out(Easing.cubic)))}%</div></Pop> : null}
    {tagIn(42.55, 526, 950, "非課税", GRN)}
    {tagIn(44.1, 526, 1050, "社保0円", GRN)}
    {/* ＝ 手取り10割相当 */}
    {eq > 0 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={LX - CW2 / 2} y1={FLOOR - 80 * U} x2={LX - CW2 / 2 + (RX + CW2 / 2 + 22 - (LX - CW2 / 2)) * eq} y2={FLOOR - 80 * U} stroke={GOLDD} strokeWidth={8} strokeDasharray="20 12" />
    </svg> : null}
    <Slam t={t} at={46.0} x={515} y={FLOOR - 80 * U + 120} rot={0}><div style={{ ...K, fontSize: 110, color: GOLDD, WebkitTextStroke: "12px #fff", paintOrder: "stroke fill" }}>＝</div></Slam>
    <Slam t={t} at={46.25} x={540} y={640} rot={-3}><BigTxt c={GRN} fs={100}>手取り10割相当</BigTxt></Slam>
    <Sparks t={t} at={46.3} x={540} y={640} c={YEL} n={14} r={360} />
  </>;
};

// ── ③ 別枠で、そのあと育休を2回 ──
const Point3: React.FC<{ t: number }> = ({ t }) => {
  const a = T("q8");
  if (t < a - 0.5 || t > T("e1") + 0.8) return null;
  const IMG = pick("ik_dad_baby", "kn18_family_baby");
  const bh = 280;
  const ghost = ez(t, 49.3, 49.7, 0, 1) * (1 - ez(t, 52.0, 52.3, 0, 1));
  const wall = ez(t, 50.3, 50.5, 0, 1);
  const br = ez(t, 53.0, 53.4, 0, 1);
  return <>
    <SecCard t={t} at={a - 0.2} tag="さらに" title="育休は別枠で2回" band="#CDEBD3" />
    <Who t={t} at={47.9} x={600} bottom={790} h={300} seq={[[IMG, 0]]} />
    {/* 床＝時間の線 */}
    <Pop t={t} at={48.0} x={150} y={FLOOR + 44}><div style={{ ...K, fontSize: 32, color: INK }}>誕生</div></Pop>
    <Pop t={t} at={48.1} x={790} y={FLOOR + 44}><div style={{ ...K, fontSize: 32, color: INK }}>1歳 →</div></Pop>
    {t >= 48.2 ? <>
      <Block3D x={235} bottom={FLOOR} w={220} h={bh} p={PG} label={<>産後パパ<br />育休</>} fs={40} tf={`translateY(${dropY(t, 48.2, 420)}px) scale(${1 + squash(t, 48.5)}, ${1 - squash(t, 48.5)})`} seed={3} />
      <Dust t={t} at={48.5} x={235} y={FLOOR} w={220} />
    </> : null}
    {ghost > 0 ? <Block3D x={650} bottom={FLOOR} w={440} h={bh} p={PK} dash label="普通の育休" fs={44} o={ghost} /> : null}
    {wall > 0 ? <div style={{ position: "absolute", left: 384, top: FLOOR - bh - 60 + (1 - wall) * -200, width: 0, height: bh + 60, borderLeft: `8px dashed ${RED}`, opacity: wall }} /> : null}
    <Slam t={t} at={50.4} x={384} y={FLOOR - bh - 92} rot={-4}><Pill bg={RED} fs={44}>別枠</Pill></Slam>
    {t >= 52.3 ? <>
      <Block3D x={540} bottom={FLOOR} w={200} h={bh} p={PK} label="育休①" fs={42} tf={`translateY(${dropY(t, 52.3, 420)}px) scale(${1 + squash(t, 52.6)}, ${1 - squash(t, 52.6)})`} seed={4} />
      <Dust t={t} at={52.6} x={540} y={FLOOR} w={200} />
    </> : null}
    {t >= 52.75 ? <>
      <Block3D x={790} bottom={FLOOR} w={200} h={bh} p={PK} label="育休②" fs={42} tf={`translateY(${dropY(t, 52.75, 420)}px) scale(${1 + squash(t, 53.05)}, ${1 - squash(t, 53.05)})`} seed={5} />
      <Dust t={t} at={53.05} x={790} y={FLOOR} w={200} />
    </> : null}
    {br > 0 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={`M 440 ${FLOOR - bh - 40} L 440 ${FLOOR - bh - 70} L 912 ${FLOOR - bh - 70} L 912 ${FLOOR - bh - 40}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - br} />
    </svg> : null}
    <Pop t={t} at={53.2} x={676} y={FLOOR - bh - 112}><Pill bg={GRN} fs={40}>2回に分けて取れる</Pill></Pop>
  </>;
};

// ── ④ まとめ：何日？より いつ・どの制度 → 夫婦で ──
const Point4: React.FC<{ t: number }> = ({ t }) => {
  const a = T("e1");
  if (t < a - 0.5) return null;
  const p1o = 1 - ez(t, 61.9, 62.2, 0, 1);
  const strike = ez(t, 55.5, 55.8, 0, 1);
  const mv = ez(t, 55.8, 56.2, 0, 1, IO);
  const WOR = pick("ik_dad_worry", "mh_dad_shock"), HAP = pick("ik_dad_baby", "mh_dad_relax");
  const CPL = pick("ik_couple_calendar", "kn18_couple_talk");
  return <>
    <SecCard t={t} at={a - 0.2} tag="まとめ" title="いつ・どの制度で" band="#FCE3A0" tagBg={GRN} />
    <div style={{ opacity: p1o }}>
      {t >= 54.6 ? <div style={{ position: "absolute", left: 540 - 300 * mv, top: 640 - 60 * mv, transform: `translate(-50%,-50%) scale(${popK(t, 54.6) * (1 - 0.35 * mv)})`, opacity: 1 - 0.55 * strike }}>
        <Pill bg="#fff" c={INK} fs={72}>何日？</Pill>
        <div style={{ position: "absolute", left: -10, top: "50%", width: `${110 * strike}%`, height: 10, background: SUB, borderRadius: 5, transform: "rotate(-8deg)" }} />
      </div> : null}
      <Pop t={t} at={56.1} x={660} y={560}><Pill bg={GOLD} c={INK} fs={64}>いつ？</Pill></Pop>
      <Pop t={t} at={56.6} x={660} y={690}><Pill bg={GRN} fs={64}>どの制度？</Pill></Pop>
      <div style={{ opacity: 1 - ez(t, 58.55, 58.85, 0, 1) }}>
        {t >= 56.4 && t < 58.9 ? <div style={{ position: "absolute", inset: 0, transform: `scale(${popK(t, 56.4)})`, transformOrigin: "330px 900px" }}>
          <Cal x={330} y={790} w={330} ch={44} fs={22} title="月末を含める" hl={(d) => (d >= 25 ? 1 : 0)} />
          {(() => { const p = calXY(330, 790, 330, 44, 31); return <Ring t={t} at={56.8} x={p.x} y={p.y} r={26} />; })()}
        </div> : null}
        {t >= 57.0 && t < 58.9 ? <>
          <Block3D x={740} bottom={FLOOR - 30} w={260} h={230} p={PG} label={<>産後パパ<br />育休</>} fs={40} tf={`translateY(${dropY(t, 57.0, 300)}px) scale(${1 + squash(t, 57.3)}, ${1 - squash(t, 57.3)})`} />
          <Dust t={t} at={57.3} x={740} y={FLOOR - 30} w={260} />
        </> : null}
      </div>
      <Who t={t} at={58.9} x={540} bottom={FLOOR} h={380} seq={[[WOR, 0], [HAP, 61.12]]} />
      <Pop t={t} at={59.4} x={250} y={930}><Pill bg={RED} fs={42}>お金の不安</Pill></Pop>
      {t >= 61.12 ? <Slam t={t} at={61.2} x={770} y={860} rot={6}><Pill bg={GRN} fs={40}>もったいない</Pill></Slam> : null}
      <Sparks t={t} at={61.2} x={540} y={900} c={YEL} n={12} r={220} />
    </div>
    <Who t={t} at={62.15} x={540} bottom={FLOOR} h={500} seq={[[CPL, 0]]} />
    {[0, 1, 2].map((i) => { const d = t - 63.4 - i * 0.25; if (d < 0) return null; const y = 700 - d * 150, xx = 540 + (i - 1) * 140 + Math.sin(d * 5 + i) * 30;
      return <div key={i} style={{ position: "absolute", left: xx, top: y, ...K, fontSize: 58, color: "#FF6F8E", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", opacity: Math.max(0, 1 - d / 1.4), transform: `scale(${Math.min(1, d * 4)})` }}>♥</div>; })}
    <Slam t={t} at={63.4} out={64.05} x={540} y={560} rot={-3}><Pill bg={GRN} fs={56}>夫婦で</Pill></Slam>
    <Pop t={t} at={64.1} x={330} y={540}><Pill bg="#fff" c={INK} fs={40}><span style={{ color: GRN }}>✓</span> 月末を含める</Pill></Pop>
    <Pop t={t} at={64.5} x={740} y={540}><Pill bg="#fff" c={INK} fs={40}><span style={{ color: GRN }}>✓</span> 産後パパ育休</Pill></Pop>
  </>;
};

// ── カメラ ──
type CK = { at: number; y: number; z: number; fx: number; fy: number; d: number };
const CAM: CK[] = [
  { at: 0, y: S1, z: 1, fx: 540, fy: 900, d: 0.01 },
  { at: 28.15, y: S1, z: 1.06, fx: 540, fy: 920, d: 0.4 },
  { at: 29.65, y: S1, z: 1, fx: 540, fy: 920, d: 0.5 },
  { at: T("q1") - 0.35, y: S2, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: 46.2, y: S2, z: 1.07, fx: 540, fy: 820, d: 0.4 },
  { at: 47.0, y: S2, z: 1, fx: 540, fy: 820, d: 0.5 },
  { at: T("q8") - 0.35, y: S3, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("e1") - 0.35, y: S4, z: 1, fx: 540, fy: 900, d: 0.5 },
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
const SHAKES: [number, number][] = [[25.25, 8], [26.8, 8], [27.15, 10], [28.2, 12], [41.25, 8], [46.25, 12], [48.5, 8], [50.4, 9], [52.6, 7], [53.05, 7]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);
const FLASHES = [28.2, 46.25];

const World: React.FC = () => {
  const t = useT();
  if (t < WH0) return null;
  const c = camAt(t);
  const sh = shakeAt(t);
  const drift = Math.sin(t * 0.7) * 4;
  const w = whip(t);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w)}px)` }}>
    <Paper bg="#FBF6D8" />
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transformOrigin: "0 0", transform: `translate(${c.fx}px, ${c.fy}px) scale(${c.z * (1 + 0.006 * Math.sin(t * 0.5))}) translate(${-c.fx + sh}px, ${-c.fy - c.y + drift + sh * 0.4}px)` }}>
      <Link t={t} at={T("q1") - 0.45} y0={S1} />
      <Link t={t} at={T("q8") - 0.45} y0={S2} />
      <Link t={t} at={T("e1") - 0.45} y0={S3} />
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
const Notes: React.FC = () => {
  const t = useT();
  return <>
    <Note t={t} at={27.9} out={30.4}>※金額は例（月給30万円・40歳未満の場合）</Note>
    <Note t={t} at={30.4} out={33.7}>※同じ月の中だけで休む時は14日以上で免除<br />※ボーナスの保険料は1か月を超える育休のみ免除</Note>
    <Note t={t} at={37.8} out={41.6}>※原則、夫婦とも14日以上取ること<br />（妻が専業主婦・自営業などは夫だけで可）</Note>
    <Note t={t} at={41.7} out={47.5}>※上乗せは最大28日・休む前の賃金の13%<br />※給付には上限額があります</Note>
    <Note t={t} at={48.0} out={53.7}>※育休は原則、子どもが1歳になるまで</Note>
  </>;
};
const Flash: React.FC = () => {
  const t = useT();
  const o = FLASHES.reduce((a, at) => { const q = t - at; return q < 0 || q > 0.3 ? a : Math.max(a, interpolate(q, [0, 0.05, 0.3], [0, 0.55, 0], clamp)); }, 0);
  return o > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFF8E0", opacity: o }} /> : null;
};
const CapBox: React.FC = () => { const t = useT(); const o = interpolate(t, [TR, TR + 0.25], [0, 1], clamp); return o > 0 ? <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)", opacity: o }} /> : null; };

const sf = (file: string, t: number, volume = 0.13) => ({ file: `user/${file}`, at: F(o2n(t)), volume });
const CUES = () => {
  const c = [
    sf("u02s", 1.04, 0.12), sf("u03s", 1.72, 0.13), sf("u02s", 2.45, 0.1), sf("u02s", 2.59, 0.1), sf("u02s", 2.73, 0.1),
    ...Array.from({ length: 5 }, (_, k) => sf("u06", 2.9 + k * 0.1, 0.05)), sf("u04", 3.24, 0.18),
    sf("u02s", 3.9, 0.1), sf("u02s", 4.95, 0.1), sf("u03s", 5.88, 0.13), sf("u02s", 6.65, 0.1), sf("u02s", 7.5, 0.1), sf("u02s", 7.84, 0.1),
    ...Array.from({ length: 5 }, (_, k) => sf("u06", 9.12 + k * 0.1, 0.05)), sf("u02s", 9.9, 0.1), sf("u03s", 11.4, 0.14), sf("u03s", 12.4, 0.15),
    sf("u05s", 14.66, 0.1), sf("u03s", 15.2, 0.14), sf("u02s", 15.8, 0.1), sf("u08", 16.6, 0.12), sf("u02s", 18.74, 0.11), sf("u02s", 18.98, 0.11),
    sf("u05s", WH0 - 0.3, 0.12), sf("u03", WH0 + WHD, 0.11),
    sf("u03s", 21.15, 0.13), sf("u03s", 21.85, 0.13), sf("u02s", 22.3, 0.1), ...Array.from({ length: 7 }, (_, k) => sf("u06", 23.22 + k * 0.07, 0.04)), sf("u03s", 25.25, 0.14), sf("u02s", 26.4, 0.1), sf("u03s", 26.8, 0.14),
    sf("u03s", 27.15, 0.15), sf("u04", 28.2, 0.18), sf("u08", 28.6, 0.11), sf("u02s", 30.2, 0.11), sf("u02s", 30.4, 0.1), sf("u03s", 32.8, 0.14),
    sf("u05s", T("q1") - 0.35, 0.12), sf("u02s", 34.3, 0.1), sf("u02s", 35.7, 0.1), sf("u05s", 36.6, 0.1), ...Array.from({ length: 6 }, (_, k) => sf("u06", 37.8 + k * 0.12, 0.04)), sf("u02s", 38.4, 0.1),
    sf("u05s", 40.0, 0.1), sf("u03s", 41.25, 0.14), sf("u02s", 42.9, 0.11), sf("u02s", 44.5, 0.11), sf("u04", 46.25, 0.18),
    sf("u05s", T("q8") - 0.35, 0.12), sf("u03s", 48.5, 0.14), sf("u03s", 50.4, 0.14), sf("u03s", 52.6, 0.13), sf("u03s", 53.05, 0.13), sf("u02s", 53.2, 0.1),
    sf("u05s", T("e1") - 0.35, 0.12), sf("u02s", 54.6, 0.1), sf("u02s", 56.1, 0.1), sf("u02s", 56.6, 0.1), sf("u03s", 57.3, 0.12), sf("u02s", 59.4, 0.1), sf("u08", 61.2, 0.11),
    sf("u02s", 62.15, 0.1), sf("u02s", 63.4, 0.1), sf("u08", 64.1, 0.1), sf("u08", 64.5, 0.1),
  ];
  return [{ file: "user/u11", at: 0, volume: 0.15 }, ...c.filter((x) => x.at >= 30)];
};

export const IkukyuReel: React.FC = () => {
  const t = useT();
  const amp = useAmp();
  return <AbsoluteFill style={{ backgroundColor: "#1E8C4E", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("ikukyu-narration.wav")} />
    <SfxTrack cues={CUES()} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * whip(t)}px)` }}>
      <IntroBg t={t} />
      <Intro t={t} />
      <Cap t={t} />
    </div> : null}
    <Taichi t={t} amp={amp} />
    <World />
    <Speed t={t} />
    <Flash />
    <Notes />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)" }}><TypeCap subs={SUBS.map(([a, x]) => [o2n(a), x] as [number, string])} end={IK_END} from={o2n(TR)} top={1372} /></div>
  </AbsoluteFill>;
};
