import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, CREAM, EXPO, spr, rnd, Coin, TypeCap, buildTiming } from "../moshi/reelKit";
import { Pic, Bill, Note, BillRain, DarkVeil, Hatch, cnt } from "./gkParts";
import { Cal3D } from "./Ginko3D";
import { Opening, OpenTaichi, Daison } from "./GinkoReel";
import { GK3_MOUTH } from "./mouth3";
import { TapCard } from "../components/tapCard";
import { rrect, plen, pAt, pd, elbow, Tip, Defs, P } from "../canvas/penKit";

// ════════════════════════════════════════════════════════════════════
//  2027年 お金を銀行に置いたままの家庭 第3版（12/31 新しい台本・声 111.3秒）
//  設計書 assets/ginko3_blueprint.md（たいちさん「この設計で作って」）
//  「最新だけで作らない」：昔の良かった型を骨組みに、今の技を乗せる
//   昔：ツリー式（利上げ→1989年／2026年に枝分かれ）・1枚の地図をカメラが渡る（NisaBondReel）
//       ・1つのチャートを育てる（預金と物価の棒を1989年→2026年で同じチャートに）・びんに分ける・口パクのたいち
//   今：冒頭の全身たいち＋動く柄＋3Dハンコ・暗く重い山場・声に合わせた一発の動き・注記
//  声：public/ginko3-narration.wav。時刻はすべて声の秒（faster-whisperで実測）。
// ════════════════════════════════════════════════════════════════════
const LINES: [string, string][] = [
  ["a1", "実はバブルの時と今回では|利上げの*背景*が全く違います"], ["a2", "当時は景気が良く|*株*も*土地*も上がりすぎており"], ["a3", "その熱を冷ますための|*利上げ*でした"],
  ["a4", "しかも給料は|*物価以上*に上がっていて"], ["a5", "1年の定期預金でも|金利は!6%台!"], ["a6", "銀行に預けていても|物価以上にお金が*増える*時代だったんです"],
  ["b1", "では 今はどうかというと"], ["b2", "*円安*や*原油高*などで|物価が上がり続けていて"], ["b3", "2025年まで実質賃金は|!4年連続でマイナス!"],
  ["b4", "2026年は持ち直してきたものの|物価高が続いているし"], ["b5", "さらに|*住宅ローン*の負担も増えていきます"],
  ["c1", "例えば|残高*5000万円*の住宅ローンで"], ["c2", "金利が*1%*上がると"], ["c3", "返済額は|!年約28万円!増える計算"],
  ["d1", "それなのに 今の1年定期預金の|平均金利は*約0.6%*"], ["d2", "物価は1年前より|!2.5%!上がっていて"], ["d3", "預金金利が物価の上昇に|!追いついていない!んです"],
  ["e1", "生活費も住宅ローンの負担も|増えるのに"], ["e2", "銀行に置いているお金の価値は|!目減り!していく"], ["e3", "この状況が続けば|家計の余裕はどんどんなくなっていきます"],
  ["f1", "だからこそ|今やるべきことは*2つ*"], ["f1b", "分かっていても|*後回し*にしがちですが"], ["f1c", "効果は|*いちばん大きい*です"], ["f2", "1つ目が|*固定費の見直し*"], ["f3", "スマホやサブスク|保険など"], ["f4", "一度見直せば|*毎月ずっと*効いてきます"],
  ["f5", "2つ目が|*お金の置き場所*"], ["f6", "すぐ使うお金は|*銀行*に残して"], ["f7", "長く使わないお金は|*運用*も考える"],
  ["g1", "税金や社会保険料の|負担が増える中で"], ["g2", "国が何とかしてくれるのを|待っていてもお金は増えません"], ["g3", "自分たちで|*家計を守っていく*ことが大切です"],
  ["h1", "今の固定費は|もっと安くできるのか"], ["h2", "銀行にはいくら|残しておけばいいのか"], ["h3", "今のお金の置き場所は|うちに合っているのか"],
  ["h4", "ご家庭ごとに|一緒に確認できるので"], ["h5", "プロフから|お気軽にご相談ください"],
];
// 12/31 一言を足した：「2つ」の後（79.80秒）に3.83秒の声を入れた。図解は古い秒のまま、wt()で時間をずらして使う
const IP = 79.80, ID = 3.8312;
const wt = (t: number) => (t < IP ? t : t < IP + ID ? IP : t - ID);
const VOICE0: Record<string, number> = {
  a1: 18.32, a2: 22.22, a3: 25.06, a4: 26.88, a5: 29.56, a6: 32.44,
  b1: 36.0, b2: 37.6, b3: 40.44, b4: 44.38, b5: 48.24,
  c1: 50.98, c2: 53.38, c3: 55.32, d1: 58.1, d2: 62.8, d3: 65.74,
  e1: 68.88, e2: 71.42, e3: 73.88,
  f1: 77.48, f2: 79.72, f3: 81.36, f4: 83.2, f5: 85.64, f6: 87.26, f7: 89.42,
  g1: 91.64, g2: 94.36, g3: 97.3, h1: 100.04, h2: 102.14, h3: 104.42, h4: 106.92, h5: 108.96,
};
const VOICE: Record<string, number> = { ...Object.fromEntries(Object.entries(VOICE0).map(([k, v]) => [k, v > IP - 0.1 ? v + ID : v])), f1b: 79.90, f1c: 81.93 };
const VEND = 111.0 + ID;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.33;
export const GINKO_H_FRAMES = Math.ceil(END * 30);
const TR = 18.2; // 図解へ（「解説します」の後）
const W = 1080;
const IO = Easing.inOut(Easing.cubic);
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const ez = (t: number, a: number, b: number, from: number, to: number, e = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };
const dropY = (t: number, at: number, hgt = 380) => { const p = (t - at) / 0.3; return p >= 1 ? 0 : p < 0 ? -hgt : -hgt * (1 - p * p); };
const YEL = "#FFD43B", OR = "#F08A3C", BL = "#4F9BDB", PUR = "#8C6BC8";

