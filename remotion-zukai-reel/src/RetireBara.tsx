import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, K } from "./components/zukaiKit";
import { FONT } from "./components/font";
import { clamp } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  退職金2,000万円「置き場所で変わる」— ばらちゃん型（参考⑬）お試し版 3色
//  型：字幕の帯なし／要点の単語を声に合わせて1字ずつ大きく／線で描かれるアイコン／
//      場所を空けて止まらない／章番号で切り替え（ぼけ→番号→見出し）／フラッシュ板／HUDの小さな英字／差し色1色
//  台本：assets/script_taishoku_beikokusai.md（確定）。声はAI音声予定 → 秒数は文字数からの見込み
//  計算：預金0.4%・米国債5%・税金と為替は考えないイメージ（注意書きを出す）
// ════════════════════════════════════════════════════════════════════
export type BaraTheme = { name: string; bg: string; bg2: string; grid: string; ink: string; sub: string; line: string; faint: string; acc: string; accInk: string; neg: string; glow: boolean; plate: string; plateInk: string; card: string };
export const BARA_THEMES: Record<string, BaraTheme> = {
  paper: { name: "paper", bg: "#E9E2DA", bg2: "#E2DAD1", grid: "rgba(60,70,110,0.05)", ink: "#1F2A44", sub: "#8D8A98", line: "#2B3A63", faint: "#C9C3C6", acc: "#2F6FE0", accInk: "#FFFFFF", neg: "#8D8A98", glow: false, plate: "#2F6FE0", plateInk: "#FFFFFF", card: "rgba(255,255,255,0.55)" },
  neon: { name: "neon", bg: "#0E1530", bg2: "#0A1026", grid: "rgba(140,160,255,0.07)", ink: "#F2F0FF", sub: "#8189B0", line: "#C9CEEA", faint: "#3A4470", acc: "#FFC845", accInk: "#1A1530", neg: "#8189B0", glow: true, plate: "#FFC845", plateInk: "#1A1530", card: "rgba(30,40,80,0.55)" },
  green: { name: "green", bg: "#0E2A1F", bg2: "#0A2018", grid: "rgba(220,255,200,0.06)", ink: "#F3F6EE", sub: "#8FA79A", line: "#D7E3D9", faint: "#2F4C3F", acc: "#F2CC1E", accInk: "#13251C", neg: "#8FA79A", glow: true, plate: "#F2CC1E", plateInk: "#13251C", card: "rgba(20,50,38,0.6)" },
};
const ThemeCtx = React.createContext<BaraTheme>(BARA_THEMES.paper);
const useTh = () => React.useContext(ThemeCtx);
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const tt = (f: number) => f / 30;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const ease = (f: number, at: number, dur = 0.4, e = OUT) => interpolate(f - F(at), [0, Math.max(1, F(dur))], [0, 1], { ...clamp, easing: e });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── 台本と、画面の大きな単語 ── [キー, 台本, 大きな単語, 前の間]
const LINES: [string, string, string, number?][] = [
  ["o1", "もしも退職金2000万円を", "退職金 2,000万円"], ["o2", "2人が別々の場所に置いたら", "置き場所が 別々"],
  ["o3", "2人とも65歳", "2人とも 65歳", 0.2], ["o4", "旅行や暮らしに毎年100万円使います", "年金とは別に 毎年100万"],
  ["a1", "Aさんは2000万円を全部銀行の預金に", "全部 預金", 0.5], ["a2", "預金の利息はほとんどつきません", "利息 ほぼゼロ"],
  ["a3", "旅行に行くたびに退職金が減っていきます", "減っていく"],
  ["a4", "75歳で約1060万円", "75歳 約1,060万"], ["a5", "85歳で約90万円", "85歳 約90万"], ["a6", "20年でついた利息はたった約90万円", "利息 たった90万"],
  ["a7", "まだ元気なのに退職金は残りわずか", "残りわずか", 0.2], ["a8", "翌年には底をつきます", "底をつく"],
  ["a9", "あと何年生きられるかではなく", "生きられるか"], ["a10", "あと何年お金が持つのかが気になり始めます", "お金が 持つか"],
  ["b1", "Bさんは半分の1000万円を", "半分 1,000万", 0.6], ["b2", "年5%の利息がつく20年満期の米国債に", "米国債 年5%"],
  ["b3", "毎年50万円の利息が20年間入ってきます", "毎年 +50万"], ["b4", "使う100万円のうち半分は利息から", "半分は 利息"], ["b5", "預金から出すのは残りの50万円だけ", "預金は 50万だけ"],
  ["b6", "夫婦で温泉に", "夫婦で温泉", 0.2], ["b7", "学生時代の友達と旅行に", "友達と旅行"], ["b8", "息子夫婦と孫を連れて家族旅行に", "家族旅行"],
  ["b9", "20年で受け取った利息は合計1000万円", "利息 1,000万", 0.4],
  ["b10", "そして85歳", "85歳", 0.3], ["b11", "米国債が満期を迎え1000万円がそのまま戻ってきます", "満期で 戻る"],
  ["b12", "手元にはまだ約1040万円", "約1,040万"], ["b13", "もしものときは妻にお金を残せる", "妻に 残せる"], ["b14", "孫へのプレゼントやお年玉にも", "孫に お年玉"], ["b15", "お金を使う余裕があります", "余裕が ある"],
  ["c1", "同じ2000万円で同じように毎年100万円使ったのに", "同じ 使い方", 0.6], ["c2", "残ったお金の差は約960万円", "差 約960万"],
  ["c3", "減っていくお金で暮らすか", "減っていくお金", 0.4], ["c4", "入ってくるお金で暮らすか", "入ってくるお金"],
  ["c5", "お金の置き場所ひとつで", "置き場所 ひとつ", 0.3], ["c6", "老後の暮らし方が変わります", "老後が 変わる"],
];
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
let END = 0;
// 声（public/retire-narration.wav：AI音声の間を詰めた87.2秒版。v3と同じ）の各行の始まり
const VOICE: Record<string, number> = {
  o1: 0.0, o2: 2.04, o3: 3.94, o4: 5.4, a1: 8.38, a2: 11.38, a3: 13.37, a4: 15.89, a5: 18.44, a6: 20.78, a7: 24.08, a8: 27.21, a9: 29.08, a10: 30.95, b1: 33.89, b2: 36.27, b3: 40.15, b4: 43.73, b5: 46.58, b6: 49.56, b7: 50.72, b8: 52.88, b9: 55.55, b10: 58.97, b11: 60.4, b12: 64.39, b13: 67.04, b14: 69.33, b15: 71.27, c1: 73.22, c2: 77.02, c3: 80.33, c4: 81.88, c5: 83.71, c6: 85.2,
};
{
  LINES.forEach(([k], i) => { TM[k] = VOICE[k]; });
  LINES.forEach(([k], i) => { TE[k] = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] - 0.15 : 87.2; });
  END = 87.2 + 0.9;
}
const T = (k: string) => TM[k];

// ── 計算 ──
const R = 0.004;
const SA: number[] = [2000], SB: number[] = [1000];
for (let y = 1; y <= 20; y++) { SA.push(SA[y - 1] * (1 + R) - 100); SB.push(SB[y - 1] * (1 + R) - 100 + 50); }
const at20 = (arr: number[], age: number) => { const i = Math.max(0, Math.min(19.999, age - 65)); const a = Math.floor(i); return arr[a] + (arr[a + 1] - arr[a]) * (i - a); };

