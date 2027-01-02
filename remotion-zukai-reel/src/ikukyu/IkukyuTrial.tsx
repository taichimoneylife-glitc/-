import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, tt, EXPO, spr, rnd, Coin, TypeCap, buildTiming } from "../moshi/reelKit";
import { IKT_MOUTH } from "./ikTrialMouth";

// ════════════════════════════════════════════════════════════════════
//  育休リール トライアル版（12/30）＝ バズった IkukyuReel v4 と同じ声で、見た目を全部変えた版
//  型：相談アニメ型（assets/ref/analysis_benkyou_imi.md）＝2〜3秒ごとに場面が押し出される・上に色帯の見出し・
//      「結論！」「解説」「まとめ」の章の文字・困った場面は渦・言い切る場面は放射線・比べる時は灰色に
//  色：v4（緑×黄×クリーム）とかぶらないよう、青×オレンジ×ピンク
//  声：public/ikukyu-narration.wav（63.25秒）。時間はすべて声の秒。
// ════════════════════════════════════════════════════════════════════
const W = 1080;
const FLOOR = 1150;
const LINES: [string, string][] = [
  ["o1", "2027年|育休を取るパパ"], ["o2", "取り方を間違えると|!大損!します"], ["o3", "育休を取りたいけど|給料が減るのが不安"], ["o4", "そう思っているパパも|多いと思います"],
  ["o5", "しかも 月の途中で|数日だけ休むと"], ["o6", "社会保険料は|!1円も!免除されません"], ["o7", "でも育休は|取り方によって"], ["o8", "手取りを*ほとんど減らさずに*|休むこともできるので"],
  ["o9", "今回は*2つのポイント*を|解説します"],
  ["p1", "1つ目が|*社会保険料の免除*"], ["p2", "例えば 同じ*7日間*の育休でも"], ["p3", "*月の途中*で取るのと"], ["p4", "*月末*を含めて取るのとでは"],
  ["p5", "手取りに!数万円!の差が|出ることもあります"], ["p6", "*月末*を含めるだけで"], ["p7", "その月の社会保険料が|*免除*されるからです"],
  ["q1", "2つ目が|*産後パパ育休*"], ["q2", "子どもが生まれてから|*8週間以内*に"], ["q3", "*14日以上*取得して|条件を満たせば"], ["q4", "給付が*上乗せ*されます"],
  ["q5", "給付金には|*税金がかからない*ので"], ["q6", "社会保険料の免除と|合わせると"], ["q7", "手取りは*10割相当*になります"],
  ["q8", "さらに産後パパ育休は|普通の育休とは*別枠*なので"], ["q9", "その後も育休を|*2回*に分けて取れます"],
  ["e1", "育休は 何日休むかだけではなく"], ["e2", "*いつ* *どの制度*を使って|休むかも大切です"], ["e3", "お金の不安だけで育休を|諦めるのはもったいないので"],
  ["e4", "休む日を決める前に"], ["e5", "*夫婦で*育休の取り方を|考えてみてください"],
];
const VOICE: Record<string, number> = {
  o1: 0.0, o2: 2.12, o3: 3.78, o4: 6.32, o5: 8.16, o6: 10.76, o7: 12.9, o8: 14.98, o9: 17.4,
  p1: 19.56, p2: 21.42, p3: 23.8, p4: 24.98, p5: 26.64, p6: 28.82, p7: 30.28,
  q1: 32.74, q2: 34.32, q3: 36.62, q4: 38.88, q5: 40.2, q6: 42.5, q7: 44.2, q8: 46.0, q9: 49.54,
  e1: 51.9, e2: 54.02, e3: 56.64, e4: 59.58, e5: 60.9,
};
const VEND = 63.25;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const IKT_FRAMES = Math.ceil(END * 30);
// ── 小道具 ──
const IO = Easing.inOut(Easing.cubic);
const ez = (t: number, a: number, b: number, from: number, to: number, e = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
const useT = () => tt(useCurrentFrame());
const cnt = (t: number, at: number, dur: number, from: number, to: number, dp = 0) => {
  const v = ez(t, at, at + dur, from, to, Easing.out(Easing.cubic));
  return dp ? v.toFixed(dp) : String(Math.round(v));
};
const Pic: React.FC<{ n: string; h?: number; w?: number; style?: React.CSSProperties }> = ({ n, h, w, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h ?? "auto", width: w ?? "auto", display: "block", ...style }} />
  : <div style={{ width: w ?? 200, height: h ?? 200, border: `3px dashed ${SUB}`, ...K, fontSize: 24, color: SUB, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>;
// 着地でつぶれて戻る（at＝着地の瞬間）
const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };
// 上から落ちてくる（at＝落ち始め、0.3秒で着地）
const dropY = (t: number, at: number, hgt = 380) => { const p = (t - at) / 0.3; return p >= 1 ? 0 : -hgt * (1 - p * p); };
const arc = (t: number, at: number, dur: number, x0: number, y0: number, x1: number, y1: number, h: number) => {
  const k = ez(t, at, at + dur, 0, 1, IO);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * h, k };
};

// ── 立体の積み木 ──
type Pal = { b: string; t: string; s: string; ink: string };
const PK: Pal = { b: "#55B97C", t: "#A3E0B9", s: "#2F8A55", ink: "#fff" }; // 国民年金
const PG: Pal = { b: "#F3BC3A", t: "#FCE08F", s: "#C68A10", ink: INK }; // 厚生年金
const PG2: Pal = { b: "#F7D27A", t: "#FDEBB8", s: "#D3A23A", ink: INK }; // 妻の厚生（半分）
const PA: Pal = { b: "#1F8A55", t: "#5BC48E", s: "#126640", ink: "#fff" }; // 上乗せ
const PR: Pal = { b: "#F2A08F", t: "#F9CDC3", s: "#C8604B", ink: "#fff" }; // なくなる
const DEP = 22;
const Block3D: React.FC<{ x: number; bottom: number; w: number; h: number; p: Pal; label?: React.ReactNode; amt?: React.ReactNode; fs?: number; tf?: string; o?: number; glow?: number; shadow?: boolean; dash?: boolean; seed?: number; children?: React.ReactNode }> = ({ x, bottom, w, h, p, label, amt, fs = 36, tf = "", o = 1, glow = 0, shadow = true, dash = false, seed = 0, children }) => {
  const t = useT();
  if (h <= 0.5 || o <= 0) return null;
  const sh = ((t * 0.45 + seed * 0.37) % 1.6) / 1.6; // ときどき光が流れる
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: tf, transformOrigin: `${x}px ${bottom}px`, opacity: o, filter: glow > 0 ? `drop-shadow(0 0 ${glow * 22}px rgba(255,214,90,${0.9 * glow}))` : undefined, pointerEvents: "none" }}>
    {shadow ? <div style={{ position: "absolute", left: x - w / 2 - 14, top: bottom - 8, width: w + DEP + 28, height: 22, borderRadius: "50%", background: "radial-gradient(rgba(60,40,10,0.28), rgba(60,40,10,0) 70%)" }} /> : null}
    <svg width={w + DEP + 8} height={h + DEP + 8} style={{ position: "absolute", left: x - w / 2 - 4, top: bottom - h - DEP - 4, overflow: "visible" }}>
      <g transform="translate(4 4)" stroke={INK} strokeWidth={4} strokeLinejoin="round" strokeDasharray={dash ? "14 9" : undefined}>
        <polygon points={`0,${DEP} ${DEP},0 ${w + DEP},0 ${w},${DEP}`} fill={dash ? "rgba(255,255,255,0.5)" : p.t} />
        <polygon points={`${w},${DEP} ${w + DEP},0 ${w + DEP},${h} ${w},${h + DEP}`} fill={dash ? "rgba(255,255,255,0.35)" : p.s} />
        <rect x={0} y={DEP} width={w} height={h} fill={dash ? "rgba(255,255,255,0.45)" : p.b} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: x - w / 2, top: bottom - h, width: w, height: h, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {!dash ? <div style={{ position: "absolute", top: 0, bottom: 0, width: 46, left: `${-30 + sh * 260}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.38), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} /> : null}
      {!dash ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "rgba(255,255,255,0.22)" }} /> : null}
      {label ? <div style={{ position: "relative", ...K, fontSize: fs, color: p.ink, lineHeight: 1.1, whiteSpace: "nowrap" }}>{label}</div> : null}
      {amt ? <div style={{ position: "relative", ...K, fontSize: fs * 1.3, color: p.ink, lineHeight: 1.12, whiteSpace: "nowrap" }}>{amt}</div> : null}
      {children}
    </div>
  </div>;
};
// 着地のほこり
const Dust: React.FC<{ t: number; at: number; x: number; y: number; w: number }> = ({ t, at, x, y, w }) => {
  const q = t - at; if (q < 0 || q > 0.6) return null;
  return <>{Array.from({ length: 8 }, (_, i) => {
    const dir = i < 4 ? -1 : 1, r = rnd(i + at * 7);
    const k = ez(t, at, at + 0.55, 0, 1, Easing.out(Easing.quad));
    const s = 16 + r * 18 + k * 20;
    return <div key={i} style={{ position: "absolute", left: x + dir * (w / 2 + 6 + k * (40 + r * 70)) - s / 2, top: y - s * 0.7 - k * (8 + r * 26), width: s, height: s, borderRadius: "50%", background: "#E6D6B4", opacity: (1 - k) * 0.85 }} />;
  })}</>;
};
// 割れて破片が落ちる
const Shatter: React.FC<{ t: number; at: number; x: number; bottom: number; w: number; h: number; p: Pal }> = ({ t, at, x, bottom, w, h, p }) => {
  const q = t - at; if (q < 0 || q > 1.1) return null;
  const cols = 3, rows = Math.max(1, Math.round(h / 70)), pw = w / cols, ph = h / rows;
  return <>{Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), s = rnd(i * 3.1 + at);
    const vx = (c - 1) * 160 + (s - 0.5) * 220, vy = -160 - s * 220, g = 2600;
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
// ドンと押されるハンコ文字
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
// 人物（大きく・ふわふわ・表情の切り替え）
const Who: React.FC<{ t: number; at: number; x: number; bottom: number; h: number; seq: [string, number][]; from?: -1 | 1 | 0; out?: number }> = ({ t, at, x, bottom, h, seq, from = 0, out }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const k = popK(t, at, 12, 120);
  const cur = [...seq].reverse().find(([, s]) => t >= s) ?? seq[0];
  const idx = seq.indexOf(cur), prev = idx > 0 ? seq[idx - 1] : null;
  const sw = prev ? popK(t, cur[1], 10, 170) : 1;
  const fl = Math.sin(t * 2.3 + x * 0.01) * 5;
  const isPhoto = cur[0] === "nk_photo_frame";
  const glow = isPhoto ? ez(t, cur[1], cur[1] + 0.6, 0, 1) : 0;
  const one = (n: string, s: number, op: number) => <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${s})`, transformOrigin: "50% 100%", opacity: op }}>
    <Pic n={n} h={n === "nk_photo_frame" ? h * 0.64 : h} style={{ filter: "drop-shadow(0 12px 10px rgba(90,70,20,0.2))" }} /></div>;
  return <div style={{ position: "absolute", left: x - h * 0.45, top: bottom - h, width: h * 0.9, height: h, transform: `translateX(${(1 - k) * from * 260}px) translateY(${fl}px) scale(${0.6 + 0.4 * k}, ${(0.6 + 0.4 * k) * (1 + 0.008 * Math.sin(t * 3.1))})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) * o }}>
    {glow > 0 ? <div style={{ position: "absolute", left: "50%", top: "55%", width: h * 1.1, height: h * 1.1, marginLeft: -h * 0.55, marginTop: -h * 0.55, borderRadius: "50%", background: "radial-gradient(rgba(255,250,225,0.95), rgba(255,250,225,0) 65%)", opacity: glow }} /> : null}
    {prev && sw < 1 ? one(prev[0], 1 + 0.1 * sw, 1 - sw) : null}
    {one(cur[0], prev ? 0.85 + 0.15 * sw : 1, prev ? Math.min(1, sw * 1.6) : 1)}
  </div>;
};

// ══════════ 共通の部品 ══════════
// 上の色帯の見出し（小さなラベル＋見出し）
const Band: React.FC<{ t: number; at: number; label: string; title: string; c: string }> = ({ t, at, label, title, c }) => {
  const k = popK(t, at, 12, 170);
  const n = Math.max(0, Math.floor((t - at - 0.12) * 18));
  return <div style={{ position: "absolute", left: 60, top: 262, width: 960, height: 116, borderRadius: 24, background: c, border: `5px solid ${INK}`, boxShadow: "0 9px 0 rgba(46,44,38,0.85)", display: "flex", alignItems: "center", gap: 20, padding: "0 26px", boxSizing: "border-box", transform: `translateY(${(1 - k) * -60}px) scaleY(${0.4 + 0.6 * k})`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
    <div style={{ background: "#fff", color: c, ...K, fontSize: 40, padding: "4px 18px", borderRadius: 12, border: `4px solid ${INK}`, whiteSpace: "nowrap" }}>{label}</div>
    <div style={{ ...K, fontSize: 58, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{title.slice(0, n)}</div>
  </div>;
};
// 注記（30px以上・背景つき）
// 吹き出し（しっぽつき）
const Bubble: React.FC<{ t: number; at: number; out?: number; x: number; y: number; tail?: "l" | "r" | "b" | "bl" | "br"; fs?: number; children: React.ReactNode; c?: string }> = ({ t, at, out, x, y, tail = "b", fs = 50, children, c = "#fff" }) => {
  const k = popK(t, at, 9, 190), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  const tp: Record<string, React.CSSProperties> = { b: { left: "50%", bottom: -34, marginLeft: -20 }, bl: { left: "22%", bottom: -34 }, br: { right: "22%", bottom: -34 }, l: { left: -34, top: "50%", marginTop: -20, transform: "rotate(90deg)" }, r: { right: -34, top: "50%", marginTop: -20, transform: "rotate(-90deg)" } };
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, opacity: Math.min(1, k * 2) * o }}>
    <div style={{ position: "relative", background: c, border: `5px solid ${INK}`, borderRadius: 60, padding: "18px 40px", ...K, fontSize: fs, color: INK, lineHeight: 1.25, textAlign: "center", whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(46,44,38,0.18)" }}>
      {children}
      <svg width={40} height={38} style={{ position: "absolute", ...tp[tail] }}><polygon points="2,0 38,0 20,34" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><rect x={4} y={0} width={32} height={6} fill={c} /></svg>
    </div>
  </div>;
};
// 話していない方を灰色に
const dimF = (on: boolean, k: number) => (on ? {} : { filter: `grayscale(${k}) brightness(${1 - 0.12 * k})`, opacity: 1 - 0.45 * k });
const Crown: React.FC<{ s?: number }> = ({ s = 90 }) => <svg width={s} height={s * 0.75} viewBox="0 0 100 75"><polygon points="6,70 94,70 98,18 72,40 50,6 28,40 2,18" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={50} cy={6} r={6} fill="#fff" stroke={INK} strokeWidth={4} /></svg>;
// 画面いっぱいの見せ場（背景を暗く→大きな文字→白い光）
const BigShow: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; coins?: boolean }> = ({ t, a, b, children, coins }) => {
  if (t < a || t > b + 0.3) return null;
  const k = ez(t, a, a + 0.22, 0, 1), out = ez(t, b, b + 0.25, 0, 1);
  const s = interpolate(t - a, [0, 0.12, 0.22, 0.32], [1.9, 0.94, 1.04, 1], clamp);
  const glow = interpolate(t - a, [0.05, 0.15, 0.6], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{ opacity: 1 - out }}>
    <AbsoluteFill style={{ background: "rgba(40,36,30,0.55)", opacity: k }} />
    <Speed t={t} a={a} b={b + 0.2} y={840} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(255,246,200,0.95), rgba(255,246,200,0) 55%)", opacity: glow }} />
    <Flash t={t} at={a + 0.04} />
    <Burst t={t} at={a + 0.05} x={540} y={840} />
    {coins ? Array.from({ length: 16 }, (_, i) => { const q = t - a - i * 0.05; if (q < 0) return null; const r = rnd(i * 2.3); const x = 80 + r * 920; const y = -120 + q * (700 + r * 400) + 0.5 * 1600 * q * q; return <div key={i} style={{ position: "absolute", left: x, top: y, opacity: y > 1300 ? 0 : 1 }}><Coin s={70 + r * 50} spin={q * (6 + r * 5) + i} /></div>; }) : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `translateY(-50%) scale(${s})`, opacity: Math.min(1, (t - a) / 0.08) }}>{children}</div>
    </div>
  </AbsoluteFill>;
};
const Big: React.FC<{ fs?: number; c?: string; children: React.ReactNode }> = ({ fs = 120, c = "#fff", children }) => <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.14)}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.12, textAlign: "center", whiteSpace: "nowrap", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.25))" }}>{children}</div>;
const Ring: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number }> = ({ t, at, x, y, w, h }) => {
  const k = ez(t, at, at + 0.35, 0, 1); if (k <= 0) return null;
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill="none" stroke={RED} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} transform={`rotate(-4 ${x} ${y})`} /></svg>;
};
// ══════════ インパクトの部品（12/29 「クオリティ低い・インパクトない」への答え）══════════
const Speed: React.FC<{ t: number; a: number; b: number; x?: number; y?: number; c?: string }> = ({ t, a, b, x = 540, y = 820, c = "#fff" }) => {
  if (t < a || t > b) return null;
  const o = Math.min(ez(t, a, a + 0.1, 0, 1), ez(t, b - 0.2, b, 1, 0));
  const fr = Math.floor(t * 15);
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {Array.from({ length: 64 }, (_, i) => { const r = rnd(i * 7.7 + fr * 0.37); const ang = (i / 64) * Math.PI * 2 + r * 0.08; const r0 = 330 + r * 220, r1 = 1500; const w = 4 + rnd(i + fr) * 14;
      return <polygon key={i} points={`${x + Math.cos(ang) * r1},${y + Math.sin(ang) * r1} ${x + Math.cos(ang + w / r1) * r1},${y + Math.sin(ang + w / r1) * r1} ${x + Math.cos(ang) * r0},${y + Math.sin(ang) * r0}`} fill={c} opacity={0.75} />; })}
  </svg>;
};
const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => { const g = interpolate(t - at, [0, 0.06, 0.35], [0, 0.9, 0], clamp); return g <= 0 ? null : <AbsoluteFill style={{ background: "#FFFBEA", opacity: g }} />; };
const Burst: React.FC<{ t: number; at: number; x: number; y: number; cols?: string[]; n?: number }> = ({ t, at, x, y, cols = [GOLD, "#55B97C", "#F2A08F"], n = 22 }) => {
  const q = t - at; if (q < 0 || q > 1.2) return null;
  return <>{Array.from({ length: n }, (_, i) => { const r = rnd(i * 3.3 + at); const ang = (i / n) * Math.PI * 2 + r; const v = 900 + r * 900;
    const px = x + Math.cos(ang) * v * q, py = y + Math.sin(ang) * v * q + 1400 * q * q; const s = 22 + r * 30;
    return <div key={i} style={{ position: "absolute", left: px - s / 2, top: py - s / 2, width: s, height: s * 0.7, background: cols[i % cols.length], border: `3px solid ${INK}`, borderRadius: 5, transform: `rotate(${q * 720 * (r - 0.5)}deg)`, opacity: q > 0.9 ? (1.2 - q) / 0.3 : 1 }} />; })}</>;
};
// ══════════ 背景 ══════════
type BgK = "dots" | "rays" | "swirl" | "dark";
const SCN: { id: string; a: number; b: number; bg: BgK; c: string; c2?: string }[] = [
  { id: "op", a: 0, b: 2.1, bg: "rays", c: "#7CC2FF", c2: "#A8D8FF" },
  { id: "son", a: 2.1, b: 3.75, bg: "dark", c: "#232838" },
  { id: "nayami", a: 3.75, b: 8.1, bg: "swirl", c: "#9AA0A8" },
  { id: "chui", a: 8.1, b: 12.9, bg: "dots", c: "#FFD3BF" },
  { id: "ketsu", a: 12.9, b: 17.35, bg: "rays", c: "#FFB3CB", c2: "#FFD0DF" },
  { id: "two", a: 17.35, b: 19.5, bg: "dots", c: "#FFE38A" },
  { id: "p1t", a: 19.5, b: 21.4, bg: "rays", c: "#FFAA5C", c2: "#FFC88F" },
  { id: "p1", a: 21.4, b: 32.6, bg: "dots", c: "#C4E4FF" },
  { id: "q1t", a: 32.6, b: 34.3, bg: "rays", c: "#6FD3B0", c2: "#A2E6CD" },
  { id: "q2", a: 34.3, b: 46.0, bg: "dots", c: "#CDEFE3" },
  { id: "q8", a: 46.0, b: 51.9, bg: "dots", c: "#DCD6FA" },
  { id: "mato", a: 51.9, b: 56.6, bg: "dots", c: "#FFE9A6" },
  { id: "fear", a: 56.6, b: 59.5, bg: "swirl", c: "#9AA0A8" },
  { id: "end", a: 59.5, b: 99, bg: "rays", c: "#9ED2FF", c2: "#C6E6FF" },
];
const SC = (id: string) => SCN.find((s) => s.id === id)!;
const BgLayer: React.FC<{ s: (typeof SCN)[number]; t: number }> = ({ s, t }) => {
  if (s.bg === "dots") return <AbsoluteFill style={{ background: s.c }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.7) 7px, transparent 7.8px)", backgroundSize: "64px 64px", backgroundPosition: `${t * 22}px ${t * 14}px` }} />
  </AbsoluteFill>;
  if (s.bg === "swirl") return <AbsoluteFill style={{ background: s.c, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540 - 1400, top: 860 - 1400, width: 2800, height: 2800, background: "repeating-conic-gradient(from 0deg, #8A9098 0deg 10deg, #A7ADB4 10deg 20deg)", transform: `rotate(${t * 50}deg)`, borderRadius: "50%" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 47%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)" }} />
  </AbsoluteFill>;
  if (s.bg === "dark") return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, #4A2230 0%, ${s.c} 62%)` }} />;
  return <AbsoluteFill style={{ background: s.c, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540 - 1400, top: 820 - 1400, width: 2800, height: 2800, background: `repeating-conic-gradient(from 0deg, ${s.c} 0deg 9deg, ${s.c2} 9deg 18deg)`, transform: `rotate(${t * 24}deg)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 44%, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%)" }} />
  </AbsoluteFill>;
};
const BG: React.FC<{ t: number }> = ({ t }) => {
  let i = 0; SCN.forEach((s, k) => { if (t >= s.a) i = k; });
  const cur = SCN[i], prev = i > 0 ? SCN[i - 1] : null;
  const k = i === 0 ? 1 : ez(t, cur.a, cur.a + 0.3, 0, 1);
  return <AbsoluteFill>
    {prev && k < 1 ? <BgLayer s={prev} t={t} /> : null}
    <AbsoluteFill style={{ clipPath: k < 1 ? `polygon(${100 - k * 140}% 0, 100% 0, 100% 100%, ${140 - k * 140}% 100%)` : undefined }}><BgLayer s={cur} t={t} /></AbsoluteFill>
  </AbsoluteFill>;
};
// 場面：右から押し出されて入り、左へ押し出されて出る（出ている間はゆっくり寄る）
const Scene: React.FC<{ t: number; id: string; children: React.ReactNode }> = ({ t, id, children }) => {
  const s = SC(id);
  if (t < s.a - 0.02 || t > s.b + 0.3) return null;
  const x = s.a > 0 && t < s.a + 0.34 ? (1 - ez(t, s.a, s.a + 0.34, 0, 1)) * W : t > s.b ? -ez(t, s.b, s.b + 0.28, 0, 1, Easing.in(Easing.cubic)) * W : 0;
  const z = 1 + 0.025 * Math.min(1, Math.max(0, (t - s.a) / Math.max(1, Math.min(8, s.b - s.a))));
  return <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${z})`, transformOrigin: "540px 820px" }}>{children}</AbsoluteFill>;
};