// ── 立体の積み木（育休リールと同じ）──
type Pal = { b: string; t: string; s: string; ink: string };
const PG: Pal = { b: "#F3BC3A", t: "#FCE08F", s: "#C68A10", ink: INK };
const PK: Pal = { b: "#55B97C", t: "#A3E0B9", s: "#2F8A55", ink: "#fff" };
const PR: Pal = { b: "#EE8B78", t: "#F9CDC3", s: "#C35A45", ink: "#fff" };
const PB: Pal = { b: "#7FB6E0", t: "#C2DEF3", s: "#4A86B5", ink: "#fff" };
const PBR: Pal = { b: "#B98A5E", t: "#DDBB96", s: "#8A5E38", ink: "#fff" };
const DEP = 22;
const Block3D: React.FC<{ t: number; x: number; bottom: number; w: number; h: number; p: Pal; label?: React.ReactNode; amt?: React.ReactNode; fs?: number; tf?: string; o?: number; seed?: number; stripe?: boolean }> = ({ t, x, bottom, w, h, p, label, amt, fs = 36, tf = "", o = 1, seed = 0, stripe = false }) => {
  if (h <= 0.5 || o <= 0) return null;
  const sh = ((t * 0.45 + seed * 0.37) % 1.6) / 1.6;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: tf, transformOrigin: `${x}px ${bottom}px`, opacity: o, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: x - w / 2 - 14, top: bottom - 8, width: w + DEP + 28, height: 22, borderRadius: "50%", background: "radial-gradient(rgba(60,40,10,0.28), rgba(60,40,10,0) 70%)" }} />
    <svg width={w + DEP + 8} height={h + DEP + 8} style={{ position: "absolute", left: x - w / 2 - 4, top: bottom - h - DEP - 4, overflow: "visible" }}>
      <g transform="translate(4 4)" stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <polygon points={`0,${DEP} ${DEP},0 ${w + DEP},0 ${w},${DEP}`} fill={p.t} />
        <polygon points={`${w},${DEP} ${w + DEP},0 ${w + DEP},${h} ${w},${h + DEP}`} fill={p.s} />
        <rect x={0} y={DEP} width={w} height={h} fill={p.b} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: x - w / 2, top: bottom - h, width: w, height: h, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundImage: stripe ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 12px, transparent 12px 24px)" : undefined }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 46, left: `${-30 + sh * 260}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.38), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "rgba(255,255,255,0.22)" }} />
      {label ? <div style={{ position: "relative", ...K, fontSize: fs, color: p.ink, lineHeight: 1.12, whiteSpace: "nowrap", textAlign: "center" }}>{label}</div> : null}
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
const Stamp: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 60, children }) => (
  <div style={{ border: `9px solid ${c}`, borderRadius: 18, padding: "4px 26px", background: "rgba(255,255,255,0.88)", ...K, fontSize: fs, color: c, whiteSpace: "nowrap" }}>{children}</div>
);
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; children: React.ReactNode }> = ({ t, at, out, x, y, children }) => {
  const k = popK(t, at), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, opacity: Math.min(1, k * 2) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
// ？マーク：ぽんと出て、ゆらゆら
const Hatena: React.FC<{ t: number; at: number; out?: number; x: number; y: number; i?: number; fs?: number; c?: string }> = ({ t, at, out, x, y, i = 0, fs = 110, c = "#fff" }) =>
  <Pop t={t} at={at} out={out} x={x} y={y + Math.sin(t * 4 + i * 1.7) * 10}><div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.13)}px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${((i % 3) - 1) * 12 + Math.sin(t * 3 + i) * 5}deg)`, lineHeight: 1 }}>？</div></Pop>;
// 絵：ぽんと出て、ふわふわ（seq＝時刻で絵を差し替え）
const Who: React.FC<{ t: number; at: number; x: number; bottom: number; h: number; seq: [string, number][]; out?: number }> = ({ t, at, x, bottom, h, seq, out }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const k = popK(t, at, 12, 120);
  const cur = [...seq].reverse().find(([, s]) => t >= s) ?? seq[0];
  const idx = seq.indexOf(cur), prev = idx > 0 ? seq[idx - 1] : null;
  const sw = prev ? popK(t, cur[1], 10, 170) : 1;
  const fl = Math.sin(t * 2.3 + x * 0.01) * 5;
  const one = (n: string, s: number, op: number) => <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${s})`, transformOrigin: "50% 100%", opacity: op }}>
    <Pic n={n} h={h} style={{ filter: "drop-shadow(0 12px 10px rgba(90,70,20,0.2))" }} /></div>;
  return <div style={{ position: "absolute", left: x - h * 0.7, top: bottom - h, width: h * 1.4, height: h, transform: `translateY(${fl}px) scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) * o }}>
    {prev && sw < 1 ? one(prev[0], 1 + 0.1 * sw, 1 - sw) : null}
    {one(cur[0], prev ? 0.85 + 0.15 * sw : 1, prev ? Math.min(1, sw * 1.6) : 1)}
  </div>;
};
const Arrow: React.FC<{ t: number; at: number; x0: number; x1: number; y: number; c?: string; label?: string }> = ({ t, at, x0, x1, y, c = RED, label }) => {
  const k = ez(t, at, at + 0.3, 0, 1); if (k <= 0) return null;
  const xe = x0 + (x1 - x0) * k;
  return <>
    <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={x0} y1={y} x2={xe - 20} y2={y} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={xe - 20} y2={y} stroke={c} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`${xe + 18},${y} ${xe - 26},${y - 30} ${xe - 26},${y + 30}`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </svg>
    {label ? <div style={{ position: "absolute", left: (x0 + x1) / 2, top: y - 62, transform: `translateX(-50%) scale(${popK(t, at + 0.15)})`, ...K, fontSize: 38, color: c }}>{label}</div> : null}
  </>;
};
type BgK = "sun" | "dots" | "stripe" | "check" | "grid" | "coins";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "sun") { const n = 20, rot = lt * 20; const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -500, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />; }
  if (k === "dots") { const o = (lt * 60) % 80; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 10px, transparent 11px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "stripe") { const o = (lt * 90) % 113; return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />; }
  if (k === "check") { const o = (lt * 70) % 120; return <div style={{ position: "absolute", inset: 0, backgroundColor: c, backgroundImage: `linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%), linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%)`, backgroundSize: "120px 120px", backgroundPosition: `${o}px ${o}px, ${o + 60}px ${o + 60}px` }} />; }
  if (k === "grid") { const o = (lt * 40) % 72; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `linear-gradient(${c2} 4px, transparent 4px), linear-gradient(90deg, ${c2} 4px, transparent 4px)`, backgroundSize: "72px 72px", backgroundPosition: `${o}px ${o}px` }} />; }
  const o = (lt * 70) % 150;
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>{Array.from({ length: 16 * 9 }).map((_, j) => { const r = Math.floor(j / 9), q = j % 9; const x = q * 150 - 150 + (r % 2) * 75 + o, y = r * 150 - 150 + o;
    return <div key={j} style={{ position: "absolute", left: x, top: y, width: 66, height: 66, borderRadius: "50%", border: `9px solid ${c2}`, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 14, top: 14, width: 20, height: 20, borderRadius: "50%", border: `6px solid ${c2}`, boxSizing: "border-box" }} /></div>; })}</div>;
};

// ══════════ 冒頭（0〜18.2）══════════
// 前の版の冒頭部品（タイトル・大損・3Dハンコ）を新しい声の秒に合わせる（新しい秒→前の秒）
const RM: [number, number][] = [[0, 0], [0.98, 1.2], [1.92, 2.18], [2.82, 3.28], [3.48, 3.92], [4.04, 4.55], [6.2, 6.12], [6.66, 7.06], [7.74, 9.24], [8.3, 9.62], [9.98, 11.24], [11.16, 12.5], [14.0, 15.3]];
const remap = (t: number) => { if (t >= RM[RM.length - 1][0]) return t + 1.3; let i = 0; while (i < RM.length - 2 && t >= RM[i + 1][0]) i++; const [a, oa] = RM[i], [b, ob] = RM[i + 1]; return oa + ((t - a) / (b - a)) * (ob - oa); };
const IB: [number, BgK, string, string, "iris" | "slash" | "up"][] = [
  [0, "sun", "#FFD43B", "#FFE36E", "iris"], [4.04, "stripe", "#2FA65A", "#3DB468", "slash"], [7.46, "dots", "#FFD43B", "#FFE98A", "up"],
  [9.98, "sun", "#1E8C4E", "#2FA65A", "iris"], [11.16, "grid", "#FFE14D", "#F5C518", "slash"], [14.32, "check", "#2FA65A", "#45B866", "up"],
  [17.08, "coins", "#FFD43B", "#F2BC1B", "iris"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
const ICAP: [number, [string, number][], number?][] = [
  [4.04, [["2026年 日本は", 4.04], ["1年で*3回*", 5.7], ["利上げしました", 6.66]], 72],
  [7.46, [["これ *バブル*の", 7.46], ["1989年以来", 8.3]], 76],
  [9.98, [["*37年ぶり*", 9.98]], 118],
  [11.16, [["では この利上げが", 11.16], ["私たちの*家計*に", 12.14], ["どう影響するのか", 13.18]], 66],
  [14.32, [["今回は", 14.32], ["*2027年*", 15.12], ["やるべき対策も", 16.22]], 70],
  [17.08, [["含めて", 17.08], ["*解説します*", 17.46]], 76],
];
const Cap: React.FC<{ t: number }> = ({ t }) => {
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  if (ci < 0) return null;
  const [, chunks, fs0] = ICAP[ci], fs = fs0 ?? 76;
  const out = ci + 1 < ICAP.length ? interpolate(t, [ICAP[ci + 1][0] - 0.08, ICAP[ci + 1][0]], [1, 0], clamp) : interpolate(t, [TR - 0.2, TR], [1, 0], clamp);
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
const FG: [number, string][] = [
  [4.04, "explain_both"], [5.7, "three_fingers"], [7.46, "one_finger"], [8.3, "think_chin"], [9.98, "eye_pop"],
  [11.16, "scratch_head"], [13.18, "lean_in"], [14.32, "idea_clap"], [15.6, "serious_hands"], [17.08, "present"],
];
const TB = 1440; // 全身たいちの足もと（注記を下に置くので前より少し上）
const IntroTaichi: React.FC<{ t: number }> = ({ t }) => {
  if (t < 4.04 || t > TR + 0.4) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const f = Math.round(t * 30), lv = f < GK3_MOUTH.length ? GK3_MOUTH.charCodeAt(f) - 48 : 0;
  const talkOK = next - at0 > 1.4 && t > at0 + 0.9 && want !== "eye_pop" && want !== "idea_clap";
  const pose = talkOK ? (lv >= 2 ? "full_talk_open" : lv === 1 ? "full_talk_mid" : "full_talk_closed") : `full_${want}`;
  const p = spr(F(t), talkOK ? at0 + 0.9 : at0, 7, 260);
  const enter = (1 - eo((t - 4.04) / 0.3)) * 600 + eo((t - (TR - 0.15)) / 0.3) * 700;
  const lean = Math.sin(t * 2.3) * 2.5;
  return <div style={{ position: "absolute", left: 540, top: TB + enter - lv * 6, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={380} style={{ position: "relative" }} />
  </div>;
};
// 3Dのハンコ（前の版の秒で動く → remap した秒を渡す）
const CAL_TF = "translateY(-110px) scale(0.64)";
const CalCenter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 4.55 || t > 13.0) return null;
  const out = ez(t, 12.3, 12.6, 0, 1);
  return <AbsoluteFill style={{ transform: CAL_TF, transformOrigin: "540px 960px", opacity: 1 - out }}>
    <Cal3D t={t} />
    {t >= 9.95 && t < 12.95 ? <>
      <Pop t={t} at={9.95} x={286} y={1010}><Pill bg="#E8A21A" fs={44}>バブルの頃</Pill></Pop>
      <Pop t={t} at={10.2} x={794} y={1010}><Pill bg={GRN} fs={44}>いま</Pill></Pop>
      {t >= 11.0 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 286 470 C 380 300, 700 300, 794 470" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${eo((t - 11.0) / 0.4)} 2`} />
        <path d="M 286 470 C 380 300, 700 300, 794 470" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${eo((t - 11.0) / 0.4)} 2`} />
        {t >= 11.38 ? <polygon points="794,478 768,436 814,442" fill={INK} /> : null}
      </svg> : null}
      <Sparks t={t} at={11.9} x={540} y={400} c="#fff" n={14} r={300} />
    </> : null}
  </AbsoluteFill>;
};
// 11.1〜18.2：困った夫婦 → 2027年にやるべき対策
const Couple: React.FC<{ t: number }> = ({ t }) => {
  if (t < 11.05 || t > TR + 0.4) return null;
  const k = popK(t, 11.2, 11, 140);
  const shrink = ez(t, 14.32, 14.7, 0, 1);
  return <>
    <div style={{ position: "absolute", left: 540 - 250 * shrink, top: 1030 - 40 * shrink, transform: `translate(-50%,-100%) scale(${(0.5 + 0.5 * k) * (1 - 0.4 * shrink)})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 640, height: 640, marginLeft: -320, marginTop: -320, borderRadius: "50%", background: "#FFFBEA", border: `7px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "relative", transform: `translateY(${Math.sin(t * 2.4) * 6}px)` }}><Pic n="gk_couple_worry" h={470} /></div>
    </div>
    {[[290, 600, 13.18], [800, 570, 13.4], [545, 510, 13.66]].map(([x, y, at], i) => <Pop key={i} t={t} at={at} out={14.4} x={x} y={y + Math.sin(t * 4 + i) * 10}><div style={{ ...K, fontSize: 120, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${(i - 1) * 12}deg)` }}>？</div></Pop>)}
    {t >= 14.4 ? <div style={{ position: "absolute", left: 520, top: 500, width: 440, height: 540, transform: `scale(${popK(t, 14.4, 11, 160)})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center", ...K, fontSize: 50, color: GRN, transform: `scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(t - 15.2) / 0.2)})` }}>2027年</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 88, textAlign: "center", ...K, fontSize: 70, color: RED }}>やるべき対策</div>
      {[0, 1, 2].map((i) => { const at = 16.62 + i * 0.22, kk = popK(t, at, 10, 200); return kk > 0 ? <div key={i} style={{ position: "absolute", left: 44, top: 210 + i * 105, display: "flex", alignItems: "center", gap: 18, transform: `scale(${kk})`, transformOrigin: "0 50%" }}>
        <div style={{ width: 70, height: 70, borderRadius: 16, border: `6px solid ${INK}`, background: "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 56, color: GRN }}>{t >= 17.5 + i * 0.1 ? "✓" : ""}</div>
        <div style={{ width: 250 - i * 40, height: 22, borderRadius: 11, background: "#E4DCC6" }} />
      </div> : null; })}
    </div> : null}
  </>;
};
// 冒頭の注記（全身たいちの足もとの下・字幕の箱がない所）
const IntroNote: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 4.6, 11.0, 0.2); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 540, top: 1452, transform: "translateX(-50%)", background: "rgba(255,253,246,0.96)", border: `3px solid ${SUB}`, borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", opacity: o * Math.min(1, (t - 4.6) / 0.2) }}>※日銀 2026年6月・9月・12月に利上げ（政策金利1.5%程度）</div>;
};

// 「ピッピッ」→ 地図が下から
const WH0 = TR - 0.06, WHD = 0.2;
const whip = (t: number) => IO(Math.max(0, Math.min(1, (t - WH0) / WHD)));
// ══════════ 足した一言（新しい秒 79.80〜83.63）：「分かっていても後回しにしがちですが／効果はいちばん大きいです」══════════
//  地図は止めて薄くし、その上で「やることリスト → あとで… → 来月→再来月→そのうち（？）」→「効果メーターが大へ振り切る」
const Insert: React.FC<{ t: number }> = ({ t }) => {
  const r = t - IP; if (r < 0 || r > ID + 0.05) return null;
  const veil = ez(r, 0, 0.2, 0, 1) * (1 - ez(r, ID - 0.3, ID, 0, 1));
  const out1 = 1 - ez(r, 2.1, 2.3, 0, 1);
  const ck = popK(t, IP + 0.1, 11, 170);
  const rows = ["固定費の見直し", "お金の置き場所"];
  // メーター
  const gk = popK(t, IP + 2.15, 11, 170);
  const sw = spr(F(t), IP + 2.55, 9, 90); // 振り切りの弾み
  const ang = -90 + 162 * sw; // -90=左（小）→ +72（大）
  const CXg = 540, CYg = 1010, R = 290;
  const arc = (a0: number, a1: number) => { const p = (a: number) => [CXg + R * Math.sin(a * Math.PI / 180), CYg - R * Math.cos(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`; };
  const fade = 1 - ez(r, ID - 0.3, ID, 0, 1);
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: "rgba(251,246,216,0.86)", opacity: veil }} />
    {/* やることリスト */}
    {ck > 0 && out1 > 0 ? <div style={{ position: "absolute", left: 150, top: 330, width: 780, height: 420, transform: `scale(${0.4 + 0.6 * ck}) rotate(-1.5deg)`, opacity: Math.min(1, ck * 2) * out1 }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", ...K, fontSize: 46, color: SUB }}>やることリスト</div>
      {rows.map((w, i) => <div key={i} style={{ position: "absolute", left: 60, top: 120 + i * 140, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 92, height: 92, border: `7px solid ${INK}`, borderRadius: 16, background: "#FFF8E6", boxSizing: "border-box" }} />
        <div style={{ ...K, fontSize: 56, color: INK, whiteSpace: "nowrap" }}>{w}</div>
      </div>)}
    </div> : null}
    {out1 > 0 ? <div style={{ position: "absolute", inset: 0, opacity: out1 }}>
      <Slam t={t} at={IP + 0.98} x={848} y={492} rot={-9}><Stamp fs={46}>あとで</Stamp></Slam>
      <Slam t={t} at={IP + 1.12} x={848} y={632} rot={6}><Stamp fs={46}>あとで</Stamp></Slam>
      {["来月", "再来月", "そのうち"].map((w, i) => { const at = IP + 1.22 + i * 0.25; return <React.Fragment key={w}>
        <Pop t={t} at={at} x={230 + i * 310} y={880}><div style={{ ...K, fontSize: 50, color: "#fff", background: "#8E8A80", border: `6px solid ${INK}`, borderRadius: 20, padding: "8px 26px", boxShadow: `0 7px 0 ${INK}`, transform: `rotate(${(i - 1) * 4}deg)` }}>{w}</div></Pop>
        {i < 2 ? <Pop t={t} at={at + 0.12} x={385 + i * 310} y={880}><div style={{ ...K, fontSize: 56, color: INK }}>→</div></Pop> : null}
      </React.Fragment>; })}
      <Hatena t={t} at={IP + 1.0} x={175} y={300} i={0} fs={96} />
      <Hatena t={t} at={IP + 1.35} x={930} y={300} i={1} fs={84} />
      <Hatena t={t} at={IP + 1.7} x={920} y={1020} i={2} fs={76} />
      <Hatena t={t} at={IP + 1.85} x={170} y={1030} i={3} fs={64} />
    </div> : null}
    {/* 効果メーター */}
    {gk > 0 ? <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, gk * 2) * fade, transform: `scale(${0.5 + 0.5 * gk})`, transformOrigin: `${CXg}px ${CYg}px` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center" }}><span style={{ ...K, fontSize: 76, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>効果</span></div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={arc(-90, 90)} fill="none" stroke={INK} strokeWidth={86} strokeLinecap="round" />
        <path d={arc(-90, -32)} fill="none" stroke="#CFC8B4" strokeWidth={66} />
        <path d={arc(-30, 28)} fill="none" stroke={YEL} strokeWidth={66} />
        <path d={arc(30, 90)} fill="none" stroke={RED} strokeWidth={66} />
        {[["小", -62], ["中", 0], ["大", 62]].map(([w, a]) => { const aa = (a as number) * Math.PI / 180; return <text key={w as string} x={CXg + (R - 120) * Math.sin(aa)} y={CYg - (R - 120) * Math.cos(aa) + 22} textAnchor="middle" style={{ ...K, fontSize: 60 }} fill={w === "大" ? RED : INK}>{w}</text>; })}
        <g transform={`rotate(${ang} ${CXg} ${CYg})`}><polygon points={`${CXg - 20},${CYg} ${CXg + 20},${CYg} ${CXg},${CYg - R + 40}`} fill={INK} /></g>
        <circle cx={CXg} cy={CYg} r={34} fill={GOLD} stroke={INK} strokeWidth={8} />
      </svg>
      <Sparks t={t} at={IP + 2.98} x={CXg + (R - 30) * Math.sin(72 * Math.PI / 180)} y={CYg - (R - 30) * Math.cos(72 * Math.PI / 180)} c={GOLD} n={12} r={150} />
      <Slam t={t} at={IP + 2.95} x={CXg} y={1150} rot={-4}><Stamp c={RED} fs={84}>いちばん大きい</Stamp></Slam>
    </div> : null}
  </AbsoluteFill>;
};
// 問いのところ：たいちのまわりに？
const TaiQ: React.FC<{ t: number }> = ({ t }) => t < 100 || t > 106.4 ? null : <>
  <Hatena t={t} at={100.1} out={106.25} x={380} y={1065} i={0} fs={72} />
  <Hatena t={t} at={102.2} out={106.25} x={140} y={1020} i={1} fs={60} />
  <Hatena t={t} at={104.47} out={106.25} x={420} y={1190} i={2} fs={56} />
