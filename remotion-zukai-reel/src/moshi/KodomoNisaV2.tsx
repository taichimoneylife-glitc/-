import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { F, K } from "../components/zukaiKit";
import { SfxTrack } from "../components/sfx";
import { clamp, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしも こどもNISA v2（作り直し：退職金v3と同じ作り）
//  ・章ごとに横の場面へ切り替え（大きい番号→左上へ・ぼかしの切り替え）
//  ・前半の主役は 0〜18歳の本物のグラフ（元本と年5%の例）
//  ・画像は全部「テープで留めた写真カード」で大きく
//  台本：assets/moshi/script_kodomo_nisa_moshi.md（最終 2026-12-15 20:27版）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, GOLD = "#F0BC3E", GOLDD = "#C8921A", DEP = "#4F9BDB", PINK = "#E8789A", CREAM = "#FFFDF6";
const tt = (f: number) => f / 30;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

// ── 台本（字幕）── [キー, 字幕（*緑* !赤! |改行）]
const LINES: [string, string][] = [
  ["k01", "もしも、こどもNISAで貯めた*600万円*を"], ["k02", "18歳の子どもが*自由に*使えるとしたら"],
  ["k03", "0歳の娘がいる共働きの家"], ["k04", "1月から始まるこどもNISAで、毎月*5万円*"], ["k05", "10年で、枠いっぱいの*600万円*を積み立てました"],
  ["k06", "そのまま置いておいたら"], ["k07", "娘が18歳になるころには、*1,000万円*を超えていました"],
  ["k08", "「娘の大学費用は、これで安心」"], ["k09", "そう思いますよね"],
  ["k10", "しかし、こどもNISAのお金は、!娘本人のお金!です"], ["k11", "中学に入るまでは、原則引き出せず"],
  ["k12", "中学に入ってからは、学費や生活費のためなら引き出せますが"], ["k13", "そのときも、!娘の同意!が必要です"],
  ["k14", "そして18歳からは、娘が自分で!自由に!使えるようになります"],
  ["k15", "高校3年生の冬"], ["k16", "娘は大学に行かず、就職を決めました"],
  ["k17", "社会人1年目で、自分の口座に*1,000万円*"], ["k18", "車も、好きなブランドの服も、すぐに買えます"],
  ["k19", "教育資金のつもりで貯めたお金は"], ["k20", "そのまま!娘が自由に使えるお金!になりました"],
  ["k21", "教育資金を、こどもNISAで貯めようとしていませんか？"],
  ["k22", "もし同じお金を、*パパとママのNISA*で貯めていたら"],
  ["k23", "進学するなら、学費の分だけ売って払う"], ["k24", "進学しなかったら、そのまま*夫婦の老後のお金*になります"],
  ["k25", "じゃあ、こどもNISAはいらないのか"], ["k26", "そうではありません"],
  ["k27", "例えば、月5,000円を|「あなたの将来のお金だよ」と積み立てておけば"], ["k27b", "子どもの将来の*選択肢*が広がるかもしれない"],
  ["k28", "高校生になったら、一緒に画面を開いて"], ["k29", "増えたり減ったりするのを見せれば"], ["k30", "*お金の勉強*にもなります"],
  ["k31", "教育費を親が準備するなら"], ["k32", "親の口座で貯めておく方が"], ["k33", "使い道を*親が決めやすく*なります"],
  ["k37", "新NISAとこどもNISA"], ["k38", "それぞれ何のためのお金なのか"], ["k39", "*目的*を決めておきましょう"],
];
// 声（public/kodomo-nisa-narration.wav：AI音声2本目（台本変更版）・長い間を詰めて106.0秒→83.7秒）の各行の始まりの秒
const VOICE: Record<string, number> = {
  k01: 0.15, k02: 2.28, k03: 4.61, k04: 6.73, k05: 9.63, k06: 12.38, k07: 13.59, k08: 16.88, k09: 18.96, k10: 19.9,
  k11: 23.35, k12: 25.41, k13: 28.78, k14: 30.82, k15: 34.62, k16: 35.93, k17: 38.22, k18: 40.88, k19: 43.51, k20: 45.33,
  k21: 47.97, k22: 50.61, k23: 53.25, k24: 55.64, k25: 58.94, k26: 60.48, k27: 61.51, k27b: 65.61, k28: 68.0, k29: 70.19,
  k30: 71.93, k31: 73.51, k32: 75.14, k33: 76.75, k37: 78.85, k38: 80.29, k39: 82.03,
};
const VOICE_END = 83.21;
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
const SUBS: [number, string][] = [];
LINES.forEach(([k, s], i) => { TM[k] = VOICE[k]; SUBS.push([VOICE[k], s]); const nx = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] : VOICE_END + 0.2; TE[k] = nx - 0.2; });
const END = VOICE_END + 1.4;
const T = (k: string) => TM[k];
const TEND = (k: string) => TE[k];

// ── 計算：毎月5万円を10年（年5%の例・月ごとに複利）→ そのまま8年 ──
const MR = Math.pow(1.05, 1 / 12) - 1;
const VAL: number[] = [0], PRI: number[] = [0];
{ let v = 0; for (let m = 1; m <= 216; m++) { v = v * (1 + MR) + (m <= 120 ? 5 : 0); if (m % 12 === 0) { VAL.push(v); PRI.push(Math.min(m, 120) * 5); } } }
const atAge = (arr: number[], a: number) => { const i = Math.max(0, Math.min(17.999, a)); const k = Math.floor(i); return arr[k] + (arr[k + 1] - arr[k]) * (i - k); };

// ── 動きの部品 ──
const spr = (f: number, at: number, damping = 11, stiffness = 140) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness, mass: 0.9 } });
const fadeIn = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [0, 1], clamp);
const fadeOut = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const live = (t: number, a: number, b?: number) => t >= a && (b === undefined || t < b + 0.45);

