import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, CREAM, EXPO, spr, rnd, Coin, TypeCap, Paper, buildTiming } from "../moshi/reelKit";
import { Pic, Bill, Note } from "./gkParts";
import { Cal3D } from "./Ginko3D";
import { LINES, VOICE, VEND, NOTES, Opening, OpenTaichi, Daison, Heavy12, Memeri, DAI } from "./GinkoReel";
import { GK_MOUTH } from "./mouth";

// ════════════════════════════════════════════════════════════════════
//  2027年 お金を銀行に置いたままの家庭（12/30 作り直し「いつもに戻して」）
//  型＝育休リール（IkukyuReel）／教育資金v12：
//   0〜19.9  冒頭：全身のたいちがポーズを変えて話す＋黄・緑の動く柄＋上に太フチの字幕＋真ん中に大きな絵
//            （練習の要素で採用は「3Dのハンコ押し」だけ→ 4.6〜12.5 の真ん中の絵に使う）
//   19.9〜   「ピッピッ」で図解へ：白いカード（見出しの帯＋タグ）＋立体の積み木＋重さのある動き。カードは縦に並びカメラが下へ
//  声：public/ginko-narration.wav（91.2秒）。時刻は声の秒。
// ════════════════════════════════════════════════════════════════════
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const GINKO_U_FRAMES = Math.ceil(END * 30);
const TR = 19.92; // 図解へ（「解説します」の後）
const W = 1080, FLOOR = 1140;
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