</>;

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

// ══════════ 図解（18.2〜）：1枚の大きな地図（横2160×縦8600）。ツリーが育ち、カメラが渡る ══════════
const MW = 2160, MH = 8600;
// カメラ [秒, 中心x, 中心y, 倍率]。動きは0.6秒でスッと（ゆっくり流れる動きはしない）
const CAMK: [number, number, number, number, number?][] = [
  [0, 1080, 1060, 0.6],
  [22.05, 540, 1260, 1],      // 左の枝：1989年
  [26.75, 540, 2160, 1],      // 給料＞物価
  [29.4, 540, 4100, 1],       // チャート（1989年）
  [35.85, 1620, 1260, 1, 0.2], // 右の枝：2026年（参考の横すべり＝6コマで横ブレ）
  [40.25, 1620, 2160, 1],     // 実質賃金
  [48.05, 1620, 3060, 1],     // 住宅ローン
  [57.95, 1110, 4037, 0.76],   // チャートを育てる（1989年と2026年を並べる）
  [77.3, 1080, 5683, 0.6],    // 対策のツリー
  [79.85, 540, 5760, 1],      // ① 固定費
  [85.5, 1620, 5760, 1],      // ② 置き場所
  [91.45, 1080, 6940, 1],     // 税金・社会保険料
  [99.85, 1080, 7940, 1],     // 3つの問い
];
// 参考4（ふるさと納税）を1コマずつ測ったカメラ：14コマ（0.47秒）でゆっくり出て真ん中で速く、ゆっくり止まる
const CAMT = [0, 1, 3, 6, 10, 16, 23, 33, 43, 50, 56, 60, 63, 65, 66].map((v) => v / 66);
const camE = (u: number) => { const x = Math.min(1, Math.max(0, u)) * (CAMT.length - 1); const i = Math.min(CAMT.length - 2, Math.floor(x)); return CAMT[i] + (CAMT[i + 1] - CAMT[i]) * (x - i); };
const CAMD = 14 / 30;
const camAt = (t: number) => {
  let i = 0; while (i < CAMK.length - 1 && t >= CAMK[i + 1][0]) i++;
  const [a, x1, y1, z1, dd] = CAMK[i];
  if (i === 0) return { x: x1, y: y1, z: z1 };
  const [, x0, y0, z0] = CAMK[i - 1];
  const k = dd ? Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a) / dd))) : camE((t - a) / CAMD);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z: Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * k) };
};
// 地図の線（ツリーの枝）：直角に折れる線を、光るペン先が描いていく（奨学金の木と同じ）。cam＝カメラと同じ進み方で一緒に走る
const parseD = (d: string): P[] => {
  const tk = d.match(/[MHVL]|-?[\d.]+/g) ?? []; const out: P[] = []; let x = 0, y = 0, i = 0;
  while (i < tk.length) { const c = tk[i++]; if (c === "M" || c === "L") { x = +tk[i++]; y = +tk[i++]; } else if (c === "H") x = +tk[i++]; else if (c === "V") y = +tk[i++]; out.push([x, y]); }
  return out;
};
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const PenPath: React.FC<{ t: number; at: number; dur: number; pts: P[]; w?: number; c?: string; under?: string; uw?: number; dash?: string; cam?: boolean; tipS?: number }> = ({ t, at, dur, pts, w = 6, c = INK, under, uw = 0, dash, cam = false, tipS = 1.2 }) => {
  if (t < at) return null;
  const L = plen(pts), r = lin01(t, at, at + dur), u = cam ? camE(r) : 1 - Math.pow(1 - r, 2), tp = pAt(pts, L * u), d = pd(pts);
  const tipO = r < 1 ? 1 : 1 - lin01(t, at + dur, at + dur + 0.13);
  const da = `${L * u} ${L + 10}`;
  const id = `m${Math.round(at * 100)}${Math.round(pts[0][0])}`;
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    {under ? <path d={d} fill="none" stroke={under} strokeWidth={uw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} /> : null}
    {dash ? <><mask id={id} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 8} strokeDasharray={da} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} mask={`url(#${id})`} /></>
      : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />}
    <Tip x={tp[0]} y={tp[1]} o={tipO} s={tipS} />
  </svg>;
};
const Line: React.FC<{ t: number; at: number; d: string; c?: string; w?: number; dur?: number; cam?: boolean; head?: [number, number, number] }> = ({ t, at, d, c = INK, w = 12, dur = 0.45, cam = false, head }) => {
  if (t < at) return null;
  const pts = elbow(parseD(d), 22);
  const hk = lin01(t, at + dur - 0.02, at + dur + 0.1);
  return <>
    <PenPath t={t} at={at} dur={dur} pts={pts} w={w} c={c} under={INK} uw={w + 10} cam={cam} />
    {head && hk > 0 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><polygon points={`${head[0]},${head[1] + 26} ${head[0] - 30},${head[1] - 18} ${head[0] + 30},${head[1] - 18}`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${head[2]} ${head[0]} ${head[1]}) scale(1)`} opacity={hk} /></svg> : null}
  </>;
};
// 黄色い点線の囲み（右上から時計回りにペンで描く）
const DashBox: React.FC<{ t: number; at: number; out: number; x: number; y: number; w: number; h: number }> = ({ t, at, out, x, y, w, h }) => {
  if (t < at || t > out + 0.12) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - lin01(t, out, out + 0.1) }}><PenPath t={t} at={at} dur={0.33} pts={rrect(x, y, w, h, 26)} w={9} c={GOLD} dash="26 15" tipS={1.6} /></div>;
};
// ══ 参考4から盗んだ技（見た目はこのリールのまま）══
// ぼかし→くっきり（4コマ）
const blurIn = (t: number, at: number, d = 0.13): React.CSSProperties => { const k = lin01(t, at, at + d); return { opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, transform: `scale(${1.06 - 0.06 * k})` }; };
// 灰色→濃く（4コマ・動かない）
const greyIn = (t: number, at: number): React.CSSProperties => { const k = lin01(t, at, at + 0.13); return { opacity: t < at ? 0 : 1, filter: k < 1 ? `grayscale(1) brightness(${1.6 - 0.6 * k})` : undefined }; };
// 横ブレで入ってピタッ（3コマ）
const HSlide: React.FC<{ t: number; at: number; x: number; y: number; children: React.ReactNode; dx?: number }> = ({ t, at, x, y, children, dx = -160 }) => {
  if (t < at) return null;
  const k = eo(lin01(t, at, at + 0.1)), sd = (1 - k) * 30, id = `hs${Math.round(at * 100)}`;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translateX(${dx * (1 - k)}px)`, opacity: Math.min(1, 0.3 + k), filter: sd > 0.5 ? `url(#${id})` : undefined, whiteSpace: "nowrap" }}>
    <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={`${sd} 0`} /></filter></svg>
    {children}
  </div>;
};
// 枠を「2つの光るペン先が上の真ん中から左右に分かれて」描く（参考：4コマ）
const box2 = (x: number, y: number, w: number, h: number): [P[], P[]] => { const cx = x + w / 2; return [elbow([[cx, y], [x + w, y], [x + w, y + h], [cx, y + h]], 18), elbow([[cx, y], [x, y], [x, y + h], [cx, y + h]], 18)]; };
// ハンコ：枠を2つのペン先で描く → 中の字がぼかしからくっきり
const PenStamp: React.FC<{ t: number; at: number; x: number; y: number; c?: string; fs?: number; txt: string; rot?: number }> = ({ t, at, x, y, c = RED, fs = 56, txt, rot = -5 }) => {
  if (t < at) return null;
  const w = textW(txt, fs) + 70, h = fs * 1.5;
  const [A, B] = box2(x - w / 2, y - h / 2, w, h);
  const fk = lin01(t, at + 0.1, at + 0.2);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 10, height: 10, transform: `rotate(${rot}deg)`, transformOrigin: `${x}px ${y}px` }}>
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 18, background: "rgba(255,255,255,0.9)", opacity: fk }} />
    <PenPath t={t} at={at} dur={0.13} pts={A} w={9} c={c} tipS={1.4} />
    <PenPath t={t} at={at} dur={0.13} pts={B} w={9} c={c} tipS={1.4} />
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap" }}><div style={{ ...K, fontSize: fs, color: c, ...blurIn(t, at + 0.1) }}>{txt}</div></div>
  </div>;
};
// 下線：光るペン先が左→右に描く（参考：12コマ）
const ULine: React.FC<{ t: number; at: number; x0: number; x1: number; y: number; c?: string; w?: number }> = ({ t, at, x0, x1, y, c = RED, w = 10 }) =>
  <PenPath t={t} at={at} dur={0.4} pts={[[x0, y], [x1, y]]} w={w} c={c} tipS={1.4} />;