const Pop: React.FC<{ at: number; children: React.ReactNode; out?: number; from?: number; origin?: string; rot?: number }> = ({ at, children, out, from = 0.4, origin = "50% 50%", rot = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at);
  const o = Math.min(1, s * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1);
  return <div style={{ transform: `scale(${from + (1 - from) * s}) rotate(${(1 - s) * rot}deg)`, transformOrigin: origin, opacity: o }}>{children}</div>;
};
// 手前に倒れてくるカード（3D）
const FlipIn: React.FC<{ at: number; children: React.ReactNode; out?: number }> = ({ at, children, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 13, 120);
  return <div style={{ perspective: 900 }}><div style={{ transform: `rotateX(${(1 - s) * -75}deg) translateY(${(1 - s) * -30}px)`, transformOrigin: "50% 0%", opacity: Math.min(1, s * 2.5) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>{children}</div></div>;
};
// 1字ずつ下からせり上がる文字
const Rise: React.FC<{ at: number; text: string; style: React.CSSProperties; step?: number }> = ({ at, text, style, step = 0.035 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <span style={{ display: "inline-block", whiteSpace: "nowrap", ...style }}>{[...text].map((ch, i) => {
    const s = spr(f, at + i * step, 12, 170);
    return <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}><span style={{ display: "inline-block", transform: `translateY(${(1 - s) * 110}%)`, opacity: Math.min(1, s * 3) }}>{ch === " " ? " " : ch}</span></span>;
  })}</span>;
};
// メーターのように回る数字
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string; unitFs?: number }> = ({ value, fs, color, unit = "万円", unitFs }) => {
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
const Coin: React.FC<{ s?: number; spin?: number }> = ({ s = 70, spin = 0 }) => {
  const sx = Math.cos(spin);
  const face = sx >= 0;
  return <div style={{ width: s, height: s, transform: `scaleX(${Math.max(0.12, Math.abs(sx))})`, borderRadius: "50%", background: face ? `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, ${GOLDD})` : `radial-gradient(circle at 60% 40%, #F7D77A, ${GOLDD})`, border: `${Math.max(3, s * 0.06)}px solid #8A5E0B`, boxShadow: `inset 0 -${s * 0.06}px 0 rgba(0,0,0,0.18), 0 ${s * 0.08}px ${s * 0.12}px rgba(120,80,0,0.25)`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: "#7A520A", boxSizing: "border-box" }}>{face ? "¥" : ""}</div>;
};
const Burst: React.FC<{ at: number; x: number; y: number; c?: string; n?: number; r?: number; seed?: number }> = ({ at, x, y, c = GOLD, n = 12, r = 90, seed = 1 }) => {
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
const CoinArc: React.FC<{ at: number; x0: number; y0: number; x1: number; y1: number; h?: number; dur?: number; s?: number; label?: string; seed?: number; lc?: string }> = ({ at, x0, y0, x1, y1, h = 200, dur = 0.6, s = 56, label, seed = 1, lc = GOLDD }) => {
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
const Sticky: React.FC<{ at: number; c: string; children: React.ReactNode; size?: number; out?: number }> = ({ at, c, children, size = 46, out }) => {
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
const Photo: React.FC<{ n: string; s: number; at: number; out?: number; rot?: number; cap?: string; capC?: string; k?: number }> = ({ n, s, at, out, rot = -3, cap, capC = INK, k = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const p = spr(f, at, 12, 120);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  const sway = Math.sin(f / 22 + k) * 0.8;
  return <div style={{ opacity: Math.min(1, p * 2.5) * o, transform: `translateY(${(1 - p) * -70 + Math.sin(f / 17 + k) * 4}px) rotate(${rot + (1 - p) * rot * 3 + sway}deg) scale(${0.85 + 0.15 * p})`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "relative", background: "#fff", padding: `16px 16px ${cap ? 12 : 16}px`, boxShadow: `0 ${18 + (1 - p) * 20}px ${34 + (1 - p) * 20}px rgba(90,70,20,0.20), 0 3px 0 rgba(90,70,20,0.08)`, borderRadius: 6 }}>
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, marginLeft: -60, background: "rgba(255,229,138,0.85)", transform: `rotate(${-rot * 1.5 + 2}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,0.06)" }} />
      <div style={{ width: s, height: s, background: "linear-gradient(180deg, #FFF8E8, #F6EBD0)", borderRadius: 2, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}><GenSlot name={n} size={s * 0.96} /></div>
      {cap ? <div style={{ ...K, fontSize: 32, color: capC, textAlign: "center", marginTop: 10, whiteSpace: "nowrap" }}>{cap}</div> : null}
    </div>
  </div>;
};
const Card: React.FC<{ children: React.ReactNode; w?: number; c?: string; pad?: string; bw?: number; dash?: boolean }> = ({ children, w, c = INK, pad = "14px 24px", bw = 4, dash }) => (
  <div style={{ width: w, background: "#fff", border: `${bw}px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 22, padding: pad, boxSizing: "border-box", boxShadow: "0 16px 34px rgba(90,70,20,0.14), 0 4px 0 rgba(90,70,20,0.08)" }}>{children}</div>
);
const Block: React.FC<{ w: number; h: number; c: string; children?: React.ReactNode; fs?: number; ink?: string; shine?: number }> = ({ w, h, c, children, fs = 40, ink = "#fff", shine = 0 }) => (
  <div style={{ position: "relative", width: w, height: Math.max(0, h), borderRadius: 18, background: `linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink, whiteSpace: "nowrap", overflow: "hidden", boxShadow: "0 14px 28px rgba(90,70,20,0.18)" }}>
    {children}
    <div style={{ position: "absolute", top: -20, bottom: -20, width: 60, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)" }} />
  </div>
);
// 枠が線で描かれてから、中身が入る
const DrawIn: React.FC<{ at: number; w: number; h: number; c: string; children: React.ReactNode; r?: number; out?: number }> = ({ at, w, h, c, children, r = 18, out }) => {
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
type IconK = "car" | "bag" | "school" | "lock" | "gift" | "plane" | "pen";
const Icon: React.FC<{ k: IconK; s?: number; c?: string; at: number }> = ({ k, s = 120, c = INK, at }) => {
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
const Chip: React.FC<{ c?: string; bg?: string; fs?: number; children: React.ReactNode; dash?: boolean }> = ({ c = INK, bg = "#fff", fs = 32, children, dash }) => (
  <span style={{ display: "inline-block", background: bg, border: `4px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 14, padding: "4px 16px", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", boxShadow: "0 8px 18px rgba(90,70,20,0.12)", lineHeight: 1.25, textAlign: "center" }}>{children}</span>
);
// 吹き出し
const Bubble: React.FC<{ children: React.ReactNode; c?: string; tail?: "l" | "r" | "b" }> = ({ children, c = INK, tail = "b" }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#fff", border: `4px solid ${c}`, borderRadius: 26, padding: "10px 24px", ...K, fontSize: 38, color: c, whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(90,70,20,0.14)" }}>
    {children}
    <div style={{ position: "absolute", width: 26, height: 26, background: "#fff", borderRight: `4px solid ${c}`, borderBottom: `4px solid ${c}`, transform: "rotate(45deg)", ...(tail === "b" ? { left: "50%", bottom: -16, marginLeft: -13 } : tail === "l" ? { left: 30, bottom: -16 } : { right: 30, bottom: -16 }) }} />
  </div>
);
// 矢印を線で描く
const Arrow: React.FC<{ at: number; d: string; c?: string; w?: number }> = ({ at, d, c = INK, w = 7 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 12);
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><marker id={`ah${c.replace("#", "")}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={c} /></marker></defs>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} markerEnd={p > 0.97 ? `url(#ah${c.replace("#", "")})` : undefined} />
  </svg>;
};
// 注意書き（30px以上・背景つき）
const Note: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = SUB }) => (
  <div style={{ display: "inline-block", background: CREAM, border: `3px solid ${c}`, borderRadius: 14, padding: "6px 18px", ...K, fontSize: 30, color: INK, lineHeight: 1.4, boxShadow: "0 8px 18px rgba(90,70,20,0.10)" }}>{children}</div>
);

// ── 章：大きな番号 → 左上へ。場面の切り替えはぼかし ──
const CHAP = (): [number, string, string, number][] => [
  [5.0, "01", DEP, XP[1]], [T("k10") - 0.55, "02", RED, XP[2]], [T("k15") - 0.55, "03", PINK, XP[3]],
  [T("k22") - 0.55, "04", GRN, XP[4]], [T("k25") - 0.55, "05", GOLDD, XP[5]], [T("k31") - 0.45, "", INK, XP[6]],
];
const XP = [0, 1080, 2160, 3240, 4320, 5400, 6480];
const ChapNo: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  for (const [c0, n, c] of CHAP()) {
    if (!n) continue;
    const d = t - c0;
    if (d < -0.15 || d > 0.95) continue;
    const big = interpolate(d, [-0.15, 0.15], [0, 1], ease);
    const fly = interpolate(d, [0.5, 0.95], [0, 1], { ...clamp, easing: EXPO });
    const x = 540 + (150 - 540) * fly, y = 760 + (268 - 760) * fly, fs = 300 + (72 - 300) * fly;
    return <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...K, fontSize: fs, color: c, lineHeight: 1, filter: big < 1 ? `blur(${(1 - big) * 14}px)` : undefined, opacity: big, textShadow: fly < 1 ? "0 10px 30px rgba(90,70,20,0.2)" : undefined }}>{n}</div>;
  }
  return null;
};
const ChapMark: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const [c0, n, c] = CHAP()[i];
  if (tt(f) < c0 + 0.95 || !n) return null;
  return <div style={{ position: "absolute", left: 150, top: 268, transform: "translate(-50%,-50%)", ...K, fontSize: 72, color: c, lineHeight: 1 }}>{n}</div>;
};
const cutFx = (t: number) => {
  for (const [c0] of CHAP()) {
    const d = t - c0;
    if (c0 === 5.0) continue; // 1章目は表紙がめくれて入る
    if (d > -0.3 && d < 0) { const p = (d + 0.3) / 0.3; return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 - 0.04 * p }; }
    if (d >= 0 && d < 0.45) { const p = 1 - Easing.out(Easing.cubic)(d / 0.45); return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 + 0.05 * p }; }
  }
  return { blur: 0, op: 1, sc: 1 };
};
const camAt = (t: number) => { let L = XP[1]; for (const [c0, , , x] of CHAP()) if (t >= c0) L = x; return L; };