// ── 部品 ──
const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
// 場面の出入り（ぼけて消える・ぼけから出る）
const Win: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < a - 0.05 || t > b + 0.35) return null;
  const i = ease(f, a, 0.35), o = 1 - ease(f, b, 0.3, Easing.in(Easing.quad));
  const v = Math.min(i, o);
  const drift = Math.min(1, Math.max(0, (t - a) / Math.max(1, b - a)));
  return <div style={{ position: "absolute", inset: 0, opacity: v, filter: v < 0.98 ? `blur(${(1 - v) * 16}px)` : undefined, transform: `scale(${1 + (1 - i) * 0.04 - (1 - o) * 0.03 + drift * 0.035}) translateY(${-drift * 14}px)`, transformOrigin: "50% 45%" }}>{children}</div>;
};
// 線が描かれる（SVGのパス）
const Draw: React.FC<{ d: string; at: number; dur?: number; c?: string; w?: number; fill?: string; dash?: boolean; glow?: boolean }> = ({ d, at, dur = 0.6, c, w = 5, fill = "none", dash, glow }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  const p = ease(f, at, dur, INOUT);
  const col = c ?? th.line;
  return <>
    {glow && th.glow ? <path d={d} fill="none" stroke={col} strokeWidth={w + 8} strokeOpacity={0.18} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" /> : null}
    <path d={d} fill={p > 0.98 ? fill : "none"} stroke={col} strokeWidth={w} pathLength={1} strokeDasharray={dash ? "0.012 0.012" : "1 1"} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} strokeLinecap="round" strokeLinejoin="round" />
  </>;
};
// 線のアイコン（中心 cx,cy・大きさ s）
type IconKind = "person" | "bank" | "wallet" | "bond" | "onsen" | "friends" | "family" | "envelope" | "heart" | "clock" | "coin" | "suitcase" | "down" | "flow";
const iconPaths = (k: IconKind): string[] => {
  switch (k) {
    case "person": return ["M50 18 a14 14 0 1 1 -0.1 0", "M22 86 C22 60 34 50 50 50 C66 50 78 60 78 86"];
    case "bank": return ["M12 34 L50 12 L88 34 Z", "M22 40 L22 74 M40 40 L40 74 M60 40 L60 74 M78 40 L78 74", "M12 80 L88 80 M8 88 L92 88"];
    case "wallet": return ["M12 30 L76 30 Q86 30 86 40 L86 78 Q86 86 78 86 L20 86 Q12 86 12 78 Z", "M12 30 L62 16 L68 30", "M86 50 L66 50 Q60 50 60 57 Q60 64 66 64 L86 64"];
    case "bond": return ["M16 14 L84 14 L84 86 L16 86 Z", "M28 30 L72 30 M28 42 L62 42", "M50 74 a10 10 0 1 1 -0.1 0", "M44 82 L40 96 M56 82 L60 96"];
    case "onsen": return ["M14 62 Q50 92 86 62", "M10 62 L90 62", "M34 50 Q26 40 34 30 Q42 20 34 10", "M50 50 Q42 40 50 30 Q58 20 50 10", "M66 50 Q58 40 66 30 Q74 20 66 10"];
    case "friends": return ["M33 22 a11 11 0 1 1 -0.1 0", "M12 80 C12 58 22 50 33 50 C44 50 54 58 54 80", "M67 22 a11 11 0 1 1 -0.1 0", "M46 80 C46 58 56 50 67 50 C78 50 88 58 88 80"];
    case "family": return ["M28 18 a11 11 0 1 1 -0.1 0", "M8 82 C8 56 18 46 28 46 C38 46 48 56 48 82", "M66 18 a11 11 0 1 1 -0.1 0", "M46 82 C46 56 56 46 66 46 C76 46 86 56 86 82", "M47 56 a7 7 0 1 1 -0.1 0", "M36 92 C36 76 42 70 47 70 C52 70 58 76 58 92"];
    case "envelope": return ["M24 12 L76 12 L76 90 L24 90 Z", "M24 34 L76 34", "M42 24 Q50 30 58 24", "M50 50 L50 74 M40 58 L60 58 M40 66 L60 66"];
    case "heart": return ["M50 84 C16 60 10 40 22 26 C34 14 48 22 50 32 C52 22 66 14 78 26 C90 40 84 60 50 84 Z"];
    case "clock": return ["M50 14 a36 36 0 1 1 -0.1 0", "M50 28 L50 50 L66 60"];
    case "coin": return ["M50 14 a36 36 0 1 1 -0.1 0", "M38 34 L50 50 L62 34 M50 50 L50 72 M38 54 L62 54 M38 63 L62 63"];
    case "suitcase": return ["M14 32 L86 32 L86 84 L14 84 Z", "M36 32 L36 20 L64 20 L64 32", "M14 52 L86 52"];
    case "down": return ["M50 12 L50 84", "M24 60 L50 86 L76 60"];
    case "flow": return ["M14 70 Q50 10 86 30", "M70 18 L86 30 L72 44"];
  }
};
const Icon: React.FC<{ k: IconKind; x: number; y: number; s: number; at: number; c?: string; w?: number; label?: string; hud?: string; badge?: boolean; bob?: number }> = ({ k, x, y, s, at, c, w = 5, label, hud, badge, bob = 0 }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  const paths = iconPaths(k);
  const step = 0.6 / paths.length;
  const bp = spring({ frame: f - F(at + 0.65), fps: 30, config: { damping: 10, stiffness: 180 } });
  const by = bob ? Math.sin((tt(f) - at) * 5) * bob : 0;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 + by, width: s, height: s }}>
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ overflow: "visible", filter: th.glow ? `drop-shadow(0 0 6px ${c ?? th.line}66)` : undefined }}>
      {paths.map((d, i) => <Draw key={i} d={d} at={at + i * step} dur={step * 1.6} c={c} w={w * (100 / s) * 1.6} />)}
    </svg>
    {badge && tt(f) >= at + 0.65 ? <div style={{ position: "absolute", right: -s * 0.08, top: -s * 0.08, width: s * 0.3, height: s * 0.3, borderRadius: "50%", background: th.acc, color: th.accInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.2, fontWeight: 900, transform: `scale(${bp})` }}>✓</div> : null}
    {label ? <div style={{ position: "absolute", left: -60, right: -60, top: s + 8, textAlign: "center", ...K, fontSize: 30, color: th.ink, opacity: ease(f, at + 0.4), whiteSpace: "nowrap" }}>{label}</div> : null}
    {hud ? <div style={{ position: "absolute", left: -60, right: -60, top: s + (label ? 46 : 10), textAlign: "center", fontFamily: MONO, fontSize: 15, letterSpacing: 2, color: th.sub, opacity: ease(f, at + 0.6), whiteSpace: "nowrap" }}>{hud}</div> : null}
  </div>;
};
// 小さな英字（HUD）
const Hud: React.FC<{ x: number; y: number; at: number; children: React.ReactNode; right?: boolean }> = ({ x, y, at, children, right }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  const txt = String(children);
  const n = Math.round(ease(f, at, 0.5, Easing.linear) * txt.length);
  return <div style={{ position: "absolute", left: right ? undefined : x, right: right ? 1080 - x : undefined, top: y, fontFamily: MONO, fontSize: 16, letterSpacing: 2.5, color: th.sub, whiteSpace: "nowrap" }}>{txt.slice(0, n)}</div>;
};
// 角だけの枠（ブラケット）
const Brackets: React.FC<{ x: number; y: number; w: number; h: number; at: number; c?: string }> = ({ x, y, w, h, at, c }) => {
  const th = useTh();
  const L = 30;
  const col = c ?? th.sub;
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[`M${x} ${y + L} L${x} ${y} L${x + L} ${y}`, `M${x + w - L} ${y} L${x + w} ${y} L${x + w} ${y + L}`, `M${x + w} ${y + h - L} L${x + w} ${y + h} L${x + w - L} ${y + h}`, `M${x + L} ${y + h} L${x} ${y + h} L${x} ${y + h - L}`].map((d, i) => <Draw key={i} d={d} at={at + i * 0.06} dur={0.3} c={col} w={3} />)}
  </svg>;
};
// 線の上を走る光の点（コイン）
const Travel: React.FC<{ at: number; d: string; dur?: number; c?: string; label?: string; lx?: number; ly?: number; r?: number }> = ({ at, d, dur = 0.7, c, label, lx = 0, ly = 0, r = 12 }) => {
  const f = useCurrentFrame();
  const th = useTh();
  const pathRef = React.useMemo(() => { if (typeof document === "undefined") return null; const el = document.createElementNS("http://www.w3.org/2000/svg", "path"); el.setAttribute("d", d); return el; }, [d]);
  const t = tt(f) - at;
  if (t < 0 || t > dur + 0.9) return null;
  const p = Math.min(1, t / dur);
  const e = INOUT(p);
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
    {label && done ? <div style={{ position: "absolute", left: px - 100 + lx, top: py - 64 + ly - after * 40, width: 200, textAlign: "center", ...K, fontSize: 38, color: col, opacity: Math.max(0, 1 - Math.max(0, after - 0.5) * 2.5), textShadow: th.glow ? `0 0 14px ${col}` : undefined, whiteSpace: "nowrap" }}>{label}</div> : null}
  </>;
};
const PLATES: [number, number][] = [[T("a8") - 0.05, 1.3], [T("c2") + 0.5, 1.4]];
// 止まらないための部品：広がる輪・流れ続ける光・ゆっくり脈打つ
const Pulse: React.FC<{ x: number; y: number; from: number; until: number; r?: number; period?: number; c?: string }> = ({ x, y, from, until, r = 110, period = 1.0, c }) => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  if (t < from || t > until + period) return null;
  const col = c ?? th.acc;
  return <>{[0, 1].map((k) => { const ph = ((t - from) / period + k * 0.5) % 1; if (t - from < k * period * 0.5) return null; const live = t < until || ph > (until - from) / period % 1; return live ? <div key={k} style={{ position: "absolute", left: x - r * ph, top: y - r * ph, width: r * 2 * ph, height: r * 2 * ph, borderRadius: "50%", border: `${Math.max(1, 5 * (1 - ph))}px solid ${col}`, opacity: (1 - ph) * 0.8 }} /> : null; })}</>;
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
  const th = useTh();
  if (tt(f) < at) return null;
  const col = c ?? th.line;
  const a = (tt(f) - at) * 300;
  const o = ease(f, at, 0.4);
  return <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: o, overflow: "visible" }}>
    <circle cx={50} cy={50} r={40} fill="none" stroke={col} strokeWidth={5} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={50} y1={14} x2={50} y2={i % 3 === 0 ? 22 : 18} stroke={col} strokeWidth={3} transform={`rotate(${i * 30} 50 50)`} />)}
    <line x1={50} y1={50} x2={50} y2={20} stroke={th.acc} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a} 50 50)`} />
    <line x1={50} y1={50} x2={70} y2={50} stroke={col} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a / 12} 50 50)`} />
  </svg>;
};
// 大きな単語（声に合わせて1字ずつ）
const KeyWord: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  let idx = -1;
  for (let i = 0; i < LINES.length; i++) if (t >= T(LINES[i][0]) - 0.02) idx = i;
  if (idx < 0) return null;
  const [k, s, kw] = LINES[idx];
  const next = idx + 1 < LINES.length ? T(LINES[idx + 1][0]) : END;
  const st = T(k) + 0.03;
  const dur = Math.max(0.6, TE[k] - T(k));
  const chars = [...kw];
  const step = Math.min(0.17, (dur * 0.75) / chars.length);
  const plateHide = PLATES.some(([a, d]) => t > a + 0.1 && t < a + d + 0.2);
  const out = (1 - ease(f, next - 0.18, 0.18, Easing.in(Easing.quad))) * (plateHide ? 0 : 1);
  const big = chars.length <= 6;
  const fs = Math.min(big ? 124 : 108, 880 / (chars.length * 0.98));
  const allIn = t >= st + chars.length * step;
  const ul = ease(f, st + chars.length * step * 0.6, 0.35);
  const neg = /底|減|ゼロ|わずか|生きられ|持つか|90万/.test(kw) && k.startsWith("a");
  const col = neg ? th.ink : th.acc;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1330, height: 190, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: out, filter: out < 0.98 ? `blur(${(1 - out) * 10}px)` : undefined }}>
    <div style={{ display: "flex", alignItems: "baseline", ...K, fontSize: fs, lineHeight: 1.05, whiteSpace: "nowrap", letterSpacing: -1 }}>
      {chars.map((ch, i) => {
        const at = st + i * step;
        if (t < at) return <span key={i} style={{ opacity: 0 }}>{ch === " " ? " " : ch}</span>;
        const p = ease(f, at, 0.22);
        const fresh = 1 - ease(f, at + 0.08, 0.3);
        return <span key={i} style={{ display: "inline-block", color: col, opacity: 0.35 + 0.65 * p, transform: `translateY(${(1 - p) * 18}px)`, textShadow: th.glow ? `0 0 ${18 + fresh * 30}px ${col}${fresh > 0.1 ? "cc" : "66"}` : fresh > 0.1 ? `0 0 ${fresh * 20}px ${col}88` : undefined, filter: fresh > 0.4 ? "brightness(1.35)" : undefined }}>{ch === " " ? " " : ch}</span>;
      })}
    </div>
    <div style={{ marginTop: 10, height: 5, width: `${(allIn ? 1 : 0.3) * ul * Math.min(840, chars.length * fs * 0.9)}px`, background: col, borderRadius: 3, opacity: 0.85, boxShadow: th.glow ? `0 0 10px ${col}` : undefined }} />
  </div>;
};
// 章番号 → 見出し
const Chapter: React.FC<{ no: string; title: string; at: number; until: number; hud: string }> = ({ no, title, at, until, hud }) => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  if (t < at - 0.05 || t > until + 0.3) return null;
  const blurIn = ease(f, at, 0.3);
  const mv = ease(f, at + 0.55, 0.5, INOUT);
  const x = interpolate(mv, [0, 1], [540, 120]), y = interpolate(mv, [0, 1], [820, 236]);
  const fs = interpolate(mv, [0, 1], [300, 64]);
  const titleChars = [...title];
  const o = 1 - ease(f, until, 0.3);
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${-(1 - mv) * 50}%, -50%)`, ...K, fontSize: fs, color: th.acc, filter: blurIn < 0.98 ? `blur(${(1 - blurIn) * 18}px)` : undefined, opacity: blurIn, lineHeight: 1, textShadow: th.glow ? `0 0 30px ${th.acc}88` : undefined, whiteSpace: "nowrap" }}>
      {no}{mv > 0.9 ? <span style={{ fontSize: 26, color: th.sub, marginLeft: 6 }}>/03</span> : null}
    </div>
    {mv > 0.6 ? <div style={{ position: "absolute", left: 250, top: 214, ...K, fontSize: 42, color: th.ink, whiteSpace: "nowrap" }}>
      {titleChars.map((ch, i) => <span key={i} style={{ opacity: t >= at + 0.9 + i * 0.05 ? 1 : 0 }}>{ch}</span>)}
    </div> : null}
    {mv > 0.8 ? <div style={{ position: "absolute", left: 120, top: 284, height: 3, width: 840 * ease(f, at + 1.0, 0.5), background: th.faint }} /> : null}
    {mv > 0.8 ? <Hud x={960} y={296} at={at + 1.2} right>{hud}</Hud> : null}
  </div>;
};
// フラッシュ板
const Plate: React.FC<{ at: number; dur: number; en: string; sub: string; main: string; dark?: boolean }> = ({ at, dur, en, sub, main, dark }) => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f) - at;
  if (t < 0 || t > dur + 0.25) return null;
  const wipe = ease(f, at, 0.2, Easing.out(Easing.cubic));
  const zoom = interpolate(t, [dur - 0.25, dur + 0.25], [1, 7], { ...clamp, easing: Easing.in(Easing.cubic) });
  const o = interpolate(t, [dur + 0.05, dur + 0.25], [1, 0], clamp);
  const bg = dark ? th.ink : th.plate, ink = dark ? th.bg : th.plateInk;
  const enN = Math.round(Math.min(1, Math.max(0, (t - 0.15) / 0.3)) * en.length);
  const subN = Math.round(Math.min(1, Math.max(0, (t - 0.35) / 0.3)) * sub.length);
  const mainChars = [...main];
  return <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, background: `radial-gradient(circle at 30% 30%, ${bg}, ${bg} 40%, ${bg}ee)`, opacity: o }}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 52%" }}>
      <div style={{ position: "absolute", left: 110, top: 520, fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: ink, opacity: 0.7 }}>{en.slice(0, enN)}</div>
      <div style={{ position: "absolute", left: 110, top: 600, ...K, fontSize: 56, color: ink }}>{sub.slice(0, subN)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", ...K, fontSize: Math.min(220, 900 / (mainChars.length * 0.95)), color: ink, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        {mainChars.map((ch, i) => { const a = 0.55 + i * 0.09; const p = ease(f, at + a, 0.2); return <span key={i} style={{ display: "inline-block", opacity: t >= a ? 0.4 + p * 0.6 : 0, transform: `translateY(${(1 - p) * 30}px)` }}>{ch === " " ? " " : ch}</span>; })}
      </div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 1180, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: ink, opacity: 0.55 }}><span>PLATE 0{Math.round(at) % 9}</span><span>RETIREMENT / SIM</span></div>
    </div>
  </div>;
};
// メーターのように回る数字
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string }> = ({ value, fs, color, unit = "万円" }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  let place = [...s].filter((d) => d !== ",").length - 1;
  return <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1 }}>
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
// 外形→中身のタグ
const Tag: React.FC<{ x: number; y: number; at: number; children: string; solid?: boolean; fs?: number; c?: string; center?: boolean }> = ({ x, y, at, children, solid = true, fs = 30, c, center }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  const fill = ease(f, at + 0.18, 0.2);
  const pop = spring({ frame: f - F(at), fps: 30, config: { damping: 12, stiffness: 200 } });
  const col = c ?? th.acc;
  return <div style={{ position: "absolute", left: x, top: y, transform: `${center ? "translateX(-50%) " : ""}scale(${0.7 + 0.3 * pop})`, transformOrigin: "50% 50%", padding: "6px 16px", borderRadius: 10, border: `3px ${fill < 0.5 ? "dashed" : "solid"} ${col}`, background: solid ? `${col}${Math.round(fill * 255).toString(16).padStart(2, "0")}` : "transparent", color: solid && fill > 0.5 ? (c ? "#fff" : th.accInk) : col, ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: th.glow && fill > 0.5 ? `0 0 16px ${col}88` : undefined }}>{children}</div>;
};

// ── グラフ ──
const GX0 = 170, GX1 = 920, GY0 = 1150, GY1 = 640;
const gx = (a: number) => GX0 + ((a - 65) / 20) * (GX1 - GX0);
const gy = (v: number) => GY0 - (v / 2000) * (GY0 - GY1);
const Axes: React.FC<{ at: number }> = ({ at }) => {
  const th = useTh();
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {[500, 1000, 1500, 2000].map((v, i) => <Draw key={v} d={`M${GX0} ${gy(v)} L${GX1} ${gy(v)}`} at={at + 0.1 + i * 0.05} dur={0.5} c={th.faint} w={2} />)}
    <Draw d={`M${GX0} ${GY1 - 20} L${GX0} ${GY0} L${GX1 + 10} ${GY0}`} at={at} dur={0.6} c={th.sub} w={3} />
    {[0, 500, 1000, 1500, 2000].map((v) => <AxisText key={v} x={GX0 - 16} y={gy(v) + 8} at={at + 0.3} anchor="end">{String(v)}</AxisText>)}
    {[65, 70, 75, 80, 85].map((a, i) => <AxisText key={a} x={gx(a)} y={GY0 + 42} at={at + 0.3 + i * 0.05} anchor="middle" big>{`${a}歳`}</AxisText>)}
  </svg>;
};
const AxisText: React.FC<{ x: number; y: number; at: number; anchor: "end" | "middle"; children: string; big?: boolean }> = ({ x, y, at, anchor, children, big }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={big ? 28 : 22} fontWeight={big ? 900 : 700} fill={big ? th.ink : th.sub} fontFamily={big ? FONT : MONO} opacity={ease(f, at, 0.3)}>{children}</text>;
};
const Series: React.FC<{ arr: number[]; upto: number; c: string; base?: number; id: string; fill?: boolean }> = ({ arr, upto, c, base = 0, id, fill = true }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (upto <= 65.01) return null;
  const pts: [number, number][] = [];
  for (let a = 65; a < upto; a += 0.25) pts.push([gx(a), gy(at20(arr, a) + base)]);
  const hx = gx(upto), hy = gy(at20(arr, upto) + base);
  pts.push([hx, hy]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><linearGradient id={`gr${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={th.glow ? 0.3 : 0.22} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient></defs>
    {fill ? <path d={`${d} L${hx},${gy(base)} L${gx(65)},${gy(base)} Z`} fill={`url(#gr${id})`} /> : null}
    {th.glow ? <path d={d} fill="none" stroke={c} strokeWidth={16} strokeOpacity={0.15} strokeLinecap="round" strokeLinejoin="round" /> : null}
    <path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={hx} cy={hy} r={26 + Math.sin(f / 4) * 4} fill={c} opacity={0.18} />
    <circle cx={hx} cy={hy} r={9} fill="#fff" stroke={c} strokeWidth={5} />
  </svg>;
};
const Pt: React.FC<{ age: number; v: number; at: number; text: string; c?: string; dx?: number; dy?: number }> = ({ age, v, at, text, c, dx = 0, dy = -80 }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  const col = c ?? th.acc;
  const p = spring({ frame: f - F(at), fps: 30, config: { damping: 12, stiffness: 180 } });
  return <>
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><Draw d={`M${gx(age)} ${gy(v) - 14} L${gx(age) + dx} ${gy(v) + dy + 40}`} at={at} dur={0.25} c={col} w={2} /></svg>
    <div style={{ position: "absolute", left: gx(age) + dx - 150, top: gy(v) + dy - 10, width: 300, textAlign: "center", transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2) }}>
      <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 10, background: th.card, border: `3px solid ${col}`, ...K, fontSize: 36, color: col, whiteSpace: "nowrap", boxShadow: th.glow ? `0 0 16px ${col}66` : "0 8px 18px rgba(0,0,0,0.08)" }}>{text}</span>
    </div>
  </>;
};