// ピント送り：大事な言葉が出る間、ほかをぼかして薄くする（図解の秒）
const FOCUS: [number, number][] = [[21.55, 22.0], [24.54, 24.98], [26.4, 26.72], [28.66, 29.32], [31.44, 32.35], [35.1, 35.8]];
const focusAt = (t: number) => FOCUS.reduce((a, [p, q]) => Math.max(a, lin01(t, p, p + 0.2) * (1 - lin01(t, q, q + 0.22))), 0);
// 章の縦線＋章の札（左の余白。章が変わると上から伸び直す）
const CHAP: [number, string, string][] = [[18.3, "背景のちがい", INK], [22.05, "1989年 バブル", "#E8A21A"], [35.85, "2026年 いま", GRN], [57.95, "くらべると", BL], [77.3, "やるべきこと", RED], [91.45, "これから", PUR], [99.85, "うちはどう？", GRN]];
const Chapter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 18.3 || t > 106.9) return null;
  let i = 0; CHAP.forEach(([a], j) => { if (t >= a) i = j; });
  const [a, lb, c] = CHAP[i], k = eo(lin01(t, a, a + 0.22)), ck = lin01(t, a + 0.27, a + 0.4);
  const veil = (t > 55.3 && t < 58.2) || (t > 68.85 && t < 77.5) ? 0 : 1;
  return <div style={{ opacity: veil }}>
    <div style={{ position: "absolute", left: 34, top: 0, width: 6, height: 1920 * k, borderRadius: 3, background: c, opacity: 0.8 }} />
    <div style={{ position: "absolute", left: 24, top: 281, width: 26, height: 26, borderRadius: 13, background: "#FBF6D8", border: `5px solid ${c}`, boxSizing: "border-box", opacity: ck }} />
    <div style={{ position: "absolute", left: 60, top: 270, padding: "4px 20px", borderRadius: 999, background: c, border: `4px solid ${INK}`, ...K, fontSize: 32, color: "#fff", whiteSpace: "nowrap", ...blurIn(t, a + 0.27) }}>{lb}</div>
  </div>;
};
// 奥行き：ノートの奥にぼけたコイン（カメラより遅く動く）
const BOKEH: [number, number, number][] = [[80, 380, 70], [1010, 620, 50], [960, 1250, 95], [60, 1500, 55], [1000, 1880, 60], [120, 2150, 90]];
const Depth: React.FC<{ t: number; cy: number; cx: number }> = ({ t, cy, cx }) => <>{BOKEH.map(([x, y, r], i) => {
  const yy = ((y - cy * 0.25) % 2200 + 2200) % 2200 - 140, xx = x - (cx - 1080) * 0.12;
  return <div key={i} style={{ position: "absolute", left: xx - r + Math.sin(t * 0.5 + i) * 12, top: yy - r + Math.cos(t * 0.4 + i) * 10, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle at 38% 35%, #FFE89A, ${GOLD} 55%, #C9961E)`, border: `${r * 0.12}px solid rgba(46,44,38,0.6)`, boxSizing: "border-box", filter: `blur(${r * 0.15}px)`, opacity: 0.4 }} />; })}</>;
// 地図の上で「くっきり残す」物（ピント送りの主役）
const Heroes: React.FC<{ t: number }> = ({ t }) => <>
  {/* 背景が全く違う：横ブレで入ってピタッ → 下線を光る点が描く */}
  {t < 22.3 ? <div style={{ opacity: t > 22.0 ? ez(t, 22.0, 22.3, 1, 0) : 1 }}>
    <Slam t={t} at={21.3} x={1080} y={720} rot={0}><div style={{ width: 200, height: 200, borderRadius: "50%", background: RED, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 150, color: "#fff", lineHeight: 1, boxShadow: "0 12px 0 rgba(46,44,38,0.85)" }}>≠</div></Slam>
    <HSlide t={t} at={21.55} x={1080} y={1330}><BigNum c={INK} fs={120}>背景が<span style={{ color: RED }}>全く違う</span></BigNum></HSlide>
    <ULine t={t} at={21.72} x0={660} x1={1500} y={1415} w={12} />
  </div> : null}
</>;
const HeroesL: React.FC<{ t: number }> = ({ t }) => <>
  <PenStamp t={t} at={24.54} x={350} y={1235} rot={-8} fs={56} txt="上がりすぎ" />
  <PenStamp t={t} at={26.4} x={790} y={1060} rot={-6} c={BL} fs={50} txt="利上げで冷ます" />
  {t >= 28.66 ? <div style={{ position: "absolute", left: 545, top: 2170, transform: "translate(-50%,-50%)", ...blurIn(t, 28.66) }}><div style={{ ...K, fontSize: 200, color: GRN, WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>＞</div></div> : null}
</>;
const HeroesC: React.FC<{ t: number }> = ({ t }) => <>
  {t >= 31.44 && t < 79 ? <div style={{ position: "absolute", left: CX.d89, top: CFL - 6.08 * U - 66, transform: "translate(-50%,-50%)", whiteSpace: "nowrap" }}><div style={blurIn(t, 31.44)}><BigNum c="#2F6FA8" fs={104}>6%台</BigNum></div></div> : null}
  <ULine t={t} at={31.6} x0={CX.d89 - 125} x1={CX.d89 + 125} y={CFL - 6.08 * U - 8} c="#2F6FA8" w={9} />
  <PenStamp t={t} at={35.1} x={760} y={4180} rot={-6} c={GRN} fs={50} txt="お金が増える時代" />
</>;
// 虫めがね：差の所に小さい丸 → 2本の線 → 大きい丸で拡大（参考 26.7〜27.1秒）
const Loupe: React.FC<{ t: number; at: number; out: number; sx: number; sy: number; bx: number; by: number; children: React.ReactNode }> = ({ t, at, out, sx, sy, bx, by, children }) => {
  if (t < at || t > out + 0.2) return null;
  const o = 1 - lin01(t, out, out + 0.2), r0 = 62, R0 = 108;
  const k1 = eo(lin01(t, at, at + 0.12)), k2 = lin01(t, at + 0.1, at + 0.25), k3 = Easing.out(Easing.back(1.4))(lin01(t, at + 0.22, at + 0.4));
  const ang = Math.atan2(by - sy, bx - sx), pa = ang + Math.PI / 2;
  const l = (sgn: number) => { const x0 = sx + Math.cos(pa) * r0 * sgn, y0 = sy + Math.sin(pa) * r0 * sgn, x1 = bx + Math.cos(pa) * R0 * sgn, y1 = by + Math.sin(pa) * R0 * sgn; return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * k2} y2={y0 + (y1 - y0) * k2} stroke={INK} strokeWidth={6} strokeLinecap="round" />; };
  return <div style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <circle cx={sx} cy={sy} r={r0} fill="none" stroke={INK} strokeWidth={8} pathLength={1} strokeDasharray={`${k1} 2`} transform={`rotate(-90 ${sx} ${sy})`} />
      {k2 > 0 ? <>{l(1)}{l(-1)}</> : null}
    </svg>
    {k3 > 0 ? <div style={{ position: "absolute", left: bx - R0, top: by - R0, width: R0 * 2, height: R0 * 2, borderRadius: R0, background: "#fff", border: `9px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", transform: `scale(${k3})`, boxShadow: "0 10px 0 rgba(46,44,38,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div> : null}
  </div>;
};
// 見出しの札（地図の上の節）：枠をペンで描く（右上から時計回り0.25秒）→ 中身が0.15秒でピタッ（奨学金の箱と同じ）
const textW = (s: string, fs: number) => [...s].reduce((a, ch) => a + (ch === " " ? 0.3 : /[0-9A-Za-z.%]/.test(ch) ? 0.6 : 1), 0) * fs;
const Node: React.FC<{ t: number; at: number; x: number; y: number; bg?: string; c?: string; fs?: number; txt: string; children: React.ReactNode }> = ({ t, at, x, y, bg = "#fff", c = INK, fs = 56, txt, children }) => {
  if (t < at) return null;
  const bw = Math.round(fs / 9), w = textW(txt, fs) + fs * 1.0 + bw * 2, h = fs * 1.44 + bw * 2, r = fs * 0.45;
  const ci = lin01(t, at + 0.2, at + 0.35);
  const gs = 1.06 - 0.06 * (1 - Math.pow(1 - ci, 3));
  return <>
    {ci < 1 ? <PenPath t={t} at={at} dur={0.25} pts={rrect(x - w / 2 + bw / 2, y - h / 2 + bw / 2, w - bw, h - bw, r)} w={bw} tipS={1.3} /> : null}
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${gs})`, opacity: ci, background: bg, border: `${bw}px solid ${INK}`, borderRadius: r, boxShadow: `0 ${fs * 0.14}px 0 ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", lineHeight: 1.2 }}>{children}</div>
  </>;
};
const BigNum: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 92, children }) => (
  <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.15)}px #fff`, paintOrder: "stroke fill", lineHeight: 1.05, whiteSpace: "nowrap", filter: "drop-shadow(0 6px 0 rgba(60,40,10,0.18))" }}>{children}</div>
);
const UpArrow: React.FC<{ c?: string; s?: number; down?: boolean }> = ({ c = RED, s = 1, down }) => (
  <svg width={90 * s} height={110 * s} viewBox="0 0 90 110" style={{ transform: down ? "rotate(180deg)" : undefined }}><polygon points="45,4 86,52 62,52 62,106 28,106 28,52 4,52" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg>
);
const drop = (t: number, at: number, hgt = 420) => `translateY(${dropY(t, at, hgt)}px) scale(${1 + squash(t, at + 0.3)}, ${1 - squash(t, at + 0.3)})`;
const grow = (t: number, at: number, h: number, d = 0.55) => h * ez(t, at, at + d, 0, 1, Easing.out(Easing.back(1.3)));

// ── 根っこ：日銀の利上げ → 1989年／2026年（18.2〜22.1：全体を先に見せる）──
const Root: React.FC<{ t: number }> = ({ t }) => {
  const pulse = 1 + 0.08 * Math.max(0, 1 - Math.abs(t - 20.2) / 0.18);
  const dimOut = t > 22.0 ? ez(t, 22.0, 22.3, 1, 0) : 1;
  return <>
    <Line t={t} at={18.75} d="M 1000 470 V 545 H 660 V 612" c="#E8A21A" w={14} />
    <Line t={t} at={19.45} d="M 1160 470 V 545 H 1500 V 612" c={GRN} w={14} />
    <div style={{ position: "absolute", left: 1080, top: 380, transform: `translate(-50%,-50%) scale(${pulse})`, opacity: dimOut }}>
      <Node t={t} at={18.3} x={0} y={0} fs={110} txt="日銀の利上げ"><span style={{ color: RED }}>日銀</span>の利上げ</Node>
    </div>
    <Node t={t} at={18.8} x={660} y={660} bg="#E8A21A" c="#fff" fs={72} txt="1989年 バブル">1989年 バブル</Node>
    <Node t={t} at={19.5} x={1500} y={660} bg={GRN} c="#fff" fs={72} txt="2026年 いま">2026年 いま</Node>
    <Who t={t} at={20.55} x={620} bottom={1100} h={380} seq={[["gk_bubble_city", 0]]} />
    <Who t={t} at={20.75} x={1540} bottom={1100} h={380} seq={[["gk_yen_oil", 0]]} />
  </>;
};
// ── 左の枝①：景気◎ 株・土地が上がりすぎ → 熱を冷ます利上げ（22.1〜26.8）──
const L1: React.FC<{ t: number }> = ({ t }) => {
  const FL = 1500;
  const heat = t < 26.36 ? ez(t, 25.2, 25.7, 0.35, 0.92) : ez(t, 26.36, 26.9, 0.92, 0.42);
  const steam = t > 25.3 && t < 26.4;
  return <>
    <Pop t={t} at={22.66} x={400} y={1130}><Pill bg="#fff" c={INK} fs={48}>景気 <span style={{ color: RED }}>◎</span></Pill></Pop>
    {t >= 23.44 ? <><Block3D t={t} x={250} bottom={FL} w={150} h={grow(t, 23.44, 270)} p={PR} label="株" fs={48} seed={1} tf={drop(t, 23.44, 300)} /><Dust t={t} at={23.74} x={250} y={FL} w={150} /></> : null}
    {t >= 23.88 ? <><Block3D t={t} x={450} bottom={FL} w={150} h={grow(t, 23.88, 240)} p={PBR} label="土地" fs={48} seed={2} tf={drop(t, 23.88, 300)} /><Dust t={t} at={24.18} x={450} y={FL} w={150} /></> : null}
    {/* 温度計：熱 → 利上げで冷ます */}
    {t >= 25.06 ? <div style={{ position: "absolute", left: 790, top: 1110, transform: `scale(${popK(t, 25.06, 11, 160)})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 90, height: 330, borderRadius: 45, background: "#fff", border: `8px solid ${INK}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${heat * 100}%`, background: heat > 0.6 ? RED : BL }} />
      </div>
      <div style={{ position: "absolute", left: -25, top: 300, width: 140, height: 140, borderRadius: "50%", background: heat > 0.6 ? RED : BL, border: `8px solid ${INK}` }} />
      {steam ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: -10 + i * 45, top: -60 - ((t * 90 + i * 30) % 70), ...K, fontSize: 44, color: RED, opacity: 0.85 }}>〰</div>) : null}
    </div> : null}
    <Pop t={t} at={25.34} out={26.36} x={790} y={1060}><Pill bg={RED} fs={44}>熱い！</Pill></Pop>
    {t >= 26.36 ? <div style={{ position: "absolute", left: 640, top: 1180, transform: `scale(${popK(t, 26.36, 9, 200)})` }}><UpArrow c={BL} s={1.1} down /></div> : null}
  </>;
};
// ── 左の枝②：給料 ＞ 物価（26.8〜29.4）──
const L3: React.FC<{ t: number }> = ({ t }) => {
  const FL = 2400;
  return <>
    <Node t={t} at={26.9} x={540} y={1680} bg="#E8A21A" c="#fff" fs={50} txt="1989年ごろ">1989年ごろ</Node>
    <Who t={t} at={27.68} x={300} bottom={FL - 400} h={190} seq={[["mg_obj_salary_envelope", 0]]} />
    {t >= 27.68 ? <Block3D t={t} x={300} bottom={FL} w={220} h={grow(t, 27.7, 380)} p={PK} label="給料" amt="↑↑" fs={50} seed={3} /> : null}
    <Who t={t} at={28.26} x={780} bottom={FL - 260} h={170} seq={[["gk_price_basket", 0]]} />
    {t >= 28.26 ? <Block3D t={t} x={780} bottom={FL} w={220} h={grow(t, 28.28, 230)} p={PR} label="物価" amt="↑" fs={50} seed={4} /> : null}
  </>;
};
// ── 1つのチャート：預金の金利 と 物価（1989年 → 2026年）──
const CFL = 4300, U = 72;
const CX = { d89: 620, p89: 810, d26: 1270, p26: 1500 };
const Chart: React.FC<{ t: number }> = ({ t }) => {
  const bw = 150;
  const h89d = 6.08 * U * ez(t, 30.3, 31.5, 0, 1, Easing.out(Easing.cubic));
  const h89p = 3.1 * U * ez(t, 33.62, 34.2, 0, 1, Easing.out(Easing.back(1.2)));
  const h26d = 0.6 * U * ez(t, 61.24, 61.7, 0, 1, Easing.out(Easing.back(1.6)));
  const h26p = 2.5 * U * ez(t, 64.28, 64.9, 0, 1, Easing.out(Easing.back(1.3)));
  const lbl = (x: number, s: string, at: number, c = INK) => t >= at ? <div style={{ position: "absolute", left: x - 140, top: CFL + 22, width: 280, textAlign: "center", ...K, fontSize: 52, color: c, whiteSpace: "nowrap", ...greyIn(t, at) }}>{s}</div> : null;
  const num = (x: number, h: number, s: string, at: number, c: string, fs = 72) => t >= at ? <div style={{ position: "absolute", left: x - 200, top: CFL - h - fs - 18, width: 400, textAlign: "center", transform: `scale(${popK(t, at, 10, 200)})` }}><BigNum c={c} fs={fs}>{s}</BigNum></div> : null;
  const base = ez(t, 29.5, 29.9, 0, 1);
  const gk = ez(t, 34.5, 34.9, 0, 1);
  const hk = ez(t, 66.6, 67.1, 0, 1);
  const top26 = CFL - h26p;
  return <>
    {/* 床（チャートの軸）：最初は1989年の分だけ。2026年で右へ伸びる */}
    <div style={{ position: "absolute", left: 525, top: CFL, width: (425 + 720 * ez(t, 58.1, 58.5, 0, 1)) * base, height: 14, borderRadius: 7, background: INK }} />
    <Node t={t} at={29.6} x={715} y={3560} bg="#E8A21A" c="#fff" fs={56} txt="1989年ごろ">1989年ごろ</Node>
    {h89d > 1 ? <Block3D t={t} x={CX.d89} bottom={CFL} w={bw} h={h89d} p={PB} seed={5} /> : null}
    {t < 31.44 ? num(CX.d89, h89d, `${(6.08 * ez(t, 30.3, 31.5, 0, 1, Easing.out(Easing.cubic))).toFixed(1)}%`, 30.35, "#2F6FA8", 72) : null}
    {lbl(CX.d89, "1年定期", 30.3)}
    {/* 預けているだけで増える：棒の上から＋のコインが次々のぼる */}
    {t >= 31.55 && t < 35.0 ? Array.from({ length: 8 }, (_, k) => { const s0 = 31.55 + k * 0.4, q = (t - s0) / 0.95; if (q < 0 || q > 1) return null;
      return <div key={k} style={{ position: "absolute", left: CX.d89 + (k % 2 ? 70 : -110) - 32, top: CFL - 6.08 * U - 150 - q * 150, width: 64, height: 64, borderRadius: 32, background: GOLD, border: `5px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 36, color: INK, opacity: Math.min(1, q * 6) * (1 - Math.max(0, q - 0.7) / 0.3), transform: `scale(${0.6 + 0.4 * Math.min(1, q * 4)})` }}>＋</div>; }) : null}
    {h89p > 1 ? <Block3D t={t} x={CX.p89} bottom={CFL} w={bw} h={h89p} p={PR} seed={6} /> : null}
    {t >= 33.7 ? <div style={{ position: "absolute", left: CX.p89 + 85, top: CFL - h89p - 40, transform: `scale(${popK(t, 33.7, 10, 200)})`, transformOrigin: "0 50%" }}><BigNum c={RED} fs={60}>約3%</BigNum></div> : null}
    {lbl(CX.p89, "物価", 33.62)}
    {/* 預金 ＞ 物価 → 増える */}
    {gk > 0 ? <div style={{ position: "absolute", left: CX.p89 - bw / 2, top: CFL - 6.08 * U, width: bw, height: (6.08 - 3.1) * U * gk, backgroundImage: "repeating-linear-gradient(45deg, rgba(47,166,90,0.5) 0 10px, transparent 10px 22px)", border: `5px dashed ${GRN}`, borderRadius: 10, boxSizing: "border-box" }} /> : null}
    {t >= 34.9 ? [0, 1, 2].map((i) => { const k = popK(t, 34.9 + i * 0.12, 9, 200); return <div key={i} style={{ position: "absolute", left: CX.p89 + 20 + (i - 1) * 46, top: CFL - 6.08 * U - 110 - i * 26 + Math.sin(t * 4 + i) * 6, transform: `scale(${k})` }}><Coin s={56} /></div>; }) : null}
    <Loupe t={t} at={34.5} out={35.8} sx={CX.p89} sy={CFL - 4.6 * U} bx={962} by={3780}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(45deg, rgba(47,166,90,0.45) 0 14px, transparent 14px 30px)" }} />
      <div style={{ position: "relative", textAlign: "center", lineHeight: 1.05 }}><BigNum c={GRN} fs={74}>＋約3%</BigNum><div style={{ ...K, fontSize: 36, color: INK }}>増える分</div></div>
    </Loupe>
    <DashBox t={t} at={66.55} out={68.8} x={1165} y={4060} w={440} h={260} />
    {/* 2026年 */}
    <Node t={t} at={58.25} x={1405} y={3560} bg={GRN} c="#fff" fs={56} txt="2026年 いま">2026年 いま</Node>
    <Line t={t} at={58.3} d="M 905 3560 H 1180" c="#fff" w={12} dur={0.35} head={[1200, 3560, -90]} />
    {h26d > 0.5 ? <Block3D t={t} x={CX.d26} bottom={CFL} w={bw} h={h26d} p={PB} seed={7} /> : null}
    {num(CX.d26, h26d, `約${(0.6 * ez(t, 61.3, 61.9, 0, 1)).toFixed(1)}%`, 61.3, "#2F6FA8", 80)}
    {lbl(CX.d26, "1年定期", 59.42)}
    {t >= 59.42 && t < 61.24 ? <div style={{ position: "absolute", left: CX.d26 - bw / 2, top: CFL - 70, width: bw, height: 70, border: `5px dashed ${BL}`, borderRadius: 10, boxSizing: "border-box", opacity: 0.5 + 0.5 * Math.sin(t * 9) }} /> : null}
    <Hatena t={t} at={59.75} out={61.25} x={CX.d26} y={CFL - 150} fs={100} />
    <Hatena t={t} at={60.2} out={61.25} x={CX.d26 + 120} y={CFL - 260} i={2} fs={70} />
    <Line t={t} at={62.95} d="M 775 3815 H 1270 V 4125" c={BL} w={10} dur={0.45} head={[1270, 4133, 0]} />
    <Pop t={t} at={63.4} x={1010} y={3815}><Pill bg={BL} fs={46}>約10分の1</Pill></Pop>
    {t >= 64.9 && t < 67.9 ? [0, 1].map((i) => <div key={i} style={{ position: "absolute", left: CX.p26 + (i ? 100 : -170), top: CFL - h26p - 30 - ((t * 110 + i * 25) % 50), opacity: vis(t, 64.9) }}><UpArrow s={0.7} /></div>) : null}
    {h26p > 1 ? <Block3D t={t} x={CX.p26} bottom={CFL} w={bw} h={h26p} p={PR} seed={8} /> : null}
    {num(CX.p26, h26p, `${(2.5 * ez(t, 64.3, 64.9, 0, 1)).toFixed(1)}%`, 64.3, RED, 88)}
    {lbl(CX.p26, "物価", 62.8)}
    {/* 差：赤い斜線 → 追いついていない */}
    {t >= 66.3 ? <div style={{ position: "absolute", left: CX.d26 + bw / 2 + 10, top: top26, width: CX.p26 - CX.d26 - bw - 20 + 20, borderTop: `7px dashed ${RED}` }} /> : null}
    {hk > 0 ? <div style={{ position: "absolute", left: CX.d26 - bw / 2, top: top26, width: bw, height: (h26p - h26d) * hk, backgroundImage: "repeating-linear-gradient(45deg, rgba(232,85,59,0.55) 0 10px, transparent 10px 22px)", border: `5px dashed ${RED}`, borderRadius: 10, boxSizing: "border-box" }} /> : null}
    <Slam t={t} at={67.9} x={1405} y={3730} rot={-6}><Stamp fs={66}>追いついていない</Stamp></Slam>
  </>;
};
// ── 右の枝①：円安・原油高 → 物価↑（35.9〜40.3）──
const R1: React.FC<{ t: number }> = ({ t }) => {
  const FL = 1500;
  const ph = grow(t, 39.0, 210) + 70 * ez(t, 39.84, 40.3, 0, 1);
  return <>
    <Hatena t={t} at={36.5} out={37.6} x={1240} y={820} i={0} fs={96} />
    <Hatena t={t} at={36.75} out={37.6} x={1860} y={880} i={1} fs={90} />
    <Hatena t={t} at={37.0} out={37.6} x={1880} y={1120} i={2} fs={70} />
    <Pop t={t} at={37.6} x={1380} y={1120}><Pill bg="#fff" c={INK} fs={50}>円安</Pill></Pop>
    <Pop t={t} at={38.12} x={1860} y={1120}><Pill bg="#fff" c={INK} fs={50}>原油高</Pill></Pop>
    <Line t={t} at={38.6} d="M 1380 1165 V 1300 H 1500" c={RED} w={10} dur={0.3} head={[1510, 1300, -90]} />
    <Line t={t} at={38.7} d="M 1860 1165 V 1300 H 1740" c={RED} w={10} dur={0.3} head={[1730, 1300, 90]} />
    {t >= 39.0 ? <Block3D t={t} x={1620} bottom={FL} w={200} h={ph} p={PR} label="物価" fs={56} seed={9} stripe /> : null}
    {t >= 39.3 ? [0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 1620 + (i ? 150 : -240), top: FL - ph - 40 - ((t * 110 + i * 25) % 50) }}><UpArrow s={0.8} /></div>) : null}
    <Slam t={t} at={39.84} x={1620} y={1330} rot={-6}><Stamp fs={50}>上がり続ける</Stamp></Slam>
  </>;
};
// ── 右の枝②：実質賃金 4年連続マイナス → 2026年は持ち直し（40.3〜48.0）──
const WAGE: [string, number, number][] = [["2022", -1.0, 43.1], ["2023", -2.5, 43.25], ["2024", -0.2, 43.4], ["2025", -1.3, 43.55]];
const R2: React.FC<{ t: number }> = ({ t }) => {
  const Z = 1960, WU = 105;
  const zk = ez(t, 41.55, 41.9, 0, 1);
  return <>
    <Node t={t} at={40.5} x={1620} y={1680} bg={GRN} c="#fff" fs={50} txt="2026年 いま">2026年 いま</Node>
    <Pop t={t} at={41.25} x={1560} y={1810}><Pill bg="#fff" c={INK} fs={48}>実質賃金（前年比）</Pill></Pop>
    {WAGE.map(([y, , at], i) => { const s0 = 41.95 + i * 0.12; if (t < s0 || t >= at) return null; const k = popK(t, s0, 11, 170);
      return <React.Fragment key={"g" + i}><div style={{ position: "absolute", left: 1340 + i * 130 - 45, top: Z + 12, width: 90, height: 110, border: `5px dashed ${SUB}`, borderRadius: 10, boxSizing: "border-box", transform: `scale(${k})`, transformOrigin: "50% 0%", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 52, color: SUB }}><span style={{ transform: `translateY(${Math.sin(t * 5 + i) * 5}px)` }}>？</span></div>
        <div style={{ position: "absolute", left: 1340 + i * 130 - 70, top: Z - 62, width: 140, textAlign: "center", ...K, fontSize: 36, color: INK, opacity: k }}>{y}</div></React.Fragment>; })}
    <div style={{ position: "absolute", left: 1620 - 380 * zk, top: Z - 5, width: 760 * zk, height: 10, borderRadius: 5, background: INK }} />
    {zk > 0.9 ? <div style={{ position: "absolute", left: 1220, top: Z - 22, ...K, fontSize: 34, color: SUB }}>0</div> : null}
    {WAGE.map(([y, v, at], i) => {
      const x = 1340 + i * 130, h = -v * WU * ez(t, at, at + 0.35, 0, 1, Easing.out(Easing.back(1.4)));
      return t >= at ? <React.Fragment key={i}>
        <div style={{ position: "absolute", left: x - 45, top: Z + 5, width: 90, height: h, background: "#8E8A80", border: `6px solid ${INK}`, borderTop: "none", borderRadius: "0 0 10px 10px", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: x - 70, top: Z - 62, width: 140, textAlign: "center", ...K, fontSize: 36, color: INK }}>{y}</div>
      </React.Fragment> : null;
    })}
    <DashBox t={t} at={43.6} out={44.4} x={1270} y={1900} w={540} h={340} />
    <Slam t={t} at={43.94} x={1600} y={2330} rot={-5}><Stamp fs={60}>4年連続マイナス</Stamp></Slam>
    {t >= 45.58 ? <>
      <div style={{ position: "absolute", left: 1860 - 45, top: Z - 5 - 1.3 * WU * ez(t, 45.58, 46.0, 0, 1, Easing.out(Easing.back(1.4))), width: 90, height: 1.3 * WU * ez(t, 45.58, 46.0, 0, 1, Easing.out(Easing.back(1.4))), background: GRN, border: `6px solid ${INK}`, borderBottom: "none", borderRadius: "10px 10px 0 0", boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 1860 - 80, top: Z + 16, width: 160, textAlign: "center", ...K, fontSize: 36, color: GRN }}>2026</div>
    </> : null}
    <Pop t={t} at={45.7} out={46.94} x={1890} y={2160}><Pill bg={GRN} fs={40}>持ち直し</Pill></Pop>
    <Pop t={t} at={46.94} x={1890} y={2160}><Pill bg={RED} fs={40}>でも物価高</Pill></Pop>
  </>;
};
// ── 右の枝③：住宅ローンの負担 → 残高5000万円・金利+1%（48.0〜55.3）──
const R3: React.FC<{ t: number }> = ({ t }) => {
  const FL = 3300;
  const r1 = ez(t, 54.0, 54.6, 0, 1, Easing.out(Easing.back(1.3)));
  return <>
    <Who t={t} at={48.78} x={1620} bottom={2820} h={330} seq={[["gk_house_loan", 0]]} />
    <Pop t={t} at={49.58} x={1620} y={2880}><Pill bg={OR} fs={48}>住宅ローンの負担 ↑</Pill></Pop>
    {t >= 51.86 ? <><Block3D t={t} x={1390} bottom={FL} w={340} h={200} p={PG} label="残高" amt="5,000万円" fs={40} seed={10} tf={drop(t, 51.86)} /><Dust t={t} at={52.16} x={1390} y={FL} w={340} /></> : null}
    {t >= 53.38 ? <>
      <div style={{ position: "absolute", left: 1805 - 100, top: FL + 16, width: 200, textAlign: "center", ...K, fontSize: 40, color: INK }}>金利</div>
      <Block3D t={t} x={1730} bottom={FL} w={110} h={60 * popK(t, 53.45, 12, 160)} p={PB} seed={11} />
      <div style={{ position: "absolute", left: 1730 - 80, top: FL - 60 - 70, width: 160, textAlign: "center", ...K, fontSize: 40, color: "#2F6FA8", opacity: vis(t, 53.5) }}>0.5%</div>
    </> : null}
    {t >= 54.0 ? <>
      <Block3D t={t} x={1880} bottom={FL} w={110} h={180 * r1} p={PR} seed={12} stripe />
      <div style={{ position: "absolute", left: 1880 - 90, top: FL - 180 * r1 - 76, width: 180, textAlign: "center", ...K, fontSize: 50, color: RED, WebkitTextStroke: "8px #fff", paintOrder: "stroke fill" }}>{(0.5 + 1.0 * Math.min(1, r1)).toFixed(1)}%</div>
    </> : null}
    <Slam t={t} at={54.42} x={1805} y={2990} rot={-6}><Pill bg={RED} fs={50}>+1%</Pill></Slam>
  </>;
};
// ── 対策のツリー：やるべきことは2つ → ①固定費 ②置き場所（77.3〜91.4）──
const Taisaku: React.FC<{ t: number }> = ({ t }) => {
  const big2 = popK(t, 79.34, 8, 230);
  return <>
    <Line t={t} at={77.3} d="M 1080 4400 V 4880" c={GRN} w={12} dur={CAMD} cam />
    <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 79.85, 80.2, 0, 1) }}><Node t={t} at={77.5} x={1080} y={4950} fs={100} txt="今やるべきことは 2つ">今やるべきことは <span style={{ color: RED, display: "inline-block", transform: `scale(${1 + 0.35 * big2 * Math.exp(-(t - 79.34) * 3)})` }}>2つ</span></Node></div>
    <Line t={t} at={78.3} d="M 980 5035 V 5100 H 640 V 5150" c={OR} w={14} />
    <Line t={t} at={78.6} d="M 1180 5035 V 5100 H 1520 V 5150" c={BL} w={14} />
    <Node t={t} at={78.45} x={640} y={5210} bg={OR} c="#fff" fs={70} txt="① 固定費の見直し">① 固定費の見直し</Node>
    <Node t={t} at={78.75} x={1520} y={5210} bg={BL} c="#fff" fs={70} txt="② お金の置き場所">② お金の置き場所</Node>
    <Sparks t={t} at={79.2} x={1080} y={4950} c={GOLD} n={14} r={700} />
    <Line t={t} at={85.5} d="M 975 5210 H 1180" c={BL} w={12} dur={CAMD} cam head={[1188, 5210, -90]} />
  </>;
};
const T1: React.FC<{ t: number }> = ({ t }) => {
  const MON = 12, mx = (i: number) => 160 + i * 62, MY = 6010;
  return <>
    <Who t={t} at={78.9} x={540} bottom={5650} h={330} seq={[["gk_smartphone_bill", 0]]} />
    {([["スマホ", 81.36, 220], ["サブスク", 82.08, 540], ["保険など", 82.66, 860]] as [string, number, number][]).map(([s, at, x], i) => <Pop key={i} t={t} at={at} x={x} y={5730}><Pill bg="#fff" c={INK} fs={48}>{s}</Pill></Pop>)}
    <Slam t={t} at={83.6} x={800} y={5400} rot={-10}><Stamp c={GRN} fs={54}>一度 見直す</Stamp></Slam>
    <Pop t={t} at={84.3} x={540} y={5860}><BigNum c={GRN} fs={64}>毎月ずっと効く</BigNum></Pop>
    {Array.from({ length: MON }, (_, i) => {
      const at = 84.4 + i * 0.07; const k = popK(t, at, 12, 200); if (k <= 0) return null;
      const ca = 84.6 + i * 0.07, cq = Math.min(1, Math.max(0, (t - ca) / 0.18));
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: mx(i) - 29, top: MY, width: 58, height: 74, borderRadius: 10, background: "#fff", border: `4px solid ${INK}`, transform: `scale(${k})`, ...K, fontSize: 22, color: SUB, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4, boxSizing: "border-box" }}>{i + 1}月</div>
        {t >= ca ? <div style={{ position: "absolute", left: mx(i) - 22, top: MY - 60 + 52 * cq * cq }}><Coin s={44} /></div> : null}
      </React.Fragment>;
    })}
  </>;
};
// びん：すぐ使う → 銀行のびん／長く使わない → 運用のびん（札が飛んで入る）
const Jar: React.FC<{ t: number; at: number; x: number; img: string; fill: number; kind: "bill" | "coin" }> = ({ t, at, x, img, fill, kind }) => {
  const k = popK(t, at, 11, 150); if (k <= 0) return null;
  const B = 5940, H = 380, Wd = 283;
  return <div style={{ position: "absolute", left: x - Wd / 2, top: B - H, width: Wd, height: H, transform: `scale(${0.4 + 0.6 * k})`, transformOrigin: "50% 100%" }}>
    <Pic n={img} h={H} style={{ position: "absolute", left: 0, top: 0 }} />
    <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, height: (H - 130) * fill, overflow: "hidden", borderRadius: 20, opacity: 0.92 }}>
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i % 3) * 66 - 14, bottom: Math.floor(i / 3) * 50, transform: `rotate(${(rnd(i + x) - 0.5) * 30}deg)` }}>{kind === "bill" ? <Bill s={0.42} ci={i} /> : <Coin s={64} />}</div>)}
    </div>
  </div>;
};
const T2: React.FC<{ t: number }> = ({ t }) => {
  const LJ = 1400, RJ = 1800;
  const fly = (at: number, x1: number) => Array.from({ length: 5 }, (_, i) => { const q = (t - at - i * 0.07) / 0.4; if (q < 0 || q > 1) return null;
    const x = 1620 + (x1 - 1620) * q, y = 5340 + (5700 - 5340) * q - 220 * Math.sin(q * Math.PI);
    return <div key={i} style={{ position: "absolute", left: x - 50, top: y, transform: `rotate(${q * 360}deg) scale(${1 - q * 0.4})` }}><Bill s={0.45} ci={i} /></div>; });
  return <>
    {t >= 86.8 && t < 91.4 ? <Pop t={t} at={86.8} x={1620} y={5340}><div style={{ display: "flex", gap: 4 }}>{[0, 1, 2].map((i) => <Bill key={i} s={0.5} ci={i} />)}</div></Pop> : null}
    <Pop t={t} at={87.26} x={LJ} y={5480}><Pill bg={GRN} fs={42}>すぐ使うお金</Pill></Pop>
    <Jar t={t} at={78.95} x={LJ} img="bouraku_jar_green" fill={ez(t, 88.5, 89.1, 0, 0.75)} kind="bill" />
    {fly(88.4, LJ)}
    <Pop t={t} at={88.36} x={LJ} y={5990}><Pill bg="#fff" c={GRN} fs={42}>銀行に残す</Pill></Pop>
    <Pop t={t} at={89.42} x={RJ} y={5480}><Pill bg={BL} fs={42}>長く使わないお金</Pill></Pop>
    <Jar t={t} at={79.1} x={RJ} img="bouraku_jar_yellow" fill={ez(t, 90.8, 91.3, 0, 0.6)} kind="coin" />
    {fly(90.72, RJ)}
    <Pop t={t} at={90.7} x={RJ} y={5990}><Pill bg="#fff" c={BL} fs={42}>運用も考える</Pill></Pop>
  </>;
};
// ── 税金・社会保険料 → 待っていても増えない → 自分たちで守る（91.4〜99.8）──
const T3: React.FC<{ t: number }> = ({ t }) => {
  const press = t >= 93.4 ? ez(t, 93.4, 93.8, 0, 24) : 0;
  const wo = 1 - ez(t, 97.3, 97.6, 0, 1);
  const PU = { b: "#9A7BD3", t: "#CDBDEB", s: "#6E52A6", ink: "#fff" };
  return <>
    
    <Line t={t} at={91.45} d="M 1620 6050 V 6200 H 1080 V 6390" c={PUR} w={12} dur={CAMD} cam />
    <Who t={t} at={91.6} x={1080} bottom={7180} h={500} seq={[["gk_couple_burden", 0], ["gk_couple_protect", 97.4]]} />
    {wo > 0 ? <div style={{ opacity: wo }}>
      {t >= 91.9 ? <Block3D t={t} x={870} bottom={6600 + press} w={240} h={110} p={PU} label="税金" fs={48} seed={13} tf={drop(t, 91.9, 520)} /> : null}
      {t >= 92.5 ? <Block3D t={t} x={1290} bottom={6600 + press} w={310} h={110} p={PU} label="社会保険料" fs={44} seed={14} tf={drop(t, 92.5, 520)} /> : null}
      <Dust t={t} at={92.2} x={870} y={6600} w={240} />
      <Dust t={t} at={92.8} x={1290} y={6600} w={310} />
      {t >= 93.4 ? <div style={{ position: "absolute", left: 1450, top: 6420 + Math.sin(t * 8) * 6, transform: `scale(${popK(t, 93.4, 9, 200)})` }}><UpArrow /></div> : null}
      <Pop t={t} at={95.8} out={97.3} x={1080} y={7240}><Pill bg="#fff" c={INK} fs={50}>待っていても</Pill></Pop>
      <Slam t={t} at={96.88} out={97.3} x={1080} y={6430} rot={-5}><Stamp fs={60}>お金は増えない</Stamp></Slam>
    </div> : null}
    <Slam t={t} at={98.6} x={1080} y={7250} rot={-3}><Pill bg={GRN} fs={56}>自分たちで 家計を守る</Pill></Slam>
    <Sparks t={t} at={98.65} x={1080} y={7250} c={GOLD} n={12} r={280} />
  </>;
};
// ── 3つの問い（100〜）：口パクのたいちが指さす ──
const QS: [string, string, number][] = [["今の固定費は", "もっと安くできる？", 100.04], ["銀行には", "いくら残せばいい？", 102.14], ["お金の置き場所は", "うちに合ってる？", 104.42]];
const T4: React.FC<{ t: number }> = ({ t }) => {
  const chk = [106.25, 106.42, 106.59];
  return <>
    <Line t={t} at={99.85} d="M 1080 7215 V 7310" c={GRN} w={12} dur={CAMD} cam />
    <Node t={t} at={99.95} x={1080} y={7360} bg={GRN} c="#fff" fs={58} txt="うちはどう？">うちはどう？</Node>
    {QS.map(([a, b, at], i) => {
      const k = popK(t, at, 11, 170); if (k <= 0) return null;
      const on = i === 2 ? t < 106.9 : t < QS[i + 1][2];
      const y = 7540 + i * 190;
      return <div key={i} style={{ position: "absolute", left: 915, top: y - 78, width: 600, height: 156, transform: `translateX(${(1 - k) * 160}px)`, opacity: Math.min(1, k * 2) }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", border: `6px solid ${INK}`, borderRadius: 28, boxShadow: on ? `0 9px 0 ${INK}, 0 0 0 9px rgba(244,190,62,0.85)` : `0 9px 0 ${INK}` }} />
        <div style={{ position: "absolute", left: 22, top: 33, width: 90, height: 90, borderRadius: 18, border: `6px solid ${INK}`, background: t >= chk[i] ? "#E9F7EE" : "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: t >= chk[i] ? GRN : SUB, lineHeight: 1 }}>{t >= chk[i] ? <span style={{ transform: `scale(${popK(t, chk[i], 9, 220)})`, display: "inline-block" }}>✓</span> : "?"}</div>
        <div style={{ position: "absolute", left: 134, top: 18, ...K, fontSize: 36, color: SUB, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ position: "absolute", left: 134, top: 66, ...K, fontSize: 50, color: INK, whiteSpace: "nowrap" }}>{b}</div>
      </div>;
    })}
  </>;
};
// 口パクのたいち（昔のリールの型）：声の大きさで口が動き、問いのところで指さす
const TalkTaichi: React.FC<{ t: number }> = ({ t }) => {
  const a = 99.95; if (t < a - 0.1) return null;
  const f = Math.round(t * 30), lv = f < GK3_MOUTH.length ? GK3_MOUTH.charCodeAt(f) - 48 : 0;
  const blink = f % 84 >= 80 && lv === 0;
  const POSE: [number, number, string][] = [[100.04, 101.1, "taichi_point_upright"], [102.14, 103.2, "taichi_point_right"], [104.42, 105.5, "taichi_point_right"], [106.25, 106.9, "taichi_ok_hand"]];
  const pz = POSE.find(([p0, p1]) => t >= p0 && t < p1);
  let img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  if (pz) img = pz[2];
  const lastSw = POSE.map(([p]) => p).filter((x) => t >= x).pop();
  const hop = lastSw === undefined ? 0 : Math.sin(Math.min(1, (t - lastSw) / 0.22) * Math.PI) * 18;
  const inP = eo((t - a) / 0.25) * (1 - eo((t - CTA0 + 0.1) / 0.25));
  if (inP <= 0.01 && t > CTA0) return null;
  const S = 300;
  return <div style={{ position: "absolute", left: 80, top: 1020 - hop + (1 - inP) * 300, width: S, height: S, opacity: Math.min(inP * 3, 1) }}>
    <Pic n={img} h={S} style={{ width: S, height: S, objectFit: "contain", objectPosition: "50% 100%" }} />
  </div>;
};

// ══════════ 締め：いつもの画面（プロフ → 公式LINE → 面談予約）を「ご家庭ごとに〜ご相談ください」に合わせて ══════════
const CTA0 = 106.92, CTA1 = 108.5, CTA2 = 109.8;
const LINEG = "#06C755";
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < CTA0 - 0.05) return null;
  const bg = ez(t, CTA0, CTA0 + 0.25, 0, 1);
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: "#FBF6D8", opacity: bg * 0.94 }} />
    <TapCard at={CTA0} until={CTA1 - 0.12} src="cta_common/igprofile.jpg" iw={1179} ih={872} x={90} y={400} w={900} hit={[0.035, 0.915, 0.47, 0.07]} dimAt={CTA0 + 0.25} tapAt={CTA0 + 0.6} label={<>プロフの<span style={{ color: RED }}>リンク</span>から</>} labelAt={CTA0 + 0.35} labelTop={1110} labelLeft={130} />
    <TapCard at={CTA1} until={CTA2 - 0.12} src="cta_common/links.jpg" iw={1179} ih={692} x={90} y={440} w={900} hit={[0.03, 0.25, 0.65, 0.16]} dimAt={CTA1 + 0.15} tapAt={CTA1 + 0.45} label={<><span style={{ color: LINEG }}>公式LINE</span>を追加</>} labelAt={CTA1 + 0.25} labelTop={1040} labelLeft={150} />
    <TapCard at={CTA2} src="cta_common/richmenu.jpg" iw={1179} ih={802} x={90} y={420} w={900} hit={[0.69, 0.355, 0.26, 0.085]} dimAt={CTA2 + 0.2} tapAt={CTA2 + 0.55} label={<>リッチメニューの<span style={{ color: RED }}>面談予約</span></>} labelAt={CTA2 + 0.3} labelTop={1080} labelLeft={110} rot={1} />
    <div style={{ position: "absolute", left: 0, top: 268, width: 1080, display: "flex", justifyContent: "center", gap: 14, opacity: bg }}>
      {["プロフ", "公式LINE", "面談予約"].map((w, i) => { const at = [CTA0, CTA1, CTA2][i]; const on = t >= at; return <div key={w} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ display: "inline-block", ...K, fontSize: 36, padding: "4px 20px", borderRadius: 999, border: `4px solid ${INK}`, background: on ? LINEG : "#fff", color: on ? "#fff" : SUB, transform: `scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(t - at - 0.08) / 0.12)})` }}>{i + 1} {w}</span>
        {i < 2 ? <span style={{ ...K, fontSize: 36, color: INK }}>→</span> : null}
      </div>; })}
    </div>
  </AbsoluteFill>;
};