// 強調：そこだけ明るく、他は暗く＋ズーム（場面の中の座標）
type Focus = { a: number; b: number; x: number; y: number; w: number; h: number; z: number };
const FOCUS = (): Focus[] => [
  { a: T("k07") + 1.7, b: TEND("k07") + 0.15, x: 110, y: 540, w: 860, h: 96, z: 1.15 },
  { a: T("k10") + 1.0, b: T("k11") - 0.15, x: 110, y: 330, w: 860, h: 260, z: 1.12 },
  { a: T("k13") + 0.3, b: T("k14") - 0.15, x: 110, y: 1035, w: 500, h: 120, z: 1.18 },
  { a: T("k20") + 0.4, b: T("k21") - 0.15, x: 110, y: 1000, w: 860, h: 200, z: 1.1 },
  { a: T("k21") + 0.3, b: T("k22") - 0.7, x: 110, y: 520, w: 860, h: 330, z: 1.05 },
  { a: T("k33") + 0.5, b: T("k37") - 0.15, x: 110, y: 975, w: 860, h: 100, z: 1.12 },
];
const focusAt = (t: number) => {
  for (const q of FOCUS()) {
    const k = Math.min(interpolate(t, [q.a, q.a + 0.4], [0, 1], ease), interpolate(t, [q.b - 0.3, q.b], [1, 0], ease));
    if (k > 0) return { q, k };
  }
  return null;
};
const camZoom = (t: number) => {
  const fo = focusAt(t);
  let last = 0; for (const [c0] of CHAP()) if (t >= c0) last = c0;
  const push = 1 + Math.min(0.035, Math.max(0, t - last) * 0.0028) + Math.sin(t * 1.3) * 0.008;
  if (!fo) return { zk: push, tx: (1 - push) * 540, ty: (1 - push) * 760, fo };
  const { q, k } = fo;
  const cx = q.x + q.w / 2, cy = q.y + q.h / 2;
  const zk = push * (1 + (q.z - 1) * k) * (1 + 0.02 * Math.min(2.5, Math.max(0, t - q.a)) * k);
  return { zk, tx: cx + (540 - cx) * 0.55 * k - cx * zk, ty: cy + (760 - cy) * 0.55 * k - cy * zk, fo };
};
const Spot: React.FC = () => {
  const f = useCurrentFrame();
  const { zk, tx, ty, fo } = camZoom(tt(f));
  if (!fo) return null;
  const { q, k } = fo;
  const pad = 14;
  return <div style={{ position: "absolute", left: (q.x - pad) * zk + tx, top: (q.y - pad) * zk + ty, width: (q.w + pad * 2) * zk, height: (q.h + pad * 2) * zk, borderRadius: 26, boxShadow: `0 0 0 3000px rgba(28,20,6,${0.55 * k})`, outline: `4px solid rgba(255,255,255,${0.85 * k})`, outlineOffset: 2, pointerEvents: "none" }} />;
};

