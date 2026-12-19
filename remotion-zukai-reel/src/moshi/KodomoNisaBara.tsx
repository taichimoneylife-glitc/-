import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, K } from "../components/zukaiKit";
import { FONT } from "../components/font";
import { clamp } from "../components/emphKit";
import { SfxTrack } from "../components/sfx";

// ════════════════════════════════════════════════════════════════════
//  もしも こどもNISA — トライアルリール用（ばらちゃん型・ネオン）
//  v2（ノート風）とガラッと変える：濃紺×金／線で描かれるアイコン（画像なし）／HUDの英字／
//  字幕の帯なし＝要点の単語を声に合わせて大きく／章番号で切り替え／フラッシュ板2回／締めも最後まで動く
//  声：public/kodomo-nisa-narration.wav（v2と同じ）
// ════════════════════════════════════════════════════════════════════
type Th = { bg: string; bg2: string; grid: string; ink: string; sub: string; line: string; faint: string; acc: string; accInk: string; plate: string; plateInk: string; card: string };
const th: Th = { bg: "#0E1530", bg2: "#0A1026", grid: "rgba(140,160,255,0.07)", ink: "#F2F0FF", sub: "#8189B0", line: "#C9CEEA", faint: "#3A4470", acc: "#FFC845", accInk: "#1A1530", plate: "#FFC845", plateInk: "#1A1530", card: "rgba(30,40,80,0.62)" };
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const tt = (f: number) => f / 30;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const ease = (f: number, at: number, dur = 0.4, e = OUT) => interpolate(f - F(at), [0, Math.max(1, F(dur))], [0, 1], { ...clamp, easing: e });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── 声の時刻（v2と同じ音声）と、画面の大きな単語 ── [キー, 大きな単語, "n"=白（注意の言葉）]
const VOICE: Record<string, number> = {
  k01: 0.15, k02: 2.28, k03: 4.61, k04: 6.73, k05: 9.63, k06: 12.38, k07: 13.59, k08: 16.88, k09: 18.96, k10: 19.9,
  k11: 23.35, k12: 25.41, k13: 28.78, k14: 30.82, k15: 34.62, k16: 35.93, k17: 38.22, k18: 40.88, k19: 43.51, k20: 45.33,
  k21: 47.97, k22: 50.61, k23: 53.25, k24: 55.64, k25: 58.94, k26: 60.48, k27: 61.51, k27b: 65.61, k28: 68.0, k29: 70.19,
  k30: 71.93, k31: 73.51, k32: 75.14, k33: 76.75, k37: 78.85, k38: 80.29, k39: 82.03,
};
const VOICE_END = 83.21;
const LINES: [string, string, string?][] = [
  ["k01", "こどもNISA 600万円"], ["k02", "18歳が 自由に？"], ["k03", "0歳の娘 共働き"], ["k04", "毎月 5万円"], ["k05", "枠いっぱい 600万"],
  ["k06", "そのまま 置くと"], ["k07", "1,000万円 超え"], ["k08", "大学費用は 安心"], ["k09", "…そう思う？", "n"],
  ["k10", "娘本人の お金", "n"], ["k11", "中学まで 引き出せない", "n"], ["k12", "学費・生活費 なら"], ["k13", "娘の 同意", "n"], ["k14", "18歳から 自由に", "n"],
  ["k15", "高3の 冬"], ["k16", "進学せず 就職"], ["k17", "自分の口座に 1,000万", "n"], ["k18", "車も 服も", "n"], ["k19", "教育資金の つもり"], ["k20", "自由に 使えるお金", "n"],
  ["k21", "こどもNISAで 貯めてない？", "n"], ["k22", "パパとママの NISAなら"], ["k23", "学費の分だけ 売る"], ["k24", "夫婦の 老後へ"],
  ["k25", "じゃあ いらない？", "n"], ["k26", "そうではない"], ["k27", "月 5,000円"], ["k27b", "選択肢が 広がる"], ["k28", "一緒に 画面を見る"], ["k29", "増えたり 減ったり"], ["k30", "お金の 勉強"],
  ["k31", "教育費は 親が準備"], ["k32", "親の口座で"], ["k33", "親が 決めやすい"], ["k37", "新NISA と こどもNISA"], ["k38", "何のための お金？"], ["k39", "目的を 決める"],
];
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
LINES.forEach(([k], i) => { TM[k] = VOICE[k]; TE[k] = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] - 0.15 : VOICE_END; });
const END = VOICE_END + 1.4;
const T = (k: string) => TM[k];

// ── 計算：毎月5万円を10年（年5%の例）→ そのまま8年 ──
const MR = Math.pow(1.05, 1 / 12) - 1;
const VAL: number[] = [0], PRI: number[] = [0];
{ let v = 0; for (let m = 1; m <= 216; m++) { v = v * (1 + MR) + (m <= 120 ? 5 : 0); if (m % 12 === 0) { VAL.push(v); PRI.push(Math.min(m, 120) * 5); } } }
const atAge = (arr: number[], a: number) => { const i = Math.max(0, Math.min(17.999, a)); const k = Math.floor(i); return arr[k] + (arr[k + 1] - arr[k]) * (i - k); };