// ── 背景（止まらないための粒） ──
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, ${th.bg}, ${th.bg2})` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${th.grid} 1px, transparent 1px), linear-gradient(90deg, ${th.grid} 1px, transparent 1px)`, backgroundSize: "54px 54px" }} />
    {th.glow ? <div style={{ position: "absolute", left: 600 + Math.sin(f / 90) * 120, top: 300 + Math.cos(f / 110) * 80, width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, ${th.acc}18, transparent 65%)` }} /> : null}
    {Array.from({ length: 14 }).map((_, i) => { const x = 90 + rnd(i) * 900, y = 180 + rnd(i + 20) * 1150; const tw = 0.3 + 0.7 * Math.abs(Math.sin(f / (20 + rnd(i + 5) * 30) + i)); return <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f / 60 + i) * 10, width: 4, height: 4, borderRadius: "50%", background: th.glow ? th.acc : th.line, opacity: tw * (th.glow ? 0.6 : 0.22), boxShadow: th.glow ? `0 0 8px ${th.acc}` : undefined }} />; })}
    {th.name === "paper" ? <div style={{ position: "absolute", inset: 0, opacity: 0.5, backgroundImage: "radial-gradient(rgba(0,0,0,0.025) 1px, transparent 1px)", backgroundSize: "5px 5px" }} /> : null}
  </AbsoluteFill>;
};

// ════════ 場面 ════════
// はじめに
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  const cnt = interpolate(f - F(0.6), [0, 60], [0, 2000], { ...clamp, easing: Easing.out(Easing.quad) });
  const split = ease(f, T("o2") + 0.4, 0.6, INOUT);
  const shrink = ease(f, T("o3") - 0.2, 0.5, INOUT); // 場所を空ける
  return <Win a={0} b={T("a1") - 0.25}>
    <Hud x={120} y={180} at={0.2}>FIG.00 — RETIREMENT / 2,000</Hud>
    <Hud x={960} y={180} at={0.4} right>SIM 65→85</Hud>
    {/* 封筒の退職金 → 2つに分かれる */}
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-shrink * 150}px) scale(${1 - shrink * 0.12})`, transformOrigin: "50% 30%" }}>
      <Icon k="envelope" x={540} y={470} s={200} at={0.15} badge hud="SEVERANCE PAY" />
      <Abs x={0} y={640} style={{ width: 1080, textAlign: "center", opacity: ease(f, 0.6, 0.3) }}><Odo value={cnt} fs={96} color={th.acc} /></Abs>
      {t >= T("o2") + 0.3 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}>
        <Draw d="M540 760 C540 830 300 820 300 900" at={T("o2") + 0.3} dur={0.5} c={th.sub} w={3} />
        <Draw d="M540 760 C540 830 780 820 780 900" at={T("o2") + 0.35} dur={0.5} c={th.acc} w={3} glow />
      </svg> : null}
      {t >= T("o2") + 0.4 ? <>
        <Icon k="person" x={300 - split * 0} y={990} s={150} at={T("o2") + 0.6} c={th.sub} label="Aさん" />
        <Icon k="person" x={780} y={990} s={150} at={T("o2") + 0.75} c={th.acc} label="Bさん" />
      </> : null}
    </div>
    {/* 2人とも65歳 ＝ 毎年100万円 */}
    {t >= T("o3") ? <>
      <Tag x={300} y={1050} at={T("o3") + 0.1} center>65歳</Tag>
      <Tag x={780} y={1050} at={T("o3") + 0.25} center>65歳</Tag>
    </> : null}
    {t >= T("o4") ? <>
      <Tag x={300} y={1120} at={T("o4") + 0.4} center solid={false} c={th.sub} fs={28}>年金とは別に −100万/年</Tag>
      <Tag x={780} y={1120} at={T("o4") + 0.55} center solid={false} fs={28}>年金とは別に −100万/年</Tag>
      <Brackets x={120} y={150} w={840} h={1120} at={T("o4") + 0.6} />
    </> : null}
    <Pulse x={540} y={470 - 0} from={0.9} until={T("o3")} r={190} period={0.7} />
    {[300, 780].map((x, i) => <Pulse key={i} x={x} y={890} from={T("o3") - 0.2} until={T("a1") - 0.5} r={130} period={0.8} c={i ? th.acc : th.sub} />)}
    {t >= T("o4") + 0.6 ? [300, 780].map((x, i) => { const p = interpolate(t, [T("o4") + 0.7, T("a1") - 0.4], [0, 1], clamp); return <div key={i} style={{ position: "absolute", left: x - 150, top: 1190, width: 300, opacity: ease(f, T("o4") + 0.6, 0.3) }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: th.sub }}><span>65</span><span>{Math.round(65 + p * 20)}</span><span>85</span></div>
      <div style={{ height: 22, borderRadius: 11, background: th.faint, overflow: "hidden" }}><div style={{ width: `${p * 100}%`, height: "100%", background: i ? th.acc : th.sub }} /></div>
    </div>; }) : null}
    {[300, 780].map((x, i) => <FlowLoop key={i} d={`M${x} 1150 L${x} 1240`} from={T("o4") + 0.8 + i * 0.25} until={T("a1") - 0.5} period={0.5} dur={0.45} r={9} c={i ? th.acc : th.sub} />)}
    <Note at={T("o4") + 1.0} />
  </Win>;
};
const Note: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const th = useTh();
  if (tt(f) < at) return null;
  return <div style={{ position: "absolute", left: 120, right: 120, top: 1262, textAlign: "center", ...K, fontSize: 30, lineHeight: 1.3, color: th.ink, opacity: ease(f, at, 0.4), background: th.bg2, border: `2px dashed ${th.sub}`, borderRadius: 12, padding: "6px 10px" }}>※イメージ：預金0.4%・米国債5%で計算<br />税金・為替は考えていません</div>;
};