// 地図ぜんたい（どの節をいつ描くか）＋ 見ていない枝は灰色に沈める
const World: React.FC<{ t: number }> = ({ t }) => {
  if (t < WH0) return null;
  const cam = camAt(t), w = whip(t), cp = camAt(t - 1 / 30);
  const sh = shakeAt(t);
  // カメラが速く動くコマは、動く向きにブレる（参考の横すべり・カメラ移動）
  const mbx = Math.min(36, Math.abs(cam.x * cam.z - cp.x * cp.z) * 0.18), mby = Math.min(18, Math.abs(cam.y * cam.z - cp.y * cp.z) * 0.1);
  const fk = focusAt(t);
  const mapTf = `translate(${540 - cam.x * cam.z + sh}px, ${960 - cam.y * cam.z + sh * 0.4}px) scale(${cam.z})`;
  const leftDim = ez(t, 35.9, 36.4, 0, 1) * (1 - ez(t, 57.95, 58.4, 0, 1));
  const rightDim = ez(t, 57.95, 58.4, 0, 1);
  // 見ていない枝は、灰色ではなく「ぼかして薄く」（参考のピント送り）
  const dimSt = (d: number): React.CSSProperties => ({ position: "absolute", inset: 0, filter: d > 0.01 ? `blur(${d * 5}px)` : undefined, opacity: 1 - d * 0.55 });
  const on = (a: number, b: number, el: React.ReactNode) => (t >= a && t <= b ? el : null);
  const wb = Math.sin(Math.PI * w) * 60;
  return <div style={{ position: "absolute", inset: 0, transform: `translateX(${1080 * (1 - w)}px)`, filter: wb > 1 ? "url(#whipblur)" : undefined }}>
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id="whipblur" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${wb} 0`} /></filter>
      <filter id="camblur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${mbx} ${mby}`} /></filter>
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "#FBF6D8" }} />
    <Depth t={t} cy={cam.y} cx={cam.x} />
    <div style={{ position: "absolute", inset: 0, filter: mbx + mby > 1 ? "url(#camblur)" : undefined }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "0 0", transform: mapTf }}>
    <div style={{ position: "absolute", inset: 0, filter: fk > 0.01 ? `blur(${fk * 7}px)` : undefined, opacity: 1 - fk * 0.45 }}>
      {/* 方眼（地図ごと動く） */}
      <div style={{ position: "absolute", left: -600, top: -600, width: MW + 1200, height: MH + 1200, backgroundImage: "radial-gradient(rgba(176,146,60,0.2) 3px, transparent 3.6px)", backgroundSize: "40px 40px" }} />
      {on(TR - 0.2, 60, <Root t={t} />)}
      <div style={dimSt(leftDim)}>
        {on(22.0, 60, <L1 t={t} />)}
        {on(26.6, 60, <L3 t={t} />)}
        {/* 左の枝の線：1989年 → 景気 → 給料 → チャート */}
        
        <Line t={t} at={26.75} d="M 600 1540 V 1625" c="#E8A21A" w={12} dur={CAMD} cam head={[600, 1632, 0]} />
        <Line t={t} at={29.4} d="M 545 2460 V 3000 H 715 V 3478" c="#E8A21A" w={12} dur={CAMD} cam head={[715, 3486, 0]} />
      </div>
      <div style={dimSt(rightDim)}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 57.95, 58.4, 0, 1) }}>
          {on(35.8, 58.5, <R1 t={t} />)}
          {on(40.2, 58.5, <R2 t={t} />)}
          {on(48.0, 58.5, <R3 t={t} />)}
        </div>
        <Line t={t} at={40.25} d="M 1620 1550 V 1625" c={GRN} w={12} dur={CAMD} cam head={[1620, 1632, 0]} />
        <Line t={t} at={48.05} d="M 1960 2250 V 2470 H 1620 V 2515" c={GRN} w={12} dur={CAMD} cam head={[1620, 2522, 0]} />
      </div>
      {on(29.3, 79, <Chart t={t} />)}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 91.45, 91.8, 0, 1) }}>
        {on(77.2, 99, <Taisaku t={t} />)}
        {on(78.8, 99, <T1 t={t} />)}
        {on(78.9, 99, <T2 t={t} />)}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 99.85, 100.2, 0, 1) }}>{on(91.1, 112, <T3 t={t} />)}</div>
      {on(99.6, 112, <T4 t={t} />)}
    </div>
    {/* ピント送りの主役（くっきり残す） */}
    {on(21.2, 22.4, <Heroes t={t} />)}
    <div style={dimSt(leftDim)}>{on(24.5, 57.95, <HeroesL t={t} />)}</div>
    {on(31.4, 79, <HeroesC t={t} />)}
    </div>
    </div>
  </div>;
};
const SHAKES: [number, number][] = [[21.3, 8], [23.74, 7], [24.18, 7], [24.54, 9], [28.66, 7], [35.1, 6], [39.84, 7], [43.94, 9], [52.16, 9], [54.42, 6], [67.9, 9], [83.6, 6], [92.2, 8], [92.8, 8], [96.88, 8], [98.6, 6], [108.96, 5]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);