// ── 部品（ばらちゃん型：RetireBara と同じ作り）──
const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const Win: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < a - 0.05 || t > b + 0.35) return null;
  const i = ease(f, a, 0.35), o = 1 - ease(f, b, 0.3, Easing.in(Easing.quad));
  const v = Math.min(i, o);
  const drift = Math.min(1, Math.max(0, (t - a) / Math.max(1, b - a)));
  return <div style={{ position: "absolute", inset: 0, opacity: v, filter: v < 0.98 ? `blur(${(1 - v) * 16}px)` : undefined, transform: `scale(${1 + (1 - i) * 0.04 - (1 - o) * 0.03 + drift * 0.035}) translateY(${-drift * 14}px)`, transformOrigin: "50% 45%" }}>{children}</div>;
};
// 部分の出入り（ぼけ）
const Part: React.FC<{ a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, children, style }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < a || (b !== undefined && t > b + 0.35)) return null;
  const v = Math.min(ease(f, a, 0.3), b !== undefined ? 1 - ease(f, b, 0.3, Easing.in(Easing.quad)) : 1);
  return <div style={{ position: "absolute", inset: 0, opacity: v, filter: v < 0.98 ? `blur(${(1 - v) * 10}px)` : undefined, ...style }}>{children}</div>;
};
const Draw: React.FC<{ d: string; at: number; dur?: number; c?: string; w?: number; fill?: string; glow?: boolean }> = ({ d, at, dur = 0.6, c, w = 5, fill = "none", glow }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = ease(f, at, dur, INOUT);
  const col = c ?? th.line;
  return <>
    {glow ? <path d={d} fill="none" stroke={col} strokeWidth={w + 8} strokeOpacity={0.18} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" /> : null}
    <path d={d} fill={p > 0.98 ? fill : "none"} stroke={col} strokeWidth={w} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" />
  </>;
};
type IconKind = "person" | "girl" | "family" | "friends" | "account" | "lock" | "school" | "doc" | "car" | "bag" | "brief" | "phone" | "plane" | "gift" | "suitcase" | "chat" | "coin";
const iconPaths = (k: IconKind): string[] => {
  switch (k) {
    case "person": return ["M50 18 a14 14 0 1 1 -0.1 0", "M22 86 C22 60 34 50 50 50 C66 50 78 60 78 86"];
    case "girl": return ["M50 16 a14 14 0 1 1 -0.1 0", "M36 26 Q30 44 26 50 M64 26 Q70 44 74 50", "M24 90 C24 64 36 52 50 52 C64 52 76 64 76 90"];
    case "family": return ["M28 18 a11 11 0 1 1 -0.1 0", "M8 82 C8 56 18 46 28 46 C38 46 48 56 48 82", "M66 18 a11 11 0 1 1 -0.1 0", "M46 82 C46 56 56 46 66 46 C76 46 86 56 86 82", "M47 60 a6 6 0 1 1 -0.1 0", "M38 92 C38 78 43 72 47 72 C51 72 56 78 56 92"];
    case "friends": return ["M33 22 a11 11 0 1 1 -0.1 0", "M12 80 C12 58 22 50 33 50 C44 50 54 58 54 80", "M67 26 a10 10 0 1 1 -0.1 0", "M48 82 C48 62 57 54 67 54 C77 54 86 62 86 82"];
    case "account": return ["M10 22 L90 22 L90 80 L10 80 Z", "M10 36 L90 36", "M20 52 L50 52 M20 64 L42 64", "M70 58 a9 9 0 1 1 -0.1 0"];
    case "lock": return ["M30 46 L30 32 Q30 12 50 12 Q70 12 70 32 L70 46", "M20 46 L80 46 L80 88 L20 88 Z", "M50 62 L50 74"];
    case "school": return ["M12 88 L12 44 L50 18 L88 44 L88 88 Z", "M40 88 L40 64 L60 64 L60 88", "M50 18 L50 4 L66 9 L50 13"];
    case "doc": return ["M22 10 L66 10 L80 24 L80 90 L22 90 Z", "M32 34 L68 34 M32 46 L68 46 M32 58 L54 58", "M38 78 Q46 66 52 78 Q58 88 70 72"];
    case "car": return ["M6 70 L6 56 Q6 48 16 46 L28 44 L38 30 Q42 26 50 26 L70 26 Q78 26 82 32 L92 44 Q98 46 98 56 L98 70 L84 70 M66 70 L40 70 M22 70 L6 70", "M22 72 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", "M66 72 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0"];
    case "bag": return ["M22 36 L78 36 L86 90 L14 90 Z", "M36 36 Q36 14 50 14 Q64 14 64 36"];
    case "brief": return ["M12 34 L88 34 L88 84 L12 84 Z", "M36 34 L36 22 L64 22 L64 34", "M12 54 L88 54", "M45 50 L55 50 L55 60 L45 60 Z"];
    case "phone": return ["M30 6 L70 6 Q78 6 78 14 L78 86 Q78 94 70 94 L30 94 Q22 94 22 86 L22 14 Q22 6 30 6 Z", "M44 86 L56 86"];
    case "plane": return ["M10 60 L86 32 Q98 28 95 38 L26 70 Z", "M52 50 L40 82 L50 80 L68 46", "M26 68 L18 52 L28 52 L38 64"];
    case "gift": return ["M14 40 L86 40 L86 56 L14 56 Z", "M20 56 L20 90 L80 90 L80 56", "M50 40 L50 90", "M50 40 Q34 16 26 30 Q22 40 50 40 Q78 40 74 30 Q66 16 50 40"];
    case "suitcase": return ["M14 32 L86 32 L86 84 L14 84 Z", "M36 32 L36 20 L64 20 L64 32", "M14 52 L86 52", "M24 84 L24 92 M76 84 L76 92"];
    case "chat": return ["M14 16 L86 16 Q92 16 92 22 L92 60 Q92 66 86 66 L42 66 L24 84 L26 66 L14 66 Q8 66 8 60 L8 22 Q8 16 14 16 Z", "M28 36 L72 36 M28 48 L58 48"];
    case "coin": return ["M50 14 a36 36 0 1 1 -0.1 0", "M38 34 L50 50 L62 34 M50 50 L50 72 M38 54 L62 54 M38 63 L62 63"];
  }
};
const Icon: React.FC<{ k: IconKind; x: number; y: number; s: number; at: number; c?: string; w?: number; label?: string; hud?: string; badge?: boolean; bob?: number; cross?: number }> = ({ k, x, y, s, at, c, w = 5, label, hud, badge, bob = 0, cross }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const paths = iconPaths(k);
  const step = 0.6 / paths.length;
  const bp = spring({ frame: f - F(at + 0.65), fps: 30, config: { damping: 10, stiffness: 180 } });
  const by = bob ? Math.sin((tt(f) - at) * 5) * bob : 0;
  const col = c ?? th.line;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 + by, width: s, height: s }}>
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ overflow: "visible", filter: `drop-shadow(0 0 6px ${col}66)` }}>
      {paths.map((d, i) => <Draw key={i} d={d} at={at + i * step} dur={step * 1.6} c={c} w={w * (100 / s) * 1.6} />)}
      {cross !== undefined ? <><Draw d="M8 8 L92 92" at={cross} dur={0.18} c={th.ink} w={7} /><Draw d="M92 8 L8 92" at={cross + 0.12} dur={0.18} c={th.ink} w={7} /></> : null}
    </svg>
    {badge && tt(f) >= at + 0.65 ? <div style={{ position: "absolute", right: -s * 0.08, top: -s * 0.08, width: s * 0.3, height: s * 0.3, borderRadius: "50%", background: th.acc, color: th.accInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.2, fontWeight: 900, transform: `scale(${bp})` }}>✓</div> : null}
    {label ? <div style={{ position: "absolute", left: -120, right: -120, top: s + 8, textAlign: "center", ...K, fontSize: 32, color: th.ink, opacity: ease(f, at + 0.4), whiteSpace: "nowrap" }}>{label}</div> : null}
    {hud ? <div style={{ position: "absolute", left: -120, right: -120, top: s + (label ? 50 : 10), textAlign: "center", fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: th.sub, opacity: ease(f, at + 0.6), whiteSpace: "nowrap" }}>{hud}</div> : null}
  </div>;
};
const Hud: React.FC<{ x: number; y: number; at: number; children: React.ReactNode; right?: boolean; center?: boolean }> = ({ x, y, at, children, right, center }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const txt = String(children);
  const n = Math.round(ease(f, at, 0.5, Easing.linear) * txt.length);
  return <div style={{ position: "absolute", left: center ? x - 400 : right ? undefined : x, right: right ? 1080 - x : undefined, width: center ? 800 : undefined, textAlign: center ? "center" : undefined, top: y, fontFamily: MONO, fontSize: 17, letterSpacing: 2.5, color: th.sub, whiteSpace: "nowrap" }}>{txt.slice(0, n)}</div>;
};
const Brackets: React.FC<{ x: number; y: number; w: number; h: number; at: number; c?: string }> = ({ x, y, w, h, at, c }) => {
  const L = 30;
  const col = c ?? th.sub;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[`M${x} ${y + L} L${x} ${y} L${x + L} ${y}`, `M${x + w - L} ${y} L${x + w} ${y} L${x + w} ${y + L}`, `M${x + w} ${y + h - L} L${x + w} ${y + h} L${x + w - L} ${y + h}`, `M${x + L} ${y + h} L${x} ${y + h} L${x} ${y + h - L}`].map((d, i) => <Draw key={i} d={d} at={at + i * 0.06} dur={0.3} c={col} w={3} />)}
  </svg>;
};
const Travel: React.FC<{ at: number; d: string; dur?: number; c?: string; label?: string; lx?: number; ly?: number; r?: number }> = ({ at, d, dur = 0.7, c, label, lx = 0, ly = 0, r = 12 }) => {
  const f = useCurrentFrame();
  const pathRef = React.useMemo(() => { if (typeof document === "undefined") return null; const el = document.createElementNS("http://www.w3.org/2000/svg", "path"); el.setAttribute("d", d); return el; }, [d]);
  const t = tt(f) - at;
  if (t < 0 || t > dur + 0.9) return null;
  const e = INOUT(Math.min(1, t / dur));
  const col = c ?? th.acc;
  let px = 0, py = 0;
  if (pathRef) { const len = pathRef.getTotalLength(); const pt = pathRef.getPointAtLength(len * e); px = pt.x; py = pt.y; }
  const done = t >= dur;
  const after = t - dur;
  return <>
    {!done ? <>
      <div style={{ position: "absolute", left: px - r * 2.5, top: py - r * 2.5, width: r * 5, height: r * 5, borderRadius: "50%", background: `radial-gradient(circle, ${col}88, transparent 70%)` }} />
      <div style={{ position: "absolute", left: px - r, top: py - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "#fff", boxShadow: `0 0 12px ${col}, 0 0 24px ${col}`, border: `3px solid ${col}`, boxSizing: "border-box" }} />
    </> : <div style={{ position: "absolute", left: px - r * 3 * (1 + after), top: py - r * 3 * (1 + after), width: r * 6 * (1 + after), height: r * 6 * (1 + after), borderRadius: "50%", border: `3px solid ${col}`, opacity: Math.max(0, 1 - after * 2) }} />}
    {label && done ? <div style={{ position: "absolute", left: px - 120 + lx, top: py - 64 + ly - after * 40, width: 240, textAlign: "center", ...K, fontSize: 36, color: col, opacity: Math.max(0, 1 - Math.max(0, after - 0.5) * 2.5), textShadow: `0 0 14px ${col}`, whiteSpace: "nowrap" }}>{label}</div> : null}
  </>;
};
const Pulse: React.FC<{ x: number; y: number; from: number; until: number; r?: number; period?: number; c?: string }> = ({ x, y, from, until, r = 110, period = 1.0, c }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < from || t > until + period) return null;
  const col = c ?? th.acc;
  return <>{[0, 1].map((k) => { const ph = ((t - from) / period + k * 0.5) % 1; if (t - from < k * period * 0.5) return null; return t < until ? <div key={k} style={{ position: "absolute", left: x - r * ph, top: y - r * ph, width: r * 2 * ph, height: r * 2 * ph, borderRadius: "50%", border: `${Math.max(1, 5 * (1 - ph))}px solid ${col}`, opacity: (1 - ph) * 0.8 }} /> : null; })}</>;
};
const FlowLoop: React.FC<{ d: string; from: number; until: number; period?: number; dur?: number; r?: number; c?: string; label?: string }> = ({ d, from, until, period = 0.7, dur = 0.6, r = 9, c, label }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < from || t > until + dur + 0.9) return null;
  const n0 = Math.max(0, Math.floor((t - from - dur - 0.9) / period)), n1 = Math.floor((Math.min(t, until) - from) / period);
  const items: number[] = [];
  for (let k = n0; k <= n1; k++) items.push(k);
  return <>{items.map((k) => <Travel key={k} at={from + k * period} d={d} dur={dur} r={r} c={c} label={label && k % 3 === 0 ? label : undefined} />)}</>;
};
const Spin: React.FC<{ x: number; y: number; s: number; at: number; c?: string }> = ({ x, y, s, at, c }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const col = c ?? th.line;
  const a = (tt(f) - at) * 300;
  return <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: ease(f, at, 0.4), overflow: "visible" }}>
    <circle cx={50} cy={50} r={40} fill="none" stroke={col} strokeWidth={5} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={50} y1={14} x2={50} y2={i % 3 === 0 ? 22 : 18} stroke={col} strokeWidth={3} transform={`rotate(${i * 30} 50 50)`} />)}
    <line x1={50} y1={50} x2={50} y2={20} stroke={th.acc} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a} 50 50)`} />
    <line x1={50} y1={50} x2={70} y2={50} stroke={col} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a / 12} 50 50)`} />
  </svg>;
};
const PLATES: [number, number][] = [[T("k10") + 0.1, 1.5], [T("k20") + 0.3, 1.4]];
// 大きな単語（声に合わせて1字ずつ）
const KeyWord: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let idx = -1;
  for (let i = 0; i < LINES.length; i++) if (t >= T(LINES[i][0]) - 0.02) idx = i;
  if (idx < 0) return null;
  const [k, kw, mode] = LINES[idx];
  const next = idx + 1 < LINES.length ? T(LINES[idx + 1][0]) : END + 1;
  const st = T(k) + 0.03;
  const dur = Math.max(0.6, TE[k] - T(k));
  const chars = [...kw];
  const step = Math.min(0.17, (dur * 0.75) / chars.length);
  const plateHide = PLATES.some(([a, d]) => t > a + 0.1 && t < a + d + 0.2);
  const out = (1 - ease(f, next - 0.18, 0.18, Easing.in(Easing.quad))) * (plateHide ? 0 : 1);
  const fs = Math.min(chars.length <= 6 ? 124 : 108, 880 / (chars.length * 0.98));
  const allIn = t >= st + chars.length * step;
  const ul = ease(f, st + chars.length * step * 0.6, 0.35);
  const col = mode === "n" ? th.ink : th.acc;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1330, height: 190, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: out, filter: out < 0.98 ? `blur(${(1 - out) * 10}px)` : undefined }}>
    <div style={{ display: "flex", alignItems: "baseline", ...K, fontSize: fs, lineHeight: 1.05, whiteSpace: "nowrap", letterSpacing: -1 }}>
      {chars.map((ch, i) => {
        const at = st + i * step;
        if (t < at) return <span key={i} style={{ opacity: 0 }}>{ch === " " ? " " : ch}</span>;
        const p = ease(f, at, 0.22);
        const fresh = 1 - ease(f, at + 0.08, 0.3);
        return <span key={i} style={{ display: "inline-block", color: col, opacity: 0.35 + 0.65 * p, transform: `translateY(${(1 - p) * 18}px)`, textShadow: `0 0 ${18 + fresh * 30}px ${col}${fresh > 0.1 ? "cc" : "66"}`, filter: fresh > 0.4 ? "brightness(1.35)" : undefined }}>{ch === " " ? " " : ch}</span>;
      })}
    </div>
    <div style={{ marginTop: 10, height: 5, width: `${(allIn ? 1 : 0.3) * ul * Math.min(840, chars.length * fs * 0.9)}px`, background: col, borderRadius: 3, opacity: 0.85, boxShadow: `0 0 10px ${col}` }} />
  </div>;
};
// 章番号 → 見出し
const Chapter: React.FC<{ no: string; title: string; at: number; until: number; hud: string }> = ({ no, title, at, until, hud }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at - 0.05 || t > until + 0.3) return null;
  const blurIn = ease(f, at, 0.3);
  const mv = ease(f, at + 0.55, 0.5, INOUT);
  const x = interpolate(mv, [0, 1], [540, 120]), y = interpolate(mv, [0, 1], [820, 236]);
  const fs = interpolate(mv, [0, 1], [300, 64]);
  return <div style={{ position: "absolute", inset: 0 }}>
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${-(1 - mv) * 50}%, -50%)`, ...K, fontSize: fs, color: th.acc, filter: blurIn < 0.98 ? `blur(${(1 - blurIn) * 18}px)` : undefined, opacity: blurIn, lineHeight: 1, textShadow: `0 0 30px ${th.acc}88`, whiteSpace: "nowrap" }}>
      {no}{mv > 0.9 ? <span style={{ fontSize: 26, color: th.sub, marginLeft: 6 }}>/06</span> : null}
    </div>
    {mv > 0.6 ? <div style={{ position: "absolute", left: 250, top: 214, ...K, fontSize: 42, color: th.ink, whiteSpace: "nowrap" }}>
      {[...title].map((ch, i) => <span key={i} style={{ opacity: t >= at + 0.9 + i * 0.05 ? 1 : 0 }}>{ch}</span>)}
    </div> : null}
    {mv > 0.8 ? <div style={{ position: "absolute", left: 120, top: 284, height: 3, width: 840 * ease(f, at + 1.0, 0.5), background: th.faint }} /> : null}
    {mv > 0.8 ? <Hud x={960} y={296} at={at + 1.2} right>{hud}</Hud> : null}
  </div>;
};
// フラッシュ板
const Plate: React.FC<{ at: number; dur: number; en: string; sub: string; main: string; dark?: boolean }> = ({ at, dur, en, sub, main, dark }) => {
  const f = useCurrentFrame();
  const t = tt(f) - at;
  if (t < 0 || t > dur + 0.25) return null;
  const wipe = ease(f, at, 0.2, Easing.out(Easing.cubic));
  const zoom = interpolate(t, [dur - 0.25, dur + 0.25], [1, 7], { ...clamp, easing: Easing.in(Easing.cubic) });
  const o = interpolate(t, [dur + 0.05, dur + 0.25], [1, 0], clamp);
  const bg = dark ? th.ink : th.plate, ink = dark ? th.bg : th.plateInk;
  const enN = Math.round(Math.min(1, Math.max(0, (t - 0.15) / 0.3)) * en.length);
  const subN = Math.round(Math.min(1, Math.max(0, (t - 0.35) / 0.3)) * sub.length);
  const mainChars = [...main];
  return <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, background: bg, opacity: o }}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 52%" }}>
      <div style={{ position: "absolute", left: 110, top: 520, fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: ink, opacity: 0.7 }}>{en.slice(0, enN)}</div>
      <div style={{ position: "absolute", left: 110, top: 600, ...K, fontSize: 56, color: ink }}>{sub.slice(0, subN)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", ...K, fontSize: Math.min(200, 900 / (mainChars.length * 0.95)), color: ink, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        {mainChars.map((ch, i) => { const a = 0.55 + i * 0.07; const p = ease(f, at + a, 0.2); return <span key={i} style={{ display: "inline-block", opacity: t >= a ? 0.4 + p * 0.6 : 0, transform: `translateY(${(1 - p) * 30}px)` }}>{ch === " " ? " " : ch}</span>; })}
      </div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 1180, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: ink, opacity: 0.55 }}><span>PLATE 0{Math.round(at) % 9}</span><span>CHILD NISA / SIM</span></div>
    </div>
  </div>;
};
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string }> = ({ value, fs, color, unit = "万円" }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  let place = [...s].filter((d) => d !== ",").length - 1;
  return <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1, textShadow: `0 0 20px ${color}55` }}>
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
    <span style={{ fontSize: fs * 0.45, marginLeft: 6, marginBottom: fs * 0.08 }}>{unit}</span>
  </span>;
};
const Tag: React.FC<{ x: number; y: number; at: number; children: React.ReactNode; solid?: boolean; fs?: number; c?: string; center?: boolean; dash?: boolean }> = ({ x, y, at, children, solid = true, fs = 30, c, center, dash }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const fill = ease(f, at + 0.18, 0.2);
  const pop = spring({ frame: f - F(at), fps: 30, config: { damping: 12, stiffness: 200 } });
  const col = c ?? th.acc;
  return <div style={{ position: "absolute", left: x, top: y, transform: `${center ? "translateX(-50%) " : ""}scale(${0.7 + 0.3 * pop})`, transformOrigin: "50% 50%", padding: "6px 16px", borderRadius: 10, border: `3px ${dash || fill < 0.5 ? "dashed" : "solid"} ${col}`, background: solid ? `${col}${Math.round(fill * 255).toString(16).padStart(2, "0")}` : th.bg2, color: solid && fill > 0.5 ? (col === th.acc ? th.accInk : th.bg) : col, ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: fill > 0.5 ? `0 0 16px ${col}88` : undefined, textAlign: "center", lineHeight: 1.25 }}>{children}</div>;
};
// 注意書き（30px以上・背景つき）
const Note: React.FC<{ at: number; y: number; children: React.ReactNode; out?: number }> = ({ at, y, children, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.35)) return null;
  const o = ease(f, at, 0.4) * (out !== undefined ? 1 - ease(f, out, 0.3) : 1);
  return <div style={{ position: "absolute", left: 120, right: 120, top: y, textAlign: "center", ...K, fontSize: 30, lineHeight: 1.35, color: th.ink, opacity: o, background: th.bg2, border: `2px dashed ${th.sub}`, borderRadius: 12, padding: "6px 10px" }}>{children}</div>;
};
// ネオンのカード（線で描かれてから中身）
const Box: React.FC<{ x: number; y: number; w: number; h: number; at: number; c?: string; children?: React.ReactNode; title?: string }> = ({ x, y, w, h, at, c, children, title }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const col = c ?? th.line;
  const inner = ease(f, at + 0.45, 0.35);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={0} y={0} width={w} height={h} rx={18} fill={th.card} opacity={inner} />
      <Draw d={`M18 0 L${w - 18} 0 Q${w} 0 ${w} 18 L${w} ${h - 18} Q${w} ${h} ${w - 18} ${h} L18 ${h} Q0 ${h} 0 ${h - 18} L0 18 Q0 0 18 0 Z`} at={at} dur={0.5} c={col} w={3} glow />
      {title ? <Draw d={`M0 64 L${w} 64`} at={at + 0.3} dur={0.3} c={col} w={2} /> : null}
    </svg>
    {title ? <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", ...K, fontSize: 36, color: col, opacity: inner, whiteSpace: "nowrap", textShadow: `0 0 14px ${col}88` }}>{title}</div> : null}
    <div style={{ position: "absolute", inset: 0, opacity: inner }}>{children}</div>
  </div>;
};

// ── グラフ（0〜18歳）──
const GX0 = 170, GX1 = 920, GY0 = 1150, GY1 = 660;
const gx = (a: number) => GX0 + (a / 18) * (GX1 - GX0);
const gy = (v: number) => GY0 - (v / 1200) * (GY0 - GY1);
const AxisText: React.FC<{ x: number; y: number; at: number; anchor: "end" | "middle"; children: string; big?: boolean; c?: string }> = ({ x, y, at, anchor, children, big, c }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={big ? 28 : 22} fontWeight={big ? 900 : 700} fill={c ?? (big ? th.ink : th.sub)} fontFamily={big ? FONT : MONO} opacity={ease(f, at, 0.3)}>{children}</text>;
};
const Axes: React.FC<{ at: number }> = ({ at }) => <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
  {[600, 1200].map((v, i) => <Draw key={v} d={`M${GX0} ${gy(v)} L${GX1} ${gy(v)}`} at={at + 0.1 + i * 0.05} dur={0.5} c={th.faint} w={2} />)}
  <Draw d={`M${GX0} ${GY1 - 20} L${GX0} ${GY0} L${GX1 + 10} ${GY0}`} at={at} dur={0.6} c={th.sub} w={3} />
  {[0, 600, 1200].map((v) => <AxisText key={v} x={GX0 - 16} y={gy(v) + 8} at={at + 0.3} anchor="end">{String(v)}</AxisText>)}
  {[0, 6, 10, 12, 18].map((a, i) => <AxisText key={a} x={gx(a)} y={GY0 + 42} at={at + 0.3 + i * 0.05} anchor="middle" big c={a === 10 ? th.acc : undefined}>{`${a}歳`}</AxisText>)}
</svg>;
const Series: React.FC<{ arr: number[]; upto: number; c: string; id: string; fill?: boolean; dash?: boolean }> = ({ arr, upto, c, id, fill = true, dash }) => {
  const f = useCurrentFrame();
  if (upto <= 0.01) return null;
  const pts: [number, number][] = [];
  for (let a = 0; a < upto; a += 0.1) pts.push([gx(a), gy(atAge(arr, a))]);
  const hx = gx(upto), hy = gy(atAge(arr, upto));
  pts.push([hx, hy]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><linearGradient id={`gr${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={0.3} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient></defs>
    {fill ? <path d={`${d} L${hx},${GY0} L${gx(0)},${GY0} Z`} fill={`url(#gr${id})`} /> : null}
    {!dash ? <path d={d} fill="none" stroke={c} strokeWidth={16} strokeOpacity={0.15} strokeLinecap="round" strokeLinejoin="round" /> : null}
    <path d={d} fill="none" stroke={c} strokeWidth={dash ? 4 : 6} strokeDasharray={dash ? "12 10" : undefined} strokeLinecap="round" strokeLinejoin="round" />
    {!dash ? <><circle cx={hx} cy={hy} r={26 + Math.sin(f / 4) * 4} fill={c} opacity={0.18} /><circle cx={hx} cy={hy} r={9} fill="#fff" stroke={c} strokeWidth={5} /></> : null}
  </svg>;
};
const Pt: React.FC<{ x: number; y: number; at: number; text: string; c?: string; dx?: number; dy?: number; out?: number }> = ({ x, y, at, text, c, dx = 0, dy = -80, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.3)) return null;
  const col = c ?? th.acc;
  const p = spring({ frame: f - F(at), fps: 30, config: { damping: 12, stiffness: 180 } });
  const o = out !== undefined ? 1 - ease(f, out, 0.3) : 1;
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><Draw d={`M${x} ${y - 14} L${x + dx} ${y + dy + 40}`} at={at} dur={0.25} c={col} w={2} /></svg>
    <div style={{ position: "absolute", left: x + dx - 200, top: y + dy - 10, width: 400, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2) }}>
      <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 10, background: th.card, border: `3px solid ${col}`, ...K, fontSize: 34, color: col, whiteSpace: "nowrap", boxShadow: `0 0 16px ${col}66` }}>{text}</span>
    </div>
  </div>;
};
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, ${th.bg}, ${th.bg2})` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${th.grid} 1px, transparent 1px), linear-gradient(90deg, ${th.grid} 1px, transparent 1px)`, backgroundSize: "54px 54px" }} />
    <div style={{ position: "absolute", left: 600 + Math.sin(f / 90) * 120, top: 300 + Math.cos(f / 110) * 80, width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, ${th.acc}18, transparent 65%)` }} />
    {Array.from({ length: 14 }).map((_, i) => { const x = 90 + rnd(i) * 900, y = 180 + rnd(i + 20) * 1150; const tw = 0.3 + 0.7 * Math.abs(Math.sin(f / (20 + rnd(i + 5) * 30) + i)); return <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f / 60 + i) * 10, width: 4, height: 4, borderRadius: "50%", background: th.acc, opacity: tw * 0.6, boxShadow: `0 0 8px ${th.acc}` }} />; })}
  </AbsoluteFill>;
};
const svgWrap = (children: React.ReactNode) => <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
const punch = (f: number, at: number, amp = 0.12) => { const d = f - F(at); if (d < 0) return 1; return interpolate(d, [0, 3, 7, 12], [1, 1 + amp, 1 - amp * 0.35, 1], clamp); };

// ════════ はじめに（表紙の代わり：口座に600万円 → 18歳の娘へ）════════
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cnt = interpolate(f - F(0.6), [0, 50], [0, 600], { ...clamp, easing: Easing.out(Easing.quad) });
  return <Win a={0} b={T("k03") - 0.25}>
    <Hud x={120} y={180} at={0.2}>FIG.00 — CHILD NISA / 600</Hud>
    <Hud x={960} y={180} at={0.4} right>WHAT IF — AGE 18</Hud>
    <Icon k="account" x={540} y={480} s={230} at={0.15} c={th.acc} badge hud="CHILD NISA ACCOUNT" />
    <Abs x={0} y={650} style={{ width: 1080, textAlign: "center", opacity: ease(f, 0.6, 0.3) }}><Odo value={cnt} fs={104} color={th.acc} /></Abs>
    {t >= T("k02") ? svgWrap(<Draw d="M540 790 L540 890" at={T("k02") + 0.05} dur={0.35} c={th.acc} w={3} glow />) : null}
    <Travel at={T("k02") + 0.1} d="M540 780 L540 900" dur={0.4} />
    <Icon k="girl" x={540} y={990} s={170} at={T("k02") + 0.3} c={th.ink} label="18歳の子ども" />
    {t >= T("k02") + 1.0 ? <Tag x={540} y={1200} at={T("k02") + 1.0} center fs={40}>自由に使える？</Tag> : null}
    <Pulse x={540} y={480} from={0.9} until={T("k02")} r={200} period={0.7} />
    <Pulse x={540} y={990} from={T("k02") + 0.8} until={T("k03") - 0.3} r={140} period={0.8} c={th.ink} />
    <Brackets x={120} y={150} w={840} h={1110} at={0.8} />
  </Win>;
};

// ════════ 01：0歳から 毎月5万円（グラフ）════════
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s0 = T("k03"), s1 = T("k10") + 0.5;
  const a1 = T("k05") + 0.2, a2 = T("k06") - 0.1, a3 = T("k06") + 0.3, a4 = T("k07") + 1.5;
  const upto = t < a3 ? interpolate(t, [a1, a2], [0, 10], { ...clamp, easing: Easing.inOut(Easing.sin) }) : interpolate(t, [a3, a4], [10, 18], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const showVal = t >= a3;
  const toChart = ease(f, T("k05") - 0.35, 0.5, INOUT);
  const fx = 540 + toChart * 330, fy = 600 - toChart * 250;
  return <Win a={s0} b={s1}>
    <Chapter no="01" title="0歳から 毎月5万円" at={s0} until={s1} hud="CASE — FROM AGE 0" />
    {/* 家族 → 右上へ縮んでグラフの場所を空ける */}
    <div style={{ position: "absolute", inset: 0, transform: `translate(${toChart * 330}px, ${-toChart * 250}px) scale(${1 - toChart * 0.55})`, transformOrigin: "540px 600px" }}>
      <Icon k="family" x={540} y={600} s={280} at={s0 + 0.9} c={th.line} hud={toChart < 0.5 ? "DUAL INCOME / BABY 0" : undefined} />
      <Pulse x={540} y={600} from={s0 + 1.4} until={T("k05") - 0.4} r={220} period={0.9} c={th.sub} />
    </div>
    <Part a={s0 + 1.2} b={T("k05") - 0.4}>
      <Tag x={380} y={820} at={s0 + 1.2} center fs={36}>0歳の娘</Tag>
      <Tag x={700} y={820} at={s0 + 1.4} center fs={36} c={th.line}>共働き</Tag>
      <Tag x={540} y={920} at={T("k04") + 0.1} center fs={32} solid={false}>2027年1月〜 こどもNISA</Tag>
      <Icon k="coin" x={540} y={1110} s={110} at={T("k04") + 0.7} c={th.acc} />
      {t >= T("k04") + 1.0 ? <Tag x={540} y={1180} at={T("k04") + 1.0} center fs={44}>毎月 5万円</Tag> : null}
      <FlowLoop d="M540 760 L540 1050" from={T("k04") + 0.9} until={T("k05") - 0.5} period={0.35} dur={0.4} r={9} />
    </Part>
    {/* グラフ */}
    {t >= T("k05") - 0.3 ? <>
      <Axes at={T("k05") - 0.3} />
      <Series id="p" arr={PRI} upto={upto} c={th.line} fill={!showVal} dash={showVal} />
      <Series id="v" arr={VAL} upto={showVal ? upto : 0} c={th.acc} />
      {Array.from({ length: 6 }).map((_, i) => { const at = a1 + i * 0.42; const a = interpolate(at + 0.4, [a1, a2], [0, 10], clamp); return <Travel key={i} at={at} d={`M${fx} ${fy + 60} Q${(fx + gx(a)) / 2} ${fy + 120} ${gx(a)} ${gy(atAge(PRI, a))}`} dur={0.4} r={8} label={i % 3 === 0 ? "+5万" : undefined} />; })}
      <Pulse x={gx(upto)} y={gy(atAge(showVal ? VAL : PRI, upto))} from={a1} until={T("k10")} r={70} period={0.8} />
      <Pt x={gx(10)} y={gy(600)} at={T("k06") - 0.4} text="元本 600万＝枠いっぱい" c={th.line} dy={-130} dx={-40} out={T("k07") + 1.3} />
      <Pt x={gx(18)} y={gy(1140)} at={T("k07") + 1.4} text="1,000万円超" dx={-120} dy={-110} />
      <Abs x={120} y={400}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>{showVal ? `BALANCE @ ${Math.floor(upto)} (5%)` : `PRINCIPAL @ ${Math.floor(upto)}`}</div><Odo value={showVal ? interpolate(t, [a3, a3 + 0.4], [600, atAge(VAL, upto)], clamp) : atAge(PRI, upto)} fs={80} color={showVal ? th.acc : th.ink} /></Abs>
    </> : null}
    <Note at={T("k07") + 1.5} y={530}>※年5%で増えた場合の例（約1,140万円）<br />元本割れすることもあります</Note>
    {/* 大学費用は安心 */}
    <Icon k="school" x={330} y={790} s={130} at={T("k08") + 0.1} c={th.acc} label="大学費用" badge />
    {t >= T("k08") + 0.1 ? <Travel at={T("k08") + 0.3} d={`M${gx(18)} ${gy(1140)} C 700 700 450 700 360 760`} dur={0.6} /> : null}
    {t >= T("k09") ? <Tag x={330} y={940} at={T("k09")} center fs={34} c={th.ink} solid={false}>…本当に？</Tag> : null}
    <Pulse x={330} y={790} from={T("k09")} until={T("k10")} r={110} period={0.6} c={th.ink} />
  </Win>;
};

// ════════ 02：これは誰のお金？ ════════
const TX0 = 170, TX1 = 910, TY = 780;
const tx = (a: number) => TX0 + (a / 18) * (TX1 - TX0);
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s0 = T("k10") + 1.3, s1 = T("k15") - 0.3;
  const seg = (a: number, b: number, at: number, c: string) => t < at ? null : <div style={{ position: "absolute", left: tx(a), top: TY - 14, width: (tx(b) - tx(a)) * ease(f, at, 0.5, INOUT), height: 28, background: c, borderRadius: 6, boxShadow: `0 0 18px ${c}88` }} />;
  return <Win a={s0} b={s1}>
    <Chapter no="02" title="これは 誰のお金？" at={s0} until={s1} hud="OWNER — DAUGHTER" />
    {/* 口座のカード */}
    <Box x={120} y={340} w={840} h={210} at={s0 + 0.8} c={th.line} title="こどもNISA 口座">
      <div style={{ position: "absolute", left: 40, top: 92, display: "flex", alignItems: "baseline", gap: 24 }}>
        <span style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: th.sub }}>OWNER</span>
        <span style={{ ...K, fontSize: 30, color: th.sub }}>名義</span>
        <span style={{ ...K, fontSize: 84, color: th.acc, textShadow: `0 0 20px ${th.acc}`, transform: `scale(${punch(f, s0 + 1.3, 0.2)})`, display: "inline-block" }}>娘</span>
      </div>
      <div style={{ position: "absolute", right: 40, top: 100, textAlign: "right" }}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>BALANCE</div><div style={{ ...K, fontSize: 46, color: th.ink }}>1,000万円超</div></div>
    </Box>
    {/* 年齢の帯 */}
    {t >= T("k11") - 0.2 ? <>
      <div style={{ position: "absolute", left: TX0, top: TY - 14, width: (TX1 - TX0) * ease(f, T("k11") - 0.2, 0.5, INOUT), height: 28, background: th.faint, borderRadius: 6 }} />
      {seg(0, 12, T("k11") + 0.3, th.sub)}
      {seg(12, 18, T("k12") + 0.3, th.line)}
      {svgWrap(<>{[0, 6, 12, 15, 18].map((a, i) => <React.Fragment key={a}><Draw d={`M${tx(a)} ${TY + 18} L${tx(a)} ${TY + 34}`} at={T("k11") + i * 0.05} dur={0.2} c={th.sub} w={3} /><AxisText x={tx(a)} y={TY + 70} at={T("k11") + i * 0.05} anchor="middle" big>{`${a}歳`}</AxisText><AxisText x={tx(a)} y={TY + 98} at={T("k11") + 0.1 + i * 0.05} anchor="middle">{["BIRTH", "ELEM", "JHS", "HS", "ADULT"][i]}</AxisText></React.Fragment>)}</>)}
      <Icon k="lock" x={tx(6)} y={TY - 90} s={90} at={T("k11") + 0.4} c={th.sub} />
      {t >= T("k11") + 0.7 ? <Hud x={tx(6)} y={TY - 30} at={T("k11") + 0.7} center>LOCKED</Hud> : null}
      <Icon k="school" x={tx(14.6)} y={TY - 90} s={90} at={T("k12") + 0.5} c={th.line} />
      {t >= T("k14") + 0.2 ? <><div style={{ position: "absolute", left: tx(18) - 22, top: TY - 22, width: 44, height: 44, borderRadius: "50%", background: th.acc, boxShadow: `0 0 24px ${th.acc}`, transform: `scale(${spring({ frame: f - F(T("k14") + 0.2), fps: 30, config: { damping: 9, stiffness: 180 } })})` }} /><Pulse x={tx(18)} y={TY} from={T("k14") + 0.3} until={s1} r={90} period={0.7} /></> : null}
      {t >= T("k14") + 0.4 ? <Tag x={tx(18) - 30} y={TY - 120} at={T("k14") + 0.4} center fs={34}>自由に</Tag> : null}
    </> : null}
    {/* 下の説明 */}
    <Part a={T("k11") + 0.8} b={T("k12") + 0.2}>
      <Tag x={540} y={940} at={T("k11") + 0.8} center fs={40} c={th.sub}>原則 引き出せない</Tag>
      <Note at={T("k11") + 1.1} y={1040}>※正確には小6の1月から（その年の3月31日に12歳）<br />それより前は 災害・病気などの例外のみ</Note>
    </Part>
    <Part a={T("k12") + 0.6} b={T("k14") - 0.1}>
      <Tag x={120} y={930} at={T("k12") + 0.6} fs={38} c={th.line}>① 使い道が 学費・生活費</Tag>
      <Tag x={120} y={1030} at={T("k13") + 0.1} fs={38}>② 娘の 同意</Tag>
      <Icon k="doc" x={820} y={1050} s={150} at={T("k13") + 0.2} c={th.acc} hud="CONSENT FORM" />
      <Pulse x={820} y={1050} from={T("k13") + 0.8} until={T("k14") - 0.2} r={120} period={0.7} />
    </Part>
    <Part a={T("k14") + 0.6}>
      <Tag x={540} y={940} at={T("k14") + 0.6} center fs={48}>18歳から 娘が自由に</Tag>
      <Note at={T("k14") + 1.0} y={1060}>18歳になる年から、本人の大人のNISAへ自動で移ります</Note>
    </Part>
  </Win>;
};

// ════════ 03：高校3年生の冬 ════════
const Snow: React.FC<{ from: number; until: number }> = ({ from, until }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < from || t > until + 0.5) return null;
  const o = Math.min(ease(f, from, 0.5), 1 - ease(f, until, 0.5));
  return <>{Array.from({ length: 26 }).map((_, i) => { const sp = 40 + rnd(i) * 50; const y = ((t - from) * sp + rnd(i + 3) * 1000) % 1000 + 320; const x = 130 + rnd(i + 9) * 820 + Math.sin(t * 1.5 + i) * 14; const s = 4 + rnd(i + 7) * 6; return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: "#fff", opacity: o * 0.55, boxShadow: "0 0 8px #fff" }} />; })}</>;
};
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s0 = T("k15"), s1 = T("k22") - 0.3;
  const k17 = T("k17");
  const q = t >= T("k21") - 0.2;
  return <Win a={s0} b={s1}>
    <Chapter no="03" title="高校3年生の冬" at={s0} until={s1} hud="AGE 18 — WINTER" />
    <Snow from={s0 + 0.6} until={k17} />
    {/* 進学せず 就職 */}
    <Part a={s0 + 0.8} b={k17 - 0.2}>
      <Icon k="girl" x={540} y={560} s={240} at={s0 + 0.8} c={th.ink} hud="SENIOR / HIGH SCHOOL" />
      {svgWrap(<><Draw d="M480 720 C430 780 340 790 330 840" at={T("k16") + 0.05} dur={0.4} c={th.sub} w={3} /><Draw d="M600 720 C650 780 740 790 750 840" at={T("k16") + 0.9} dur={0.4} c={th.acc} w={3} glow /></>)}
      <Icon k="school" x={330} y={940} s={150} at={T("k16") + 0.3} c={th.sub} label="大学" cross={T("k16") + 0.8} />
      <Icon k="brief" x={750} y={940} s={150} at={T("k16") + 1.1} c={th.acc} label="就職" badge />
      <Pulse x={750} y={940} from={T("k16") + 1.6} until={k17 - 0.2} r={120} period={0.7} />
    </Part>
    {/* 娘の口座に1,000万円 → 車・服 */}
    <Part a={k17} b={q ? T("k20") + 0.4 : undefined}>
      <Icon k="account" x={540} y={490} s={200} at={k17} c={th.acc} hud="DAUGHTER'S ACCOUNT" />
      <Abs x={0} y={640} style={{ width: 1080, textAlign: "center", opacity: ease(f, k17 + 0.3, 0.3) }}><Odo value={interpolate(t, [k17 + 0.3, k17 + 1.4], [0, 1000], { ...clamp, easing: OUT })} fs={92} color={th.acc} /></Abs>
      <FlowLoop d="M540 280 L540 420" from={k17 + 0.2} until={k17 + 1.5} period={0.22} dur={0.3} r={9} />
      <Pulse x={540} y={490} from={k17 + 0.4} until={T("k18") + 0.2} r={260} period={0.8} />
      <Part a={k17 + 1.0} b={T("k18")}><Tag x={540} y={800} at={k17 + 1.0} center fs={44} c={th.ink}>使い道は 娘が決める</Tag><Hud x={540} y={890} at={k17 + 1.3} center>OWNER — DAUGHTER / AGE 18</Hud></Part>
      <Icon k="car" x={330} y={930} s={170} at={T("k18") + 0.1} c={th.ink} label="車" />
      <Icon k="bag" x={750} y={930} s={170} at={T("k18") + 0.9} c={th.ink} label="ブランドの服" />
      {svgWrap(<><Draw d="M500 760 C460 800 380 800 340 840" at={T("k18") + 0.05} dur={0.3} c={th.faint} w={3} /><Draw d="M580 760 C620 800 700 800 740 840" at={T("k18") + 0.85} dur={0.3} c={th.faint} w={3} /></>)}
      <FlowLoop d="M500 760 C460 800 380 800 340 840" from={T("k18") + 0.3} until={T("k20")} period={0.5} dur={0.45} r={8} label="すぐ買える" />
      <FlowLoop d="M580 760 C620 800 700 800 740 840" from={T("k18") + 1.1} until={T("k20")} period={0.5} dur={0.45} r={8} />
      {t >= T("k19") ? <Abs x={0} y={1180} style={{ width: 1080, textAlign: "center" }}><span style={{ position: "relative", display: "inline-block", ...K, fontSize: 40, color: th.line, opacity: ease(f, T("k19"), 0.3), padding: "4px 20px", border: `3px dashed ${th.line}`, borderRadius: 10, background: th.bg2 }}>教育資金のつもり
        {t >= T("k20") ? <span style={{ position: "absolute", left: 10, right: 10, top: "50%", height: 5, background: th.ink, transform: `scaleX(${ease(f, T("k20"), 0.3)})`, transformOrigin: "0 50%" }} /> : null}</span></Abs> : null}
    </Part>
    <Plate at={T("k20") + 0.3} dur={1.4} en="RESULT — AGE 18" sub="教育資金のつもりが" main="娘が自由に使えるお金" />
    {/* 問いかけ */}
    <Part a={T("k21") - 0.1}>
      <Brackets x={140} y={460} w={800} h={560} at={T("k21")} c={th.acc} />
      <Abs x={0} y={560} style={{ width: 1080, textAlign: "center" }}>
        {[["教育資金を", th.ink, 56], ["こどもNISAで", th.acc, 84], ["貯めようとして", th.ink, 56], ["いませんか？", th.ink, 56]].map(([s, c, fs], i) => <div key={i} style={{ ...K, fontSize: fs as number, color: c as string, lineHeight: 1.35, opacity: ease(f, T("k21") + 0.1 + i * 0.35, 0.3), transform: `translateY(${(1 - ease(f, T("k21") + 0.1 + i * 0.35, 0.3)) * 20}px)`, textShadow: c === th.acc ? `0 0 24px ${th.acc}` : undefined }}>{s as string}</div>)}
      </Abs>
      <Spin x={860} y={1000} s={110} at={T("k21") + 0.6} />
    </Part>
  </Win>;
};

// ════════ 04：パパとママのNISAなら ════════
const Scene4: React.FC = () => {
  const t = tt(useCurrentFrame());
  const s0 = T("k22"), s1 = T("k25") - 0.3;
  const k23 = T("k23"), k24 = T("k24");
  const pL = "M480 700 C440 760 330 760 320 820", pR = "M600 700 C640 760 750 760 760 820";
  return <Win a={s0} b={s1}>
    <Chapter no="04" title="パパとママのNISAなら" at={s0} until={s1} hud="CASE — PARENTS' NISA" />
    <Icon k="account" x={540} y={500} s={210} at={s0 + 0.8} c={th.acc} label="パパとママのNISA" hud="OWNER — PARENTS / SAME 1,000" badge />
    <Pulse x={540} y={500} from={s0 + 1.4} until={k23} r={190} period={0.8} />
    <Part a={s0 + 1.3} b={k23 - 0.1}>
      <Tag x={380} y={760} at={s0 + 1.3} center fs={40}>名義：親</Tag>
      <Tag x={700} y={760} at={s0 + 1.6} center fs={40} c={th.line}>同じ 1,000万円超</Tag>
      <Hud x={540} y={860} at={s0 + 1.9} center>SAME MONEY — DIFFERENT OWNER</Hud>
    </Part>
    {t >= k23 ? svgWrap(<Draw d={pL} at={k23 + 0.05} dur={0.4} c={th.line} w={3} glow />) : null}
    {t >= k24 ? svgWrap(<Draw d={pR} at={k24 + 0.05} dur={0.4} c={th.acc} w={3} glow />) : null}
    {t >= k23 ? <Hud x={320} y={730} at={k23 + 0.2} center>IF COLLEGE</Hud> : null}
    {t >= k24 ? <Hud x={760} y={730} at={k24 + 0.2} center>IF NOT</Hud> : null}
    <Icon k="school" x={320} y={930} s={160} at={k23 + 0.4} c={th.line} label="学費の分だけ 売る" />
    <FlowLoop d={pL} from={k23 + 0.6} until={s1 - 0.4} period={0.55} dur={0.45} r={8} c={th.line} label="学費" />
    <Icon k="suitcase" x={760} y={930} s={160} at={k24 + 0.4} c={th.acc} label="夫婦の老後へ" badge />
    <FlowLoop d={pR} from={k24 + 0.6} until={s1 - 0.4} period={0.55} dur={0.45} r={8} />
    <Pulse x={760} y={930} from={k24 + 1.0} until={s1} r={130} period={0.8} />
  </Win>;
};

// ════════ 05：じゃあ どう使う？ ════════
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s0 = T("k25"), s1 = T("k31") - 0.3;
  const k27 = T("k27"), kb = T("k27b"), k28 = T("k28");
  const opts: [IconKind, string, number][] = [["school", "進学", 250], ["plane", "留学", 540], ["gift", "やりたいこと", 830]];
  return <Win a={s0} b={s1}>
    <Chapter no="05" title="じゃあ どう使う？" at={s0} until={s1} hud="CHILD NISA — ANOTHER USE" />
    <Part a={s0 + 0.8} b={k28 - 0.2}>
      <Icon k="account" x={540} y={600} s={210} at={s0 + 0.8} c={th.line} hud="CHILD NISA" />
      {t >= s0 + 1.1 && t < T("k26") + 0.2 ? <div style={{ position: "absolute", left: 690, top: 420 + Math.sin(f / 5) * 10, ...K, fontSize: 110, color: th.ink, opacity: ease(f, s0 + 1.1, 0.3) * (1 - ease(f, T("k26"), 0.2)), textShadow: `0 0 20px ${th.ink}` }}>？</div> : null}
      <Part a={T("k26") + 0.1} b={k27}><Tag x={540} y={810} at={T("k26") + 0.1} center fs={48}>いらない わけではない</Tag></Part>
      {/* 月5,000円＋「あなたの将来のお金だよ」 */}
      <Part a={k27} b={kb - 0.1}>
        <Icon k="chat" x={250} y={450} s={150} at={k27 + 0.1} c={th.acc} />
        <Tag x={540} y={810} at={k27 + 0.6} center fs={38} solid={false}>「あなたの将来のお金だよ」</Tag>
        <Tag x={830} y={440} at={k27 + 0.2} center fs={40}>月 5,000円</Tag>
      </Part>
      <FlowLoop d="M830 500 C780 560 680 590 620 600" from={k27 + 0.6} until={kb - 0.2} period={0.5} dur={0.45} r={8} label="+5,000" />
      {/* 選択肢 */}
      {t >= kb ? svgWrap(<>{opts.map(([, , x], i) => <Draw key={i} d={`M540 720 C540 790 ${x} 780 ${x} 850`} at={kb + 0.15 + i * 0.25} dur={0.4} c={th.acc} w={3} glow />)}</>) : null}
      {opts.map(([k, l, x], i) => <React.Fragment key={k}><Icon k={k} x={x} y={950} s={140} at={kb + 0.45 + i * 0.25} c={th.acc} label={l} /><Travel at={kb + 0.2 + i * 0.25} d={`M540 720 C540 790 ${x} 780 ${x} 870`} dur={0.4} r={8} /></React.Fragment>)}
    </Part>
    {/* 一緒に画面を見る */}
    <Part a={k28}>
      <Icon k="friends" x={320} y={680} s={260} at={k28 + 0.1} c={th.line} label="高校生の娘と 一緒に" />
      <Icon k="phone" x={740} y={680} s={340} at={k28 + 0.2} c={th.ink} hud="CHILD NISA — LIVE" />
      {t >= k28 + 0.7 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, opacity: ease(f, k28 + 0.7, 0.4) }}>
        {(() => { const pts: string[] = []; const n = 44; const sh = f / 3; for (let i = 0; i <= n; i++) { const x = 650 + i * (180 / n); const y = 760 - i * 2.6 - Math.sin((i + sh) / 3.2) * 30 - Math.sin((i + sh) / 1.6) * 10; pts.push(`${x},${y}`); } return <><polyline points={pts.join(" ")} fill="none" stroke={th.acc} strokeWidth={14} strokeOpacity={0.15} strokeLinejoin="round" /><polyline points={pts.join(" ")} fill="none" stroke={th.acc} strokeWidth={5} strokeLinejoin="round" /></>; })()}
      </svg> : null}
      {t >= T("k29") + 0.1 ? <Tag x={930} y={540} at={T("k29") + 0.1} center fs={30}>↑ 増えた</Tag> : null}
      {t >= T("k29") + 0.7 ? <Tag x={930} y={800} at={T("k29") + 0.7} center fs={30} c={th.sub}>↓ 減った</Tag> : null}
      {t >= T("k30") ? <Tag x={540} y={1020} at={T("k30") + 0.05} center fs={52}>お金の勉強にも</Tag> : null}
      <Pulse x={540} y={1060} from={T("k30") + 0.3} until={s1} r={260} period={0.9} />
    </Part>
  </Win>;
};

// ════════ 06：2つのNISA ════════
const EndCard: React.FC<{ x: number; at: number; c: string; title: string; owner: string; icon: IconKind; purpose: string[]; k: number; jump?: boolean; pops: number[] }> = ({ x, at, c, title, owner, icon, purpose, k, jump, pops }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at) return null;
  const js = jump ? spring({ frame: f - F(at), fps: 30, config: { damping: 9, stiffness: 150 } }) : 1;
  let sc = 1; for (const p of pops) sc *= punch(f, p);
  const bob = t >= T("k38") ? Math.sin(f / 8 + k * Math.PI) * 8 : 0;
  const tilt = t >= T("k38") ? Math.sin(f / 11 + k * Math.PI) * 1.4 : 0;
  const ansAt = T("k39") + 0.3 + k * 0.35;
  const flip = t >= ansAt ? spring({ frame: f - F(ansAt), fps: 30, config: { damping: 10, stiffness: 170 } }) : 0;
  const glow = t >= T("k39") + 1.3 ? 0.5 + 0.5 * Math.sin(f / 6 + k * Math.PI) : 0;
  return <div style={{ position: "absolute", left: x, top: 360, width: 400, height: 600, transform: `translateY(${(1 - js) * 500 + bob}px) rotate(${(1 - js) * (k ? 12 : -12) + tilt}deg) scale(${sc})`, transformOrigin: "50% 60%", opacity: Math.min(1, js * 2.5), filter: glow ? `drop-shadow(0 0 ${10 * glow}px ${c}aa)` : undefined }}>
    <Box x={0} y={0} w={400} h={600} at={at} c={c} title={title}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 84, textAlign: "center", fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>OWNER</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 108, textAlign: "center", ...K, fontSize: 32, color: th.ink }}>{owner}</div>
      <Icon k={icon} x={200} y={290} s={180} at={at + 0.4} c={c} />
      <div style={{ position: "absolute", left: 20, right: 20, top: 440, height: 130, display: "flex", alignItems: "center", justifyContent: "center", perspective: 700 }}>
        {t >= T("k38") + 0.3 && t < ansAt + 0.1 ? <div style={{ transform: `rotate(${Math.sin(f / 2.6 + k) * 5}deg) rotateY(${interpolate(t, [ansAt - 0.2, ansAt], [0, 90], clamp)}deg) scale(${spring({ frame: f - F(T("k38") + 0.3 + k * 0.3), fps: 30, config: { damping: 10, stiffness: 200 } })})`, padding: "6px 22px", borderRadius: 12, border: `3px dashed ${th.ink}`, ...K, fontSize: 40, color: th.ink, background: th.bg2 }}>目的：？</div> : null}
        {t >= ansAt ? <div style={{ transform: `rotateY(${(1 - flip) * -90}deg) scale(${punch(f, ansAt + 0.25, 0.15)})`, padding: "8px 20px", borderRadius: 14, background: c, color: c === th.acc ? th.accInk : th.bg, ...K, fontSize: 34, textAlign: "center", lineHeight: 1.25, boxShadow: `0 0 24px ${c}aa` }}>{purpose.map((s, i) => <div key={i}>{s}</div>)}</div> : null}
      </div>
    </Box>
  </div>;
};
const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s0 = T("k31"), s1 = END + 0.5;
  const k37 = T("k37");
  const pth = "M350 560 C480 470 600 470 720 560";
  return <Win a={s0} b={s1}>
    <Chapter no="06" title="2つのNISAと 目的" at={s0} until={s1} hud="PURPOSE FIRST" />
    {/* 教育費は 親の口座で */}
    <Part a={s0 + 0.8} b={k37 - 0.25}>
      <Icon k="school" x={260} y={600} s={180} at={s0 + 0.8} c={th.line} label="教育費" hud="EDUCATION" />
      <Icon k="account" x={800} y={600} s={200} at={T("k32")} c={th.acc} label="親の口座" hud="PARENTS' NISA" badge />
      {t >= T("k32") ? svgWrap(<Draw d={pth} at={T("k32") + 0.1} dur={0.5} c={th.acc} w={3} glow />) : null}
      <FlowLoop d={pth} from={T("k32") + 0.5} until={k37 - 0.4} period={0.45} dur={0.5} r={8} />
      {t >= T("k33") + 0.2 ? <Tag x={540} y={900} at={T("k33") + 0.2} center fs={48}>使い道を 親が決めやすい</Tag> : null}
      {t >= T("k33") + 0.2 ? <Brackets x={140} y={870} w={800} h={130} at={T("k33") + 0.3} c={th.acc} /> : null}
    </Part>
    {/* 新NISA と こどもNISA */}
    <EndCard x={110} at={k37 + 0.6} c={th.line} title="こどもNISA" owner="名義：子ども" icon="girl" purpose={["子どもの将来", "お金の勉強"]} k={0} jump pops={[T("k39") + 1.3]} />
    <EndCard x={570} at={k37 + 0.05} c={th.acc} title="新NISA" owner="名義：親" icon="family" purpose={["教育費", "夫婦の老後"]} k={1} pops={[k37 + 0.35, T("k39") + 1.3]} />
    {t >= k37 + 0.05 ? <Pulse x={770} y={660} from={k37 + 0.35} until={k37 + 1.1} r={260} period={0.7} /> : null}
    {t >= k37 + 0.6 ? <Pulse x={310} y={660} from={k37 + 0.9} until={k37 + 1.6} r={260} period={0.7} c={th.line} /> : null}
    {/* 2枚の間で跳ねる「？」 */}
    {t >= T("k38") + 0.2 && t < T("k39") + 0.5 ? <div style={{ position: "absolute", left: 490, top: 560 - Math.abs(Math.sin(f / 5)) * 50, width: 100, height: 100, borderRadius: "50%", border: `4px solid ${th.ink}`, background: th.bg2, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 66, color: th.ink, opacity: ease(f, T("k38") + 0.2, 0.2) * (1 - ease(f, T("k39") + 0.2, 0.25)), transform: `rotate(${Math.sin(f / 7) * 14}deg)`, boxShadow: `0 0 20px ${th.ink}66` }}>？</div> : null}
    {/* 答えが出たら：2枚をつなぐ光・まわりの枠・走査線 */}
    {t >= T("k39") + 1.0 ? <>
      {svgWrap(<Draw d="M510 600 L570 600" at={T("k39") + 1.0} dur={0.2} c={th.acc} w={4} glow />)}
      <FlowLoop d="M300 980 C420 1080 660 1080 780 980" from={T("k39") + 1.0} until={END + 0.5} period={0.35} dur={0.5} r={8} />
      <FlowLoop d="M780 980 C660 1080 420 1080 300 980" from={T("k39") + 1.17} until={END + 0.5} period={0.35} dur={0.5} r={8} c={th.line} />
      <Brackets x={90} y={340} w={900} h={640} at={T("k39") + 1.1} c={th.acc} />
      <div style={{ position: "absolute", left: 100, width: 880, top: 350 + ((t - T("k39") - 1.1) * 320) % 620, height: 3, background: `linear-gradient(90deg, transparent, ${th.acc}, transparent)`, opacity: 0.6 }} />
      <Tag x={540} y={1100} at={T("k39") + 1.2} center fs={46}>目的を 決めておく</Tag>
    </> : null}
  </Win>;
};

const sf = (file: string, t: number, volume = 0.13) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("k02") + 0.3),
  ...[T("k03"), T("k10") + 1.3, T("k15"), T("k22"), T("k25"), T("k31")].map((c0) => sf("u03s", c0 - 0.05, 0.1)),
  sf("u05s", T("k10") + 0.1, 0.12), sf("u05s", T("k20") + 0.3, 0.12),
  ...[0, 1, 2, 3, 4, 5].map((i) => sf("u10", T("k05") + 0.6 + i * 0.42, i ? 0.06 : 0.09)),
  sf("u02s", T("k07") + 1.4), sf("u02s", T("k08") + 0.75),
  sf("u02s", T("k13") + 0.2), sf("u02s", T("k14") + 0.2), sf("u02s", T("k16") + 1.7), sf("u02s", T("k17") + 0.3),
  sf("u02s", T("k21") + 0.1), sf("u02s", T("k23") + 0.4), sf("u02s", T("k24") + 0.4), sf("u04", T("k26") + 0.1, 0.11),
  sf("u02s", T("k27b") + 0.45), sf("u02s", T("k30")), sf("u02s", T("k33") + 0.2),
  sf("u02s", T("k37") + 0.35), sf("u02s", T("k37") + 0.6), sf("u02s", T("k38") + 0.3), sf("u04", T("k39") + 0.3, 0.12), sf("u02s", T("k39") + 0.65), sf("u05s", T("k39") + 1.3, 0.11),
];

export const KODOMO_NISA_BARA_FRAMES = F(END + 0.3);
export const KodomoNisaBara: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const sway = Math.cos(f / 47) * 7, swx = Math.sin(f / 37) * 6;
  return <AbsoluteFill style={{ fontFamily: FONT, overflow: "hidden", background: th.bg }}>
    <Audio src={staticFile("kodomo-nisa-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <Bg />
    <AbsoluteFill style={{ transform: `translate(${swx}px, ${sway}px) scale(${1 + Math.sin(f / 200) * 0.004})` }}>
      <Intro /><Scene1 /><Scene2 /><Scene3 /><Scene4 /><Scene5 /><Scene6 />
    </AbsoluteFill>
    {t >= T("k04") && !PLATES.some(([a, d]) => t > a && t < a + d + 0.2) ? <div style={{ position: "absolute", left: 0, right: 0, top: 1272, textAlign: "center" }}><span style={{ display: "inline-block", ...K, fontSize: 30, color: th.ink, background: th.bg2, borderRadius: 10, padding: "2px 16px" }}>※こどもNISA：2027年1月開始・年60万円・上限600万円</span></div> : null}
    <Plate at={PLATES[0][0]} dur={PLATES[0][1]} en="OWNER — DAUGHTER" sub="こどもNISAのお金は" main="娘本人のお金" />
    <KeyWord />
  </AbsoluteFill>;
};