// ══════════ この回の部品 ══════════
const BLUE = "#2F86E0", ORG = "#FF8A2B", PINK = "#F25C8A", MINT = "#1FA57A", PURP = "#7B5CF0";
// 全身のたいち（talk＝声に合わせて口パク）
const talkImg = (t: number) => {
  const f = Math.floor(t * 30);
  const lv = IKT_MOUTH.charCodeAt(Math.min(IKT_MOUTH.length - 1, Math.max(0, f))) - 48;
  return lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_full_talk_mid" : "taichi_full_talk_open") : lv === 1 ? "taichi_full_talk_mid" : "taichi_full_talk_closed";
};
const Tai: React.FC<{ t: number; at: number; out?: number; x: number; bottom: number; h: number; seq: [string, number][]; from?: -1 | 1 | 0 }> = ({ t, seq, ...p }) =>
  <Who t={t} {...p} seq={seq.map(([n, s]) => [n === "talk" ? talkImg(t) : `taichi_full_${n}`, s] as [string, number])} />;
// 章の文字（結論！／解説／まとめ）：斜めの帯ごと左から飛び込む
const Chap: React.FC<{ t: number; at: number; out: number; text: string; bg: string; y?: number; fs?: number }> = ({ t, at, out, text, bg, y = 820, fs = 190 }) => {
  if (t < at || t > out + 0.3) return null;
  const k = ez(t, at, at + 0.28, 0, 1, Easing.out(Easing.back(1.4))), o = 1 - ez(t, out, out + 0.25, 0, 1);
  const s = interpolate(t - at, [0.18, 0.26, 0.36], [1, 1.08, 1], clamp);
  return <div style={{ position: "absolute", left: 0, top: y - 170, width: W, height: 340, opacity: o }}>
    <div style={{ position: "absolute", left: -100, top: 60, width: W + 200, height: 220, background: bg, border: `7px solid ${INK}`, transform: `rotate(-6deg) translateX(${(1 - k) * -1300}px)`, boxShadow: "0 14px 0 rgba(30,30,40,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 170 - fs * 0.62, textAlign: "center", ...K, fontSize: fs, color: "#fff", WebkitTextStroke: `${Math.round(fs * 0.13)}px ${INK}`, paintOrder: "stroke fill", transform: `rotate(-6deg) translateX(${(1 - k) * 1300}px) scale(${s})`, whiteSpace: "nowrap", lineHeight: 1.24 }}>{text}</div>
  </div>;
};
// カレンダー（1か月・月曜はじまり・1日は水曜）
const OFFS = 2;
const Cal: React.FC<{ t: number; x: number; y: number; w: number; title: string; tc: string; hl?: number[]; hlAt?: number; hc?: string; ring?: number; ringAt?: number; dim?: number; k?: number }> = ({ t, x, y, w, title, tc, hl = [], hlAt = 0, hc = ORG, ring, ringAt = 0, dim = 0, k = 1 }) => {
  const cw = w / 7, ch = cw * 0.78, hh = cw * 0.8;
  if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2), ...dimF(dim === 0, dim) }}>
    <div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, overflow: "hidden", boxShadow: "0 10px 0 rgba(46,44,38,0.2)" }}>
      <div style={{ height: hh, background: tc, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: hh * 0.5, color: "#fff", borderBottom: `4px solid ${INK}` }}>{title}</div>
      <div style={{ position: "relative", height: ch * 5 + 10 }}>
        {Array.from({ length: 31 }, (_, i) => {
          const d = i + 1, c = (i + OFFS) % 7, r = Math.floor((i + OFFS) / 7);
          const hi = hl.indexOf(d); const hk = hi >= 0 ? popK(t, hlAt + hi * 0.06, 10, 200) : 0;
          return <div key={d} style={{ position: "absolute", left: c * cw + 4, top: r * ch + 6, width: cw - 8, height: ch - 6, borderRadius: 10, background: hk > 0 ? hc : "transparent", transform: `scale(${hk > 0 ? 0.6 + 0.4 * hk : 1})`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: ch * 0.48, color: hk > 0.5 ? "#fff" : c >= 5 ? "#D45" : INK }}>{d}</div>;
        })}
        {ring ? (() => { const i = ring - 1, c = (i + OFFS) % 7, r = Math.floor((i + OFFS) / 7); const rk = ez(t, ringAt, ringAt + 0.35, 0, 1); return rk > 0 ? <svg width={w} height={ch * 5 + 10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><ellipse cx={c * cw + cw / 2} cy={r * ch + 6 + ch / 2 - 3} rx={cw * 0.62} ry={ch * 0.62} fill="none" stroke={RED} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rk} /></svg> : null; })() : null}
      </div>
    </div>
  </div>;
};
// 札（本物に似せない：無地の色＋¥）
const Bill: React.FC<{ s?: number; c?: string }> = ({ s = 120, c = "#7FCB8F" }) => <div style={{ width: s, height: s * 0.5, background: c, border: `4px solid ${INK}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.3, color: "#fff" }}>¥</div>;
// 注記（1行・テロップの幅まで）
const NOTES: [number, number, string][] = [
  [21.4, 26.6, "※同じ月の中だけで休む時は14日以上で免除"],
  [26.6, 28.8, "※金額は例（月給30万円・40歳未満の場合）"],
  [28.8, 32.6, "※ボーナスの保険料は1か月を超える育休のみ免除"],
  [36.6, 41.9, "※原則、夫婦とも14日以上取ること"],
  [41.9, 46.0, "※上乗せは最大28日・給付には上限額あり"],
  [46.0, 51.9, "※育休は原則、子どもが1歳になるまで"],
];
const Note: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  const o = vis(t, a, b, 0.2); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, bottom: 1920 - 1328, maxWidth: 760, background: "rgba(255,253,246,0.95)", border: `3px solid ${SUB}`, borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", opacity: o * Math.min(1, (t - a) / 0.2) }}>{children}</div>;
};
// 大きな文字（白ふち）
const Word: React.FC<{ t: number; at: number; fs: number; c?: string; bump?: number; children: React.ReactNode }> = ({ t, at, fs, c = "#fff", bump, children }) => {
  const k = at < 0 ? 1 : popK(t, at, 10, 190); if (k <= 0) return null;
  const b = bump !== undefined ? 1 + 0.12 * Math.max(0, 1 - Math.abs(t - bump - 0.08) / 0.12) : 1;
  return <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.14)}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.08, whiteSpace: "nowrap", transform: `scale(${(0.4 + 0.6 * k) * b})`, opacity: Math.min(1, k * 2), filter: "drop-shadow(0 10px 0 rgba(30,30,40,0.25))", textAlign: "center" }}>{children}</div>;
};
const Center: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}><div style={{ transform: "translateY(-50%)" }}>{children}</div></div>;
// 揺れ
const SHK: [number, number][] = [[3.2, 22], [3.32, 14], [12.3, 16], [26.7, 14], [44.8, 14]];
const shakeAt = (t: number) => SHK.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.5 ? a : a + amp * Math.exp(-q * 8) * Math.sin(q * 75); }, 0);

// ══ 0 冒頭：2027年 育休を取るパパへ（0秒で何の話か分かる）══
const SOp: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="op">
  <Center y={420}><Word t={t} at={-1} fs={110} c={GOLD} bump={0.0}>2027年</Word></Center>
  <Center y={600}><Word t={t} at={-1} fs={150} bump={1.08}>育休を取る</Word></Center>
  <Center y={790}><Word t={t} at={-1} fs={190} c={ORG} bump={1.7}>パパへ</Word></Center>
  <Who t={t} at={-1} x={340} bottom={1320} h={410} seq={[["pk_dad_hold_baby", 0]]} />
  <Tai t={t} at={0.3} x={790} bottom={1300} h={400} seq={[["talk", 0]]} from={1} />
</Scene>;
// ══ 1 取り方を間違えると「大損」（暗く・重く・札が飛ぶ）══
const SSon: React.FC<{ t: number }> = ({ t }) => {
  const q = t - 3.16;
  return <Scene t={t} id="son">
    <Center y={430}><div style={{ display: "flex", gap: 20 }}><Word t={t} at={2.14} fs={84}>取り方を</Word><Word t={t} at={2.58} fs={84} c="#FFB4B4">間違えると</Word></div></Center>
    <Who t={t} at={2.2} x={540} bottom={1300} h={460} seq={[["mh_dad_shock", 0]]} />
    {q > -0.05 ? Array.from({ length: 14 }, (_, i) => { const r = rnd(i * 4.1); const qq = q - i * 0.03; if (qq < 0) return null; const ang = -Math.PI / 2 + (r - 0.5) * 2.6; const v = 1200 + r * 700;
      return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * v * qq - 60, top: 760 + Math.sin(ang) * v * qq + 1600 * qq * qq, transform: `rotate(${qq * 600 * (r - 0.5)}deg)`, opacity: qq > 1 ? 0 : 1 }}><Bill s={110 + r * 40} /></div>; }) : null}
    {["大", "損"].map((c, i) => { const at = 3.16 + i * 0.14; const k = t < at ? 0 : 1; const dy = t < at ? -600 : -600 * Math.max(0, 1 - (t - at) / 0.12); const sq = squash(t, at + 0.12, 0.2);
      return k ? <div key={c} style={{ position: "absolute", left: 120 + i * 430, top: 560 + dy, width: 420, textAlign: "center", ...K, fontSize: 400, color: "#FF3B3B", WebkitTextStroke: "40px #fff", paintOrder: "stroke fill", lineHeight: 1, transform: `scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 18px 0 #000)" }}>{c}</div> : null; })}
    <Flash t={t} at={3.18} />
  </Scene>;
};
// ══ 2 悩み：育休を取りたいけど、給料が減るのが不安 ══
const SNayami: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="nayami">
  <Band t={t} at={3.8} label="よくある悩み" title="給料が減るのが不安" c={BLUE} />
  <Who t={t} at={3.85} x={300} bottom={1290} h={640} seq={[["pk_dad_bonus_sad", 0]]} from={-1} />
  <Bubble t={t} at={3.95} out={5.15} x={720} y={560} tail="bl" fs={52}>育休を<br />取りたい…</Bubble>
  <Bubble t={t} at={5.2} out={6.3} x={720} y={560} tail="bl" fs={52} c="#E9ECF2">でも<span style={{ color: RED }}>給料</span>が<br />減る…？</Bubble>
  {t >= 5.6 && t < 6.6 ? <div style={{ position: "absolute", left: 640, top: 760, opacity: 1 - ez(t, 6.25, 6.5, 0, 1), transform: `scale(${popK(t, 5.6)})` }}>
    <Pic n="bouraku_wallet_thin" h={260} />
    {Array.from({ length: 5 }, (_, i) => { const qq = t - 5.8 - i * 0.12; if (qq < 0) return null; return <div key={i} style={{ position: "absolute", left: 90 + i * 14, top: 200 + qq * 300 + 1200 * qq * qq }}><Coin s={56} spin={qq * 8} /></div>; })}
  </div> : null}
  <Tai t={t} at={6.32} x={800} bottom={FLOOR} h={430} seq={[["ear_listen", 0], ["talk", 7.2]]} from={1} />
  <Pop t={t} at={6.9} x={800} y={680}><Pill bg={BLUE} fs={40}>多いです</Pill></Pop>
</Scene>;
// ══ 3 注意：月の途中で数日だけ → 社会保険料は1円も免除されない ══
const SChui: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="chui">
  <Band t={t} at={8.15} label="注意" title="月の途中で数日だけ休むと" c={RED} />
  <Cal t={t} x={150} y={420} w={780} title="1か月" tc={BLUE} hl={[7, 8, 9, 10]} hlAt={9.38} k={popK(t, 8.3)} />
  {t >= 10.76 ? <div style={{ position: "absolute", left: 230, top: 990, width: 620, height: 150, background: "#FF7A7A", border: `5px solid ${INK}`, borderRadius: 22, boxShadow: "0 10px 0 rgba(46,44,38,0.85)", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${popK(t, 10.76)})`, ...K, fontSize: 56, color: "#fff" }}>社会保険料 <span style={{ fontSize: 44, background: "#fff", color: RED, borderRadius: 12, padding: "0 14px" }}>払う</span></div> : null}
  <Pop t={t} at={11.72} x={540} y={1200}><Pill bg={INK} fs={46}>1円も</Pill></Pop>
  <Slam t={t} at={12.24} x={540} y={1060} rot={-8}><div style={{ border: `10px solid ${RED}`, borderRadius: 24, padding: "4px 30px", ...K, fontSize: 96, color: RED, background: "rgba(255,255,255,0.92)" }}>免除されない</div></Slam>
</Scene>;
// ══ 4 結論！取り方しだいで手取りはほとんど減らない ══
const Gauge: React.FC<{ t: number; at: number; x: number; y: number; r: number }> = ({ t, at, x, y, r }) => {
  const k = popK(t, at - 0.3); if (k <= 0) return null;
  const v = ez(t, at, at + 0.9, 0.15, 0.95, Easing.out(Easing.back(1.2)));
  const ang = Math.PI * (1 - v);
  return <div style={{ position: "absolute", left: x - r - 30, top: y - r - 30, width: 2 * r + 60, height: r + 140, transform: `scale(${k})`, transformOrigin: "50% 70%" }}>
    <svg width={2 * r + 60} height={r + 60} style={{ overflow: "visible" }}>
      <path d={`M 30 ${r + 30} A ${r} ${r} 0 0 1 ${2 * r + 30} ${r + 30}`} fill="#fff" stroke={INK} strokeWidth={8} />
      {[["#FF6B6B", 0, 0.33], ["#FFC24A", 0.33, 0.66], ["#45C08A", 0.66, 1]].map(([c, a0, a1], i) => { const A0 = Math.PI * (1 - (a0 as number)), A1 = Math.PI * (1 - (a1 as number)); const rr = r - 34;
        return <path key={i} d={`M ${r + 30 + Math.cos(A0) * rr} ${r + 30 - Math.sin(A0) * rr} A ${rr} ${rr} 0 0 1 ${r + 30 + Math.cos(A1) * rr} ${r + 30 - Math.sin(A1) * rr}`} fill="none" stroke={c as string} strokeWidth={40} />; })}
      <line x1={r + 30} y1={r + 30} x2={r + 30 + Math.cos(ang) * (r - 60)} y2={r + 30 - Math.sin(ang) * (r - 60)} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={r + 30} cy={r + 30} r={20} fill={INK} />
    </svg>
    <div style={{ textAlign: "center", ...K, fontSize: 50, color: INK, marginTop: 6 }}>手取り</div>
  </div>;
};
const SKetsu: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="ketsu">
  <Chap t={t} at={12.92} out={13.8} text="結論！" bg={PINK} />
  <Band t={t} at={13.85} label="結論" title="取り方で手取りが変わる" c={PINK} />
  <Tai t={t} at={13.9} x={270} bottom={1290} h={560} seq={[["present", 0], ["talk", 14.9], ["thumbs_up", 15.7], ["talk", 16.4]]} from={-1} />
  <Gauge t={t} at={15.4} x={730} y={760} r={230} />
  <Pop t={t} at={15.9} x={730} y={1090}><Pill bg={GRN} fs={44}>ほとんど減らない</Pill></Pop>
  <Sparks t={t} at={16.3} x={730} y={600} c={GOLD} n={12} r={200} />
</Scene>;
// ══ 5 今回は2つのポイント → 解説 ══
const PCard: React.FC<{ t: number; at: number; y: number; n: string; text: string; c: string; from: -1 | 1 }> = ({ t, at, y, n, text, c, from }) => {
  const k = ez(t, at, at + 0.35, 0, 1, Easing.out(Easing.back(1.5))); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 110, top: y, width: 860, height: 170, background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${c}`, display: "flex", alignItems: "center", gap: 30, padding: "0 34px", boxSizing: "border-box", transform: `translateX(${(1 - k) * from * 1100}px) rotate(${(1 - k) * from * 6}deg)` }}>
    <div style={{ width: 110, height: 110, borderRadius: "50%", background: c, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: "#fff" }}>{n}</div>
    <div style={{ ...K, fontSize: 66, color: INK, whiteSpace: "nowrap" }}>{text}</div>
  </div>;
};
const STwo: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="two">
  <Band t={t} at={17.4} label="今回は" title="2つのポイント" c={ORG} />
  <PCard t={t} at={18.04} y={480} n="1" text="社会保険料の免除" c={BLUE} from={-1} />
  <PCard t={t} at={18.36} y={700} n="2" text="産後パパ育休" c={MINT} from={1} />
  <Chap t={t} at={18.9} out={19.45} text="解説" bg={BLUE} y={1060} fs={170} />