// ══════════ 山場①：年約28万円（55.3〜58.0）暗く・重く ══════════
const Heavy28: React.FC<{ t: number }> = ({ t }) => {
  const a = 55.3, b = 57.95; if (t < a || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.28, 0, 1);
  const chars = ["年", "約", "2", "8", "万", "円"];
  const small = (c: string) => c === "年" || c === "約" || c === "万" || c === "円";
  const at0 = 55.98;
  const sh = t > at0 && t < at0 + 0.6 ? Math.sin((t - at0) * 60) * 10 * (1 - (t - at0) / 0.6) : 0;
  return <AbsoluteFill style={{ opacity: o, transform: `translate(${sh}px, ${sh * 0.4}px)` }}>
    <DarkVeil t={t} a={a} b={b} />
    <BillRain t={t} a={at0 + 0.15} b={b} n={30} dim={0.45} />
    <Pop t={t} at={a + 0.05} x={540} y={520}><div style={{ ...K, fontSize: 70, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>返済額が</div></Pop>
    <div style={{ position: "absolute", left: 90, top: 640, width: 900, height: 290 }}><Hatch t={t} at={at0 + 0.5} x={0} y={0} w={900} h={290} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
      {chars.map((c, i) => { const at = at0 + i * 0.1; if (t < at) return <div key={i} style={{ width: small(c) ? 110 : 150 }} />;
        const dy = -520 * Math.max(0, 1 - (t - at) / 0.13) ** 2, sq = squash(t, at + 0.13, 0.2);
        return <div key={i} style={{ ...K, fontSize: small(c) ? 110 : 250, lineHeight: 1, color: small(c) ? "#fff" : "#FF5A44", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
    <Pop t={t} at={57.44} x={540} y={1010}><div style={{ ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill" }}>増える計算</div></Pop>
    {t >= at0 + 0.3 ? <div style={{ position: "absolute", left: 120, top: 1320, transform: `translate(-50%,-100%) scale(${popK(t, at0 + 0.3, 9, 200)})`, transformOrigin: "50% 100%" }}><Pic n="taichi_full_jaw_drop" h={300} /></div> : null}
  </AbsoluteFill>;
};
// ══════════ 山場②：生活費も住宅ローンも増えるのに お金の価値は目減り → 家計の余裕がなくなる（68.85〜77.3）══════════
const Memeri2: React.FC<{ t: number }> = ({ t }) => {
  const a = 68.85, b = 77.3; if (t < a || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.3, 0, 1);
  const N = 9;
  const shrink = ez(t, 72.46, 73.3, 0, 1, Easing.inOut(Easing.cubic));
  const part2 = ez(t, 73.85, 74.2, 0, 1);
  const room = 1 - ez(t, 75.44, 77.1, 0, 0.88, Easing.inOut(Easing.quad));
  return <AbsoluteFill style={{ opacity: o }}>
    <DarkVeil t={t} a={a} b={b} />
    <div style={{ position: "absolute", inset: 0, opacity: 1 - part2, transform: `translateY(${-part2 * 200}px)` }}>
      <Pop t={t} at={68.9} x={290} y={330}><div style={{ ...K, fontSize: 54, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>生活費</div></Pop>
      <Pop t={t} at={69.78} x={290} y={410}><div style={{ ...K, fontSize: 54, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>住宅ローン</div></Pop>
      {Array.from({ length: N }, (_, i) => {
        const at = 68.95 + i * 0.2; if (t < at) return null;
        const p = (t - at) / 0.16, dy = p >= 1 ? 0 : -500 * (1 - p * p), sq = squash(t, at + 0.16, 0.12);
        return <div key={i} style={{ position: "absolute", left: 290, top: 1180 - i * 62 + dy, transform: `translate(-50%,-100%) scale(${1 + sq}, ${1 - sq}) rotate(${(rnd(i) - 0.5) * 6}deg)`, transformOrigin: "50% 100%" }}><Bill s={1.15} ci={1} dim={0.2} /></div>;
      })}
      {t >= 70.86 ? <div style={{ position: "absolute", left: 290 - 45, top: 500 + Math.sin(t * 8) * 8, transform: `scale(${popK(t, 70.86, 9, 200)})` }}><UpArrow /></div> : null}
      <Pop t={t} at={72.46} x={790} y={330}><div style={{ ...K, fontSize: 60, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>お金の価値</div></Pop>
      {t >= 71.42 ? <div style={{ position: "absolute", left: 790, top: 760, transform: `translate(-50%,-50%) scale(${(1.55 - 0.85 * shrink) * popK(t, 71.42, 12, 160)}) rotate(${-6 + shrink * 8}deg)` }}>
        <Bill s={1} ci={0} dim={shrink} />
      </div> : null}
      {t >= 71.42 ? <div style={{ position: "absolute", left: 790 - 110, top: 560, transform: `scale(${popK(t, 71.42, 11, 160)})` }}><Pic n="gk_bank2" h={150} /></div> : null}
      {t >= 72.7 ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 790 - 45 + (i - 1) * 70, top: 880 + ((t - 72.7) * 120 + i * 30) % 90, opacity: 0.9 }}><UpArrow c="#5E96AF" s={0.6} down /></div>) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        {["目", "減", "り"].map((c, i) => { const at = 73.32 + i * 0.09; if (t < at) return <div key={i} style={{ width: 200 }} />;
          const dy = -520 * Math.max(0, 1 - (t - at) / 0.12) ** 2, sq = squash(t, at + 0.12, 0.2);
          return <div key={i} style={{ ...K, fontSize: 200, lineHeight: 1, color: "#FF5A44", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
      </div>
    </div>
    {/* 家計の余裕：メーターがどんどん減る */}
    {part2 > 0 ? <div style={{ position: "absolute", inset: 0, opacity: part2 }}>
      <Pop t={t} at={74.0} x={540} y={470}><div style={{ ...K, fontSize: 76, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>この状況が続くと</div></Pop>
      <Pop t={t} at={75.44} x={540} y={640}><div style={{ ...K, fontSize: 66, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>家計の<span style={{ color: YEL }}>余裕</span></div></Pop>
      <div style={{ position: "absolute", left: 140, top: 740, width: 800, height: 150, borderRadius: 30, background: "#2A2620", border: `8px solid #fff`, boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${room * 100}%`, background: room > 0.45 ? "#55B97C" : room > 0.25 ? "#F3BC3A" : "#E8553B", transition: "none" }} />
        {[1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: `${i * 20}%`, top: 0, bottom: 0, width: 6, background: "rgba(0,0,0,0.35)" }} />)}
      </div>
      <Slam t={t} at={76.3} x={540} y={1060} rot={-4}><div style={{ ...K, fontSize: 96, color: "#FF5A44", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill" }}>どんどん減る</div></Slam>
      {t >= 74.2 ? <div style={{ position: "absolute", left: 160, top: 1320, transform: `translate(-50%,-100%) scale(${popK(t, 74.2, 9, 200)})`, transformOrigin: "50% 100%" }}><Pic n="taichi_full_head_hold" h={300} /></div> : null}
    </div> : null}
  </AbsoluteFill>;
};

// ══════════ 注記（設計書の一覧どおり）══════════
const NOTES: [number, number, string][] = [
  [29.6, 35.85, "※1990〜91年ごろ 1年定期 約6%・物価 前年比 約3%"],
  [40.44, 44.3, "※厚生労働省 毎月勤労統計（実質賃金 前年比）"],
  [44.38, 48.0, "※2026年1〜3月は前年比プラス（毎月勤労統計）"],
  [50.98, 55.25, "※残高5,000万円・残り35年・金利0.5%→1.5%で試算"],
  [55.3, 57.95, "※返済額の見直し時期は銀行ごとに違います（5年ルール等）"],
  [59.42, 62.75, "※日銀 定期預金の店頭金利の平均（1年・300万円未満）"],
  [62.8, 68.8, "※総務省 消費者物価指数（2026年11月・総合）"],
  [89.42, 91.4, "※運用は元本割れすることもあります"],
];

// ── 効果音（u01〜u11のみ・u04は3回まで）──
const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES0 = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 1.0, 0.1), sf("u11", 3.48, 0.2),
  sf("u05s", 4.06), sf("u03s", 6.3, 0.14), sf("u03s", 6.55, 0.14), sf("u03s", 6.8, 0.14),
  sf("u02s", 8.5, 0.1), sf("u03s", 8.6, 0.08), sf("u04", 10.0, 0.15),
  sf("u05s", 11.16), sf("u02s", 11.25, 0.1), sf("u02s", 13.2, 0.09), sf("u02s", 13.42, 0.09), sf("u02s", 13.68, 0.09), sf("u05s", 14.32), sf("u02s", 14.42, 0.1),
  sf("u02s", 16.64, 0.08), sf("u02s", 16.86, 0.08), sf("u02s", 17.08, 0.08), sf("u05s", 17.08), sf("u03", WH0 + WHD, 0.12),
  sf("u02s", 18.35, 0.1), sf("u02s", 18.82, 0.09), sf("u02s", 19.52, 0.09), sf("u02s", 20.58, 0.09), sf("u03s", 21.3, 0.13),
  sf("u05s", 22.05, 0.1), sf("u02s", 22.68, 0.09), sf("u03s", 23.74, 0.12), sf("u03s", 24.18, 0.12), sf("u03s", 24.54, 0.13), sf("u02s", 25.08, 0.09), sf("u03s", 26.4, 0.12),
  sf("u05s", 26.75, 0.1), sf("u02s", 27.7, 0.09), sf("u02s", 28.28, 0.09), sf("u03s", 28.66, 0.12),
  sf("u05s", 29.4, 0.1), sf("u02s", 30.35, 0.09), sf("u03s", 31.9, 0.12), sf("u02s", 33.65, 0.09), sf("u02s", 34.9, 0.09), sf("u08", 35.1, 0.1),
  sf("u05s", 35.85), sf("u02s", 37.62, 0.09), sf("u02s", 38.14, 0.09), sf("u02s", 39.02, 0.09), sf("u03s", 39.84, 0.12),
  sf("u05s", 40.25, 0.1), sf("u02s", 42.3, 0.09), sf("u02s", 43.1, 0.07), sf("u02s", 43.25, 0.07), sf("u02s", 43.4, 0.07), sf("u02s", 43.55, 0.07), sf("u03s", 43.94, 0.13), sf("u02s", 45.6, 0.09), sf("u02s", 46.96, 0.09),
  sf("u05s", 48.05, 0.1), sf("u02s", 48.8, 0.09), sf("u02s", 49.6, 0.09), sf("u03s", 52.16, 0.13), sf("u02s", 53.4, 0.09), sf("u03s", 54.42, 0.12),
  sf("u11", 55.98, 0.2),
  sf("u05s", 57.95, 0.1), sf("u02s", 58.28, 0.09), sf("u02s", 61.3, 0.09), sf("u02s", 64.3, 0.09), sf("u04", 67.9, 0.15),
  sf("u03s", 69.1, 0.1), sf("u02s", 71.45, 0.09), sf("u11", 73.32, 0.2), sf("u03s", 76.3, 0.12),
  sf("u05s", 77.3), sf("u02s", 77.52, 0.1), sf("u02s", 78.47, 0.09), sf("u02s", 78.77, 0.09), sf("u04", 79.34, 0.15),
  sf("u05s", 79.85, 0.1), sf("u02s", 81.38, 0.09), sf("u02s", 82.1, 0.09), sf("u02s", 82.68, 0.09), sf("u03s", 83.6, 0.12), sf("u02s", 84.4, 0.07),
  sf("u05s", 85.5, 0.1), sf("u02s", 87.28, 0.09), sf("u02s", 88.38, 0.09), sf("u02s", 89.44, 0.09), sf("u02s", 90.72, 0.09),
  sf("u05s", 91.45, 0.1), sf("u03s", 92.2, 0.12), sf("u03s", 92.8, 0.12), sf("u03s", 96.88, 0.12), sf("u02s", 97.42, 0.09), sf("u08", 98.6, 0.1),
  sf("u05s", 99.85, 0.1), sf("u02s", 100.06, 0.09), sf("u02s", 102.16, 0.09), sf("u02s", 104.44, 0.09), sf("u02s", 106.27, 0.07), sf("u05s", CTA0, 0.1), sf("u03s", CTA0 + 0.6, 0.1), sf("u05s", CTA1, 0.1), sf("u03s", CTA1 + 0.45, 0.1), sf("u05s", CTA2, 0.1), sf("u03s", CTA2 + 0.55, 0.1),
];
// 足した一言の所の音（新しい秒）
const CUES = [...CUES0.map((c) => (c.at > F(IP) ? { ...c, at: c.at + Math.round(ID * 30) } : c)),
  sf("u05s", IP + 0.12, 0.1), sf("u03s", IP + 0.98, 0.13), sf("u02s", IP + 1.22, 0.08), sf("u02s", IP + 1.47, 0.08), sf("u02s", IP + 1.72, 0.08),
  sf("u05s", IP + 2.13, 0.1), sf("u02s", IP + 2.62, 0.08), sf("u08", IP + 2.95, 0.12),
];

export const GinkoHybrid: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const g = wt(t); // 図解の時計（足した一言の間は止める）
  const w = whip(t);
  const rt = remap(t);
  return <AbsoluteFill style={{ backgroundColor: "#FFD43B", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("ginko3b-narration.wav")} />
    <SfxTrack cues={CUES} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateX(${-1080 * w}px)`, filter: w > 0 && w < 1 ? "url(#whipblur)" : undefined }}>
      <IntroBg t={t} />
      <Opening t={rt} bank="gk_bank2" bankH={450} />
      <OpenTaichi t={rt} />
      <CalCenter t={rt} />
      <Couple t={t} />
      <Cap t={t} />
      <IntroTaichi t={t} />
      <IntroNote t={t} />
      <Daison t={rt} />
    </div> : null}
    <World t={g} />
    <Speed t={g} />
    <Chapter t={g} />
    <Heavy28 t={g} />
    <Memeri2 t={g} />
    <Insert t={t} />
    <TalkTaichi t={g} />
    <TaiQ t={g} />
    <Cta t={g} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={g} a={a} b={b}>{x}</Note>)}
    {t >= TR ? <>
      <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: CREAM, border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)", opacity: interpolate(t, [TR, TR + 0.25], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={SUBS} end={END} from={TR} top={1356} /></div>
    </> : null}
  </AbsoluteFill>;
};
void BigTxt; void Arrow;