// ══════════ 冒頭（0〜19.9）══════════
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
const IB: [number, BgK, string, string, "iris" | "slash" | "up"][] = [
  [0, "sun", "#FFD43B", "#FFE36E", "iris"], [4.6, "stripe", "#2FA65A", "#3DB468", "slash"], [8.14, "dots", "#FFD43B", "#FFE98A", "up"],
  [11.24, "sun", "#1E8C4E", "#2FA65A", "iris"], [12.5, "grid", "#FFE14D", "#F5C518", "slash"], [16.22, "check", "#2FA65A", "#45B866", "up"],
  [19.0, "coins", "#FFD43B", "#F2BC1B", "iris"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
// 上の太フチ字幕（*黄色*）
const ICAP: [number, [string, number][], number?][] = [
  [4.78, [["2026年 日本は", 4.78], ["1年で*3回*", 6.12], ["利上げしました", 7.06]], 72],
  [8.14, [["1年に3回は", 8.14], ["*バブル*の", 9.24], ["1989年以来", 9.62]], 72],
  [11.24, [["*37年ぶり*", 11.24]], 118],
  [12.5, [["では この利上げが", 12.5], ["私たちの*家計*に", 13.64], ["どう影響するのか", 14.68]], 66],
  [16.22, [["今回は", 16.22], ["*2027年*に向けて", 17.04], ["やっておきたい対策も", 18.04]], 62],
  [19.0, [["含めて", 19.0], ["*解説します*", 19.48]], 76],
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
// 全身のたいち（4.6秒〜：真ん中の下。行ごとにポーズ、長い所は口パク）
const FG: [number, string][] = [
  [4.6, "explain_both"], [6.12, "three_fingers"], [8.14, "one_finger"], [9.24, "think_chin"], [11.24, "eye_pop"],
  [12.5, "scratch_head"], [14.68, "lean_in"], [16.22, "idea_clap"], [17.6, "serious_hands"], [19.0, "present"],
];
const IntroTaichi: React.FC<{ t: number }> = ({ t }) => {
  if (t < 4.6 || t > TR + 0.4) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const f = Math.round(t * 30), lv = f < GK_MOUTH.length ? GK_MOUTH.charCodeAt(f) - 48 : 0;
  const talkOK = next - at0 > 1.9 && t > at0 + 1.2 && want !== "eye_pop" && want !== "idea_clap";
  const pose = talkOK ? (lv >= 2 ? "full_talk_open" : lv === 1 ? "full_talk_mid" : "full_talk_closed") : `full_${want}`;
  const p = spr(F(t), talkOK ? at0 + 1.2 : at0, 7, 260);
  const enter = (1 - eo((t - 4.6) / 0.3)) * 600 + eo((t - (TR - 0.15)) / 0.3) * 700;
  const lean = Math.sin(t * 2.3) * 2.5;
  return <div style={{ position: "absolute", left: 540, top: 1490 + enter - lv * 6, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={400} style={{ position: "relative" }} />
  </div>;
};
// 3Dのハンコ（カレンダー）を真ん中の枠に収める ＋ バブルの頃／いま の弧
const CAL_TF = "translateY(-95px) scale(0.66)";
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
// 12.5〜19.9：困った夫婦 → 2027年に向けた対策（真ん中の白い板）
const Couple: React.FC<{ t: number }> = ({ t }) => {
  if (t < 12.4 || t > TR + 0.4) return null;
  const k = popK(t, 12.55, 11, 140);
  const shrink = ez(t, 16.22, 16.6, 0, 1);
  return <>
    <div style={{ position: "absolute", left: 540 - 250 * shrink, top: 1060 - 40 * shrink, transform: `translate(-50%,-100%) scale(${(0.5 + 0.5 * k) * (1 - 0.4 * shrink)})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 640, height: 640, marginLeft: -320, marginTop: -320, borderRadius: "50%", background: "#FFFBEA", border: `7px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "relative", transform: `translateY(${Math.sin(t * 2.4) * 6}px)` }}><Pic n="gk_couple_worry" h={480} /></div>
    </div>
    {[[290, 600, 14.68], [800, 570, 14.86], [545, 510, 15.14]].map(([x, y, at], i) => <Pop key={i} t={t} at={at} out={16.3} x={x} y={y + Math.sin(t * 4 + i) * 10}><div style={{ ...K, fontSize: 120, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${(i - 1) * 12}deg)` }}>？</div></Pop>)}
    {t >= 16.3 ? <div style={{ position: "absolute", left: 520, top: 500, width: 440, height: 560, transform: `scale(${popK(t, 16.3, 11, 160)})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center", ...K, fontSize: 46, color: INK }}><span style={{ color: GRN }}>2027年</span>に向けた</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 88, textAlign: "center", ...K, fontSize: 74, color: RED }}>対策</div>
      {[0, 1, 2].map((i) => { const at = 16.75 + i * 0.25, kk = popK(t, at, 10, 200); return kk > 0 ? <div key={i} style={{ position: "absolute", left: 44, top: 210 + i * 110, display: "flex", alignItems: "center", gap: 18, transform: `scale(${kk})`, transformOrigin: "0 50%" }}>
        <div style={{ width: 70, height: 70, borderRadius: 16, border: `6px solid ${INK}`, background: "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 56, color: GRN }}>{t >= 19.5 + i * 0.1 ? "✓" : ""}</div>
        <div style={{ width: 250 - i * 40, height: 22, borderRadius: 11, background: "#E4DCC6" }} />
      </div> : null; })}
    </div> : null}
  </>;
};

// 「ピッピッ」→ 図解が下から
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

// ══════════ 図解（19.9〜）：白いカード ══════════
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
      <div style={{ ...K, fontSize: 56, color: INK, whiteSpace: "nowrap" }}>{title.slice(0, n)}</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 420 * fl, width: 840 * fl, top: FLOOR, height: 16, borderRadius: 8, background: "linear-gradient(#D9B27A, #B98C4E)", border: `4px solid ${INK}`, boxSizing: "border-box", opacity: fl > 0 ? 1 : 0 }} />
  </>;
};
const Link: React.FC<{ t: number; at: number; y0: number }> = ({ t, at, y0 }) => {
  const k = ez(t, at, at + 0.5, 0, 1); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 537, top: y0 + 1330, height: (1920 + 340 - 1330) * k, borderLeft: `8px dashed ${GRN}`, opacity: 0.6 }} />;
};
const drop = (t: number, at: number, x: number, hgt = 420) => `translateY(${dropY(t, at, hgt)}px) scale(${1 + squash(t, at + 0.3)}, ${1 - squash(t, at + 0.3)})`;

// ── ① 背景がちがう（20.3〜30.6）──
const S1: React.FC<{ t: number }> = ({ t }) => {
  const LC = 316, RC = 764;
  const grow = (at: number, h: number) => h * ez(t, at, at + 0.5, 0.25, 1, Easing.out(Easing.back(1.4)));
  const pr = ez(t, 29.68, 30.3, 70, 250, Easing.out(Easing.back(1.3)));
  return <>
    <SecCard t={t} at={20.32} tag="実は" title="利上げの背景がちがう" band="#CDEBD3" />
    {t >= 20.9 ? <div style={{ position: "absolute", left: 538, top: 500, height: 620 * ez(t, 20.9, 21.3, 0, 1), borderLeft: `6px dashed #C9BFA6` }} /> : null}
    <Pop t={t} at={20.75} x={LC} y={530}><Pill bg="#E8A21A" fs={40}>1989年 バブル</Pill></Pop>
    <Pop t={t} at={21.38} x={RC} y={530}><Pill bg={GRN} fs={40}>2026年 いま</Pill></Pop>
    <Who t={t} at={21.0} x={LC} bottom={800} h={220} seq={[["gk_bubble_city", 0]]} />
    <Pop t={t} at={23.56} x={LC} y={835}><Pill bg="#fff" c={INK} fs={36}>景気 <span style={{ color: RED }}>◎</span></Pill></Pop>
    {t >= 24.82 ? <><Block3D t={t} x={LC - 80} bottom={FLOOR} w={120} h={grow(24.82, 230)} p={PR} label="株" fs={40} seed={1} tf={drop(t, 24.82, LC - 80, 300)} /><Dust t={t} at={25.12} x={LC - 80} y={FLOOR} w={120} /></> : null}
    {t >= 25.08 ? <><Block3D t={t} x={LC + 80} bottom={FLOOR} w={120} h={grow(25.08, 200)} p={PBR} label="土地" fs={40} seed={2} tf={drop(t, 25.08, LC + 80, 300)} /><Dust t={t} at={25.38} x={LC + 80} y={FLOOR} w={120} /></> : null}
    <Slam t={t} at={25.62} x={LC} y={985} rot={-10}><Stamp fs={50}>上がりすぎ</Stamp></Slam>
    <Slam t={t} at={22.94} x={540} y={760} rot={0}><div style={{ width: 110, height: 110, borderRadius: "50%", background: RED, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 80, color: "#fff", lineHeight: 1, boxShadow: "0 7px 0 rgba(46,44,38,0.85)" }}>≠</div></Slam>
    <Who t={t} at={26.58} x={RC} bottom={790} h={210} seq={[["gk_yen_oil", 0]]} />
    <Pop t={t} at={27.5} x={RC} y={835}><Pill bg="#fff" c={INK} fs={36}>円安・原油高</Pill></Pop>
    <Who t={t} at={28.98} x={RC - 90} bottom={FLOOR} h={190} seq={[["gk_price_basket", 0]]} />
    {t >= 29.68 ? <Block3D t={t} x={RC + 120} bottom={FLOOR} w={130} h={pr} p={PR} label="物価" amt="↑" fs={38} seed={3} /> : null}
  </>;
};
// ── ② 家計はどうなる（30.7〜44.2）──
const S2: React.FC<{ t: number }> = ({ t }) => {
  const rateOut = ez(t, 40.95, 41.25, 1, 0);
  const r1 = ez(t, 39.36, 40.0, 0, 1, Easing.out(Easing.back(1.3)));
  return <>
    <SecCard t={t} at={30.74} tag="では" title="家計はどうなる？" band="#FDE2B8" tagBg={OR} />
    <Who t={t} at={32.72} x={250} bottom={770} h={220} seq={[["rl_central_bank", 0]]} />
    <Pop t={t} at={32.9} x={250} y={805}><Pill bg={INK} fs={38}>日銀</Pill></Pop>
    <Arrow t={t} at={33.12} x0={395} x1={590} y={660} label="利上げ" />
    <Who t={t} at={34.16} x={780} bottom={760} h={250} seq={[["gk_house_loan", 0]]} />
    <Pop t={t} at={34.5} x={780} y={805}><Pill bg={OR} fs={34}>変動金利の住宅ローン</Pill></Pop>
    {/* 残高3000万円（ドスン） */}
    {t >= 36.95 && rateOut > 0 ? <div style={{ opacity: rateOut }}>
      <Block3D t={t} x={300} bottom={FLOOR} w={330} h={190} p={PG} label="住宅ローン残高" amt="3,000万円" fs={34} seed={4} tf={drop(t, 36.95, 300)} />
      <Dust t={t} at={37.25} x={300} y={FLOOR} w={330} />
    </div> : null}
    {/* 金利 0.5% → 1.25% */}
    {t >= 38.96 && rateOut > 0 ? <div style={{ opacity: rateOut }}>
      <Pop t={t} at={38.96} x={760} y={880}><Pill bg={GRN} fs={34}>金利</Pill></Pop>
      <Block3D t={t} x={680} bottom={FLOOR} w={110} h={60 * popK(t, 39.0, 12, 160)} p={PB} seed={5} />
      <div style={{ position: "absolute", left: 680 - 80, top: FLOOR - 60 - 70, width: 160, textAlign: "center", ...K, fontSize: 40, color: "#2F6FA8", opacity: vis(t, 39.1) }}>0.5%</div>
      {t >= 39.36 ? <>
        <Block3D t={t} x={850} bottom={FLOOR} w={110} h={150 * r1} p={PR} seed={6} stripe />
        <div style={{ position: "absolute", left: 850 - 90, top: FLOOR - 150 * r1 - 76, width: 180, textAlign: "center", ...K, fontSize: 50, color: RED, WebkitTextStroke: "8px #fff", paintOrder: "stroke fill" }}>{(0.5 + 0.75 * Math.min(1, r1)).toFixed(2)}%</div>
      </> : null}
      <Slam t={t} at={40.08} x={765} y={1215} rot={-5}><Pill bg={RED} fs={46}>+0.75%</Pill></Slam>
    </div> : null}
    {/* 毎月の返済額 約9万円 → 約10万円 */}
    <Pop t={t} at={41.2} x={540} y={890}><Pill bg="#fff" c={INK} fs={38}>毎月の返済額（約）</Pill></Pop>
    {t >= 41.36 ? <><Block3D t={t} x={300} bottom={FLOOR} w={250} h={160} p={PB} amt="9万円" fs={40} seed={7} tf={drop(t, 41.36, 300)} /><Dust t={t} at={41.66} x={300} y={FLOOR} w={250} /></> : null}
    <Arrow t={t} at={41.62} x0={460} x1={600} y={FLOOR - 90} />
    {t >= 41.8 ? <><Block3D t={t} x={780} bottom={FLOOR} w={250} h={200} p={PR} amt="10万円" fs={44} seed={8} tf={drop(t, 41.8, 780)} /><Dust t={t} at={42.1} x={780} y={FLOOR} w={250} /></> : null}
  </>;
};
// ── ③ 預金の金利と物価（44.3〜54.4）──
const S3: React.FC<{ t: number }> = ({ t }) => {
  const U = 175, LC = 330, RC = 750;
  const lh = 0.6 * U * ez(t, 46.76, 47.3, 0, 1, Easing.out(Easing.back(1.3))), rh = 2.5 * U * ez(t, 49.92, 50.6, 0, 1, Easing.out(Easing.back(1.2)));
  const top = FLOOR - 2.5 * U;
  const hk = ez(t, 52.3, 52.8, 0, 1);
  return <>
    <SecCard t={t} at={44.3} tag="一方で" title="預金の金利 と 物価" band="#CFE6F5" tagBg={BL} />
    <Who t={t} at={45.0} x={LC} bottom={860} h={200} seq={[["gk_piggy_bank", 0]]} />
    <Pop t={t} at={45.4} x={LC} y={1200}><Pill bg="#fff" c={INK} fs={32}>大手銀行の普通預金</Pill></Pop>
    {t >= 46.76 ? <Block3D t={t} x={LC} bottom={FLOOR} w={190} h={lh} p={PB} seed={9} /> : null}
    {t >= 46.9 ? <div style={{ position: "absolute", left: LC - 140, top: FLOOR - lh - 92, width: 280, textAlign: "center", ...K, fontSize: 72, color: "#2F6FA8", WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>{(0.6 * Math.min(1, ez(t, 46.9, 47.35, 0, 1))).toFixed(1)}%</div> : null}
    <Who t={t} at={48.82} x={RC} bottom={top - 20} h={150} seq={[["gk_price_basket", 0]]} />
    <Pop t={t} at={49.2} x={RC} y={1200}><Pill bg="#fff" c={INK} fs={32}>物価（1年前より）</Pill></Pop>
    {t >= 49.92 ? <Block3D t={t} x={RC} bottom={FLOOR} w={190} h={rh} p={PR} seed={10} label={t > 50.3 ? `${(2.5 * Math.min(1, ez(t, 50.05, 50.6, 0, 1))).toFixed(1)}%` : ""} fs={64} /> : null}
    {/* 差：赤い点線 → 斜線 → 追いついていない */}
    {t >= 51.86 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={RC - 95} y1={top} x2={RC - 95 - (RC - LC) * ez(t, 51.86, 52.25, 0, 1)} y2={top} stroke={RED} strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" />
    </svg> : null}
    {hk > 0 ? <div style={{ position: "absolute", left: LC - 95, top: top, width: 190, height: (FLOOR - lh - top - 90) * hk, backgroundImage: `repeating-linear-gradient(45deg, rgba(232,85,59,0.55) 0 10px, transparent 10px 22px)`, border: `4px dashed ${RED}`, borderRadius: 10, boxSizing: "border-box" }} /> : null}
    <Slam t={t} at={53.58} x={540} y={top + 110} rot={-8}><Stamp fs={56}>追いついていない</Stamp></Slam>
  </>;
};
// ── ④ やるべきことは基本の2つ（58.0〜60.3）──
const Row: React.FC<{ t: number; at: number; y: number; n: string; s: string; c: string; dim?: number; hl?: number }> = ({ t, at, y, n, s, c, dim = 0, hl = 0 }) => {
  const k = popK(t, at, 11, 170); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 160, top: y - 85, width: 760, height: 170, transform: `translateX(${(1 - k) * 160}px) scale(${1 + 0.05 * hl})`, opacity: Math.min(1, k * 2) * (1 - 0.55 * dim) }}>
    <div style={{ position: "absolute", inset: 0, background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, boxShadow: hl > 0 ? `0 10px 0 ${INK}, 0 0 0 10px rgba(244,190,62,${0.8 * hl})` : `0 10px 0 ${INK}` }} />
    <div style={{ position: "absolute", left: 30, top: 25, width: 120, height: 120, borderRadius: "50%", background: c, border: `7px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 76, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>{n}</div>
    <div style={{ position: "absolute", left: 180, top: 0, height: 170, display: "flex", alignItems: "center", ...K, fontSize: 64, color: INK, whiteSpace: "nowrap" }}>{s}</div>
  </div>;
};
const S4: React.FC<{ t: number }> = ({ t }) => {
  const hl = ez(t, 60.28, 60.5, 0, 1);
  return <>
    <SecCard t={t} at={58.06} tag="対策" title="やるべきことは 基本の2つ" band="#CDEBD3" tagBg={GRN} />
    <Pop t={t} at={58.2} out={59.35} x={540} y={800}><BigTxt c={INK} fs={84}>こういう時こそ</BigTxt></Pop>
    <Row t={t} at={59.38} y={690} n="1" s="固定費の見直し" c={OR} hl={hl} />
    <Row t={t} at={59.72} y={930} n="2" s="お金の置き場所" c={BL} dim={hl} />
    <Sparks t={t} at={59.8} x={540} y={810} c={GOLD} n={12} r={420} />
  </>;
};
// ── ⑤ ① 固定費の見直し（60.3〜65.6）──
const S5: React.FC<{ t: number }> = ({ t }) => {
  const MON = 12, mx = (i: number) => 165 + i * 68, MY = FLOOR - 74;
  return <>
    <SecCard t={t} at={61.6} tag="対策①" title="固定費の見直し" band="#FDE2B8" tagBg={OR} />
    <Who t={t} at={61.98} x={540} bottom={790} h={260} seq={[["gk_smartphone_bill", 0]]} />
    {([["スマホ", 61.98, 260], ["サブスク", 62.34, 540], ["保険など", 62.92, 820]] as [string, number, number][]).map(([s, at, x], i) => <Pop key={i} t={t} at={at} x={x} y={860}><Pill bg="#fff" c={INK} fs={42}>{s}</Pill></Pop>)}
    <Slam t={t} at={63.74} x={790} y={600} rot={-10}><Stamp c={GRN} fs={50}>一度 見直す</Stamp></Slam>
    <Pop t={t} at={64.3} x={540} y={960}><BigTxt c={GRN} fs={60}>毎月ずっと効く</BigTxt></Pop>
    {Array.from({ length: MON }, (_, i) => {
      const at = 64.3 + i * 0.075; const k = popK(t, at, 12, 200); if (k <= 0) return null;
      const ca = 64.55 + i * 0.075, cq = Math.min(1, Math.max(0, (t - ca) / 0.18));
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: mx(i) - 30, top: MY, width: 60, height: 70, borderRadius: 10, background: "#fff", border: `4px solid ${INK}`, transform: `scale(${k})`, ...K, fontSize: 22, color: SUB, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4, boxSizing: "border-box" }}>{i + 1}月</div>
        {t >= ca ? <div style={{ position: "absolute", left: mx(i) - 22, top: MY - 60 + 52 * cq * cq }}><Coin s={44} /></div> : null}
      </React.Fragment>;
    })}
  </>;
};
// ── ⑥ ② お金の置き場所（65.7〜73.0）──
const S6: React.FC<{ t: number }> = ({ t }) => {
  const LB = 300, RB = 770;
  return <>
    <SecCard t={t} at={65.74} tag="対策②" title="お金の置き場所" band="#CFE6F5" tagBg={BL} />
    <Pop t={t} at={66.3} x={540} y={580}><div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>{[0, 1, 2].map((i) => <div key={i} style={{ marginBottom: i === 1 ? 14 : 0 }}><Bill s={0.6} ci={i} /></div>)}</div></Pop>
    {t >= 67.64 ? <>
      <Pop t={t} at={67.64} x={LB} y={690}><Pill bg={GRN} fs={38}>すぐ使うお金</Pill></Pop>
      <Block3D t={t} x={LB} bottom={FLOOR} w={300} h={150} p={PK} label="銀行に残す" fs={44} seed={11} tf={drop(t, 67.7, LB)} />
      <Dust t={t} at={68.0} x={LB} y={FLOOR} w={300} />
      <Who t={t} at={68.0} x={LB} bottom={FLOOR - 170} h={200} seq={[["gk_bank", 0]]} />
    </> : null}
    {t >= 69.68 ? <>
      <Pop t={t} at={69.68} x={RB} y={690}><Pill bg={BL} fs={38}>長く使わないお金</Pill></Pop>
      <Block3D t={t} x={RB} bottom={FLOOR} w={300} h={150} p={PG} label="株・債券で運用" fs={40} seed={12} tf={drop(t, 69.75, RB)} />
      <Dust t={t} at={70.05} x={RB} y={FLOOR} w={300} />
      <Who t={t} at={70.05} x={RB} bottom={FLOOR - 170} h={170} seq={[["gk_stock_bond", 0]]} />
    </> : null}
    <Arrow t={t} at={67.64} x0={470} x1={420} y={640} c={GRN} />
    <Arrow t={t} at={69.68} x0={610} x1={660} y={640} c={BL} />
  </>;
};
// ── ⑦ 税金・社会保険料 → 自分たちで家計を守る（73.2〜79.9）──
const S7: React.FC<{ t: number }> = ({ t }) => {
  const press = t >= 75.8 ? ez(t, 75.8, 76.2, 0, 22) : 0;
  const wo = 1 - ez(t, 77.1, 77.35, 0, 1);
  return <>
    <SecCard t={t} at={73.22} tag="さらに" title="税金・社会保険料の負担" band="#E3D9F5" tagBg={PUR} />
    <Who t={t} at={73.3} x={540} bottom={FLOOR} h={520} seq={[["gk_couple_burden", 0], ["gk_couple_protect", 77.32]]} />
    {wo > 0 ? <div style={{ opacity: wo }}>
      {t >= 73.58 ? <Block3D t={t} x={330} bottom={660 + press} w={230} h={110} p={{ ...PR, b: "#9A7BD3", t: "#CDBDEB", s: "#6E52A6" }} label="税金" fs={46} seed={13} tf={drop(t, 73.58, 330, 520)} /> : null}
      {t >= 74.03 ? <Block3D t={t} x={750} bottom={660 + press} w={300} h={110} p={{ ...PR, b: "#9A7BD3", t: "#CDBDEB", s: "#6E52A6" }} label="社会保険料" fs={44} seed={14} tf={drop(t, 74.03, 750, 520)} /> : null}
      <Dust t={t} at={73.88} x={330} y={660} w={230} />
      <Dust t={t} at={74.33} x={750} y={660} w={300} />
    </div> : null}
    <Slam t={t} at={78.3} x={540} y={1225} rot={-3}><Pill bg={GRN} fs={50}>自分たちで 家計を守る</Pill></Slam>
    <Sparks t={t} at={78.35} x={540} y={1225} c={GOLD} n={12} r={260} />
  </>;
};
// ── ⑧ うちはどう？3つの問い（80.1〜）──
const ROWS: [string, string, number][] = [["今の固定費は", "もっと安くできる？", 80.18], ["銀行には", "いくら残せばいい？", 82.52], ["お金の置き場所は", "うちに合ってる？", 84.54]];
const S8: React.FC<{ t: number }> = ({ t }) => {
  const chk = [87.66, 87.86, 88.06];
  return <>
    <SecCard t={t} at={80.1} tag="チェック" title="うちはどう？ 3つの問い" band="#CDEBD3" tagBg={GRN} />
    {ROWS.map(([a, b, at], i) => {
      const k = popK(t, at, 11, 170); if (k <= 0) return null;
      const on = i === 2 ? t < 86.9 : t < ROWS[i + 1][2];
      const y = 560 + i * 200;
      return <div key={i} style={{ position: "absolute", left: 150, top: y - 80, width: 780, height: 160, transform: `translateX(${(1 - k) * 160}px)`, opacity: Math.min(1, k * 2) }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", border: `6px solid ${INK}`, borderRadius: 28, boxShadow: on ? `0 9px 0 ${INK}, 0 0 0 9px rgba(244,190,62,0.85)` : `0 9px 0 ${INK}` }} />
        <div style={{ position: "absolute", left: 24, top: 35, width: 90, height: 90, borderRadius: 18, border: `6px solid ${INK}`, background: t >= chk[i] ? "#E9F7EE" : "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: t >= chk[i] ? GRN : SUB, lineHeight: 1 }}>{t >= chk[i] ? <span style={{ transform: `scale(${popK(t, chk[i], 9, 220)})`, display: "inline-block" }}>✓</span> : "?"}</div>
        <div style={{ position: "absolute", left: 140, top: 20, ...K, fontSize: 38, color: SUB, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ position: "absolute", left: 140, top: 70, ...K, fontSize: 52, color: INK, whiteSpace: "nowrap" }}>{b}</div>
      </div>;
    })}
    <Slam t={t} at={89.12} x={540} y={1225} rot={-3}><Pill bg={GRN} fs={56}>プロフから相談</Pill></Slam>
    <Sparks t={t} at={89.15} x={540} y={1225} c={GOLD} n={12} r={260} />
  </>;
};

// ── カメラ（カードからカードへ下に移動。寄りはなし）──
const SEC: [number, React.FC<{ t: number }>, number, number][] = [
  [0, S1, 19.5, 31.6], [1, S2, 30.2, 45.0], [2, S3, 43.8, 58.6], [3, S4, 57.5, 62.4], [4, S5, 61.0, 66.4], [5, S6, 65.2, 73.8], [6, S7, 72.7, 80.8], [7, S8, 79.6, 99],
];
const MOVES: [number, number][] = [[30.4, 1], [43.95, 2], [57.75, 3], [61.4, 4], [65.4, 5], [72.9, 6], [79.8, 7]];
const camY = (t: number) => { let y = 0; MOVES.forEach(([at, i]) => { if (t >= at) { const k = EXPO(Math.min(1, (t - at) / 0.5)); y = y + (i * 1920 - y) * k; } }); return y; };
const SHAKES: [number, number][] = [[25.12, 7], [25.38, 7], [25.62, 9], [37.25, 10], [41.66, 7], [42.1, 9], [53.58, 9], [63.74, 7], [68.0, 7], [70.05, 7], [73.88, 9], [74.33, 9], [78.3, 6], [89.12, 6]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);
const World: React.FC<{ t: number }> = ({ t }) => {
  if (t < WH0) return null;
  const y = camY(t), sh = shakeAt(t), w = whip(t);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w)}px)` }}>
    <Paper bg="#FBF6D8" />
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `translate(${sh}px, ${-y + sh * 0.4}px)` }}>
      {MOVES.map(([at, i]) => <Link key={i} t={t} at={at - 0.1} y0={(i - 1) * 1920} />)}
      {SEC.map(([i, C, a, b]) => t >= a && t <= b ? <div key={i} style={{ position: "absolute", left: 0, top: i * 1920, width: W, height: 1920 }}><C t={t} /></div> : null)}
    </div>
  </div>;
};

// ── 効果音（u01〜u11のみ・u04は3回まで）──
const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 1.62, 0.1), sf("u11", DAI, 0.2),
  sf("u05s", 4.62), sf("u03s", 6.33, 0.14), sf("u03s", 6.83, 0.14), sf("u03s", 7.33, 0.14),
  sf("u02s", 9.9, 0.1), sf("u03s", 10.0, 0.08), sf("u04", 11.3, 0.15),
  sf("u05s", 12.5), sf("u02s", 12.6, 0.1), sf("u02s", 14.7, 0.09), sf("u02s", 14.9, 0.09), sf("u02s", 15.15, 0.09), sf("u05s", 16.22), sf("u02s", 16.3, 0.1),
  sf("u02s", 16.8, 0.08), sf("u02s", 17.05, 0.08), sf("u02s", 17.3, 0.08), sf("u05s", 19.0), sf("u03", WH0 + WHD, 0.12),
  sf("u02s", 20.75, 0.09), sf("u02s", 21.0, 0.09), sf("u02s", 21.38, 0.09), sf("u03s", 22.94, 0.12), sf("u03s", 25.12, 0.12), sf("u03s", 25.38, 0.12), sf("u03s", 25.62, 0.13),
  sf("u02s", 26.6, 0.1), sf("u02s", 27.5, 0.09), sf("u02s", 29.0, 0.1), sf("u02s", 29.7, 0.1),
  sf("u05s", 30.4), sf("u02s", 32.72, 0.1), sf("u02s", 34.16, 0.1), sf("u03s", 37.25, 0.14), sf("u02s", 39.0, 0.09), sf("u03s", 40.08, 0.13), sf("u03s", 41.66, 0.12),
  sf("u11", 42.1, 0.2),
  sf("u05s", 43.95), sf("u02s", 45.0, 0.1), sf("u02s", 46.8, 0.1), sf("u02s", 48.85, 0.1), sf("u02s", 49.95, 0.1), sf("u03s", 53.58, 0.13),
  sf("u03s", 54.71, 0.1), sf("u11", 56.68, 0.2),
  sf("u05s", 57.75), sf("u02s", 59.4, 0.1), sf("u04", 59.75, 0.15), sf("u02s", 60.3, 0.09), sf("u05s", 61.4, 0.1),
  sf("u02s", 61.98, 0.1), sf("u02s", 62.34, 0.1), sf("u02s", 62.92, 0.1), sf("u03s", 63.74, 0.13), sf("u02s", 64.3, 0.08),
  sf("u05s", 65.4), sf("u02s", 66.3, 0.1), sf("u03s", 68.0, 0.12), sf("u03s", 70.05, 0.12),
  sf("u05s", 72.9), sf("u03s", 73.88, 0.13), sf("u03s", 74.33, 0.13), sf("u02s", 77.32, 0.1), sf("u03s", 78.3, 0.11),
  sf("u05s", 79.8), sf("u02s", 80.2, 0.1), sf("u02s", 82.54, 0.1), sf("u02s", 84.56, 0.1), sf("u02s", 87.66, 0.09), sf("u08", 89.12, 0.1),
];

export const GinkoUsual: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = whip(t);
  return <AbsoluteFill style={{ backgroundColor: "#FFD43B", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("ginko-narration.wav")} />
    <SfxTrack cues={CUES} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * w}px)` }}>
      <IntroBg t={t} />
      <Opening t={t} />
      <OpenTaichi t={t} />
      <CalCenter t={t} />
      <Couple t={t} />
      <Cap t={t} />
      <IntroTaichi t={t} />
      <Daison t={t} />
    </div> : null}
    <World t={t} />
    <Speed t={t} />
    <Heavy12 t={t} />
    <Memeri t={t} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    {t >= TR ? <>
      <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: CREAM, border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)", opacity: interpolate(t, [TR, TR + 0.25], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={SUBS} end={END} from={TR} top={1356} /></div>
    </> : null}
  </AbsoluteFill>;
};