// 01 Aさん
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  const s0 = T("a1"), s1 = T("b1") - 0.3;
  const upto = interpolate(t, [T("a3"), T("a4") + 0.3, T("a5") + 0.3], [65, 75, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const toChart = ease(f, T("a3") - 0.4, 0.5, INOUT); // 銀行が縮んで右上へ＝場所を空ける
  const shake = (() => { const d = t - (T("a8") + 0.1); return d > 0 && d < 0.5 ? Math.sin(d * 70) * 12 * (1 - d / 0.5) : 0; })();
  return <Win a={s0} b={s1}>
    <Chapter no="01" title="Aさん：全部 預金" at={s0} until={s1} hud="CASE A — DEPOSIT ONLY" />
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
      {/* 銀行と預金 */}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${toChart * 330}px, ${-toChart * 260}px) scale(${1 - toChart * 0.55})`, transformOrigin: "50% 50%", opacity: 1 - ease(f, T("a9") - 0.3, 0.3) }}>
        <Icon k="bank" x={540} y={620} s={260} at={s0 + 0.9} c={th.sub} hud="BANK DEPOSIT" />
        <Abs x={0} y={800} style={{ width: 1080, textAlign: "center", opacity: ease(f, s0 + 1.2, 0.3) * (1 - toChart) }}><Odo value={2000} fs={84} color={th.ink} /></Abs>
        {t >= T("a2") ? <Tag x={540} y={930} at={T("a2") + 0.1} center c={th.neg} solid={false} fs={34}>利息 ほぼゼロ（0.4%）</Tag> : null}
        {t >= T("a2") + 0.3 ? <div style={{ position: "absolute", left: 290, top: 1010, width: 500, opacity: ease(f, T("a2") + 0.3, 0.3) * (1 - toChart) }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: th.sub }}><span>RATE {(interpolate(t, [T("a2") + 0.4, T("a2") + 1.2], [0, 0.4], clamp)).toFixed(1)}%</span><span>5.0%</span></div>
          <div style={{ height: 14, borderRadius: 7, border: `2px solid ${th.faint}`, overflow: "hidden" }}><div style={{ width: `${interpolate(t, [T("a2") + 0.4, T("a2") + 1.2], [0, 8], clamp)}%`, height: "100%", background: th.sub }} /></div>
        </div> : null}
        <Pulse x={540} y={620} from={s0 + 1.5} until={T("a3") - 0.4} r={230} period={0.8} c={th.sub} />
        <FlowLoop d="M540 380 L540 560" from={s0 + 1.2} until={T("a3") - 0.5} period={0.3} dur={0.35} r={11} c={th.sub} />
      </div>
      {t >= T("a3") - 0.4 ? <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + ease(f, T("a9") - 0.2, T("b1") - T("a9"), INOUT) * 0.04})`, transformOrigin: "540px 900px" }}>
        {t >= T("a7") && t < T("a9") ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M${gx(65)} ${gy(SA[0])} ${Array.from({ length: 21 }).map((_, i) => `L${gx(65 + i)} ${gy(SA[i])}`).join(" ")} L${gx(85)} ${GY0} L${gx(65)} ${GY0} Z`} fill={th.ink} opacity={0.05 + 0.12 * Math.abs(Math.sin((t - T("a7")) * 5))} /></svg> : null}
        <Axes at={T("a3") - 0.3} />
        <Series id="a" arr={SA} upto={upto} c={t >= T("a7") ? th.ink : th.sub} />
        {[67, 69, 71, 73, 75, 77, 79, 81, 83].map((a, i) => { const at = interpolate(a, [65, 75, 85], [T("a3"), T("a4") + 0.3, T("a5") + 0.3]); return <Travel key={i} at={at} d={`M${gx(a)} ${gy(at20(SA, a))} L${gx(a) + 6} ${gy(at20(SA, a)) + 90}`} dur={0.45} c={th.sub} r={7} label={i % 3 === 0 ? "−100万" : undefined} ly={150} />; })}
        <Pulse x={gx(upto)} y={gy(at20(SA, upto))} from={T("a3")} until={T("a9")} r={70} period={0.8} c={t >= T("a7") ? th.ink : th.sub} />
        <Pt age={75} v={SA[10]} at={T("a4") + 0.3} text="約1,060万" c={th.ink} dy={-110} />
        <Pt age={85} v={SA[20]} at={T("a5") + 0.3} text="約90万" c={th.ink} dx={-90} dy={-120} />
        {t >= T("a6") && t < T("a8") ? <div style={{ position: "absolute", left: 580, top: 405, width: 150, height: 150, opacity: ease(f, T("a6"), 0.3) }}><div style={{ width: 150, height: 150, transform: `scaleX(${Math.cos((t - T("a6")) * 4)})`, borderRadius: "50%", border: `6px solid ${th.sub}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: th.ink, boxSizing: "border-box" }}>90万</div></div> : null}
        {/* 残高の大きな数字 */}
        {t < T("a6") ? <Abs x={120} y={420}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>BALANCE @ {Math.floor(upto)}</div><Odo value={at20(SA, upto)} fs={76} color={th.ink} /></Abs> : null}
        {t >= T("a6") && t < T("a9") ? <Abs x={120} y={420}><div style={{ opacity: ease(f, T("a6"), 0.3) }}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>INTEREST / 20Y</div><div style={{ ...K, fontSize: 60, color: th.ink }}>約90万円 <span style={{ fontSize: 30, color: th.sub }}>だけ</span></div></div></Abs> : null}
        {/* 底：×を描く */}
        {t >= T("a8") + 0.1 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <Draw d={`M${gx(85) - 30} ${GY0 - 30} L${gx(85) + 30} ${GY0 + 30}`} at={T("a8") + 0.1} dur={0.15} c={th.ink} w={7} />
          <Draw d={`M${gx(85) + 30} ${GY0 - 30} L${gx(85) - 30} ${GY0 + 30}`} at={T("a8") + 0.22} dur={0.15} c={th.ink} w={7} />
        </svg> : null}
        {/* あと何年 → 線で消す */}
        {t >= T("a9") ? <Abs x={120} y={400}><div style={{ position: "relative", display: "inline-block", ...K, fontSize: 44, color: th.sub, opacity: ease(f, T("a9"), 0.3) }}>あと何年 生きられるか
          {t >= T("a10") ? <div style={{ position: "absolute", left: 0, top: "50%", height: 6, width: `${ease(f, T("a10"), 0.3) * 100}%`, background: th.ink }} /> : null}
        </div>{t >= T("a10") + 0.2 ? <div style={{ ...K, fontSize: 58, color: th.ink, marginTop: 6, opacity: ease(f, T("a10") + 0.2, 0.3), transform: `translateY(${(1 - ease(f, T("a10") + 0.2, 0.3)) * 20}px)` }}>あと何年 お金が持つか</div> : null}</Abs> : null}
      </div> : null}
    </div>
    {t >= T("a9") ? <Spin x={860} y={470} s={150} at={T("a9") + 0.1} /> : null}
    <Plate at={T("a8") - 0.05} dur={1.3} en="WARNING — BALANCE 0" sub="85歳の翌年" main="底をつく" dark />
  </Win>;
};