</Scene>;
// ══ 章の表紙（ポイント①／②）══
const PTitle: React.FC<{ t: number; id: string; n: string; l1: string; c: string; pic: string; ph: number }> = ({ t, id, n, l1, c, pic, ph }) => {
  const s = SC(id);
  return <Scene t={t} id={id}>
    <Center y={470}><div style={{ transform: `scale(${popK(t, s.a + 0.1)}) rotate(${(1 - popK(t, s.a + 0.1)) * -30}deg)` }}><div style={{ background: "#fff", border: `7px solid ${INK}`, borderRadius: 999, padding: "6px 46px", ...K, fontSize: 70, color: c, boxShadow: "0 10px 0 rgba(30,30,40,0.35)" }}>ポイント{n}</div></div></Center>
    <Center y={660}><Word t={t} at={s.a + 0.3} fs={120}>{l1}</Word></Center>
    <Who t={t} at={s.a + 0.45} x={540} bottom={1290} h={ph} seq={[[pic, 0]]} />
  </Scene>;
};
// ══ 6 ポイント①：同じ7日間でも、月の途中 vs 月末を含む ══
const SP1: React.FC<{ t: number }> = ({ t }) => {
  const fa = ez(t, 24.9, 25.15, 0, 1) * (1 - ez(t, 26.3, 26.5, 0, 1));
  const fb = ez(t, 23.75, 24.0, 0, 1) * (1 - ez(t, 24.9, 25.15, 0, 1));
  const cardK = (at: number) => ez(t, at, at + 0.3, 0, 1, Easing.out(Easing.back(1.6)));
  return <Scene t={t} id="p1">
    <Band t={t} at={21.45} label="ポイント①" title="社会保険料の免除" c={BLUE} />
    <Pop t={t} at={22.38} x={540} y={445}><Pill bg={ORG} fs={42}>同じ 7日間</Pill></Pop>
    <Cal t={t} x={70} y={500} w={450} title="月の途中" tc={SUB} hl={[10, 11, 12, 13, 14, 15, 16]} hlAt={22.5} k={popK(t, 21.6)} dim={fa} />
    <Cal t={t} x={560} y={500} w={450} title="月末を含む" tc={BLUE} hl={[25, 26, 27, 28, 29, 30, 31]} hlAt={22.5} k={popK(t, 21.75)} dim={fb} ring={31} ringAt={29.1} />
    <Pop t={t} at={29.2} x={930} y={872}><Pill bg={RED} fs={34}>月末</Pill></Pop>
    {/* 下：社会保険料 */}
    {t >= 26.4 ? <div style={{ position: "absolute", left: 85, top: 930, width: 420, height: 150, background: "#FF7A7A", border: `5px solid ${INK}`, borderRadius: 22, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${cardK(26.4)})`, ...K, color: "#fff", boxShadow: "0 9px 0 rgba(46,44,38,0.85)" }}><div style={{ fontSize: 40 }}>社会保険料</div><div style={{ fontSize: 56 }}>払う</div></div> : null}
    {t >= 26.5 ? <div style={{ position: "absolute", left: 575, top: 930, width: 420, height: 150, background: "#46C08A", border: `5px solid ${INK}`, borderRadius: 22, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${cardK(26.5)})`, ...K, color: "#fff", boxShadow: "0 9px 0 rgba(46,44,38,0.85)", filter: `drop-shadow(0 0 ${30 * ez(t, 30.3, 30.6, 0, 1)}px rgba(255,230,120,0.95))` }}><div style={{ fontSize: 40 }}>社会保険料</div><div style={{ fontSize: 56 }}>0円</div></div> : null}
    <Slam t={t} at={31.74} x={790} y={1005} rot={-10}><div style={{ border: `9px solid ${GRN}`, borderRadius: 20, padding: "0 24px", ...K, fontSize: 84, color: GRN, background: "rgba(255,255,255,0.95)" }}>免除！</div></Slam>
    <Sparks t={t} at={31.8} x={790} y={1005} c={GOLD} n={12} r={190} />
    <BigShow t={t} a={26.64} b={28.72} coins><Big fs={92}>手取りに</Big><Big fs={190} c={GOLD}>数万円</Big><Big fs={110}>の差</Big></BigShow>
  </Scene>;
};
// ══ 7 ポイント②：8週間以内に14日以上 → 給付の上乗せ → 非課税＋社保0円 → 手取り10割相当 ══
const Jar: React.FC<{ t: number; x: number; bottom: number; w: number; h: number; v: number; label: string; c?: string; k?: number; gray?: boolean }> = ({ t, x, bottom, w, h, v, label, c = GOLD, k = 1, gray }) => {
  if (k <= 0) return null;
  const wave = Math.sin(t * 5) * 6;
  return <div style={{ position: "absolute", left: x - w / 2, top: bottom - h, width: w, height: h + 70, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, border: `6px solid ${INK}`, borderRadius: "18px 18px 34px 34px", background: "rgba(255,255,255,0.75)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -20, right: -20, bottom: 0, height: `${v * 100}%`, background: gray ? "#B9BEC6" : `linear-gradient(180deg, #FFE27A, ${c})`, borderTop: `5px solid ${gray ? "#8E949C" : GOLDD}`, transform: `translateY(${wave * 0.3}px)` }} />
      {[0.25, 0.5, 0.75].map((m) => <div key={m} style={{ position: "absolute", right: 0, width: 26, bottom: `${m * 100}%`, borderTop: `4px solid ${INK}` }} />)}
    </div>
    <div style={{ position: "absolute", left: -60, right: -60, top: h + 10, textAlign: "center", ...K, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{label}</div>
  </div>;
};
const SQ2: React.FC<{ t: number }> = ({ t }) => {
  const tlK = ez(t, 34.9, 35.9, 0, 1, Easing.inOut(Easing.cubic));
  const part1 = t < 38.75 ? 1 : 1 - ez(t, 38.75, 38.95, 0, 1);
  const v = t < 38.9 ? 0 : t < 39.4 ? ez(t, 38.9, 39.3, 0, 0.67) : t < 44.2 ? 0.67 + ez(t, 39.4, 39.7, 0, 0.13) : 0.8 + ez(t, 44.3, 44.7, 0, 0.2);
  const pct = Math.round(v * 100);
  const tagOut = ez(t, 44.1, 44.4, 0, 1);
  return <Scene t={t} id="q2">
    <Band t={t} at={34.35} label="ポイント②" title="産後パパ育休" c={MINT} />
    {part1 > 0 ? <div style={{ position: "absolute", inset: 0, opacity: part1 }}>
      <Who t={t} at={34.4} x={190} bottom={760} h={230} seq={[["pk_baby_icon", 0]]} />
      <Pop t={t} at={34.6} x={170} y={800}><Pill bg={PINK} fs={36}>誕生</Pill></Pop>
      <div style={{ position: "absolute", left: 260, top: 640, width: 700, height: 40, borderRadius: 20, background: "#fff", border: `5px solid ${INK}` }}><div style={{ width: `${tlK * 100}%`, height: "100%", borderRadius: 20, background: MINT }} /></div>
      <Pop t={t} at={35.44} x={900} y={560}><Pill bg={MINT} fs={44}>8週間以内</Pill></Pop>
      {Array.from({ length: 14 }, (_, i) => { const k = popK(t, 36.62 + i * 0.05, 10, 220); return k > 0 ? <div key={i} style={{ position: "absolute", left: 120 + (i % 7) * 122, top: 820 + Math.floor(i / 7) * 112, width: 100, height: 92, borderRadius: 14, background: ORG, border: `4px solid ${INK}`, transform: `scale(${k})`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: "#fff" }}>{i + 1}</div> : null; })}
      <Pop t={t} at={37.25} x={540} y={1105}><Pill bg={INK} fs={50}>14日以上</Pill></Pop>
      <Pop t={t} at={37.95} x={850} y={1105}><Pill bg="#fff" c={INK} fs={34}>＋条件</Pill></Pop>
    </div> : null}
    {t >= 38.75 ? <>
      <Jar t={t} x={300} bottom={1110} w={260} h={560} v={v} label={t < 44.3 ? "育休中の給付" : "育休中の手取り"} k={popK(t, 38.8)} />
      <Pop t={t} at={38.95} x={300} y={420}><div style={{ ...K, fontSize: 96, color: GOLDD, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill" }}>{pct}%</div></Pop>
      {t >= 39.4 && t < 40.3 ? <div style={{ position: "absolute", left: 230, top: 1110 - 560 + (1 - 0.8) * 560 - 70, ...K, fontSize: 50, color: "#fff", background: MINT, border: `4px solid ${INK}`, borderRadius: 14, padding: "0 14px", transform: `scale(${popK(t, 39.4)})` }}>＋13%</div> : null}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - tagOut }}>
        {t >= 40.98 ? <div style={{ position: "absolute", left: 560, top: 560, width: 420, height: 140, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 56, color: INK, transform: `scale(${popK(t, 40.98)})` }}>税金</div> : null}
        <Slam t={t} at={41.3} x={770} y={738} rot={-6}><div style={{ border: `8px solid ${RED}`, borderRadius: 18, padding: "0 20px", ...K, fontSize: 64, color: RED, background: "rgba(255,255,255,0.95)" }}>かからない</div></Slam>
        {t >= 42.5 ? <div style={{ position: "absolute", left: 560, top: 830, width: 420, height: 140, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 52, color: INK, transform: `scale(${popK(t, 42.5)})` }}>社会保険料</div> : null}
        <Slam t={t} at={43.3} x={770} y={1005} rot={-6}><div style={{ border: `8px solid ${RED}`, borderRadius: 18, padding: "0 20px", ...K, fontSize: 64, color: RED, background: "rgba(255,255,255,0.95)" }}>0円</div></Slam>
      </div>
      <Jar t={t} x={780} bottom={1110} w={260} h={560} v={1} label="休む前の手取り" gray k={popK(t, 44.3)} />
      <Pop t={t} at={44.5} x={540} y={830}><div style={{ ...K, fontSize: 130, color: INK }}>＝</div></Pop>
    </> : null}
    <BigShow t={t} a={44.78} b={45.92} coins><Big fs={100}>手取りは</Big><Big fs={200} c={GOLD}>10割相当</Big></BigShow>
  </Scene>;
};
// ══ 8 さらに：普通の育休とは別枠 → その後も2回に分けて ══
const SQ8: React.FC<{ t: number }> = ({ t }) => {
  const Y = 860, H = 160;
  const split = ez(t, 50.7, 51.05, 0, 1, Easing.out(Easing.back(1.4)));
  const blk = (x: number, w: number, c: string, label: string, k: number, dash = false) => k > 0 ? <div style={{ position: "absolute", left: x, top: Y - H, width: w, height: H, background: dash ? "rgba(255,255,255,0.6)" : c, border: `5px ${dash ? "dashed" : "solid"} ${INK}`, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 44, color: dash ? INK : "#fff", transform: `scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 2), whiteSpace: "nowrap", boxShadow: dash ? "none" : "0 9px 0 rgba(46,44,38,0.85)" }}>{label}</div> : null;
  return <Scene t={t} id="q8">
    <Band t={t} at={46.05} label="さらに" title="普通の育休とは別枠" c={PURP} />
    <Who t={t} at={46.1} x={780} bottom={650} h={250} seq={[["pk_family_newborn", 0]]} />
    <div style={{ position: "absolute", left: 90, top: Y + 10, width: 900, height: 10, background: INK, borderRadius: 5 }} />
    <div style={{ position: "absolute", left: 70, top: Y + 40, ...K, fontSize: 36, color: INK }}>誕生</div>
    <div style={{ position: "absolute", right: 80, top: Y + 40, ...K, fontSize: 36, color: INK }}>1歳</div>
    {blk(100, 250, ORG, "産後パパ育休", popK(t, 46.6))}
    {split < 1 ? blk(400, 580, BLUE, "普通の育休", popK(t, 48.2) * (1 - split), true) : null}
    {split > 0 ? <>{blk(400 - 10 * (1 - split), 270, BLUE, "育休①", split)}{blk(710 + 10 * (1 - split), 270, BLUE, "育休②", split)}</> : null}
    {t >= 48.78 ? <div style={{ position: "absolute", left: 372, top: Y - H - 60 + (1 - ez(t, 48.78, 48.95, 0, 1)) * -300, width: 8, height: H + 90, background: RED, borderRadius: 4 }} /> : null}
    <Pop t={t} at={48.85} x={376} y={Y - H - 90}><Pill bg={RED} fs={46}>別枠</Pill></Pop>
    <Pop t={t} at={51.2} x={690} y={Y + 150}><Pill bg={BLUE} fs={48}>2回に分けて取れる</Pill></Pop>
  </Scene>;
};
// ══ 9 まとめ：何日？より いつ・どの制度？ ══
const SMato: React.FC<{ t: number }> = ({ t }) => {
  const dn = ez(t, 53.6, 53.9, 0, 1);
  return <Scene t={t} id="mato">
    <Chap t={t} at={51.92} out={52.5} text="まとめ" bg={ORG} />
    <Band t={t} at={52.55} label="まとめ" title="いつ・どの制度で休むか" c={ORG} />
    <div style={{ position: "absolute", inset: 0, ...dimF(false, dn) }}><Pop t={t} at={52.6} x={540} y={520}><Pill bg="#fff" c={INK} fs={64}>何日休む？</Pill></Pop></div>
    {dn > 0 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={330} y1={520} x2={330 + 420 * dn} y2={520} stroke={RED} strokeWidth={10} strokeLinecap="round" /></svg> : null}
    <Pop t={t} at={54.02} x={300} y={720}><div style={{ transform: "rotate(-5deg)" }}><Pill bg={ORG} fs={80}>いつ？</Pill></div></Pop>
    <Pop t={t} at={54.55} x={760} y={720}><div style={{ transform: "rotate(4deg)" }}><Pill bg={BLUE} fs={80}>どの制度？</Pill></div></Pop>
    <Tai t={t} at={54.9} x={540} bottom={1290} h={440} seq={[["one_finger", 0], ["talk", 55.6]]} />
    <Sparks t={t} at={56.1} x={540} y={720} c={GOLD} n={12} r={260} />
  </Scene>;
};
// ══ 10 お金の不安だけで諦めるのはもったいない ══
const SFear: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="fear">
  <Band t={t} at={56.65} label="ただ" title="お金の不安だけで諦めない" c={SUB} />
  <Who t={t} at={56.7} x={540} bottom={1290} h={600} seq={[["pk_dad_bonus_sad", 0], ["pk_dad_hold_baby", 58.8]]} />
  <Bubble t={t} at={56.85} out={58.7} x={540} y={560} fs={56} c="#E9ECF2">お金の不安…</Bubble>
  <Slam t={t} at={58.78} x={540} y={560} rot={-5}><BigTxt c={ORG} fs={120}>もったいない！</BigTxt></Slam>
</Scene>;
// ══ 11 締め：夫婦で取り方を考えて ══
const SEnd: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="end">
  <Band t={t} at={59.55} label="最後に" title="夫婦で取り方を考えよう" c={BLUE} />
  <Who t={t} at={59.6} x={360} bottom={1290} h={560} seq={[["kn18_couple_talk", 0]]} from={-1} />
  <Pop t={t} at={59.9} x={790} y={560}><Pic n="mile_calendar" h={260} /></Pop>
  <Pop t={t} at={60.95} x={360} y={640}><Pill bg={ORG} fs={52}>夫婦で</Pill></Pop>
  <Tai t={t} at={61.5} x={800} bottom={FLOOR} h={420} seq={[["circle_ok", 0]]} from={1} />
</Scene>;

const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 1.08, 0.1), sf("u03s", 1.7), sf("u03s", 2.1), sf("u11", 3.16, 0.2),
  sf("u05s", 3.78), sf("u02s", 3.95, 0.1), sf("u02s", 5.2, 0.1), sf("u03s", 5.65), sf("u02s", 6.35, 0.1), sf("u02s", 6.9, 0.1),
  sf("u03s", 8.1), ...[0, 1, 2, 3].map((i) => sf("u02s", 9.38 + i * 0.06, 0.06)), sf("u03s", 10.8), sf("u02s", 11.72, 0.1), sf("u03s", 12.24, 0.15),
  sf("u08", 12.92, 0.12), sf("u10s", 13.85, 0.1), sf("u05s", 15.4), sf("u02s", 15.9, 0.1),
  sf("u10s", 17.4, 0.1), sf("u02s", 18.04, 0.1), sf("u02s", 18.36, 0.1), sf("u05s", 18.9),
  sf("u03s", 19.5), sf("u05s", 21.4), sf("u02s", 22.38, 0.1), sf("u02s", 23.8, 0.09), sf("u02s", 24.98, 0.09), sf("u02s", 26.4, 0.09), sf("u04", 26.64, 0.16),
  sf("u02s", 29.15, 0.1), sf("u03s", 31.74, 0.14), sf("u08", 31.85, 0.1),
  sf("u03s", 32.6), sf("u05s", 34.32), sf("u02s", 35.44, 0.1), sf("u02s", 36.62, 0.07), sf("u02s", 36.9, 0.07), sf("u02s", 37.25, 0.1), sf("u02s", 37.95, 0.09),
  sf("u03s", 38.9), sf("u03s", 39.4), sf("u02s", 40.98, 0.09), sf("u03s", 41.3, 0.13), sf("u02s", 42.5, 0.09), sf("u03s", 43.3, 0.13), sf("u02s", 44.3, 0.09), sf("u04", 44.78, 0.16),
  sf("u05s", 46.0), sf("u02s", 46.6, 0.1), sf("u02s", 48.2, 0.1), sf("u03s", 48.8, 0.13), sf("u02s", 50.75, 0.1), sf("u02s", 50.95, 0.1), sf("u08", 51.2, 0.1),
  sf("u08", 51.92, 0.12), sf("u10s", 52.55, 0.1), sf("u02s", 54.02, 0.1), sf("u02s", 54.55, 0.1),
  sf("u05s", 56.6), sf("u03s", 58.78, 0.14), sf("u05s", 59.5), sf("u02s", 60.95, 0.1), sf("u08", 61.5, 0.1),
];

const World: React.FC = () => {
  const t = tt(useCurrentFrame());
  const sh = shakeAt(t);
  return <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.6}px)` }}>
    <BG t={t} />
    <SOp t={t} /><SSon t={t} /><SNayami t={t} /><SChui t={t} /><SKetsu t={t} /><STwo t={t} />
    <PTitle t={t} id="p1t" n="①" l1="社会保険料の免除" c={BLUE} pic="zr_salary_slip" ph={380} />
    <SP1 t={t} />
    <PTitle t={t} id="q1t" n="②" l1="産後パパ育休" c={MINT} pic="pk_family_newborn" ph={420} />
    <SQ2 t={t} /><SQ8 t={t} /><SMato t={t} /><SFear t={t} /><SEnd t={t} />
  </AbsoluteFill>;
};
export const IkukyuTrial: React.FC = () => {
  const t = tt(useCurrentFrame());
  return <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("ikukyu-narration.wav")} />
    <SfxTrack cues={CUES} />
    <World />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    <div style={{ position: "absolute", left: 80, top: 1340, width: 760, height: 146, background: "rgba(255,253,246,0.97)", border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)" }} />
    <div style={{ position: "absolute", left: -20, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={SUBS} end={END} top={1356} /></div>
  </AbsoluteFill>;
};