// ── 表紙（いつもの黄色いノート）──
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const end = TEND("k02") + 0.15;
  if (t > end + 0.6) return null;
  const go = interpolate(t, [end, end + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = 1 + 0.035 * Math.min(1, t / end);
  const l1 = "もしも こどもNISAで貯めた", l2 = "600万円を18歳の子どもが", l3 = "自由に使えるとしたら";
  const typ = (s: string, a: number, b: number) => s.slice(0, Math.floor(interpolate(t, [a, b], [0, s.length], clamp)));
  const hl = (s: string, words: [string, string][]) => { const out: React.ReactNode[] = []; let i = 0; while (i < s.length) { const w = words.find(([x]) => s.startsWith(x, i)); if (w) { out.push(<span key={i} style={{ color: w[1] }}>{s.slice(i, i + w[0].length)}</span>); i += w[0].length; } else { out.push(s[i]); i++; } } return out; };
  return <div style={{ position: "absolute", left: 90, top: 250, width: 900, height: 1000, transform: `translate(${-go * 300}px, ${-go * 520}px) scale(${zoom * (1 - go * 0.85)})`, opacity: 1 - interpolate(go, [0.6, 1], [0, 1], clamp), transformOrigin: "0% 0%" }}>
    <div style={{ position: "absolute", inset: 0, background: CREAM, border: `8px solid ${INK}`, borderRadius: 26, boxShadow: `10px 14px 0 ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 56, background: PINK, borderRight: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 56, right: 0, top: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.12) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
    </div>
    <div style={{ position: "absolute", left: 56, right: 0, top: 46, textAlign: "center", ...K, fontSize: 64, lineHeight: 1.32, color: INK, whiteSpace: "nowrap" }}>
      <div>{hl(typ(l1, T("k01"), T("k01") + 1.0), [["こどもNISA", DEP]])}</div>
      <div>{hl(typ(l2, T("k01") + 0.9, T("k02") + 0.6), [["600万円", GOLDD]])}</div>
      <div>{hl(typ(l3, T("k02") + 0.6, TEND("k02")), [["自由に", RED]])}</div>
    </div>
    <Abs x={56 + (844 - 380) / 2} y={330}><Photo n="kn18_cover" s={380} at={0.35} rot={-2} cap="18歳の娘" /></Abs>
  </div>;
};

// ════════ 01：0歳から こどもNISA（グラフ）════════
const GX0 = 150, GX1 = 950, GY0 = 1200, GY1 = 790;
const gx = (age: number) => GX0 + (age / 18) * (GX1 - GX0);
const gy = (v: number) => GY0 - (v / 1200) * (GY0 - GY1);
const Axes: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const g = grow(f, at, 16);
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[0, 600, 1200].map((v, i) => <g key={v} opacity={fadeIn(f, at + i * 0.05)}><line x1={GX0} x2={GX0 + (GX1 - GX0) * g} y1={gy(v)} y2={gy(v)} stroke="#D8CFB8" strokeWidth={2} strokeDasharray="8 8" /><text x={GX0 - 14} y={gy(v) + 9} textAnchor="end" fontSize={26} fontWeight={800} fill={SUB} fontFamily={FONT}>{v}</text></g>)}
    <text x={GX0 - 14} y={GY1 - 30} textAnchor="end" fontSize={24} fontWeight={800} fill={SUB} fontFamily={FONT} opacity={g}>万円</text>
    <line x1={GX0} x2={GX0 + (GX1 - GX0) * g} y1={GY0} y2={GY0} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {[0, 6, 10, 12, 15, 18].map((a, i) => <text key={a} x={gx(a)} y={GY0 + 42} textAnchor="middle" fontSize={28} fontWeight={900} fill={a === 10 ? GOLDD : INK} fontFamily={FONT} opacity={fadeIn(f, at + 0.1 + i * 0.05)}>{a}歳</text>)}
  </svg>;
};
const Series: React.FC<{ arr: number[]; upto: number; c: string; id: string; w?: number; fillOp?: number; dash?: boolean }> = ({ arr, upto, c, id, w = 8, fillOp = 0.34, dash }) => {
  const f = useCurrentFrame();
  if (upto <= 0.01) return null;
  const pts: [number, number][] = [];
  for (let a = 0; a < upto; a += 0.1) pts.push([gx(a), gy(atAge(arr, a))]);
  const hx = gx(upto), hy = gy(atAge(arr, upto));
  pts.push([hx, hy]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={fillOp} /><stop offset="1" stopColor={c} stopOpacity={0.04} /></linearGradient></defs>
    <path d={`${d} L${hx},${GY0} L${gx(0)},${GY0} Z`} fill={`url(#g${id})`} />
    {!dash ? <path d={d} fill="none" stroke={c} strokeWidth={w + 10} strokeOpacity={0.15} strokeLinejoin="round" strokeLinecap="round" /> : null}
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash ? "14 10" : undefined} />
    {!dash ? <><circle cx={hx} cy={hy} r={22 + Math.sin(f / 4) * 4} fill={c} opacity={0.18} /><circle cx={hx} cy={hy} r={12} fill="#fff" stroke={c} strokeWidth={7} /></> : null}
  </svg>;
};
const PtLabel: React.FC<{ x: number; y: number; at: number; c: string; text: string; fs?: number; out?: number }> = ({ x, y, at, c, text, fs = 38, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 10, 170);
  return <div style={{ position: "absolute", left: x - 200, top: y, width: 400, textAlign: "center", transform: `translateY(${(1 - s) * 30}px) scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>
    <span style={{ display: "inline-block", background: "#fff", border: `5px solid ${c}`, borderRadius: 16, padding: "4px 16px", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", boxShadow: "0 10px 22px rgba(0,0,0,0.12)" }}>{text}</span>
  </div>;
};
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("k10") + 0.5) return null;
  const a1 = T("k04") + 1.6, a2 = TEND("k05") - 0.1, a3 = T("k06") + 0.3, a4 = T("k07") + 1.5;
  const upto = t < a3 ? interpolate(t, [a1, a2], [0, 10], { ...clamp, easing: Easing.inOut(Easing.sin) }) : interpolate(t, [a3, a4], [10, 18], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const showVal = t >= a3;
  const odoV = showVal ? interpolate(t, [a3, a3 + 0.4], [600, atAge(VAL, upto)], clamp) : atAge(PRI, upto);
  const coins = [0, 1, 2, 3, 4, 5].map((i) => a1 + 0.2 + i * 0.5);
  const prem = t < T("k05") + 0.2;
  return <div style={{ position: "absolute", left: XP[1], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={0} /><Abs x={226} y={230}><Sticky at={4.75} c={DEP}>0歳から こどもNISA</Sticky></Abs>
    {/* 写真：家族 → ほっとする2人 */}
    <Abs x={290} y={420}><Photo n="kn18_family_baby" s={460} at={T("k03") + 0.7} out={T("k04") - 0.05} rot={-2} cap="0歳の娘と 共働きの2人" /></Abs>
    <Abs x={636} y={330}><Photo n="kn18_family_baby" s={290} at={T("k04") + 0.05} out={T("k08") - 0.2} rot={4} cap="0歳の娘と 共働きの2人" /></Abs>
    <Abs x={636} y={330}><Photo n="kn18_parents_relief" s={290} at={T("k08")} rot={-3} cap="大学費用は これで安心" k={2} /></Abs>
    {/* 前提カード */}
    <Abs x={110} y={350}><FlipIn at={T("k04") - 0.05} out={T("k05") + 0.1}><Card pad="8px 22px"><span style={{ ...K, fontSize: 38, color: INK, whiteSpace: "nowrap" }}>0歳の娘 × 共働き</span></Card></FlipIn></Abs>
    <Abs x={110} y={450}><FlipIn at={T("k04") + 0.1} out={T("k05") + 0.1}><Card pad="8px 22px" c={DEP}><div style={{ ...K, fontSize: 38, color: DEP, whiteSpace: "nowrap" }}>こどもNISA</div><div style={{ ...K, fontSize: 28, color: SUB, whiteSpace: "nowrap" }}>2027年1月スタート</div></Card></FlipIn></Abs>
    <Abs x={110} y={600}><DrawIn at={T("k04") + 0.9} out={T("k05") + 0.1} w={420} h={120} c={GOLDD}><Block w={420} h={120} c={GOLD} fs={52} ink={INK} shine={interpolate(t, [T("k04") + 1.3, T("k04") + 2.1], [0, 1], clamp)}>毎月 5万円</Block></DrawIn></Abs>
    {/* 残高メーター */}
    {t >= T("k05") + 0.2 ? <Abs x={110} y={370}><div style={{ opacity: fadeIn(f, T("k05") + 0.2) }}>
      <div style={{ ...K, fontSize: 30, color: SUB, whiteSpace: "nowrap" }}>{showVal ? `${Math.floor(upto)}歳のころ（年5%の例）` : `積み立てた額（${Math.floor(upto)}歳）`}</div>
      <Odo value={odoV} fs={92} color={showVal ? GOLDD : DEP} />
    </div></Abs> : null}
    {t >= T("k07") + 1.6 ? <Abs x={110} y={545}><Pop at={T("k07") + 1.6} origin="0% 50%"><Note c={GOLDD}>年5%で増えた場合の例（約1,140万円）<br /><span style={{ color: RED }}>※元本割れすることもあります</span></Note></Pop></Abs> : null}
    {/* グラフ */}
    <Axes at={T("k04") + 1.2} />
    <Series id="v" arr={VAL} upto={showVal ? upto : 0} c={GOLDD} />
    <Series id="p" arr={PRI} upto={upto} c={DEP} w={6} fillOp={showVal ? 0.12 : 0.3} dash={showVal} />
    {coins.map((c0, i) => { const a = interpolate(c0 + 0.6, [a1, a2], [0, 10], clamp); return <CoinArc key={i} at={c0} x0={320} y0={660} x1={gx(a)} y1={gy(atAge(PRI, a))} h={150} dur={0.6} s={44} label={i === 0 ? "+5万" : undefined} seed={i + 3} />; })}
    <PtLabel x={gx(10)} y={gy(600) - 100} at={TEND("k05") - 0.3} c={DEP} text="元本 600万円＝枠いっぱい" fs={32} out={T("k07") + 1.3} />
    <PtLabel x={gx(18) - 120} y={gy(1140) - 92} at={T("k07") + 1.4} c={GOLDD} text="1,000万円超" fs={44} />
    {t >= T("k08") + 0.6 ? <Abs x={gx(18) - 250} y={gy(1140) + 150}><Pop at={T("k08") + 0.6} rot={-8}><Chip c={GRN} fs={34}>→ 大学費用に</Chip></Pop></Abs> : null}
  </div>;
};

// ════════ 02：これは誰のお金？（口座と年齢の帯）════════
const TX0 = 150, TX1 = 930, TY = 800;
const tx = (a: number) => TX0 + (a / 18) * (TX1 - TX0);
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k10") - 1.0 || t > T("k15") + 0.5) return null;
  const seg = (a: number, b: number, at: number, c: string) => { const g = grow(f, at, 14); return t < at ? null : <rect x={tx(a)} y={TY - 22} width={(tx(b) - tx(a)) * g} height={44} rx={10} fill={c} />; };
  return <div style={{ position: "absolute", left: XP[2], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={1} /><Abs x={226} y={230}><Sticky at={T("k10") - 0.3} c={RED}>これは 誰のお金？</Sticky></Abs>
    {/* 口座のカード */}
    <Abs x={110} y={330}><DrawIn at={T("k10") + 0.2} w={860} h={250} c={DEP} r={26}>
      <div style={{ width: 860, height: 250, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 18px 36px rgba(90,70,20,0.16)" }}>
        <div style={{ height: 72, background: DEP, display: "flex", alignItems: "center", padding: "0 28px", ...K, fontSize: 38, color: "#fff", borderBottom: `5px solid ${INK}` }}>こどもNISA の口座</div>
        <div style={{ display: "flex", alignItems: "center", height: 168, padding: "0 30px", gap: 30 }}>
          <div style={{ ...K, fontSize: 36, color: SUB }}>名義</div>
          {t >= T("k10") + 0.8 ? <Pop at={T("k10") + 0.8} rot={-10}><span style={{ display: "inline-block", ...K, fontSize: 92, color: RED, borderBottom: `8px solid ${RED}`, lineHeight: 1.05 }}>娘</span></Pop> : null}
          <div style={{ marginLeft: "auto", textAlign: "right" }}><div style={{ ...K, fontSize: 28, color: SUB }}>中のお金</div><div style={{ ...K, fontSize: 50, color: GOLDD }}>1,000万円超</div></div>
        </div>
      </div>
    </DrawIn></Abs>
    {t >= T("k10") + 1.6 && t < T("k11") + 0.7 ? <Abs x={640} y={600}><Pop at={T("k10") + 1.6} rot={6} out={T("k11") + 0.2}><Chip c={RED} fs={34}>娘 本人のお金</Chip></Pop></Abs> : null}
    {/* 年齢の帯 */}
    {t >= T("k11") - 0.2 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={TX0} y={TY - 22} width={(TX1 - TX0) * grow(f, T("k11") - 0.2, 12)} height={44} rx={10} fill="#EDE5CF" stroke={INK} strokeWidth={4} />
      {seg(0, 12, T("k11") + 0.3, "#B9B2A2")}
      {seg(12, 18, T("k12") + 0.3, DEP)}
      {t >= T("k14") + 0.2 ? <circle cx={tx(18)} cy={TY} r={30 + Math.sin(f / 4) * 3} fill={RED} stroke={INK} strokeWidth={4} opacity={grow(f, T("k14") + 0.2, 8)} /> : null}
      {[0, 6, 12, 15, 18].map((a, i) => <g key={a} opacity={fadeIn(f, T("k11") + i * 0.05)}><line x1={tx(a)} x2={tx(a)} y1={TY + 26} y2={TY + 40} stroke={INK} strokeWidth={4} /><text x={tx(a)} y={TY + 76} textAnchor="middle" fontSize={30} fontWeight={900} fill={INK} fontFamily={FONT}>{a}歳</text><text x={tx(a)} y={TY + 108} textAnchor="middle" fontSize={24} fontWeight={800} fill={SUB} fontFamily={FONT}>{["誕生", "小学校", "中学", "高校", "大人"][i]}</text></g>)}
    </svg> : null}
    {t >= T("k11") + 0.5 ? <Abs x={tx(6) - 210} y={TY - 120} style={{ width: 420, textAlign: "center", whiteSpace: "nowrap" }}><Pop at={T("k11") + 0.5}><div style={{ display: "inline-flex", alignItems: "center", gap: 8, ...K, fontSize: 34, color: "#7A7262" }}><Icon k="lock" s={60} c="#7A7262" at={T("k11") + 0.5} />原則 引き出せない</div></Pop></Abs> : null}
    {t >= T("k12") + 0.5 ? <Abs x={tx(14.6) - 170} y={TY - 120} style={{ width: 340, textAlign: "center" }}><Pop at={T("k12") + 0.5}><span style={{ ...K, fontSize: 34, color: DEP, whiteSpace: "nowrap" }}>条件つきで OK</span></Pop></Abs> : null}
    {t >= T("k14") + 0.3 ? <Abs x={tx(18) - 100} y={TY - 190} style={{ width: 150, textAlign: "center" }}><Pop at={T("k14") + 0.3}><span style={{ ...K, fontSize: 40, color: RED }}>自由に</span></Pop></Abs> : null}
    {/* 下の説明 */}
    <Abs x={110} y={950}><FlipIn at={T("k11") + 0.9} out={T("k12") + 0.1}><Note>正確には <span style={{ color: DEP }}>小6の1月</span> から（その年の3月31日に12歳）<br />それより前は 災害・病気など 例外のときだけ</Note></FlipIn></Abs>
    <Abs x={110} y={935}><FlipIn at={T("k12") + 0.9} out={T("k14") - 0.1}><Card c={DEP} w={500} pad="10px 22px"><div style={{ ...K, fontSize: 28, color: SUB }}>条件 ①</div><div style={{ ...K, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>使い道が 学費・生活費</div></Card></FlipIn></Abs>
    <Abs x={110} y={1050}><FlipIn at={T("k13") + 0.2} out={T("k14") - 0.1}><Card c={RED} w={500} pad="10px 22px"><div style={{ ...K, fontSize: 28, color: SUB }}>条件 ②</div><div style={{ ...K, fontSize: 40, color: RED, whiteSpace: "nowrap" }}>娘の同意（書類）</div></Card></FlipIn></Abs>
    <Abs x={652} y={920}><Photo n="kn18_girl_consent" s={260} at={T("k13") + 0.1} out={T("k14") - 0.1} rot={4} cap="同意の書類" /></Abs>
    <Abs x={110} y={950}><FlipIn at={T("k14") + 0.6}><Card c={RED} w={860} pad="14px 26px"><div style={{ ...K, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>18歳から　<span style={{ color: RED }}>娘が 自分で自由に</span></div><div style={{ ...K, fontSize: 30, color: SUB, marginTop: 4 }}>18歳になる年から、本人の大人のNISAへ自動で移ります</div></Card></FlipIn></Abs>
  </div>;
};

// ════════ 03：高校3年生の冬 ════════
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k15") - 1.0 || t > T("k22") + 0.5) return null;
  const k17 = T("k17");
  const bx = 110, by = 340;
  return <div style={{ position: "absolute", left: XP[3], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={2} /><Abs x={226} y={230}><Sticky at={T("k15") - 0.3} c={PINK}>高校3年生の冬</Sticky></Abs>
    {/* 就職 */}
    <Abs x={280} y={340}><Photo n="kn18_girl_job" s={460} at={T("k15") + 0.3} out={k17 - 0.2} rot={-3} cap="就職が 決まった！" /></Abs>
    <Abs x={110} y={1000}><FlipIn at={T("k16") + 0.1} out={k17 - 0.2}><Card w={400} pad="12px 20px"><div style={{ position: "relative", ...K, fontSize: 42, color: SUB, textAlign: "center" }}>大学に 進学{t >= T("k16") + 0.7 ? <div style={{ position: "absolute", left: 10, right: 10, top: "52%", height: 6, background: RED, borderRadius: 3, transform: `scaleX(${grow(f, T("k16") + 0.7, 8)})`, transformOrigin: "0 50%" }} /> : null}</div></Card></FlipIn></Abs>
    <Abs x={570} y={1000}><FlipIn at={T("k16") + 1.2} out={k17 - 0.2}><Card w={400} c={GRN} pad="12px 20px"><div style={{ ...K, fontSize: 46, color: GRN, textAlign: "center" }}>就職</div></Card></FlipIn></Abs>
    {/* 娘の口座に1,000万円 */}
    <Abs x={bx} y={by}><DrawIn at={k17} w={860} h={150} c={RED}><Block w={860} h={150} c={RED} fs={46} shine={interpolate(t, [k17 + 0.8, k17 + 1.6], [0, 1], clamp)}>娘の口座　{t >= k17 + 0.3 ? <Odo value={interpolate(t, [k17 + 0.3, k17 + 1.6], [0, 1000], { ...clamp, easing: EXPO })} fs={72} color="#fff" /> : null}</Block></DrawIn></Abs>
    {[0, 1, 2, 3].map((i) => <CoinArc key={i} at={k17 + 0.3 + i * 0.25} x0={540 + (i - 1.5) * 220} y0={120} x1={540 + (i - 1.5) * 120} y1={by + 75} h={60} dur={0.5} s={48} seed={i + 20} />)}
    <Abs x={600} y={520}><Photo n="kn18_girl_spend" s={340} at={k17 + 0.5} out={T("k19") + 0.1} rot={3} cap="社会人1年目" k={1} /></Abs>
    <Abs x={600} y={520}><Photo n="kn18_mom_speechless" s={340} at={T("k19") + 0.2} rot={-3} cap="えっ…" k={3} /></Abs>
    {/* 車・服 */}
    {[["car", "車", T("k18") + 0.1], ["bag", "ブランドの服", T("k18") + 1.1]].map(([k, lab, at], i) => <Abs key={i} x={110} y={560 + i * 210}><FlipIn at={at as number} out={T("k21") - 0.1}><Card w={440} pad="12px 20px"><div style={{ display: "flex", alignItems: "center", gap: 18 }}><Icon k={k as IconK} s={110} c={i ? PINK : INK} at={(at as number) + 0.1} /><div><div style={{ ...K, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{lab}</div><div style={{ ...K, fontSize: 30, color: RED }}>すぐに買える</div></div></div></Card></FlipIn></Abs>)}
    {[0, 1].map((i) => <CoinArc key={"s" + i} at={T("k18") + 0.4 + i * 1.0} x0={540} y0={by + 140} x1={190} y1={620 + i * 210} h={90} dur={0.55} s={44} label="−" lc={RED} seed={i + 30} />)}
    {/* 教育資金のつもり → 自由に使えるお金 */}
    <Abs x={110} y={1000}><FlipIn at={T("k19") + 0.2}><Card w={860} c={DEP} dash pad="12px 24px"><div style={{ position: "relative", display: "inline-block", ...K, fontSize: 40, color: DEP }}>教育資金のつもり{t >= T("k20") ? <div style={{ position: "absolute", left: -6, right: -6, top: "50%", height: 6, background: RED, borderRadius: 3, transform: `scaleX(${grow(f, T("k20"), 8)})`, transformOrigin: "0 50%" }} /> : null}</div>
      <div style={{ height: 70 }}>{t >= T("k20") + 0.4 ? <Rise at={T("k20") + 0.4} text="→ 娘が 自由に使えるお金" style={{ ...K, fontSize: 52, color: RED }} /> : null}</div></Card></FlipIn></Abs>
    {/* 問いかけ */}
    {t >= T("k21") + 0.1 ? <Abs x={110} y={520}><FlipIn at={T("k21") + 0.1}><div style={{ width: 860, height: 330, background: CREAM, border: `6px solid ${INK}`, borderRadius: 30, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 50px rgba(0,0,0,0.25)" }}>
      <div style={{ ...K, fontSize: 52, color: INK }}>教育資金を</div>
      <div style={{ ...K, fontSize: 66, color: DEP }}>こどもNISAで</div>
      <div style={{ ...K, fontSize: 52, color: INK }}>貯めようとしていませんか？</div>
    </div></FlipIn></Abs> : null}
  </div>;
};

// ════════ 04：もしパパとママのNISAなら ════════
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k22") - 1.0 || t > T("k25") + 0.5) return null;
  const k22 = T("k22"), k23 = T("k23"), k24 = T("k24");
  return <div style={{ position: "absolute", left: XP[4], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={3} /><Abs x={226} y={230}><Sticky at={k22 - 0.3} c={GRN}>もし パパとママのNISAなら</Sticky></Abs>
    <Abs x={190} y={340}><DrawIn at={k22 + 0.2} w={700} h={150} c={GRN}><Block w={700} h={150} c={GRN} fs={44} shine={interpolate(t, [k22 + 0.8, k22 + 1.6], [0, 1], clamp)}><div style={{ textAlign: "center", lineHeight: 1.15 }}><div>パパとママのNISA</div><div style={{ fontSize: 32, opacity: 0.95 }}>名義：親 ・ 同じ 1,000万円超</div></div></Block></DrawIn></Abs>
    {/* 2つの道 */}
    <Arrow at={k23 + 0.1} d="M420 500 C 380 560 300 560 280 610" c={DEP} />
    <Arrow at={k24 + 0.1} d="M660 500 C 700 560 780 560 800 610" c={GOLDD} />
    {t >= k23 + 0.3 ? <Abs x={110} y={625} style={{ width: 400, textAlign: "center" }}><Pop at={k23 + 0.3}><Chip c={DEP} fs={38}>進学する</Chip></Pop></Abs> : null}
    <Abs x={110} y={720}><Photo n="kn18_parents_tuition" s={340} at={k23 + 0.6} rot={-3} cap="学費の分だけ 売って払う" /></Abs>
    {[0, 1, 2].map((i) => <CoinArc key={i} at={k23 + 0.9 + i * 0.35} x0={420} y0={470} x1={300} y1={860} h={120} dur={0.55} s={44} label={i === 0 ? "学費" : undefined} lc={DEP} seed={i + 40} />)}
    {t >= k24 + 0.3 ? <Abs x={570} y={625} style={{ width: 400, textAlign: "center" }}><Pop at={k24 + 0.3}><Chip c={GOLDD} fs={38}>進学しない</Chip></Pop></Abs> : null}
    <Abs x={590} y={720}><Photo n="kn18_parents_travel" s={340} at={k24 + 0.6} rot={3} cap="夫婦の老後のお金に" k={2} /></Abs>
  </div>;
};

// ════════ 05：こどもNISAは いらない？ ════════
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k25") - 1.0 || t > T("k31") + 0.5) return null;
  const k27 = T("k27"), kb = T("k27b"), k28 = T("k28");
  const opts: [IconK, string, string][] = [["school", "進学", DEP], ["plane", "留学", GRN], ["gift", "やりたいこと", PINK]];
  return <div style={{ position: "absolute", left: XP[5], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={4} /><Abs x={226} y={230}><Sticky at={T("k25") - 0.3} c={GOLDD}>こどもNISAは いらない？</Sticky></Abs>
    <Abs x={290} y={600}><DrawIn at={T("k25") + 0.3} out={T("k26") - 0.1} w={500} h={130} c={DEP}><Block w={500} h={130} c={DEP} fs={48}>こどもNISA</Block></DrawIn></Abs>
    {t >= T("k25") + 0.8 && t < T("k26") + 0.3 ? <Abs x={740} y={470}><Pop at={T("k25") + 0.8} out={T("k26") - 0.1} rot={20}><div style={{ width: 110, height: 110, borderRadius: "50%", background: GOLD, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 76, color: INK, boxShadow: "0 12px 24px rgba(90,70,20,0.2)" }}>？</div></Pop></Abs> : null}
    {t >= T("k26") && t < k27 + 0.4 ? <Abs x={0} y={600} style={{ width: 1080, textAlign: "center" }}><FlipIn at={T("k26")} out={k27}><div style={{ display: "inline-block", background: "#fff", border: `6px solid ${GRN}`, borderRadius: 30, padding: "24px 50px", boxShadow: "0 18px 36px rgba(90,70,20,0.16)" }}><Rise at={T("k26") + 0.15} text="いらない わけではない" style={{ ...K, fontSize: 66, color: GRN }} /></div></FlipIn></Abs> : null}
    {/* 月5,000円 */}
    {t >= k27 ? <Abs x={0} y={360} style={{ width: 1080, textAlign: "center" }}><Pop at={k27 + 0.1}><span style={{ ...K, fontSize: 44, color: INK }}>例えば 月 <span style={{ fontSize: 76, color: GOLDD }}>5,000円</span></span></Pop></Abs> : null}
    {t >= k27 + 0.9 && t < k28 + 0.45 ? <Abs x={0} y={490} style={{ width: 1080, textAlign: "center" }}><Pop at={k27 + 0.9} out={k28}><Bubble c={PINK}>「あなたの将来のお金だよ」</Bubble></Pop></Abs> : null}
    <Abs x={290} y={640}><DrawIn at={k27 + 0.5} out={k28} w={500} h={130} c={DEP}><Block w={500} h={130} c={DEP} fs={40}><div style={{ textAlign: "center", lineHeight: 1.15 }}><div>こどもNISA</div><div style={{ fontSize: 28 }}>名義：子ども</div></div></Block></DrawIn></Abs>
    {[0, 1, 2, 3, 4].map((i) => <CoinArc key={i} at={k27 + 1.1 + i * 0.55} x0={140} y0={560} x1={460 + i * 40} y1={700} h={120} dur={0.5} s={42} label={i === 0 ? "+5,000円" : undefined} seed={i + 50} />)}
    {/* 選択肢が広がる（かもしれない） */}
    {t >= kb && t < k28 + 0.45 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: fadeOut(f, k28, 8) }}>
      {opts.map(([, , c], i) => { const p = grow(f, kb + 0.2 + i * 0.25, 12); const x = 240 + i * 300; return <path key={i} d={`M540 775 C 540 830 ${x} 820 ${x} 880`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />; })}
    </svg> : null}
    {opts.map(([k, lab, c], i) => <Abs key={k} x={110 + i * 300} y={890}><FlipIn at={kb + 0.45 + i * 0.25} out={k28}><Card w={260} c={c} pad="12px 10px"><div style={{ textAlign: "center" }}><Icon k={k} s={96} c={c} at={kb + 0.5 + i * 0.25} /><div style={{ ...K, fontSize: 36, color: c, whiteSpace: "nowrap" }}>{lab}</div></div></Card></FlipIn></Abs>)}
    {/* 一緒に画面を見る */}
    <Abs x={110} y={520}><Photo n="kn18_mom_daughter_study" s={400} at={k28 + 0.2} rot={-3} cap="高校生になったら 一緒に" /></Abs>
    {t >= k28 + 0.6 ? <Abs x={650} y={530}><Pop at={k28 + 0.6}>
      <div style={{ position: "relative", width: 300, height: 520, background: "#fff", border: `8px solid ${INK}`, borderRadius: 40, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 20px 40px rgba(90,70,20,0.2)" }}>
        <div style={{ ...K, fontSize: 28, color: DEP, textAlign: "center", marginTop: 26 }}>こどもNISA</div>
        <svg width={284} height={360} style={{ position: "absolute", left: 0, top: 90 }}>
          {(() => { const pts: string[] = []; const n = 50; const sh = f / 3; for (let i = 0; i <= n; i++) { const x = 14 + i * (256 / n); const y = 250 - i * 3.2 - Math.sin((i + sh) / 3.2) * 34 - Math.sin((i + sh) / 1.6) * 12; pts.push(`${x},${y}`); } return <polyline points={pts.join(" ")} fill="none" stroke={GRN} strokeWidth={7} strokeLinejoin="round" />; })()}
        </svg>
      </div>
    </Pop></Abs> : null}
    {t >= T("k29") + 0.2 ? <Abs x={880} y={600}><Pop at={T("k29") + 0.2} rot={10}><Chip c={GRN} fs={30}>増えた</Chip></Pop></Abs> : null}
    {t >= T("k29") + 0.8 ? <Abs x={880} y={860}><Pop at={T("k29") + 0.8} rot={-10}><Chip c={RED} fs={30}>減った</Chip></Pop></Abs> : null}
    {t >= T("k30") + 0.1 ? <Abs x={0} y={1110} style={{ width: 1080, textAlign: "center" }}><FlipIn at={T("k30") + 0.1}><div style={{ display: "inline-block", background: GRN, color: "#fff", borderRadius: 20, padding: "10px 40px", ...K, fontSize: 54, border: `4px solid ${INK}`, boxShadow: "0 14px 28px rgba(90,70,20,0.18)" }}>お金の勉強にも</div></FlipIn></Abs> : null}
  </div>;
};

// ════════ まとめ：2つのNISAの役割 ════════
// 「プッ」と弾む（大きく→少し縮む→もとへ）
const punch = (f: number, at: number, amp = 0.12) => { const d = f - F(at); if (d < 0) return 1; return interpolate(d, [0, 3, 7, 12], [1, 1 + amp, 1 - amp * 0.35, 1], clamp); };
const NisaCard: React.FC<{ at: number; x: number; c: string; title: string; name: string; photo: string; purpose: string; k: number; enter?: "draw" | "jump"; pops: number[] }> = ({ at, x, c, title, name, photo, purpose, k, enter = "draw", pops }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at) return null;
  // 弾み：名前を呼ばれた時・答えが出た時・最後にそろって
  let sc = 1; for (const p of pops) sc *= punch(f, p);
  const js = enter === "jump" ? spr(f, at, 9, 150) : 1;
  const bob = t >= T("k38") ? Math.sin(f / 8 + k * Math.PI) * 7 : 0;
  const tilt = t >= T("k38") ? Math.sin(f / 11 + k * Math.PI) * 1.2 : 0;
  const ansAt = T("k39") + 0.3 + k * 0.35;
  const flip = t >= ansAt ? spr(f, ansAt, 10, 170) : 0;
  const glow = t >= T("k39") + 1.3 ? 0.5 + 0.5 * Math.sin(f / 6 + k * Math.PI) : 0;
  const card = <div style={{ width: 410, height: 580, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxSizing: "border-box", overflow: "hidden", boxShadow: `0 18px 36px rgba(90,70,20,0.16), 0 0 ${30 * glow}px ${8 * glow}px ${c}66` }}>
    <div style={{ height: 80, background: c, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: "#fff", borderBottom: `5px solid ${INK}`, whiteSpace: "nowrap" }}>{title}</div>
    <div style={{ ...K, fontSize: 30, color: SUB, textAlign: "center", marginTop: 12 }}>{name}</div>
    <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}><GenSlot name={photo} size={230} /></div>
    <div style={{ position: "absolute", left: 20, right: 20, bottom: 22, height: 118, display: "flex", alignItems: "center", justifyContent: "center", perspective: 700 }}>
      {t >= T("k38") + 0.3 && t < ansAt + 0.1 ? <div style={{ transform: `rotate(${Math.sin(f / 2.6 + k) * 5}deg) rotateY(${t >= ansAt - 0.2 ? interpolate(t, [ansAt - 0.2, ansAt], [0, 90], clamp) : 0}deg)` }}><Pop at={T("k38") + 0.3 + k * 0.3}><Chip dash fs={40}>目的：？</Chip></Pop></div> : null}
      {t >= ansAt ? <div style={{ transform: `rotateY(${(1 - flip) * -90}deg) scale(${punch(f, ansAt + 0.25, 0.15)})` }}><div style={{ background: c, color: "#fff", borderRadius: 16, padding: "8px 18px", ...K, fontSize: 34, textAlign: "center", lineHeight: 1.25, border: `4px solid ${INK}` }}>{purpose.split("|").map((s, i) => <div key={i}>{s}</div>)}</div></div> : null}
    </div>
  </div>;
  return <Abs x={x} y={330}>
    <div style={{ transform: `translateY(${(1 - js) * 420 + bob}px) rotate(${(1 - js) * (k ? 10 : -10) + tilt}deg) scale(${sc * (0.7 + 0.3 * Math.min(1, js))})`, transformOrigin: "50% 60%", opacity: Math.min(1, js * 2.5) }}>
      {enter === "draw" ? <DrawIn at={at} w={410} h={580} c={c} r={26}>{card}</DrawIn> : card}
    </div>
    <Burst at={ansAt + 0.15} x={205} y={510} c={c} n={14} r={120} seed={70 + k} />
    {pops.map((p, i) => <Burst key={i} at={p} x={205} y={40} c={i === pops.length - 1 ? GOLD : c} n={10} r={150} seed={80 + k * 5 + i} />)}
  </Abs>;
};
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k31") - 1.0) return null;
  return <div style={{ position: "absolute", left: XP[6], top: 0, width: 1080, height: 1920 }}>
    <Abs x={110} y={230}><Sticky at={T("k31") - 0.2} out={T("k37") - 0.2} c={GRN}>教育費を 親が準備するなら</Sticky></Abs>
    <Abs x={110} y={230}><Sticky at={T("k37")} c={INK}><span style={{ color: GRN }}>新NISA</span> と <span style={{ color: DEP }}>こどもNISA</span></Sticky></Abs>
    <NisaCard at={T("k31") + 0.2} x={560} c={GRN} title="新NISA" name="名義：親（パパとママ）" photo="kn18_parents_relief" purpose="教育費|夫婦の老後" k={1} pops={[T("k37") + 0.1, T("k39") + 1.3]} />
    {t >= T("k31") + 0.3 && t < T("k37") + 0.2 ? <Abs x={110} y={340}><FlipIn at={T("k31") + 0.3} out={T("k37") - 0.1}><Card c={DEP} w={420} pad="14px 20px"><div style={{ display: "flex", alignItems: "center", gap: 14 }}><Icon k="school" s={96} c={DEP} at={T("k31") + 0.4} /><div><div style={{ ...K, fontSize: 30, color: SUB }}>教育費を</div><div style={{ ...K, fontSize: 42, color: INK, whiteSpace: "nowrap" }}>親が準備</div></div></div></Card></FlipIn></Abs> : null}
    {[0, 1, 2].map((i) => <CoinArc key={i} at={T("k32") + 0.2 + i * 0.35} x0={420} y0={410} x1={765} y1={700} h={140} dur={0.55} s={44} seed={i + 60} />)}
    {t >= T("k32") + 0.3 && t < T("k38") + 0.2 ? <Abs x={560} y={790} style={{ width: 410, textAlign: "center" }}><Pop at={T("k32") + 0.3} out={T("k38") - 0.1}><Chip c={GRN} fs={36}>教育費は ここで</Chip></Pop></Abs> : null}
    <Abs x={130} y={500}><Photo n="kn18_parents_tuition" s={300} at={T("k32") - 0.1} out={T("k37") - 0.1} rot={-3} cap="学費は 親の口座から" /></Abs>
    {t >= T("k33") + 0.3 && t < T("k37") + 0.2 ? <Abs x={110} y={975} style={{ width: 860 }}><FlipIn at={T("k33") + 0.3} out={T("k37") - 0.1}><Card c={GRN} w={860} pad="12px 26px"><div style={{ ...K, fontSize: 50, color: INK, whiteSpace: "nowrap", textAlign: "center" }}>使い道を <span style={{ color: GRN }}>親が 決めやすい</span></div></Card></FlipIn></Abs> : null}
    <NisaCard at={T("k37") + 0.6} x={110} c={DEP} title="こどもNISA" name="名義：子ども" photo="kn18_mom_daughter_study" purpose="子どもの将来|お金の勉強" k={0} enter="jump" pops={[T("k39") + 1.3]} />
    {/* 2枚の間で跳ねる「？」 */}
    {t >= T("k38") + 0.2 && t < T("k39") + 0.6 ? <Abs x={485} y={520}><Pop at={T("k38") + 0.2} out={T("k39") + 0.2} rot={30}><div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 5)) * 40}px) rotate(${Math.sin(f / 7) * 12}deg)`, width: 110, height: 110, borderRadius: "50%", background: GOLD, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 76, color: INK, boxShadow: "0 12px 24px rgba(90,70,20,0.2)" }}>？</div></Pop></Abs> : null}
    {/* 答えが出たら、2枚を結ぶ「目的」 */}
    {t >= T("k39") + 1.0 ? <Abs x={0} y={560} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k39") + 1.0} rot={-15}><span style={{ display: "inline-block", background: "#FFE58A", border: `4px solid ${INK}`, borderRadius: 999, padding: "6px 22px", ...K, fontSize: 34, color: INK, boxShadow: "0 10px 20px rgba(90,70,20,0.2)", transform: `scale(${1 + Math.sin(f / 5) * 0.04})` }}>目的</span></Pop></Abs> : null}
    <Abs x={405} y={925}><Photo n="kn18_couple_talk" s={210} at={T("k38") + 0.2} rot={-2} cap="目的を 決めておく" capC={GRN} /></Abs>
  </div>;
};

// ── 世界とカメラ ──
const World: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const L = camAt(t);
  const fx = cutFx(t);
  const { zk, tx: cx, ty: cy } = camZoom(t);
  const sw = Math.sin(f / 37) * 6, swy = Math.cos(f / 47) * 7;
  return <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${sw}px, ${swy}px) scale(${fx.sc})`, transformOrigin: "50% 45%", filter: fx.blur > 0.6 ? `blur(${fx.blur}px)` : undefined, opacity: fx.op }}>
      <div style={{ position: "absolute", left: -300, top: -500, width: 1700, height: 2900, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${cx}px, ${cy}px) scale(${zk})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
          <Scene1 /><Scene2 /><Scene3 /><Scene4 /><Scene5 /><Scene6 />
        </div>
      </div>
    </div>
    <Spot />
    <ChapNo />
  </>;
};

// 字幕：1字ずつ光って定着 → 次の行の直前にぼけて消える
const splitAt = (plain: string) => {
  if (plain.length <= 17) return -1;
  const ci = [...plain].map((c, i) => (c === "、" ? i + 1 : -1)).filter((i) => i > 5 && i < plain.length - 3);
  if (ci.length) return ci.reduce((a, b) => (Math.abs(b - plain.length / 2) < Math.abs(a - plain.length / 2) ? b : a));
  const P = "はをにでがのてらもや";
  let best = -1, bd = 99;
  for (let i = 4; i < plain.length - 3; i++) { if (!P.includes(plain[i - 1])) continue; const d = Math.abs(i - plain.length / 2); if (d < bd) { bd = d; best = i; } }
  return best;
};
const TypeCap: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  SUBS.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > END || t < TEND("k02") + 0.1) return null;
  const [st, raw] = SUBS[i];
  const nx = i + 1 < SUBS.length ? SUBS[i + 1][0] : END + 1;
  const out = interpolate(t, [nx - 0.14, nx], [0, 1], clamp);
  const chars: { ch: string; m: string }[] = [];
  let m = "";
  let mbr = -1;
  for (const ch of raw) { if (ch === "|") { mbr = chars.length; continue; } if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m }); }
  const br = mbr >= 0 ? mbr : splitAt(chars.map((c) => c.ch).join(""));
  const lines = br < 0 ? [chars] : [chars.slice(0, br), chars.slice(br)];
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.min(48, Math.floor(840 / Math.max(1, longest)));
  let idx = 0;
  return <div style={{ position: "absolute", left: 100, right: 100, top: 1340, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const d = t - (st + (idx++) * 0.035);
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: fs, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? Math.round(fs * 1.1) : fs, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)` }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  ...CHAP().filter(([c0]) => c0 > 1.2).map(([c0]) => sf("u03s", c0 - 0.05, 0.12)),
  sf("u02s", T("k04") + 0.9),
  ...[0, 1, 2, 3, 4, 5].map((i) => sf("u10", T("k04") + 1.8 + i * 0.5 + 0.6, i ? 0.07 : 0.1)),
  sf("u05s", T("k07") + 1.4, 0.13), sf("u02s", T("k08") + 0.6),
  sf("u02s", T("k10") + 0.8), sf("u02s", T("k12") + 0.9), sf("u02s", T("k13") + 0.2), sf("u02s", T("k14") + 0.6),
  ...[0, 1, 2, 3].map((i) => sf("u10", T("k17") + 0.8 + i * 0.25, 0.07)), sf("u02s", T("k20") + 0.4), sf("u02s", T("k21") + 0.1),
  sf("u02s", T("k23") + 0.3), sf("u02s", T("k24") + 0.3), sf("u04", T("k26") + 0.15, 0.12),
  ...[0, 1, 2, 3, 4].map((i) => sf("u10", T("k27") + 1.6 + i * 0.55, i ? 0.06 : 0.09)),
  sf("u02s", T("k27b") + 0.45), sf("u02s", T("k30") + 0.1), sf("u02s", T("k33") + 0.4), sf("u02s", T("k37") + 0.1), sf("u02s", T("k37") + 0.6), sf("u02s", T("k38") + 0.3), sf("u04", T("k39") + 0.3, 0.13), sf("u02s", T("k39") + 0.65), sf("u05s", T("k39") + 1.3, 0.12),
];

export const KODOMO_NISA_V2_FRAMES = F(END + 0.3);
export const KodomoNisaV2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <Audio src={staticFile("kodomo-nisa-narration.wav")} />
      <SfxTrack cues={CUES()} />
      <World />
      <Cover />
      {t >= T("k04") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...K, fontSize: 30, color: INK, background: CREAM, borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>※こどもNISA：2027年1月開始・年60万円・上限600万円</div>
      </div> : null}
      {t >= TEND("k02") + 0.1 ? <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} /> : null}
      <TypeCap />
    </AbsoluteFill>
  );
};