// 02 Bさん（しくみ・旅行）
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  const s0 = T("b1"), s1 = T("b9") - 0.3;
  const trip = ease(f, T("b6") - 0.3, 0.5, INOUT); // 上の図が縮んで上へ＝旅行の場所を空ける
  const bondX = 760, depX = 320, rowY = 560, walX = 540, walY = 900;
  return <Win a={s0} b={s1}>
    <Chapter no="02" title="Bさん：半分を 米国債" at={s0} until={s1} hud="CASE B — HALF IN US BONDS" />
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-trip * 120}px) scale(${1 - trip * 0.15})`, transformOrigin: "50% 30%", opacity: 1 - trip, filter: trip > 0.05 ? `blur(${trip * 10}px)` : undefined }}>
      <Icon k="bank" x={depX} y={rowY} s={190} at={s0 + 0.9} c={th.sub} label="預金 1,000万" hud="DEPOSIT 0.4%" />
      <Icon k="bond" x={bondX} y={rowY} s={190} at={s0 + 1.15} c={th.acc} label="米国債 1,000万" hud="US BOND 5% / 20Y" badge bob={6} />
      <Pulse x={bondX} y={rowY} from={s0 + 1.8} until={T("b6") - 0.4} r={170} period={1.0} />
      {t >= T("b2") ? <><Tag x={bondX - 100} y={rowY + 175} at={T("b2") + 0.6} fs={28}>年5%</Tag><Tag x={bondX + 5} y={rowY + 175} at={T("b2") + 0.85} fs={28} solid={false}>20年満期</Tag></> : null}
      {t >= T("b3") ? <>
        <Icon k="wallet" x={walX} y={walY} s={150} at={T("b3")} c={th.line} label="使うお金" />
        <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><Draw d={`M${bondX} ${rowY + 120} C${bondX} ${walY - 40} ${walX + 140} ${walY - 20} ${walX + 85} ${walY - 20}`} at={T("b3") + 0.1} dur={0.5} c={th.acc} w={3} glow /></svg>
        <FlowLoop d={`M${bondX} ${rowY + 120} C${bondX} ${walY - 40} ${walX + 140} ${walY - 20} ${walX + 85} ${walY - 20}`} from={T("b3") + 0.5} until={T("b6") - 0.4} period={0.65} dur={0.55} label="+50万" />
      </> : null}
      {t >= T("b4") ? <Abs x={160} y={1060} style={{ width: 760, opacity: 1 - trip }}>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub, marginBottom: 8 }}>SPEND / YEAR = 100</div>
        <div style={{ display: "flex", height: 70, borderRadius: 12, overflow: "hidden", border: `3px solid ${th.line}` }}>
          <div style={{ width: `${50 * ease(f, T("b4") + 0.2, 0.5)}%`, background: th.acc, color: th.accInk, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 32, whiteSpace: "nowrap", overflow: "hidden", boxShadow: th.glow ? `0 0 20px ${th.acc}88` : undefined }}>利息 50万</div>
          <div style={{ width: `${50 * ease(f, T("b5"), 0.5)}%`, background: th.faint, color: th.ink, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 32, whiteSpace: "nowrap", overflow: "hidden" }}>預金 50万</div>
        </div>
      </Abs> : null}
    </div>
    {/* 旅行：コインが落ちるたびにアイコンが描かれる */}
    {t >= T("b6") - 0.3 ? ([["onsen", "夫婦で温泉", T("b6"), 260], ["friends", "友達と旅行", T("b7"), 540], ["family", "家族旅行", T("b8"), 820]] as [IconKind, string, number, number][]).map(([k, l, at, x], i) => <React.Fragment key={i}>
      <Travel at={at - 0.45} d={`M540 610 Q${(540 + x) / 2} 640 ${x} 860`} dur={0.45} r={9} />
      <Icon k={k} x={x} y={950} s={170} at={at} c={th.acc} label={l} />
    </React.Fragment>) : null}
    {t >= T("b6") - 0.3 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><Draw d="M180 1110 C330 1180 450 1050 540 1110 C630 1170 750 1050 900 1110" at={T("b6") + 0.2} dur={1.2} c={th.faint} w={3} /></svg> : null}
    <FlowLoop d="M180 1110 C330 1180 450 1050 540 1110 C630 1170 750 1050 900 1110" from={T("b6") + 0.8} until={T("b9") - 0.3} period={0.9} dur={1.3} r={10} />
    {t >= T("b6") - 0.3 ? <Abs x={120} y={1200} style={{ width: 840, textAlign: "center" }}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub, opacity: ease(f, T("b6") + 0.5) }}>HALF OF EVERY TRIP = INTEREST</div></Abs> : null}
  </Win>;
};

// 02 Bさんの20年（グラフ）
const SceneG: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  const s0 = T("b9"), s1 = T("c1") - 0.3;
  const t0 = s0 + 0.5, t1 = T("b10") + 0.1;
  const upto = interpolate(t, [t0, t1], [65, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const sum = interpolate(t, [t0, t1], [0, 1000], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const mature = t >= T("b11") + 0.8;
  const pulse = mature ? 0.5 + Math.sin(f / 4) * 0.5 : 0;
  const lift = ease(f, T("b13") - 0.3, 0.5, INOUT); // グラフが縮んで下へ＝家族の場所を空ける
  return <Win a={s0} b={s1}>
    <div style={{ position: "absolute", left: 120, top: 214, ...K, fontSize: 42, color: th.ink, opacity: ease(f, s0, 0.3) }}><span style={{ color: th.acc, fontSize: 64 }}>02</span><span style={{ fontSize: 26, color: th.sub, margin: "0 18px 0 6px" }}>/03</span>Bさんの20年</div>
    <div style={{ position: "absolute", left: 120, top: 284, height: 3, width: 840, background: th.faint }} />
    <Abs x={600} y={330}><div style={{ textAlign: "right", width: 360, opacity: ease(f, s0 + 0.2, 0.3) }}><div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>INTEREST TOTAL</div><Odo value={sum} fs={70} color={th.acc} /></div></Abs>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${(1 - lift * 0.3) * (1 + ease(f, T("b10") - 0.1, 1.0, INOUT) * 0.12 * (1 - lift))})`, transformOrigin: lift > 0 ? "50% 61%" : `${gx(85)}px ${gy(1000)}px` }}>
      <Axes at={s0 + 0.1} />
      {/* 米国債の帯 */}
      {upto > 65.01 ? <div style={{ position: "absolute", left: gx(65), top: gy(1000), width: gx(upto) - gx(65), height: gy(0) - gy(1000), background: `repeating-linear-gradient(135deg, ${th.acc}${th.glow ? "40" : "30"} 0 14px, ${th.acc}${th.glow ? "22" : "18"} 14px 28px)`, borderTop: `4px solid ${th.acc}`, boxShadow: mature ? `0 0 ${20 + pulse * 40}px ${th.acc}aa` : undefined, display: "flex", alignItems: "center", paddingLeft: 26, overflow: "hidden" }}>
        {upto > 71 ? <span style={{ ...K, fontSize: 34, color: th.ink, whiteSpace: "nowrap" }}>米国債 1,000万円 <span style={{ fontFamily: MONO, fontSize: 16, color: th.sub, letterSpacing: 2 }}>KEEPS 20Y</span></span> : null}
      </div> : null}
      <Series id="g" arr={SB} upto={upto} c={th.line} base={1000} />
      {/* 毎年、帯から光が線へ */}
      {Array.from({ length: 10 }).map((_, i) => { const a = 66 + i * 2; const at = interpolate(a, [65, 85], [t0, t1]); return <Travel key={i} at={at} d={`M${gx(a)} ${gy(1000) + 10} Q${gx(a) + 20} ${gy(1000) - 60} ${gx(a + 0.5)} ${gy(at20(SB, a + 0.5) + 1000)}`} dur={0.4} r={8} label={i === 0 ? "+50万" : undefined} />; })}
      {mature ? <Tag x={gx(85) - 300} y={gy(500)} at={T("b11") + 0.8} fs={32}>満期で 1,000万 戻る</Tag> : null}
      <Pulse x={gx(upto)} y={gy(at20(SB, upto) + 1000)} from={t0} until={T("b13")} r={70} period={0.8} />
      <Pt age={85} v={SB[20] + 1000} at={T("b12")} text="約1,040万" dx={-110} dy={-130} />
    </div>
    {/* 為替の注意（大きく） */}
    {t >= T("b11") + 0.3 && t < T("b13") - 0.2 ? <Abs x={120} y={470}><div style={{ width: 840, padding: "14px 22px", borderRadius: 14, border: `3px solid ${th.ink}`, background: th.card, opacity: ease(f, T("b11") + 0.3, 0.3) }}>
      <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: th.sub }}>NOTE — USD</div>
      <div style={{ ...K, fontSize: 34, color: th.ink }}>⚠ 米国債はドルで受け取ります</div>
      <div style={{ ...K, fontSize: 28, color: th.ink, opacity: 0.85 }}>円に戻すと、為替で増えたり減ったりします</div>
    </div></Abs> : null}
    {/* 家族 */}
    {t >= T("b13") - 0.2 ? <>
      <Icon k="heart" x={330} y={520} s={170} at={T("b13")} c={th.acc} label="妻に残せる" bob={8} />
      <Icon k="envelope" x={750} y={520} s={170} at={T("b14")} c={th.acc} label="孫にお年玉" />
      <Pulse x={330} y={520} from={T("b13") + 0.6} until={s1} r={130} period={0.9} />
      <FlowLoop d={`M${gx(85)} ${gy(1000) - 40} C900 700 800 650 750 600`} from={T("b14") + 0.6} until={s1 - 0.3} period={0.6} dur={0.6} />
      {t >= T("b15") ? <Tag x={540} y={735} at={T("b15")} center fs={40}>余裕がある</Tag> : null}
    </> : null}
  </Win>;
};

// 03 くらべる
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const th = useTh();
  const t = tt(f);
  const s0 = T("c1"), s1 = END;
  const c0 = s0 + 1.0, c1 = T("c2") - 0.1;
  const cu = interpolate(t, [c0, c1], [65, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const last = ease(f, T("c3") - 0.3, 0.5, INOUT); // グラフが縮んで上へ＝まとめの場所を空ける
  const gapP = ease(f, T("c2"), 0.4);
  return <Win a={s0} b={s1}>
    <Chapter no="03" title="2人を くらべる" at={s0} until={s1} hud="A vs B — 20 YEARS" />
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-last * 150}px) scale(${1 - last * 0.42})`, transformOrigin: "50% 30%", opacity: 1 - last * 0.15 }}>
      <Axes at={s0 + 0.6} />
      <Series id="ca" arr={SA} upto={cu} c={th.sub} />
      <Series id="cb" arr={SB} upto={cu} c={th.acc} base={1000} />
      {[66, 68, 70, 72, 74, 76, 78, 80, 82, 84].map((a, i) => { const at = interpolate(a, [65, 85], [c0, c1]); return <Travel key={i} at={at} d={`M${gx(a)} ${gy(at20(SB, a) + 1000) - 160} L${gx(a)} ${gy(at20(SB, a) + 1000)}`} dur={0.3} r={8} />; })}
      {cu > 84.9 ? <>
        <Pt age={85} v={SA[20]} at={T("c2") - 0.2} text="A 約90万" c={th.sub} dx={-120} dy={-110} />
        <Pt age={85} v={SB[20] + 1000} at={T("c2") - 0.2} text="B 約1,040万" dx={-130} dy={-120} />
      </> : null}
      {t >= T("c2") ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <Draw d={`M${GX1 + 40} ${gy(SB[20] + 1000)} L${GX1 + 40} ${gy(SA[20])}`} at={T("c2")} dur={0.4} c={th.acc} w={6} glow />
        <Draw d={`M${GX1 + 26} ${gy(SB[20] + 1000)} L${GX1 + 54} ${gy(SB[20] + 1000)} M${GX1 + 26} ${gy(SA[20])} L${GX1 + 54} ${gy(SA[20])}`} at={T("c2") + 0.3} dur={0.2} c={th.acc} w={6} />
      </svg> : null}
      {t >= T("c2") ? <div style={{ position: "absolute", left: gx(65), top: gy(SB[20] + 1000), width: gx(85) - gx(65), height: gy(SA[20]) - gy(SB[20] + 1000), background: `linear-gradient(90deg, transparent, ${th.acc}${th.glow ? "33" : "22"})`, opacity: gapP }} /> : null}
    </div>
    <Plate at={T("c2") + 0.5} dur={1.4} en="RESULT — AGE 85" sub="残ったお金の差" main="約960万円" />
    {/* 減っていくお金 vs 入ってくるお金 */}
    {t >= T("c3") - 0.1 ? <>
      <Icon k="down" x={330} y={930} s={190} at={T("c3")} c={th.sub} label="減っていくお金" hud="DRAWDOWN" bob={14} />
      <Icon k="flow" x={750} y={930} s={190} at={T("c4")} c={th.acc} label="入ってくるお金" hud="INCOME" badge bob={8} />
      <FlowLoop d="M750 760 C760 820 740 860 750 900" from={T("c4") + 0.5} until={END} period={0.45} dur={0.45} r={8} />
      <FlowLoop d="M330 860 L330 1010" from={T("c3") + 0.5} until={END} period={0.6} dur={0.6} r={7} c={th.sub} />
      {t >= T("c5") ? <div style={{ position: "absolute", left: 160, width: 760, top: 810 + ((t - T("c5")) * 220) % 380, height: 3, background: `linear-gradient(90deg, transparent, ${th.acc}, transparent)`, opacity: 0.6 }} /> : null}
      {t >= T("c5") ? <Brackets x={140} y={800} w={800} h={400} at={T("c5")} c={th.acc} /> : null}
    </> : null}
  </Win>;
};

const Scenes: React.FC = () => <><Intro /><SceneA /><SceneB /><SceneG /><SceneC /></>;
export const RETIRE_BARA_FRAMES = F(END + 0.4);
const RetireBaraBase: React.FC<{ theme: BaraTheme; voice?: boolean }> = ({ theme, voice }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 70) * 2;
  return <ThemeCtx.Provider value={theme}>
    <AbsoluteFill style={{ fontFamily: FONT, overflow: "hidden", background: theme.bg }}>
      {voice ? <Audio src={staticFile("retire-narration.wav")} /> : null}
      <Bg />
      <AbsoluteFill style={{ transform: `translateY(${sway}px) scale(${1 + Math.sin(f / 200) * 0.004})` }}><Scenes /></AbsoluteFill>
      {tt(f) >= T("a1") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1272, textAlign: "center" }}><span style={{ display: "inline-block", ...K, fontSize: 30, color: theme.ink, background: theme.bg2, borderRadius: 10, padding: "2px 16px" }}>※イメージ（預金0.4%・米国債5%・税金と為替は考えない）</span></div> : null}
      <KeyWord />
    </AbsoluteFill>
  </ThemeCtx.Provider>;
};
export const RetireBaraPaper: React.FC = () => <RetireBaraBase theme={BARA_THEMES.paper} />;
export const RetireBaraNeon: React.FC = () => <RetireBaraBase theme={BARA_THEMES.neon} />;
export const RetireBaraGreen: React.FC = () => <RetireBaraBase theme={BARA_THEMES.green} />;
export const RetireBaraVoice: React.FC = () => <RetireBaraBase theme={BARA_THEMES.neon} voice />;
