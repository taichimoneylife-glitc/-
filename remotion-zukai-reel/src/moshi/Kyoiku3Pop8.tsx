// 教育資金 v13（12/26）：Pop7 の冒頭を「500万円が旅をする」＋「子どもが12年で育つ」に作り直した版。設計＝assets/moshi/kyoiku3_intro_v13_design.md
import { FONT_SERIF, FONT } from "../components/font";
import { Paper } from "./reelKit";
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { GEN_AVAILABLE } from "../genManifest";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { SfxTrack } from "../components/sfx";
import { K, clamp, INK, GOLD, GOLDD, Burst, Coin, DEP, GRN as GRN0 } from "./reelKit";
import { Kyoiku3Reel, K3_END, K3_CUES, VOICE_V1, VOICE_V2 } from "./Kyoiku3Reel";
// 12/26 声をたいちさんの声（v2）に替えた：この絵の時刻は前の声（v1）のまま書いてあるので、行の始まりどうしを結んで時刻を読み替える
const TP = Object.keys(VOICE_V1).map((k) => [VOICE_V1[k], VOICE_V2[k]] as [number, number]).sort((a, b) => a[0] - b[0]);
const lin = (x: number, P: [number, number][], i: 0 | 1) => { const j = 1 - i; for (let k = 1; k < P.length; k++) if (x <= P[k][i]) { const [a, b] = [P[k - 1], P[k]]; return a[j] + (b[j] - a[j]) * ((x - a[i]) / Math.max(1e-6, b[i] - a[i])); } const [a, b] = [P[P.length - 2], P[P.length - 1]]; return b[j] + (x - b[i]) * ((b[j] - a[j]) / (b[i] - a[i])); };
const n2o = (t: number) => (t <= 0 ? t : lin(t, TP, 1));
const o2n = (t: number) => (t <= 0 ? t : lin(t, TP, 0));

// ════════════════════════════════════════════════════════════════════
//  教育資金3人「たいち型」v4（全編） 12/25：冒頭13秒＝お金が動く場面（動く柄の背景・黄と緑）→ 13.4秒から図解（v7のリアルタイムグラフ）をボードにのせて最後まで。図解チェックリスト8項目で直し
//  ・背景＝「たいちの お金の街」：1本の通りを左から右へ旅していく。空の色が場面ごとに変わり、
//    太陽はコイン。家→銀行→株のビル→米国債の館→大学 が通りに並び、場面が変わるたびにカメラが横へ流れる
//  ・お金が主役：コインが降って山になる／山が3つに分かれて滑る／1枚ずつ弧を描いて建物へ入る／山が真ん中から割れる
//  ・かわもと型の“型”（キャラが下に立つ・大きな絵1つ＋太字字幕）だけ借り、柄やハンコなどの見た目は使わない
// ════════════════════════════════════════════════════════════════════
export const K3POP8_END = K3_END;
export const K3POP8_FRAMES = Math.round(K3POP8_END * 30);

// 役割の色はグラフと同じ（A＝青・B＝緑・C＝オレンジ）＋赤だけ（チェックリスト⑧配色）
const YEL = "#FFD43B", BLU = DEP, GRN = GRN0, ORG = "#EF8A3C", RED = "#E8553B";
const HORIZON = 1150;

const ease = (x: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, x)));
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const sp = (t: number, at: number, d = 9, s = 180) => spring({ frame: Math.round((t - at) * 30), fps: 30, config: { damping: d, stiffness: s, mass: 0.8 } });
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Pic: React.FC<{ n: string; h: number; style?: React.CSSProperties }> = ({ n, h, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h, width: "auto", display: "block", ...style }} />
  : <div style={{ height: h, width: h, border: "4px dashed #fff", borderRadius: 20 }} />;

// ── 場面：空の色・カメラ位置（通りのどこを映すか）・ポーズ ──
type Sc = { at: number; sky: [string, string]; cam: number; pose: string };
const SC: Sc[] = [
  { at: 0.0, sky: ["#2B2F6B", "#7A5CC9"], cam: 420, pose: "taichi_full_present" },   // もしも：夜明け前
  { at: 0.78, sky: ["#2F7DE1", "#9AD3FF"], cam: 700, pose: "taichi_full_present" },  // 500万円：朝の青
  { at: 2.56, sky: ["#FF7FA8", "#FFD1DF"], cam: 1150, pose: "taichi_full_point_right" },
  { at: 4.44, sky: ["#43B86A", "#BDF0C9"], cam: 1600, pose: "taichi_full_stand" },
  { at: 5.40, sky: ["#7B5CF0", "#C9B8FF"], cam: 2050, pose: "taichi_full_point_right" },
  { at: 7.04, sky: ["#2E7BD6", "#A8D2FF"], cam: 2600, pose: "taichi_full_present" },  // A：銀行の前
  { at: 8.48, sky: ["#1E9C5A", "#A9EBC4"], cam: 3500, pose: "taichi_full_present" },  // B：株のビルの前
  { at: 9.98, sky: ["#F07A22", "#FFD2A8"], cam: 4400, pose: "taichi_full_point_right" }, // C：米国債の館の前
  { at: 11.66, sky: ["#F5B700", "#FFF0A8"], cam: 4400, pose: "taichi_full_stand" },
  // 13.38〜：図解ボードの後ろ（話の区切りごとに柄が変わる）
  ...[13.38, 20.14, 26.62, 34.9, 42.7, 54.1, 63.6, 78.32].map((at) => ({ at, sky: ["#000", "#000"] as [string, string], cam: 0, pose: "taichi_full_present" })),
];
const BOARD_AT = 13.38;
const PAN = 0.42;
const scIdx = (t: number) => { let i = 0; SC.forEach((s, j) => { if (t >= s.at) i = j; }); return i; };
const camAt = (t: number) => {
  const i = scIdx(t);
  const from = i > 0 ? SC[i - 1].cam : SC[0].cam;
  let x = from + (SC[i].cam - from) * ease((t - SC[i].at) / PAN);
  return x;
};
const skyAt = (t: number, k: 0 | 1) => {
  const i = scIdx(t);
  if (i === 0) return SC[0].sky[k];
  const p = ease((t - SC[i].at) / 0.3);
  return interpolateColors(p, [0, 1], [SC[i - 1].sky[k], SC[i].sky[k]]);
};

// ── 動く柄の背景（黄色と緑）──
type BgK = "solid" | "sun" | "dots" | "stripe" | "check" | "rings" | "wave" | "grid" | "coins";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "solid") return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 45%, ${c2} 0, ${c} 80%)` }} />;
  if (k === "sun") { const n = 20, rot = lt * 20; const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -500, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />; }
  if (k === "dots") { const o = (lt * 60) % 80; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 10px, transparent 11px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "stripe") { const o = (lt * 90) % 113; return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />; }
  if (k === "check") { const o = (lt * 70) % 120; return <div style={{ position: "absolute", inset: 0, backgroundColor: c, backgroundImage: `linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%), linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%)`, backgroundSize: "120px 120px", backgroundPosition: `${o}px ${o}px, ${o + 60}px ${o + 60}px` }} />; }
  if (k === "grid") { const o = (lt * 40) % 72; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `linear-gradient(${c2} 4px, transparent 4px), linear-gradient(90deg, ${c2} 4px, transparent 4px)`, backgroundSize: "72px 72px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "wave") return <div style={{ position: "absolute", inset: 0, background: c }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{Array.from({ length: 9 }).map((_, j) => { const y = 120 + j * 220, o = (lt * (70 + (j % 3) * 20) + j * 90) % 540;
      return <path key={j} d={`M ${-o - 540} ${y} ${Array.from({ length: 5 }).map(() => "q 135 -60 270 0 t 270 0").join(" ")}`} fill="none" stroke={c2} strokeWidth={44} strokeLinecap="round" />; })}</svg></div>;
  if (k === "coins") { // コインの形の模様が斜めに流れる（たいちさん用のオリジナル柄）
    const o = (lt * 70) % 150;
    return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>{Array.from({ length: 16 * 9 }).map((_, j) => { const r = Math.floor(j / 9), q = j % 9; const x = q * 150 - 150 + (r % 2) * 75 + o, y = r * 150 - 150 + o;
      return <div key={j} style={{ position: "absolute", left: x, top: y, width: 66, height: 66, borderRadius: "50%", border: `9px solid ${c2}`, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 14, top: 14, width: 20, height: 20, borderRadius: "50%", border: `6px solid ${c2}`, boxSizing: "border-box" }} /></div>; })}</div>; }
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>
    {Array.from({ length: 7 }).map((_, i) => { const r = ((lt * 260 + i * 220) % 1540); return <div key={i} style={{ position: "absolute", left: 540 - r, top: 700 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `60px solid ${c2}`, opacity: 0.6 }} />; })}
  </div>;
};
const BGS: { bg: [BgK, string, string]; wipe: "iris" | "slash" | "up" }[] = [
  { bg: ["sun", "#1E8C4E", "#2FA65A"], wipe: "iris" },      // もしも：深い緑の集中線
  { bg: ["coins", "#FFD43B", "#F2BC1B"], wipe: "slash" },   // 500万円：黄色にコイン柄
  { bg: ["stripe", "#2FA65A", "#45B866"], wipe: "up" },
  { bg: ["grid", "#FFE14D", "#F5C518"], wipe: "iris" },
  { bg: ["sun", "#8BCB3A", "#A3DA55"], wipe: "slash" },
  { bg: ["rings", "#22995A", "#3DB872"], wipe: "up" },
  { bg: ["dots", "#FFD43B", "#FFE98A"], wipe: "iris" },
  { bg: ["wave", "#B8E04A", "#CDEB72"], wipe: "slash" },
  { bg: ["sun", "#FFC20E", "#FFDD55"], wipe: "up" },
  // 図解の間は柄を止めて無地（黄と緑を交互に・12/25 たいちさん「1と2」）
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "up" },     // 13.4 増えていく
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "iris" },   // 20.1 暴落
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "slash" },  // 26.6 合格発表・学費
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "up" },     // 34.9 Bさん
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "iris" },   // 42.7 Cさん
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "slash" },  // 54.1 物価
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "up" },     // 63.6 まとめ
  { bg: ["solid", "#EDE6DA", "#F5F0E8"], wipe: "iris" },   // 78.3 しめ
];
const WIPE = 0.2;
const SceneBg: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const lt = t - SC[i].at, k = eo(lt / WIPE), w = BGS[i].wipe;
  const clip = i === 0 ? undefined : w === "iris" ? `circle(${k * 1500}px at 540px 700px)` : w === "slash" ? `polygon(0 0, ${k * 260}% 0, ${k * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - k) * 100}% 0 0 0 round 0)`;
  return <div style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={BGS[i].bg[0]} c={BGS[i].bg[1]} c2={BGS[i].bg[2]} lt={lt} /></div>;
};
const World: React.FC<{ t: number }> = ({ t }) => {
  const i = scIdx(t);
  if (t < BOARD_AT + 0.35) return null;
  return <>{i > 0 && t - SC[i].at < WIPE + 0.02 ? <SceneBg i={i - 1} t={t} /> : null}<SceneBg i={i} t={t} /></>;
};

// ── 字幕（太いフチ・*黄色*） ──
const Cap: React.FC<{ t: number; chunks: [string, number][]; fs?: number }> = ({ t, chunks, fs = 80 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top: 815, textAlign: "center", lineHeight: 1.22 }}>
    {chunks.map(([s, at], i) => {
      if (t < at) return null;
      const p = sp(t, at, 8, 260);
      return <span key={i} style={{ display: "inline-block", transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: "50% 80%" }}>
        {s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: j % 2 ? fs * 1.12 : fs, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `${Math.round(fs * 0.2)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.09}px 0 ${INK}` }}>{x}</span>)}
      </span>;
    })}
  </div>
);
const Chip: React.FC<{ c: string; fs?: number; children: React.ReactNode }> = ({ c, fs = 44, children }) => (
  <div style={{ ...K, fontSize: fs, color: "#fff", background: c, border: `6px solid ${INK}`, borderRadius: 999, padding: "4px 26px", whiteSpace: "nowrap", boxShadow: `0 7px 0 ${INK}` }}>{children}</div>
);
const At: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode }> = ({ x, y, s = 1, r = 0, o = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: o, whiteSpace: "nowrap" }}>{children}</div>
);
const pop = (t: number, at: number) => (t < at ? 0 : sp(t, at, 7, 220));
const Face: React.FC<{ n: string; s: number; c: string }> = ({ n, s, c }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: "#fff", border: `12px solid ${c}`, boxShadow: `0 10px 0 ${INK}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}><Pic n={n} h={s - 30} /></div>
);

// ── お金の動き ──
// コインの山（count 枚ぶん・ふくらんだ山の形に並べる）
const pilePos = (k: number, w: number) => { // k番目のコインの位置（下から積む）
  let row = 0, used = 0, n = Math.max(1, Math.round(w / 44));
  while (k >= used + n) { used += n; row++; n = Math.max(1, n - 1); }
  const col = k - used;
  return { x: (col - (n - 1) / 2) * 44 + (row % 2 ? 0 : 6), y: -row * 26 };
};
const Pile: React.FC<{ x: number; y: number; count: number; w?: number; s?: number; tint?: string }> = ({ x, y, count, w = 300, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}>
    {Array.from({ length: Math.max(0, Math.floor(count)) }).map((_, k) => { const p = pilePos(k, w); return <div key={k} style={{ position: "absolute", left: p.x - 30, top: p.y - 30, transform: "scaleY(0.62)" }}><Coin s={60} spin={0} /></div>; })}
  </div>
);
// 降ってきて山に積もるコイン
const Rain: React.FC<{ t: number; at: number; n: number; x: number; y: number; w?: number; dur?: number }> = ({ t, at, n, x, y, w = 300, dur = 0.9 }) => {
  const landed = Array.from({ length: n }).filter((_, k) => t >= at + (k / n) * dur + 0.28).length;
  return <>
    <Pile x={x} y={y} count={landed} w={w} />
    {Array.from({ length: n }).map((_, k) => {
      const t0 = at + (k / n) * dur, d = t - t0;
      if (d < 0 || d > 0.28) return null;
      const p = pilePos(k, w); const e = Easing.in(Easing.quad)(d / 0.28);
      return <div key={k} style={{ position: "absolute", left: x + p.x - 30 + (rnd(k) - 0.5) * 80 * (1 - e), top: y + p.y - 30 - 700 * (1 - e) }}><Coin s={60} spin={d * 30 + k} /></div>;
    })}
  </>;
};
// 弧を描いて飛ぶコインの列（a→b）
const Stream: React.FC<{ t: number; at: number; n: number; a: [number, number]; b: [number, number]; h?: number; gap?: number; s?: number }> = ({ t, at, n, a, b, h = 260, gap = 0.05, s = 54 }) => (
  <>{Array.from({ length: n }).map((_, k) => {
    const d = t - at - k * gap; if (d < 0 || d > 0.42) return null;
    const p = d / 0.42, e = eo(p);
    const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * p) * h;
    return <div key={k} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${1 - 0.35 * p})` }}><Coin s={s} spin={d * 28 + k} /></div>;
  })}</>
);
// 大きなアイコン（自作）：銀行・株のボード・米国債の証書
const BankIcon: React.FC<{ s?: number; glow?: number }> = ({ s = 1, glow = 0 }) => (
  <svg width={360 * s} height={320 * s} viewBox="0 0 360 320" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${30 * glow}px #fff6b0)` : undefined }}>
    <polygon points="20,90 180,10 340,90" fill="#DCE9F7" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={30} y={90} width={300} height={26} fill="#C9D9EC" stroke={INK} strokeWidth={8} />
    {[55, 125, 210, 280].map((cx) => <rect key={cx} x={cx} y={116} width={28} height={140} fill="#fff" stroke={INK} strokeWidth={7} />)}
    <rect x={20} y={256} width={320} height={40} rx={6} fill="#C9D9EC" stroke={INK} strokeWidth={9} />
    <rect x={140} y={60} width={80} height={14} rx={7} fill={INK} />
  </svg>
);
const ChartIcon: React.FC<{ t: number; at: number; s?: number; up?: number }> = ({ t, at, s = 1, up = 0 }) => {
  const k = eo((t - at) / 0.6);
  const pts = [[40, 230], [90, 190], [130, 205], [180, 150], [230, 165], [280, 100], [320, 70 - up]];
  const n = Math.max(2, Math.ceil(k * pts.length));
  return <svg width={360 * s} height={300 * s} viewBox="0 0 360 300" style={{ overflow: "visible" }}>
    <rect x={10} y={10} width={340} height={260} rx={22} fill="#123B2A" stroke={INK} strokeWidth={9} />
    {[80, 140, 200].map((y) => <line key={y} x1={30} y1={y} x2={330} y2={y} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />)}
    <polyline points={pts.slice(0, n).map((p) => p.join(",")).join(" ")} fill="none" stroke="#4CE08A" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={14} fill="#fff" stroke="#4CE08A" strokeWidth={6} />
    <rect x={150} y={270} width={60} height={26} fill="#5a6b62" stroke={INK} strokeWidth={7} />
  </svg>;
};
const BondIcon: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={340 * s} height={280 * s} viewBox="0 0 340 280" style={{ overflow: "visible" }}>
    <rect x={30} y={30} width={280} height={210} rx={16} fill="#FFFBEF" stroke={INK} strokeWidth={9} />
    <rect x={50} y={50} width={240} height={170} rx={10} fill="none" stroke={ORG} strokeWidth={6} strokeDasharray="14 8" />
    {[90, 120, 150].map((y, i) => <line key={y} x1={80} y1={y} x2={i === 2 ? 200 : 260} y2={y} stroke="#C9B79A" strokeWidth={10} strokeLinecap="round" />)}
    <circle cx={240} cy={185} r={30} fill={RED} stroke={INK} strokeWidth={7} />
    <polygon points="226,210 222,250 240,238 258,250 254,210" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);
// ケーキとろうそく
const Cake: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <svg width={320} height={300} viewBox="0 0 320 300" style={{ overflow: "visible" }}>
    <rect x={30} y={150} width={260} height={120} rx={20} fill="#FFE3EC" stroke={INK} strokeWidth={9} />
    <path d="M30 185 q 32 30 65 0 t 65 0 t 65 0 t 65 0" fill="#fff" stroke={INK} strokeWidth={6} />
    <ellipse cx={160} cy={278} rx={150} ry={18} fill="#fff" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 6 }).map((_, k) => {
      const x = 58 + k * 41, lit = t >= at + k * 0.06;
      const fl = lit ? 1 + Math.sin(t * 30 + k) * 0.12 : 0;
      return <g key={k}>
        <rect x={x - 8} y={88} width={16} height={64} rx={5} fill={k % 2 ? "#7FC8FF" : "#FFD43B"} stroke={INK} strokeWidth={5} />
        {lit ? <ellipse cx={x} cy={70} rx={10 * fl} ry={18 * fl} fill="#FF9B2F" stroke={INK} strokeWidth={4} /> : null}
      </g>;
    })}
  </svg>
);

// ── 場面ごとの中身（空の上にのる） ──
const Content: React.FC<{ t: number }> = ({ t }) => {
  const i = scIdx(t);
  if (t >= BOARD_AT) return null;
  const out = (end: number) => interpolate(t, [end - 0.12, end], [1, 0], clamp);
  const el: React.ReactNode[] = [];
  const nx = (k: number) => (k + 1 < SC.length ? SC[k + 1].at : 99);

  if (i === 0) { // もしも：1文字ずつ空から落ちて弾む
    "もしも".split("").forEach((ch, k) => {
      const at = 0.02 + k * 0.12, d = t - at; if (d < 0) return;
      const y = d < 0.22 ? -400 + 950 * Easing.in(Easing.quad)(d / 0.22) : 550 - Math.abs(Math.sin((d - 0.22) * 9)) * 60 * Math.max(0, 1 - (d - 0.22) / 0.5);
      el.push(<At key={`m${k}`} x={300 + k * 240} y={y} r={(k - 1) * 6} o={out(nx(0))}><div style={{ ...K, fontSize: 230, color: YEL, WebkitTextStroke: `36px ${INK}`, paintOrder: "stroke fill", textShadow: `0 20px 0 ${INK}` }}>{ch}</div></At>);
    });
  }
  if (i === 1) { // 500万円：コインが降って山になる → 3つに分かれて滑る
    const split = (i as number) === 2 ? eo((t - 3.14) / 0.45) : 0;
    if (i === 1) el.push(<Rain key="rain" t={t} at={0.86} n={36} x={540} y={720} w={400} dur={0.85} />);
    if ((i as number) === 2) {
      ([[-1, BLU, "銀行"], [0, GRN, "株"], [1, ORG, "米国債"]] as const).forEach(([d, c, lab], k) => {
        el.push(<Pile key={`p${k}`} x={540 + d * 320 * split} y={720} count={split > 0 ? 12 : k === 1 ? 36 : 0} w={split > 0 ? 190 : 400} s={1} />);
        el.push(<At key={`l${k}`} x={540 + d * 330} y={770} s={pop(t, 3.3 + k * 0.12)}><Chip c={c} fs={42}>{lab}</Chip></At>);
      });
      el.push(<At key="fam" x={540} y={400} s={pop(t, 2.62)}><Pic n="ed_cover" h={250} /></At>);
    }
    if (i === 1 && t >= 1.76) {
      el.push(<At key="b5" x={540} y={410} s={sp(t, 1.76, 8, 240)} r={-3}>
        <div style={{ ...K, fontSize: 170, color: YEL, WebkitTextStroke: `30px ${INK}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${INK}`, whiteSpace: "nowrap" }}>500<span style={{ fontSize: 100 }}>万円</span></div>
      </At>);
      el.push(<Burst key="bb" at={1.78} x={540} y={420} c={YEL} n={20} r={320} />);
    }
  }
  if (i === 3) { // 6歳：ケーキのろうそくが順に灯る
    el.push(<At key="kid" x={330} y={540} s={pop(t, 4.5)}><Pic n="kn_kid_elementary" h={480} /></At>);
    el.push(<At key="cake" x={740} y={600} s={pop(t, 4.56)}><Cake t={t} at={4.62} /></At>);
    if (t > 4.94) el.push(<At key="6" x={740} y={360} s={sp(t, 4.94, 7, 260)} r={6}><div style={{ ...K, fontSize: 150, color: "#fff", WebkitTextStroke: `28px ${INK}`, paintOrder: "stroke fill", textShadow: `0 14px 0 ${INK}` }}>6<span style={{ fontSize: 86 }}>歳</span></div></At>);
  }
  if (i === 4) { // あと12年：カレンダーが12枚めくれて飛んでいく
    const fly = (k: number) => 6.1 + k * 0.03;
    const left = Array.from({ length: 12 }).filter((_, k) => t < fly(k)).length;
    el.push(<At key="cal" x={540} y={520} s={pop(t, 5.46)}>
      <div style={{ position: "relative", width: 380, height: 380 }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", border: `10px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: GRN, border: `10px solid ${INK}`, borderRadius: "30px 30px 0 0" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", ...K, fontSize: 150, color: INK, lineHeight: 1 }}>{t < 6.1 ? "" : 12 - left}<span style={{ fontSize: 60 }}>{t < 6.1 ? "" : "年"}</span></div>
      </div>
    </At>);
    Array.from({ length: 12 }).forEach((_, k) => { const d = t - fly(k); if (d < 0 || d > 0.6) return; const p = d / 0.6;
      el.push(<div key={`pg${k}`} style={{ position: "absolute", left: 400 + p * (300 + k * 30), top: 430 - p * (360 + (k % 3) * 80), width: 280, height: 260, background: "#fff", border: `8px solid ${INK}`, borderRadius: 20, transform: `rotate(${p * (200 + k * 20)}deg) scale(${1 - p * 0.5})`, opacity: 1 - p }} />); });
    el.push(<Burst key="b12" at={6.46} x={540} y={600} c={YEL} n={18} r={300} />);
  }
  if (false) { // A：全部銀行 / B：全部株 → 山のコインが1枚ずつ弧を描いて入る
    const A = i === 5, at0 = A ? 7.12 : 8.56, atAll = A ? 7.66 : 9.12, c = A ? BLU : GRN;
    const sent = Array.from({ length: 14 }).filter((_, k) => t >= atAll + k * 0.05 + 0.42).length;
    el.push(<At key="f" x={250} y={390} s={pop(t, at0)} r={-4}><Face n={A ? "ed_face_a" : "ed_face_b"} s={270} c={c} /></At>);
    el.push(<At key="fl" x={250} y={565} s={pop(t, at0 + 0.1)}><Chip c={c} fs={46}>{A ? "Aさん" : "Bさん"}</Chip></At>);
    el.push(<Pile key="pl" x={250} y={765} count={14 - sent} w={210} s={1.1} />);
    el.push(<At key="ic" x={740} y={480} s={pop(t, at0 + 0.15) * 1.15}>{A ? <BankIcon glow={sent >= 14 ? Math.max(0, 1 - (t - atAll - 1.1) / 0.5) : 0} /> : <ChartIcon t={t} at={atAll + 0.3} up={sent * 3} />}</At>);
    el.push(<Stream key="st" t={t} at={atAll} n={14} a={[250, 730]} b={[740, A ? 450 : 480]} h={190} />);
    if (t > (A ? 7.9 : 9.4)) el.push(<At key="all" x={740} y={730} s={sp(t, A ? 7.9 : 9.4, 7, 240)}><Chip c={c} fs={50}>{A ? "全部 銀行" : "全部 株"}</Chip></At>);
  }
  if (false) { // C：山が真ん中から割れて、半分は株・半分は米国債へ
    el.push(<At key="f" x={540} y={i === 7 ? 400 : 350} s={pop(t, 10.04) * (i === 8 ? 0.7 : 1)} r={-3}><Face n="ed_face_c" s={240} c={ORG} /></At>);
    const cut = t >= 10.9;
    const sx = eo((t - 10.9) / 0.3) * 70;
    const sentL = Array.from({ length: 8 }).filter((_, k) => t >= 11.2 + k * 0.05 + 0.42).length;
    const sentR = Array.from({ length: 8 }).filter((_, k) => t >= 11.9 + k * 0.05 + 0.42).length;
    el.push(<Pile key="L" x={540 - sx} y={720} count={8 - sentL} w={150} />);
    el.push(<Pile key="R" x={540 + sx} y={720} count={8 - sentR} w={150} />);
    if (cut && t < 11.3) el.push(<div key="slash" style={{ position: "absolute", left: 535, top: 520, width: 10, height: 260 * eo((t - 10.9) / 0.1), background: "#fff", boxShadow: "0 0 24px #fff", borderRadius: 5 }} />);
    el.push(<At key="chart" x={240} y={490} s={pop(t, 10.6) * 0.7} o={i === 8 ? 0.45 : 1}><ChartIcon t={t} at={10.7} up={sentL * 3} /></At>);
    el.push(<Stream key="sL" t={t} at={11.2} n={8} a={[480, 690]} b={[240, 480]} h={220} />);
    if (t > 11.24) el.push(<At key="cL" x={240} y={640} s={sp(t, 11.24, 7, 240)}><Chip c={GRN} fs={42}>半分 株</Chip></At>);
    if (i === 8) {
      el.push(<At key="bond" x={840} y={490} s={pop(t, 11.74) * 0.7}><BondIcon /></At>);
      el.push(<Stream key="sR" t={t} at={11.9} n={8} a={[600, 690]} b={[840, 480]} h={220} />);
      if (t > 12.24) el.push(<At key="cR" x={840} y={640} s={sp(t, 12.24, 7, 240)}><Chip c={ORG} fs={42}>半分 米国債</Chip></At>);
      if (t > 12.4) el.push(<At key="cR2" x={800} y={712} o={eo((t - 12.4) / 0.2)}><div style={{ ...K, fontSize: 32, color: INK, background: "rgba(255,255,255,0.94)", borderRadius: 12, padding: "2px 14px", whiteSpace: "nowrap" }}>＝アメリカの国の債券</div></At>);
      el.push(<Burst key="bd" at={12.9} x={840} y={480} c={YEL} n={14} r={160} />);
      el.push(<Burst key="bc" at={12.9} x={240} y={480} c={YEL} n={14} r={160} seed={5} />);
    }
  }
  if (i === 9) { // 大きくなる：歩きながら小→中→高
    const steps: [number, string, string][] = [[13.44, "kn_kid_elementary", "小学生"], [13.94, "bk_kid_jhs3", "中学生"], [14.36, "bk_kid_hs", "高校生"]];
    let cur = 0; steps.forEach((s, j) => { if (t >= s[0]) cur = j; });
    const p = sp(t, steps[cur][0], 8, 260);
    el.push(<div key="kid" style={{ position: "absolute", left: 540, top: 780, transform: `translate(-50%,-100%) scaleY(${0.75 + 0.25 * p}) scaleX(${1.15 - 0.15 * p})`, transformOrigin: "50% 100%" }}><Pic n={steps[cur][1]} h={420 + cur * 60} style={{ maxWidth: 520, objectFit: "contain" }} /></div>);
    el.push(<At key="age" x={790} y={340} s={p}><Chip c="#FF5C8A" fs={46}>{steps[cur][2]}</Chip></At>);
  }
  if (i === 10) { // BもCも増える：空からコインが降り続けて塔が伸びる
    const g = eo((t - 15.9) / 1.0);
    const base = 800, hB = 3 + Math.floor(10 * g), hC = 3 + Math.floor(8 * g);
    [[360, hB, "ed_face_b", GRN, 14.94], [720, hC, "ed_face_c", ORG, 15.5]].forEach(([x, h, n, c, at], k) => {
      for (let j = 0; j < (h as number); j++) el.push(<div key={`t${k}${j}`} style={{ position: "absolute", left: (x as number) - 70, top: base - j * 24 - 40, transform: "scaleY(0.6)" }}><Coin s={140} /></div>);
      el.push(<div key={`fc${k}`} style={{ position: "absolute", left: x as number, top: base - (h as number) * 24 - 30, transform: `translate(-50%,-100%) scale(${pop(t, at as number)})` }}><Face n={n as string} s={190} c={c as string} /></div>);
      // 降ってくるコイン
      if (t > 15.9 && t < 17.0) for (let j = 0; j < 5; j++) { const d = ((t - 15.9 + j * 0.18 + k * 0.09) % 0.9); const y = 260 + d / 0.9 * (base - (h as number) * 24 - 300); el.push(<div key={`r${k}${j}`} style={{ position: "absolute", left: (x as number) - 26 + (rnd(j + k * 7) - 0.5) * 60, top: y }}><Coin s={52} spin={t * 20 + j} /></div>); }
    });
    el.push(<div key="note" style={{ position: "absolute", left: 640, top: 262, ...K, fontSize: 30, color: INK, background: "rgba(255,255,255,0.92)", borderRadius: 12, padding: "4px 14px" }}>※増え方はイメージです</div>);
  }
  // 字幕
  const CAPS: [number, [string, number][], number?][] = [
    [1, [["子どもの", 0.82], ["*教育資金*", 1.26]]],
    [2, [["3人が", 2.62], ["*別々の場所*に", 3.14], ["置いたら", 3.88]], 74],
    [3, [["子どもは", 4.54], ["*6歳*", 4.94]]],
    [4, [["大学まで、", 5.46], ["あと*12年*", 6.14]]],
    [5, [["Aさんは", 7.12], ["全部*銀行*に", 7.66]]],
    [6, [["Bさんは", 8.56], ["全部*株*に", 9.12]]],
    [7, [["Cさんは", 10.04], ["半分を*株*に、", 10.74]]],
    [8, [["半分は", 11.74], ["*米国債*に", 12.24], ["分けました", 12.86]], 76],
    [9, [["子どもが", 13.44], ["*大きく*なるにつれて", 13.94]], 76],
    [10, [["Bさんも", 14.94], ["Cさんも", 15.5], ["資産が*増えて*いき", 15.98]], 74],
  ];
  const cap = CAPS.find((c) => c[0] === i);
  return <>{el}{cap ? <Cap t={t} chunks={cap[1]} fs={cap[2] ?? 80} /> : null}</>;
};

// ── たいちさん（冒頭の全身）：ジョブズのように、フレーズごとに手と体を使って話す（12/25）──
// [時刻, 使いたい全身ポーズ, 今あるポーズでの代わり, 左右反転, 一歩動く量(px)]
const FG: [number, string, string, boolean, number][] = [
  [0.0, "full_open_arms", "full_present", false, 0],
  [0.82, "full_explain_both", "full_point_right", true, 0],
  [1.78, "full_guts", "full_jump", false, 0],
  [2.62, "full_three_fingers", "full_present", true, 0],
  [3.88, "full_open_arms", "full_present", false, 0],
  [4.54, "full_introduce_right", "full_point_right", true, -36],
  [5.46, "full_one_finger", "full_stand", false, 0],
  [6.44, "full_eye_pop", "full_jump", false, 0],
  [7.12, "full_point_upleft", "full_point_right", true, 18],
  [8.56, "full_point_upright", "full_point_right", false, -24],
  [10.04, "full_point_upright", "full_point_right", false, 18],
  [11.74, "full_introduce_right", "full_point_right", false, 18],
  [12.86, "full_circle_ok", "full_present", false, 0],
];
const Taichi: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  if (t > BOARD_AT + 0.35) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want, fb, flip0, dx] = FG[k];
  const has = GEN_AVAILABLE.has(`taichi_${want}`);
  const next = k + 1 < FG.length ? FG[k + 1][0] : BOARD_AT;
  const talkOK = GEN_AVAILABLE.has("taichi_full_talk_closed") && next - at0 > 2.0 && t > at0 + 1.2;
  const pose = talkOK ? (amp > 0.45 ? "full_talk_open" : amp > 0.18 ? "full_talk_mid" : "full_talk_closed") : has ? want : fb;
  const flip = !has && !talkOK && flip0;
  const p = sp(t, at0, 7, 260);
  const prevDx = k > 0 ? FG[k - 1][4] : 0;
  const x = 540 + prevDx + (dx - prevDx) * eo((t - at0) / 0.25); // 話す相手の方へ一歩
  const jump = (pose === "full_jump") ? Math.abs(Math.sin((t - at0) * 7)) * 50 * Math.max(0, 1 - (t - at0) / 0.7) : 0;
  const enter = (1 - eo((t - 0.1) / 0.3)) * 600 + eo((t - BOARD_AT) / 0.3) * 700;
  const lean = Math.sin(t * 2.3) * 2.5 + (dx > 0 ? 3 : dx < 0 ? -3 : 0);
  return <div style={{ position: "absolute", left: x, top: 1490 + enter - jump - amp * 18, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={400} style={{ position: "relative", transform: flip ? "scaleX(-1)" : undefined }} />
  </div>;
};


// ── 案1：3本のレーン（12/26 たいちさん「案1」）→ 最後に横にたおれて、そのまま図解の線グラフへ ──
const LX = [240, 540, 840], LC = [BLU, GRN, ORG], LT = 250, LB = 1010;
const FACE = ["ed_face_a", "ed_face_b", "ed_face_c"];
const GO: [number, number][] = [[330, 780], [330, 598], [330, 688]]; // 図解の顔の位置（A・B・C）
const O = [200, 705]; // 図解のグラフの出発点（500万）
const LaneBg: React.FC<{ t: number }> = ({ t }) => {
  const g = interpolate(t, [3.88, 4.3], [0, 1], clamp);
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, #FFF6C4 0, ${interpolateColors(g, [0, 1], ["#FFD43B", "#F7CF2E"])} 85%)` }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.35) 5px, transparent 6px)", backgroundSize: "64px 64px", opacity: 0.6 }} />
  </div>;
};
const Lanes: React.FC<{ t: number }> = ({ t }) => {
  if (t < 2.5 || t > BOARD_AT + 0.6) return null;
  const el: React.ReactNode[] = [];
  const m = eo((t - 12.98) / 0.4); // たおれる
  const foc = t >= 7.12 && t < 8.56 ? 0 : t >= 8.56 && t < 10.04 ? 1 : t >= 10.04 && t < 12.9 ? 2 : -1;
  const age = t >= 4.5 && t < 7.1 ? Math.min(eo((t - 4.5) / 0.2), 1 - eo((t - 6.9) / 0.2)) : 0;
  const fadeC = 1 - eo((t - 12.98) / 0.18);
  LX.forEach((x, k) => {
    const grow = eo((t - 2.62 - k * 0.1) / 0.3);
    const dim = foc >= 0 && foc !== k ? 0.4 : 1;
    const lit = foc === k ? 1 : 0;
    // 縦のレーン → 横の線（図解の出発点から顔まで）
    const [gx, gy] = GO[k];
    const L = x - 135 + (O[0] - (x - 135)) * m, T = LT + (LB - LT) * (1 - grow) + (O[1] - 7 - LT) * m;
    const W = 270 + (gx - O[0] - 270) * m, H = (LB - LT) * grow + (14 - (LB - LT)) * m;
    const ang = Math.atan2(gy - O[1], gx - O[0]) * 180 / Math.PI * m;
    el.push(<div key={`ln${k}`} style={{ position: "absolute", left: L, top: T, width: W, height: H, borderRadius: 40 - 33 * m, background: m > 0.6 ? LC[k] : `linear-gradient(${LC[k]}${lit ? "55" : "2E"}, ${LC[k]}${lit ? "88" : "55"})`, border: m > 0.6 ? "none" : `7px dashed ${LC[k]}`, opacity: (m > 0 ? 1 : dim) * (1 - age * 0.75), transform: `rotate(${ang}deg)`, transformOrigin: "0 50%", boxShadow: lit ? `0 0 40px ${LC[k]}` : undefined }} />);
    // 顔（そのレーンの話になったら出る → 最後は図解の顔の位置へ飛ぶ）
    const fAt = [7.12, 8.56, 10.04][k];
    if (t >= fAt) {
      const s0 = 140, s1 = 84, fx = x + (gx - x) * m, fy = 340 + (gy - 340) * m;
      el.push(<At key={`f${k}`} x={fx} y={fy} s={pop(t, fAt) * (s0 + (s1 - s0) * m) / s0} o={dim}><Face n={FACE[k]} s={s0} c={LC[k]} /></At>);
    }
  });
  // コイン：真ん中の山 → 3つに分かれて各レーンへ
  const split = eo((t - 3.14) / 0.45);
  const PY = 760;
  const sentA = Array.from({ length: 12 }).filter((_, k) => t >= 7.66 + k * 0.05 + 0.42).length;
  const sentB = Array.from({ length: 12 }).filter((_, k) => t >= 9.12 + k * 0.05 + 0.42).length;
  const sentCL = Array.from({ length: 6 }).filter((_, k) => t >= 11.2 + k * 0.05 + 0.42).length;
  const sentCR = Array.from({ length: 6 }).filter((_, k) => t >= 11.9 + k * 0.05 + 0.42).length;
  const cut = eo((t - 10.9) / 0.3) * 55;
  const inner: React.ReactNode[] = [];
  if (split <= 0) inner.push(<Pile key="all" x={540} y={720} count={36} w={400} />);
  else {
    inner.push(<Pile key="pa" x={540 + (LX[0] - 540) * split} y={720 + (PY - 720) * split} count={12 - sentA} w={190} />);
    inner.push(<Pile key="pb" x={540 + (LX[1] - 540) * split} y={720 + (PY - 720) * split} count={12 - sentB} w={190} />);
    inner.push(<Pile key="pcl" x={540 + (LX[2] - 540) * split - cut} y={720 + (PY - 720) * split} count={6 - sentCL} w={110} />);
    inner.push(<Pile key="pcr" x={540 + (LX[2] - 540) * split + cut} y={720 + (PY - 720) * split} count={6 - sentCR} w={110} />);
  }
  // A：銀行
  inner.push(<At key="bank" x={240} y={560} s={pop(t, 7.27) * 0.52}><BankIcon glow={sentA >= 12 ? Math.max(0, 1 - (t - 8.8) / 0.5) : 0} /></At>);
  inner.push(<Stream key="sa" t={t} at={7.66} n={12} a={[240, 740]} b={[240, 580]} h={120} s={46} />);
  if (t > 7.9) inner.push(<At key="ca" x={240} y={450} s={sp(t, 7.9, 7, 240)}><Chip c={BLU} fs={38}>全部 銀行</Chip></At>);
  // B：株
  inner.push(<At key="chart" x={540} y={560} s={pop(t, 8.71) * 0.5}><ChartIcon t={t} at={9.4} up={sentB * 3} /></At>);
  inner.push(<Stream key="sb" t={t} at={9.12} n={12} a={[540, 740]} b={[540, 580]} h={160} s={46} />);
  if (t > 9.4) inner.push(<At key="cb" x={540} y={450} s={sp(t, 9.4, 7, 240)}><Chip c={GRN} fs={38}>全部 株</Chip></At>);
  // C：半分ずつ（光の線で割れる）
  if (t >= 10.9 && t < 11.3) inner.push(<div key="slash" style={{ position: "absolute", left: 836, top: 600, width: 9, height: 200 * eo((t - 10.9) / 0.1), background: "#fff", boxShadow: "0 0 24px #fff", borderRadius: 5 }} />);
  inner.push(<At key="cch" x={782} y={575} s={pop(t, 10.6) * 0.3}><ChartIcon t={t} at={10.7} up={sentCL * 4} /></At>);
  inner.push(<Stream key="scl" t={t} at={11.2} n={6} a={[785, 740]} b={[782, 590]} h={110} s={40} />);
  inner.push(<At key="cbd" x={900} y={575} s={pop(t, 11.74) * 0.32}><BondIcon /></At>);
  inner.push(<Stream key="scr" t={t} at={11.9} n={6} a={[895, 740]} b={[900, 590]} h={110} s={40} />);
  if (t > 11.24) inner.push(<At key="ccl" x={782} y={458} s={sp(t, 11.24, 7, 240)}><Chip c={GRN} fs={30}>株</Chip></At>);
  if (t > 12.24) inner.push(<At key="ccr" x={900} y={458} s={sp(t, 12.24, 7, 240)}><Chip c={ORG} fs={30}>米国債</Chip></At>);
  if (t > 12.4) inner.push(<At key="cnote" x={840} y={665} o={eo((t - 12.4) / 0.2)}><div style={{ ...K, fontSize: 30, color: INK, background: "rgba(255,255,255,0.94)", borderRadius: 12, padding: "2px 12px", whiteSpace: "nowrap" }}>＝アメリカの国の債券</div></At>);
  if (t > 12.9) [0, 1, 2].forEach((k) => inner.push(<Burst key={`bz${k}`} at={12.9} x={LX[k]} y={560} c={YEL} n={10} r={120} seed={k + 2} />));
  return <>{el.slice(0, 3)}<div style={{ position: "absolute", inset: 0, opacity: fadeC * (1 - age * 0.85) }}>{inner}</div>{el.slice(3)}</>;
};

// ── 冒頭：マーケ博士風（12/26）＝紙＋方眼の1枚の地図。場面を線でつなぎ、カメラが線をたどって動く。最後に引いて全体像 ──
const PAPER = "#F1EBE1", ACC = "#2E9E5B", TXT = "#2A2622";
const CAMS: [number, number, number, number][] = [ // [時刻, x, y, 倍率]
  [0, 540, 700, 1], [0.78, 540, 1750, 1], [2.56, 540, 2800, 1], [4.44, 1700, 2800, 1],
  [7.04, 540, 3900, 1], [8.48, 540, 5000, 1], [9.98, 540, 6100, 1],
];
const camOf = (t: number) => {
  let i = 0; CAMS.forEach((c, j) => { if (t >= c[0]) i = j; });
  const a = i > 0 ? CAMS[i - 1] : CAMS[0], b = CAMS[i];
  const p = ease((t - b[0]) / 0.45);
  // 倍率は対数でまぜる（引きが自然に見える）
  const s = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * p);
  return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p, s };
};
// 線（点の列を、at から dur 秒で先頭から描く）
const Wire: React.FC<{ t: number; at: number; dur?: number; pts: [number, number][]; c?: string }> = ({ t, at, dur = 0.4, pts, c = ACC }) => {
  const p = eo((t - at) / dur); if (p <= 0) return null;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const L = segs.reduce((x, y) => x + y, 0);
  const d = "M " + pts.map((q) => q.join(" ")).join(" L ");
  return <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * p} ${L}`} />
    <path d={d} fill="none" stroke={c === ACC ? "#fff" : c} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * p} ${L}`} />
  </svg>;
};
// テロップ（地図に書いてある・左寄せ・キーワードだけ緑）
const MCap: React.FC<{ t: number; x: number; y: number; chunks: [string, number][]; fs?: number }> = () => null;
const MCapOld: React.FC<{ t: number; x: number; y: number; chunks: [string, number][]; fs?: number }> = ({ t, x, y, chunks, fs = 60 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 920, fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: fs, color: TXT, lineHeight: 1.35, whiteSpace: "nowrap" }}>
    {chunks.map(([s, at], i) => t < at ? null : <span key={i} style={{ opacity: eo((t - at) / 0.12) }}>{s.split("*").map((w, j) => <span key={j} style={{ color: j % 2 ? ACC : TXT }}>{w}</span>)}</span>)}
  </div>
);
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; c?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 1, c = "#CFC7B8", children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, background: "#fff", border: `8px solid ${c === "#CFC7B8" ? INK : c}`, borderRadius: 28, boxShadow: `0 10px 0 ${INK}`, transform: `scale(${s})`, overflow: "hidden" }}>{children}</div>
);
const MapIntro: React.FC<{ t: number }> = ({ t }) => {
  if (t > BOARD_AT + 0.55) return null;
  const cam = camOf(t);
  const tx = 540 - cam.x * cam.s, ty = 760 - cam.y * cam.s;
  const fade = 1; const wp = whip(t);
  const el: React.ReactNode[] = [];
  // S0 もしも（丸い波紋＋大きな文字）
  [0, 1, 2].forEach((k) => { const r = 230 + k * 120 + Math.sin(t * 3 + k) * 10; el.push(<div key={`rp${k}`} style={{ position: "absolute", left: 540 - r, top: 640 - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `rgba(46,158,91,${0.1 - k * 0.025})` }} />); });
  "もしも".split("").forEach((ch, k) => {
    const at = 0.02 + k * 0.12, d = t - at; if (d < 0) return;
    const y = d < 0.2 ? -300 + 880 * Easing.in(Easing.quad)(d / 0.2) : 580 - Math.abs(Math.sin((d - 0.2) * 9)) * 50 * Math.max(0, 1 - (d - 0.2) / 0.5);
    el.push(<At key={`m${k}`} x={300 + k * 240} y={y} r={(k - 1) * 5}><div style={{ ...K, fontSize: 230, color: "#F5B400", WebkitTextStroke: `30px ${TXT}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${TXT}` }}>{ch}</div></At>);
  });
  el.push(<Wire key="w1" t={t} at={0.78} pts={[[540, 900], [540, 1440]]} />);
  // S1 通帳（見慣れた物）
  el.push(<MCap key="c1" t={t} x={90} y={1340} chunks={[["子どもの", 0.82], ["*教育資金*", 1.26]]} />);
  if (t >= 0.9) {
    const s = pop(t, 0.9);
    const digits = "5,000,000";
    const shown = Math.floor(interpolate(t, [1.26, 1.66], [0, digits.length], clamp));
    el.push(<Card key="pb" x={540} y={1800} w={780} h={420} s={s}>
      <div style={{ height: 86, background: ACC, color: "#fff", fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: 40, display: "flex", alignItems: "center", padding: "0 34px", justifyContent: "space-between" }}><span>普通預金 通帳</span><span style={{ fontSize: 30, opacity: 0.85 }}>教育資金用</span></div>
      {[["日付", "お預入れ", "残高"], ["4/1", "", ""]].map((row, r) => <div key={r} style={{ display: "flex", padding: "14px 34px", borderBottom: "3px solid #EEE7D8", fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: r ? 40 : 30, color: r ? TXT : "#9A9080" }}>
        <span style={{ width: 150 }}>{row[0]}</span><span style={{ width: 260 }}>{r ? (shown > 0 ? "500万円" : "") : row[1]}</span><span style={{ flex: 1, textAlign: "right" }}>{r ? digits.slice(0, shown) + (shown >= digits.length ? "円" : "") : row[2]}</span></div>)}
    </Card>);
  }
  el.push(<Stream key="rain" t={t} at={0.9} n={14} a={[540, 1180]} b={[540, 1760]} h={0} gap={0.05} s={60} />);
  if (t >= 1.76) { el.push(<At key="st" x={830} y={1545} s={sp(t, 1.76, 7, 260)} r={-10}><div style={{ ...K, fontSize: 96, color: "#F5B400", WebkitTextStroke: `22px ${TXT}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>500<span style={{ fontSize: 60 }}>万円</span></div></At>); el.push(<Burst key="b5" at={1.78} x={830} y={1545} c="#F5B400" n={16} r={220} />); }
  // S2 3人（ツリー）
  el.push(<Wire key="w2" t={t} at={2.56} dur={0.45} pts={[[540, 2010], [540, 2560]]} />);
  [240, 540, 840].forEach((x, k) => el.push(<Wire key={`w2${k}`} t={t} at={2.8 + k * 0.06} dur={0.25} pts={[[540, 2560], [x, 2560], [x, 2620]]} />));
  el.push(<MCap key="c2" t={t} x={90} y={2400} chunks={[["3人が", 2.62], ["*別々の場所*に", 3.14], ["置いたら", 3.88]]} />);
  ([["a", "Aさん", BLU], ["b", "Bさん", GRN], ["c", "Cさん", ORG]] as const).forEach(([p, nm, c], k) => {
    const x = [240, 540, 840][k];
    if (t < 2.9 + k * 0.1) return;
    el.push(<Card key={`pc${k}`} x={x} y={2800} w={260} h={330} s={pop(t, 2.9 + k * 0.1)} c={c}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 22 }}><Face n={`ed_face_${p}`} s={170} c={c} /><div style={{ marginTop: 18, ...K, fontSize: 44, color: c }}>{nm}</div></div>
    </Card>);
    if (t >= 3.2 + k * 0.1) el.push(<At key={`q${k}`} x={x} y={3010} s={sp(t, 3.2 + k * 0.1, 7, 260)}><div style={{ ...K, fontSize: 80, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>？</div></At>);
  });
  // 通帳から3人へコインが流れる
  [240, 540, 840].forEach((x, k) => el.push(<Stream key={`tc${k}`} t={t} at={3.14 + k * 0.08} n={6} a={[540, 1990]} b={[x, 2640]} h={160} s={50} />));
  // S3 6歳 → 12年
  el.push(<Wire key="w3" t={t} at={4.44} dur={0.4} pts={[[980, 2800], [1260, 2800]]} />);
  el.push(<MCap key="c3" t={t} x={1260} y={2400} chunks={[["子どもは", 4.54], ["*6歳*。", 4.94]]} />);
  el.push(<MCap key="c3b" t={t} x={1260} y={2481} chunks={[["大学まで、", 5.46]]} />);
  if (t >= 4.6) {
    el.push(<At key="kid" x={1480} y={2850} s={pop(t, 4.6)}><Pic n="kn_kid_elementary" h={400} /></At>);
    const calOn = t >= 5.46;
    el.push(<At key="cake" x={1900} y={2880} s={pop(t, 4.66) * (calOn ? 1 - eo((t - 5.46) / 0.15) : 1)}><Cake t={t} at={4.72} /></At>);
    if (calOn) el.push(<At key="cal" x={1900} y={2840} s={pop(t, 5.5) * (t >= 6.14 ? 1 + 0.25 * Math.max(0, 1 - (t - 6.14) / 0.3) : 1)}><div style={{ position: "relative", width: 320, height: 320, background: "#fff", border: `6px solid ${TXT}`, borderRadius: 24, overflow: "hidden" }}><div style={{ height: 70, background: ACC }} /><div style={{ textAlign: "center", fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: 140, color: TXT, lineHeight: "230px" }}>{t >= 5.6 ? Math.min(12, 1 + Math.floor((t - 5.6) / 0.045)) : ""}</div></div></At>);
    if (t >= 4.94) el.push(<At key="6" x={1900} y={2640} s={sp(t, 4.94, 7, 260) * (calOn ? 1 - eo((t - 5.46) / 0.15) : 1)}><div style={{ ...K, fontSize: 130, color: "#fff", WebkitTextStroke: `26px ${INK}`, paintOrder: "stroke fill" }}>6<span style={{ fontSize: 76 }}>歳</span></div></At>);
  }
  // S4 A・S5 B（顔 → 線 → 置き場所）
  el.push(<Wire key="w4" t={t} at={7.04} dur={0.45} pts={[[1700, 3060], [1700, 3330], [540, 3330], [540, 3460]]} />);
  ([[3900, "a", "Aさん", BLU, 7.12, 7.66, 7.9, "全部 銀行"], [5000, "b", "Bさん", GRN, 8.56, 9.12, 9.4, "全部 株"]] as const).forEach(([cy, p, nm, c, at0, atS, atC, lab], k) => {
    el.push(<MCap key={`ca${k}`} t={t} x={90} y={cy - 410} chunks={k === 0 ? [["Aさんは", 7.12], ["全部*銀行*に", 7.66]] : [["Bさんは", 8.56], ["全部*株*に", 9.12]]} />);
    if (t >= at0) {
      el.push(<At key={`fa${k}`} x={250} y={cy + 20} s={pop(t, at0)}><Face n={`ed_face_${p}`} s={230} c={c} /></At>);
      el.push(<At key={`fn${k}`} x={250} y={cy + 190} s={pop(t, at0 + 0.08)}><Chip c={c} fs={42}>{nm}</Chip></At>);
    }
    el.push(<Wire key={`wa${k}`} t={t} at={atS - 0.2} dur={0.25} pts={[[385, cy + 20], [620, cy + 20]]} c={c} />);
    el.push(<Stream key={`sa${k}`} t={t} at={atS} n={10} a={[330, cy + 20]} b={[780, cy + 10]} h={90} s={44} />);
    if (t >= at0 + 0.2) el.push(<Card key={`dc${k}`} x={810} y={cy + 20} w={360} h={330} s={pop(t, at0 + 0.2)} c={t >= atC ? c : "#CFC7B8"}>
      <div style={{ display: "flex", justifyContent: "center", paddingTop: 30 }}>{k === 0 ? <BankIcon s={0.72} glow={0} /> : <ChartIcon t={t} at={atS + 0.2} s={0.78} up={Math.min(10, (t - atS) * 12) * 3} />}</div>
    </Card>);
    if (t >= atC) el.push(<At key={`cc${k}`} x={810} y={cy + 230} s={sp(t, atC, 7, 240)}><Chip c={c} fs={42}>{lab}</Chip></At>);
  });
  el.push(<Wire key="w5" t={t} at={8.48} dur={0.4} pts={[[540, 4290], [540, 4560]]} />);
  el.push(<Wire key="w6" t={t} at={9.98} dur={0.4} pts={[[540, 5390], [540, 5660]]} />);
  // S6 C（半分ずつに枝分かれ）
  const cy = 6100;
  el.push(<MCap key="cc" t={t} x={90} y={cy - 410} chunks={[["Cさんは", 10.04], ["半分を*株*に、", 10.74]]} />);
  el.push(<MCap key="cc2" t={t} x={90} y={cy - 329} chunks={[["半分は", 11.74], ["*米国債*に", 12.24], ["分けました", 12.86]]} />);
  if (t >= 10.04) {
    el.push(<At key="fc" x={220} y={cy + 50} s={pop(t, 10.04)}><Face n="ed_face_c" s={220} c={ORG} /></At>);
    el.push(<At key="fcn" x={220} y={cy + 215} s={pop(t, 10.12)}><Chip c={ORG} fs={42}>Cさん</Chip></At>);
  }
  el.push(<Wire key="wc1" t={t} at={10.6} dur={0.3} pts={[[340, cy + 50], [460, cy + 50], [460, cy - 100], [570, cy - 100]]} c={GRN} />);
  el.push(<Wire key="wc2" t={t} at={11.6} dur={0.3} pts={[[460, cy + 50], [460, cy + 200], [570, cy + 200]]} c={ORG} />);
  const lab = (txt: string, c: string, at: number) => t >= at ? <div style={{ textAlign: "center", fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: 40, color: c, transform: `scale(${sp(t, at, 7, 240)})` }}>{txt}</div> : null;
  if (t >= 10.74) el.push(<Card key="ck" x={730} y={cy - 100} w={310} h={250} s={pop(t, 10.74)} c={GRN}><div style={{ display: "flex", justifyContent: "center", paddingTop: 16 }}><ChartIcon t={t} at={10.8} s={0.48} /></div>{lab("半分 株", GRN, 10.9)}</Card>);
  el.push(<Stream key="sc1" t={t} at={11.0} n={5} a={[300, cy + 50]} b={[700, cy - 110]} h={80} s={40} />);
  if (t >= 11.84) el.push(<Card key="cb" x={730} y={cy + 200} w={310} h={250} s={pop(t, 11.84)} c={ORG}><div style={{ display: "flex", justifyContent: "center", paddingTop: 18 }}><BondIcon s={0.46} /></div>{lab("半分 米国債", ORG, 12.24)}</Card>);
  el.push(<Stream key="sc2" t={t} at={12.0} n={5} a={[300, cy + 50]} b={[700, cy + 190]} h={80} s={40} />);
  if (t >= 12.4) el.push(<At key="cbn" x={730} y={cy + 365} o={eo((t - 12.4) / 0.2)}><div style={{ fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: 32, color: TXT, background: "#fff", border: "3px solid #CFC7B8", borderRadius: 12, padding: "2px 14px", whiteSpace: "nowrap" }}>＝アメリカの国の債券</div></At>);
  // 冒頭の字幕（太いフチ・上）
  const ICAP: [number, [string, number][], number?][] = [
    [0.8, [["子どもの", 0.82], ["*教育資金*", 1.26]]],
    [2.6, [["3人が", 2.62], ["*別々の場所*に", 3.14], ["置いたら", 3.88]], 64],
    [4.5, [["子どもは", 4.54], ["*6歳*", 4.94]]],
    [5.44, [["大学まで、", 5.46], ["あと*12年*", 6.14]]],
    [7.1, [["Aさんは", 7.12], ["全部*銀行*に", 7.66]]],
    [8.54, [["Bさんは", 8.56], ["全部*株*に", 9.12]]],
    [10.0, [["Cさんは", 10.04], ["半分を*株*に、", 10.74]]],
    [11.72, [["半分は", 11.74], ["*米国債*に", 12.24], ["分けました", 12.86]], 72],
  ];
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  // 動く柄の背景：場面ごとに柄と色を変える（黄色・緑）
  const IB: [number, BgK, string, string, "iris" | "slash" | "up"][] = [
    [0, "sun", "#1E8C4E", "#2FA65A", "iris"], [0.78, "coins", "#FFD43B", "#F2BC1B", "slash"], [2.56, "stripe", "#2FA65A", "#45B866", "up"],
    [4.44, "grid", "#FFE14D", "#F5C518", "iris"], [7.04, "rings", "#22995A", "#3DB872", "slash"], [8.48, "dots", "#FFD43B", "#FFE98A", "up"],
    [9.98, "wave", "#B8E04A", "#CDEB72", "iris"], [12.9, "sun", "#FFC20E", "#FFDD55", "up"],
  ];
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const bgLayer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={`bg${j}`} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  if (t >= 6.14 && t < 7.0) el.push(<Burst key="b12" at={6.16} x={1900} y={2840} c={YEL} n={20} r={300} />);
  return <div style={{ position: "absolute", inset: 0, opacity: fade, transform: `translateY(${-1920 * wp}px)` }}>
    {bi > 0 && t - IB[bi][0] < 0.22 ? bgLayer(bi - 1) : null}{bgLayer(bi)}
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx}px, ${ty}px) scale(${cam.s})`, transformOrigin: "0 0" }}>{el}</div>
    {ci >= 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: -515 }}><Cap t={t} chunks={ICAP[ci][1]} fs={ICAP[ci][2] ?? 78} /></div> : null}
  </div>;
};

// ── たいちオリジナルの「お金の柄」背景（12/26：かわもとさんの柄は使わない）──
type MK = "guilloche" | "ledger" | "stacks" | "calendar" | "vault" | "candle" | "twolines";
const MoneyBg: React.FC<{ k: MK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  const base: React.CSSProperties = { position: "absolute", inset: 0, background: c, overflow: "hidden" };
  if (k === "guilloche") { // 証書の地紋（ロゼット）がゆっくり回る
    const rings = Array.from({ length: 9 }).map((_, j) => { const R = 140 + j * 95, A = 18 + j * 3, n = 24 + j * 4;
      const d = Array.from({ length: 361 }).map((_, a) => { const th = (a * Math.PI) / 180; const r = R + A * Math.sin(n * th + lt * (j % 2 ? 0.6 : -0.6)); return `${a ? "L" : "M"}${540 + r * Math.cos(th)} ${760 + r * Math.sin(th)}`; }).join(" ") + "Z";
      return <path key={j} d={d} fill="none" stroke={c2} strokeWidth={5} />; });
    return <div style={base}><svg width={1080} height={1920} style={{ position: "absolute", transform: `rotate(${lt * 6}deg)`, transformOrigin: "540px 760px" }}>{rings}</svg></div>;
  }
  if (k === "ledger") { // 通帳・帳簿の罫線と数字が上へ流れる
    const o = (lt * 60) % 120;
    return <div style={base}>
      {Array.from({ length: 19 }).map((_, j) => { const y = j * 120 - o; const v = ((j * 7919 + 37) % 90 + 10) * 10000;
        return <div key={j} style={{ position: "absolute", left: 0, right: 0, top: y, height: 120, borderBottom: `5px solid ${c2}` }}>
          <div style={{ position: "absolute", left: 60, top: 34, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: c2 }}>{`${(j % 12) + 1}/${(j * 3) % 28 + 1}`}</div>
          <div style={{ position: "absolute", right: 60, top: 34, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: c2 }}>{v.toLocaleString()}</div>
        </div>; })}
      {[250, 560].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 0, bottom: 0, width: 5, background: c2 }} />)}
    </div>;
  }
  if (k === "stacks") { // コインの塔の棒グラフが並んで伸び縮み
    return <div style={base}>{Array.from({ length: 9 }).map((_, j) => { const h = 6 + Math.round(5 + 4 * Math.sin(lt * 2.2 + j * 0.9)); const x = 20 + j * 120;
      return <div key={j}>{Array.from({ length: h }).map((_, q) => <div key={q} style={{ position: "absolute", left: x, top: 1880 - q * 46, width: 96, height: 36, borderRadius: "50%", background: c2, border: `5px solid ${c}`, boxSizing: "border-box" }} />)}</div>; })}
      {Array.from({ length: 9 }).map((_, j) => { const h = 4 + Math.round(3 + 3 * Math.cos(lt * 2 + j)); const x = 80 + j * 120;
        return <div key={`t${j}`}>{Array.from({ length: h }).map((_, q) => <div key={q} style={{ position: "absolute", left: x, top: q * 46 - 10, width: 96, height: 36, borderRadius: "50%", background: c2, border: `5px solid ${c}`, boxSizing: "border-box", opacity: 0.7 }} />)}</div>; })}
    </div>;
  }
  if (k === "calendar") { // カレンダーのマス目と日付が横に流れる
    const o = (lt * 80) % 150;
    return <div style={base}>{Array.from({ length: 14 * 9 }).map((_, j) => { const r = Math.floor(j / 9), q = j % 9; const x = q * 150 - o, y = r * 150 - 40;
      return <div key={j} style={{ position: "absolute", left: x, top: y, width: 136, height: 136, border: `5px solid ${c2}`, borderRadius: 10, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 10, top: 2, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: c2 }}>{((r * 9 + q) % 31) + 1}</div></div>; })}</div>;
  }
  if (k === "vault") { // 金庫の扉：大きなダイヤルが回る
    const g = <g>{Array.from({ length: 60 }).map((_, j) => { const a = (j * 6 * Math.PI) / 180, r1 = j % 5 ? 520 : 480; return <line key={j} x1={540 + r1 * Math.cos(a)} y1={760 + r1 * Math.sin(a)} x2={540 + 560 * Math.cos(a)} y2={760 + 560 * Math.sin(a)} stroke={c2} strokeWidth={j % 5 ? 6 : 12} />; })}</g>;
    return <div style={base}><svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle cx={540} cy={760} r={700} fill="none" stroke={c2} strokeWidth={30} />
      <g style={{ transform: `rotate(${Math.sin(lt * 1.3) * 40}deg)`, transformOrigin: "540px 760px" }}>{g}<circle cx={540} cy={760} r={380} fill="none" stroke={c2} strokeWidth={14} />
        {[0, 1, 2, 3, 4, 5].map((j) => { const a = (j * 60 * Math.PI) / 180; return <line key={j} x1={540} y1={760} x2={540 + 380 * Math.cos(a)} y2={760 + 380 * Math.sin(a)} stroke={c2} strokeWidth={22} strokeLinecap="round" />; })}</g>
      {Array.from({ length: 16 }).map((_, j) => { const a = (j * 22.5 * Math.PI) / 180; return <circle key={j} cx={540 + 640 * Math.cos(a)} cy={760 + 640 * Math.sin(a)} r={18} fill={c2} />; })}
    </svg></div>;
  }
  if (k === "candle") { // ローソク足のチャートが右から左へ流れる
    const o = (lt * 140) % 90;
    return <div style={base}>{[0, 1].map((band) => Array.from({ length: 14 }).map((_, j) => { const i = j + Math.floor(lt * 140 / 90); const up = rnd(i + band * 50) > 0.45; const mid = (band ? 1500 : 420) + Math.sin(i * 0.7) * 120; const h = 60 + rnd(i * 3 + band) * 140;
      return <div key={`${band}-${j}`} style={{ position: "absolute", left: j * 90 - o, top: mid - h / 2 - 40 }}>
        <div style={{ position: "absolute", left: 32, top: 0, width: 6, height: h + 80, background: c2 }} />
        <div style={{ position: "absolute", left: 10, top: 40, width: 50, height: h, background: up ? c2 : c, border: `6px solid ${c2}`, boxSizing: "border-box", borderRadius: 4 }} />
      </div>; }))}</div>;
  }
  // twolines：ギザギザの線（株）とまっすぐな線（債券）が何本も流れる
  const o = (lt * 120) % 240;
  return <div style={base}><svg width={1080} height={1920} style={{ position: "absolute" }}>
    {Array.from({ length: 8 }).map((_, j) => { const y = 120 + j * 240; return j % 2
      ? <path key={j} d={`M ${-o} ${y} ${Array.from({ length: 12 }).map((_, q) => `l 60 ${q % 2 ? 70 : -70} l 60 ${q % 3 ? -30 : 30}`).join(" ")}`} fill="none" stroke={c2} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      : <line key={j} x1={0} y1={y} x2={1080} y2={y} stroke={c2} strokeWidth={14} strokeDasharray="60 30" strokeDashoffset={o} />; })}
  </svg></div>;
};
// ── アメコミ風の背景（12/26 Canva参考）：2色の放射線＋四隅の網点＋星とコインが瞬く ──
const Star5: React.FC<{ s: number; fill: string }> = ({ s, fill }) => { const p = Array.from({ length: 10 }).map((_, i) => { const r = i % 2 ? s * 0.42 : s; const a = -Math.PI / 2 + (i * Math.PI) / 5; return `${s + r * Math.cos(a)},${s + r * Math.sin(a)}`; }).join(" ");
  return <svg width={s * 2} height={s * 2} style={{ overflow: "visible" }}><polygon points={p} fill={fill} stroke="#2E2C26" strokeWidth={s * 0.12} strokeLinejoin="round" /></svg>; };
const MiniCoin: React.FC<{ s: number }> = ({ s }) => <div style={{ width: s * 2, height: s * 2, borderRadius: "50%", background: "#FFD34E", border: `${Math.max(4, s * 0.14)}px solid #2E2C26`, boxShadow: `inset 0 -${s * 0.18}px 0 #E0A21C`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: s * 1.1, color: "#B97A0E", boxSizing: "border-box" }}>¥</div>;
const COMIC_DOT: Record<string, string> = { "#F7C531": "#E39A1E", "#2E8FE8": "#1B5FB0", "#F59A23": "#D2661A", "#45C2D6": "#2A8FAA", "#2FA65A": "#1E7A40", "#E8453C": "#A8261F" };
const ComicBg: React.FC<{ c: string; c2: string; c3: string; lt: number; cx?: number; cy?: number }> = ({ c, c2, c3, lt, cx = 540, cy = 820 }) => {
  const N = 32, R = 2600, rot = lt * 4;
  const rays = Array.from({ length: N }).map((_, i) => { const a0 = ((i * 360) / N) * Math.PI / 180, a1 = (((i + 0.5) * 360) / N) * Math.PI / 180;
    return <polygon key={i} points={`${cx},${cy} ${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)}`} fill={c2} />; });
  const thin = Array.from({ length: 12 }).map((_, i) => { const a = ((i * 30 + 7) * Math.PI) / 180, w = 0.012;
    return <polygon key={`t${i}`} points={`${cx},${cy} ${cx + R * Math.cos(a - w)},${cy + R * Math.sin(a - w)} ${cx + R * Math.cos(a + w)},${cy + R * Math.sin(a + w)}`} fill={c3} />; });
  const dots = (x: string, y: string) => ({ position: "absolute" as const, width: 560, height: 560, [x]: -80, [y]: -80, backgroundImage: `radial-gradient(${c3} 32%, transparent 34%)`, backgroundSize: "26px 26px", WebkitMaskImage: `radial-gradient(circle at ${x === "left" ? "0%" : "100%"} ${y === "top" ? "0%" : "100%"}, #000 0%, transparent 70%)`, maskImage: `radial-gradient(circle at ${x === "left" ? "0%" : "100%"} ${y === "top" ? "0%" : "100%"}, #000 0%, transparent 70%)` });
  const SP: [number, number, number, number][] = [[150, 330, 34, 0], [910, 300, 40, 1], [120, 1080, 26, 1], [960, 960, 30, 0], [250, 1640, 36, 1], [860, 1700, 28, 0], [470, 210, 22, 0], [640, 1820, 24, 1], [70, 700, 22, 0], [1010, 620, 22, 1]];
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", transform: `rotate(${rot}deg)`, transformOrigin: `${cx}px ${cy}px` }}>{rays}{thin}</svg>
    <div style={dots("left", "top")} /><div style={dots("right", "top")} /><div style={dots("left", "bottom")} /><div style={dots("right", "bottom")} />
    <div style={{ position: "absolute", left: cx - 300, top: cy - 300, width: 600, height: 600, backgroundImage: `radial-gradient(${c3} 30%, transparent 32%)`, backgroundSize: "22px 22px", WebkitMaskImage: "radial-gradient(circle, rgba(0,0,0,0.55) 0%, transparent 65%)", maskImage: "radial-gradient(circle, rgba(0,0,0,0.55) 0%, transparent 65%)" }} />
    {SP.map(([x, y, s, coin], i) => { const tw = 0.85 + 0.2 * Math.sin(lt * 3 + i * 1.7); const r = coin ? Math.sin(lt * 2 + i) * 12 : lt * 25 + i * 30;
      return <div key={i} style={{ position: "absolute", left: x - s, top: y - s, transform: `scale(${tw}) rotate(${r}deg)` }}>{coin ? <MiniCoin s={s} /> : <Star5 s={s} fill="#FFF7A8" />}</div>; })}
  </div>;
};
// 冒頭の字幕：アメコミの吹き出し（白・黒フチ・網点の影）＋いつものフォント（Noto Sans JP 太字・チャコール）、大事な言葉は緑＋黄色マーカー
const Cap2: React.FC<{ t: number; chunks: [string, number][]; fs?: number }> = ({ t, chunks, fs = 64 }) => {
  const st = chunks[0][1];
  const k = Math.min(1, Math.max(0, (t - st) / 0.22));
  const s = k < 1 ? 0.6 + 0.5 * Math.sin(k * Math.PI * 0.75) : 1;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 262, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 2), transform: `scale(${s}) rotate(-2deg)` }}>
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, transform: "translate(14px,14px)", borderRadius: 30, backgroundImage: "radial-gradient(#2E2C26 34%, transparent 36%)", backgroundSize: "14px 14px" }} />
      <div style={{ position: "relative", background: "#FFFFFF", borderRadius: 30, padding: "18px 38px", border: "7px solid #2E2C26", textAlign: "center", lineHeight: 1.3 }}>
        {chunks.map(([s0, at], i) => <span key={i} style={{ opacity: t >= at ? 1 : 0.2 }}>{s0.split("*").map((x, j) => <span key={j} style={{ fontFamily: FONT, fontWeight: 900, fontSize: j % 2 ? fs * 1.08 : fs, color: j % 2 ? GRN : "#2E2C26", backgroundImage: j % 2 && t >= at ? "linear-gradient(transparent 60%, #FFE36E 60%)" : undefined }}>{x}</span>)}</span>)}
        <svg width={60} height={50} style={{ position: "absolute", left: "50%", bottom: -46, marginLeft: -20, overflow: "visible" }}><polygon points="0,0 44,0 8,44" fill="#fff" stroke="#2E2C26" strokeWidth={7} strokeLinejoin="round" /><rect x={-2} y={-9} width={50} height={10} fill="#fff" /></svg>
      </div>
    </div>
  </div>;
};

// ── 冒頭 v13：500万円（お金の袋）が旅をする＋子どもが12年で育つ（12/26 たいちさん「1と2」）──
// たいち・動く柄の背景・字幕・ピッピッは Pop7 のまま。時刻は前の声（v1）の時刻で書く（n2o で読み替え）
const MoneyBag: React.FC<{ h: number; sq?: number; open?: number }> = ({ h, sq = 0, open = 0 }) => GEN_AVAILABLE.has("k3_bag")
  ? <Img src={staticFile("gen/k3_bag.png")} style={{ height: h, width: "auto", display: "block", transform: `scaleY(${1 - sq * 0.18}) scaleX(${1 + sq * 0.14})`, transformOrigin: "50% 100%" }} />
  : <svg width={h * 0.9} height={h} viewBox="0 0 270 300" style={{ overflow: "visible", transform: `scaleY(${1 - sq * 0.18}) scaleX(${1 + sq * 0.14})`, transformOrigin: "50% 100%" }}>
    {/* コインがのぞく */}
    {[[105, 62], [140, 52], [172, 64]].map(([x, y], k) => <g key={k} transform={`translate(${x},${y - open * 18})`}><ellipse rx={24} ry={24} fill={GOLD} stroke={INK} strokeWidth={6} /><ellipse rx={12} ry={12} fill="none" stroke={GOLDD} strokeWidth={4} /></g>)}
    <path d="M95 80 Q60 120 40 190 Q22 268 135 286 Q248 268 230 190 Q210 120 175 80 Z" fill="#E9C98B" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M70 230 Q135 250 200 230" fill="none" stroke="#C9A462" strokeWidth={7} strokeLinecap="round" />
    <path d="M88 82 Q135 100 182 82 L176 66 Q135 80 94 66 Z" fill="#C99A52" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={135} cy={185} r={44} fill="#FFF3D1" stroke={INK} strokeWidth={7} />
    <text x={135} y={206} textAnchor="middle" fontFamily="Noto Sans JP" fontWeight={900} fontSize={60} fill={INK}>¥</text>
  </svg>;
// 放物線で a→b（at から dur 秒）
const arc = (t: number, at: number, dur: number, a: [number, number], b: [number, number], h: number) => {
  const p = Math.max(0, Math.min(1, (t - at) / dur)), e = eo(p);
  return { x: a[0] + (b[0] - a[0]) * e, y: a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * p) * h, p };
};
const land = (t: number, at: number) => (t < at ? 0 : Math.max(0, Math.sin((t - at) * 22)) * Math.max(0, 1 - (t - at) / 0.35)); // 着地のぷるん
const Tag: React.FC<{ c: string; fs?: number; children: React.ReactNode }> = ({ c, fs = 40, children }) => (
  <div style={{ ...K, fontSize: fs, color: INK, background: "#fff", border: `6px solid ${c}`, borderRadius: 16, padding: "2px 18px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${INK}` }}>{children}</div>
);
const KID: [string, string][] = [["k3_kid6", "kn_kid_elementary"], ["k3_kid12", "td_son3_jhs"], ["k3_kid18", "td_son3_univ"]];
const kidPic = (k: number) => (GEN_AVAILABLE.has(KID[k][0]) ? KID[k][0] : KID[k][1]);
const Intro8: React.FC<{ t: number }> = ({ t }) => {
  if (t > BOARD_AT + 0.55) return null;
  const wp = whip(t);
  const el: React.ReactNode[] = [];
  const S = (a: number, b: number) => t >= a && t < b;
  const outk = (end: number) => 1 - eo((t - end + 0.15) / 0.15); // 場面の終わりに消える
  // S0 もしも
  if (t < 0.78) "もしも".split("").forEach((ch, k) => {
    const at = 0.02 + k * 0.12, d = t - at; if (d < 0) return;
    const y = d < 0.2 ? -300 + 960 * Easing.in(Easing.quad)(d / 0.2) : 660 - Math.abs(Math.sin((d - 0.2) * 9)) * 50 * Math.max(0, 1 - (d - 0.2) / 0.5);
    el.push(<At key={`m${k}`} x={300 + k * 240} y={y} r={(k - 1) * 5} o={outk(0.78)}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 230, color: "#2E2C26", WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(46,44,38,0.25)" }}>{ch}</div></At>);
  });
  // S1 通帳 → 500万円の袋が飛び出す
  if (S(0.78, 2.62)) {
    const digits = "5,000,000", shown = Math.floor(interpolate(t, [1.26, 1.66], [0, digits.length], clamp));
    const down = eo((t - 1.76) / 0.35); // 袋が出たら通帳は下へ小さく
    el.push(<At key="pb" x={540} y={760 + down * 230} s={pop(t, 0.84) * (1 - down * 0.35)}>
      <div style={{ width: 800, background: "#fff", border: `9px solid ${INK}`, borderRadius: 30, boxShadow: `0 12px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ height: 92, background: GRN, color: "#fff", ...K, fontSize: 44, display: "flex", alignItems: "center", padding: "0 36px", justifyContent: "space-between" }}><span>普通預金 通帳</span><span style={{ fontSize: 32 }}>教育資金用</span></div>
        {[["日付", "お預入れ", "残高"], ["4/1", "", ""]].map((row, r) => <div key={r} style={{ display: "flex", padding: "16px 36px", borderBottom: "3px solid #EEE7D8", ...K, fontSize: r ? 46 : 32, color: r ? INK : "#9A9080" }}>
          <span style={{ width: 150 }}>{row[0]}</span><span style={{ width: 250 }}>{r ? (shown > 0 ? "500万円" : "") : row[1]}</span><span style={{ flex: 1, textAlign: "right" }}>{r ? digits.slice(0, shown) + (shown >= digits.length ? "円" : "") : row[2]}</span></div>)}
      </div>
    </At>);
    el.push(<Stream key="rain" t={t} at={0.9} n={12} a={[540, 260]} b={[540, 720]} h={0} gap={0.05} s={60} />);
    if (t >= 1.76) {
      const a = arc(t, 1.76, 0.38, [700, 800], [540, 700], 260);
      const s = a.p < 1 ? 0.3 + 0.7 * a.p : 1;
      el.push(<div key="bag" style={{ position: "absolute", left: a.x, top: a.y, transform: `translate(-50%,-100%) scale(${s}) rotate(${(1 - a.p) * -40}deg)`, transformOrigin: "50% 100%" }}><MoneyBag h={440} sq={land(t, 2.14)} /></div>);
      if (t >= 2.1) el.push(<At key="b5" x={540} y={760} s={sp(t, 2.1, 7, 260)} r={-4}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#2E2C26", WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(46,44,38,0.25)" }}>500<span style={{ fontSize: 72 }}>万円</span></div></At>);
      el.push(<Burst key="bb" at={2.14} x={540} y={520} c={YEL} n={20} r={340} />);
    }
  }
  // S2 3人へ分かれる
  const CX = [240, 540, 840], CC = [BLU, GRN, ORG], CN = ["Aさん", "Bさん", "Cさん"];
  if (S(2.56, 4.44)) {
    const bigOut = t >= 3.14;
    if (!bigOut) el.push(<div key="big" style={{ position: "absolute", left: 540, top: 700, transform: `translate(-50%,-100%) scale(${0.8 + 0.2 * (1 - eo((t - 2.56) / 0.3))}) rotate(${t > 2.95 ? Math.sin(t * 60) * 5 : 0}deg)`, transformOrigin: "50% 100%" }}><MoneyBag h={400} /></div>);
    if (bigOut && t < 3.4) el.push(<Burst key="pf" at={3.14} x={540} y={560} c="#fff" n={14} r={220} />);
    CX.forEach((x, k) => {
      const at = 2.66 + k * 0.1;
      el.push(<At key={`cd${k}`} x={x} y={930} s={pop(t, at)}>
        <div style={{ width: 250, height: 300, background: "#fff", border: `9px solid ${CC[k]}`, borderRadius: 28, boxShadow: `0 10px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 22 }}><Face n={FACE[k]} s={170} c={CC[k]} /><div style={{ marginTop: 14, ...K, fontSize: 44, color: CC[k] }}>{CN[k]}</div></div>
      </At>);
      if (bigOut) { const a = arc(t, 3.14 + k * 0.07, 0.42, [540, 640], [x, 770], 280);
        el.push(<div key={`sb${k}`} style={{ position: "absolute", left: a.x, top: a.y, transform: `translate(-50%,-100%) rotate(${(1 - a.p) * (k - 1) * 50}deg)`, transformOrigin: "50% 100%" }}><MoneyBag h={190} sq={land(t, 3.56 + k * 0.07)} /></div>); }
      if (t >= 3.88 + k * 0.08) el.push(<At key={`q${k}`} x={x} y={1130} s={sp(t, 3.88 + k * 0.08, 7, 260)}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#2E2C26", WebkitTextStroke: "12px #fff", paintOrder: "stroke fill" }}>？</div></At>);
    });
  }
  // S3・S4 子どもが育つ
  if (S(4.44, 7.04)) {
    const nAge = t < 5.52 ? 6 : Math.min(18, 6 + Math.floor((t - 5.52) / 0.065));
    const st = nAge < 12 ? 0 : nAge < 18 ? 1 : 2; // カレンダーの数字に合わせて 6歳 → 12歳 → 18歳
    const swAt = [4.6, 5.52 + 6 * 0.065, 5.52 + 12 * 0.065][st];
    const p = sp(t, swAt, 8, 260);
    const calOn = t >= 5.46;
    const kx = calOn ? 540 + 170 * eo((t - 5.46) / 0.3) : 540;
    el.push(<div key="kid" style={{ position: "absolute", left: kx, top: 1075, transform: `translate(-50%,-100%) scaleY(${0.78 + 0.22 * p}) scaleX(${1.14 - 0.14 * p})`, transformOrigin: "50% 100%" }}><Pic n={kidPic(st)} h={[470, 570, 650][st]} style={{ maxWidth: 560, objectFit: "contain" }} /></div>);
    const age = ["6歳", "12歳", "18歳"][st];
    if (!calOn) el.push(<At key="age" x={calOn ? 880 : 830} y={calOn ? 470 : 500} s={st === 0 ? sp(t, 4.94, 7, 260) : p} r={6}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#2E2C26", WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(46,44,38,0.25)", whiteSpace: "nowrap" }}>{age.replace("歳", "")}<span style={{ fontSize: 70 }}>歳</span></div></At>);
    if (calOn) {
      const n = nAge;
      const bump = t >= 6.14 ? 1 + 0.2 * Math.max(0, 1 - (t - 6.14) / 0.3) : 1;
      el.push(<At key="cal" x={280} y={760} s={pop(t, 5.5) * bump}>
        <div style={{ position: "relative", width: 340, height: 360, background: "#fff", border: `9px solid ${INK}`, borderRadius: 26, boxShadow: `0 12px 0 ${INK}`, overflow: "hidden" }}>
          <div style={{ height: 80, background: GRN, color: "#fff", ...K, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>子どもの年齢</div>
          <div style={{ textAlign: "center", ...K, fontSize: 150, color: INK, lineHeight: "250px" }}>{n}<span style={{ fontSize: 60 }}>歳</span></div>
        </div>
      </At>);
      // めくれて飛ぶページ
      for (let k = 0; k < 12; k++) { const d = t - (5.52 + k * 0.065); if (d < 0 || d > 0.5) continue; const q = d / 0.5;
        el.push(<div key={`pg${k}`} style={{ position: "absolute", left: 140 - q * (220 + k * 15), top: 640 - q * (300 + (k % 3) * 70), width: 280, height: 230, background: "#fff", border: `7px solid ${INK}`, borderRadius: 18, transform: `rotate(${-q * (200 + k * 20)}deg) scale(${1 - q * 0.5})`, opacity: 1 - q }} />); }
      if (t >= 6.14) el.push(<At key="ato" x={540} y={1010} s={sp(t, 6.14, 6, 260)} r={-3}><Chip c={RED} fs={64}>大学まで あと12年</Chip></At>);
      el.push(<Burst key="b12" at={6.16} x={280} y={760} c={YEL} n={18} r={300} />);
    }
  }
  // S5・S6 A：銀行 / B：株 （小さい袋が飛び込む）
  ([[7.04, 8.48, 0, 7.66, 7.9], [8.48, 9.98, 1, 9.12, 9.4]] as const).forEach(([a0, a1, k, atS, atC]) => {
    if (!S(a0, a1)) return;
    const c = CC[k];
    el.push(<At key={`f${k}`} x={250} y={560} s={pop(t, a0 + 0.08)}><Face n={FACE[k]} s={240} c={c} /></At>);
    el.push(<At key={`fn${k}`} x={250} y={730} s={pop(t, a0 + 0.14)}><Chip c={c} fs={46}>{CN[k]}</Chip></At>);
    const fly = arc(t, atS, 0.5, [250, 980], [770, k === 0 ? 800 : 700], 300);
    const inside = t >= atS + 0.5;
    if (!inside) el.push(<div key={`bg${k}`} style={{ position: "absolute", left: t < atS ? 250 : fly.x, top: t < atS ? 980 : fly.y, transform: `translate(-50%,-100%) scale(${t < atS ? pop(t, a0 + 0.2) : 1 - fly.p * 0.55})`, transformOrigin: "50% 100%" }}><MoneyBag h={210} /></div>);
    if (k === 0) {
      el.push(<At key="bank" x={770} y={640} s={pop(t, a0 + 0.2) * 1.05}>
        <div style={{ position: "relative" }}><BankIcon s={1} glow={inside ? Math.max(0, 1 - (t - atS - 0.5) / 0.5) : 0} />
          {/* 扉：袋が入ったら閉まる */}
          {[0, 1].map((j) => { const cl = eo((t - atS - 0.5) / 0.25); return <div key={j} style={{ position: "absolute", top: 120, left: j ? 180 : 180 - 70 * cl, width: 70 * cl, height: 134, background: "#8FA9C9", border: cl > 0 ? `6px solid ${INK}` : "none", boxSizing: "border-box" }} />; })}
        </div>
      </At>);
      if (t >= atC) { el.push(<At key="ca" x={770} y={900} s={sp(t, atC, 7, 240)}><Chip c={c} fs={50}>全部 銀行</Chip></At>);
        el.push(<At key="cv" x={770} y={1010} s={sp(t, atC + 0.25, 7, 240)}><Tag c={c} fs={40}>500万円のまま</Tag></At>); }
    } else {
      const wig = inside ? Math.sin((t - atS) * 14) * 26 * Math.min(1, (t - atS - 0.5) / 0.2) : 0;
      el.push(<At key="chart" x={770} y={600} s={pop(t, a0 + 0.2) * 1.05}><div style={{ transform: `rotate(${wig * 0.08}deg)` }}><ChartIcon t={t} at={atS + 0.5} up={wig} /></div></At>);
      if (t >= atC) el.push(<At key="cb" x={770} y={880} s={sp(t, atC, 7, 240)}><Chip c={c} fs={50}>全部 株</Chip></At>);
    }
    if (inside) el.push(<Burst key={`in${k}`} at={atS + 0.5} x={770} y={k === 0 ? 700 : 600} c={YEL} n={14} r={200} />);
  });
  // S7 C：袋がパカッと割れて半分ずつ
  if (S(9.98, 12.9)) {
    el.push(<At key="fc" x={230} y={560} s={pop(t, 10.06)}><Face n="ed_face_c" s={230} c={ORG} /></At>);
    el.push(<At key="fcn" x={230} y={725} s={pop(t, 10.12)}><Chip c={ORG} fs={46}>Cさん</Chip></At>);
    const cut = t >= 10.9, sx = eo((t - 10.9) / 0.25) * 70, rot = eo((t - 10.9) / 0.25) * 14;
    const halves: [number, [number, number], number][] = [[-1, [770, 520], 11.2], [1, [770, 900], 11.9]];
    halves.forEach(([d, b, at]) => {
      if (t >= at + 0.45) return;
      const a = arc(t, at, 0.45, [230 + d * sx, 1000], b, 220);
      const flying = t >= at;
      el.push(<div key={`h${d}`} style={{ position: "absolute", left: flying ? a.x : 230 + d * sx, top: flying ? a.y : 1000, transform: `translate(-50%,-100%) rotate(${d * rot}deg) scale(${flying ? 1 - a.p * 0.5 : 1})`, transformOrigin: "50% 100%", clipPath: cut ? (d < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)") : undefined, marginLeft: cut ? d * 50 : 0 }}><MoneyBag h={220} open={cut ? 1 : 0} /></div>);
    });
    if (t >= 10.9 && t < 11.15) el.push(<div key="slash" style={{ position: "absolute", left: 226, top: 760, width: 9, height: 260 * eo((t - 10.9) / 0.08), background: "#fff", boxShadow: "0 0 24px #fff", borderRadius: 5 }} />);
    el.push(<At key="cch" x={770} y={500} s={pop(t, 10.7) * 0.72}><ChartIcon t={t} at={10.8} up={t >= 11.65 ? Math.sin((t - 11.65) * 14) * 20 : 0} /></At>);
    if (t >= 11.24) el.push(<At key="ccl" x={770} y={660} s={sp(t, 11.24, 7, 240)}><Chip c={GRN} fs={42}>半分 株</Chip></At>);
    el.push(<At key="cbd" x={770} y={870} s={pop(t, 11.74) * 0.72}><BondIcon /></At>);
    if (t >= 12.24) el.push(<At key="ccr" x={770} y={1030} s={sp(t, 12.24, 7, 240)}><Chip c={ORG} fs={42}>半分 米国債</Chip></At>);
    if (t >= 12.4) el.push(<At key="cnote" x={770} y={1100} o={eo((t - 12.4) / 0.2)}><Tag c={ORG} fs={32}>＝アメリカの国の債券</Tag></At>);
    if (t >= 11.65 && t < 12.2) el.push(<Burst key="bl" at={11.65} x={770} y={500} c={YEL} n={12} r={170} />);
    if (t >= 12.35) el.push(<Burst key="br" at={12.35} x={770} y={870} c={YEL} n={12} r={170} seed={4} />);
  }
  // S8 3人の行き先が1画面に並ぶ（図解へ飛ぶ直前）
  if (t >= 12.9) {
    const icons = [<BankIcon key="i0" s={0.42} />, <ChartIcon key="i1" t={t} at={0} s={0.42} />, <div key="i2" style={{ display: "flex", gap: 4 }}><ChartIcon t={t} at={0} s={0.26} /><BondIcon s={0.27} /></div>];
    CX.forEach((x, k) => {
      el.push(<At key={`sf${k}`} x={x} y={560} s={pop(t, 12.9 + k * 0.05)}><Face n={FACE[k]} s={170} c={CC[k]} /></At>);
      el.push(<At key={`si${k}`} x={x} y={800} s={pop(t, 12.98 + k * 0.05)}><div style={{ background: "#fff", border: `8px solid ${CC[k]}`, borderRadius: 24, padding: 14, boxShadow: `0 8px 0 ${INK}` }}>{icons[k]}</div></At>);
      el.push(<At key={`sl${k}`} x={x} y={980} s={pop(t, 13.06 + k * 0.05)}><Chip c={CC[k]} fs={38}>{["全部 銀行", "全部 株", "半分ずつ"][k]}</Chip></At>);
    });
  }
  // 字幕（Pop7 と同じ）
  const ICAP: [number, [string, number][], number?][] = [
    [0.8, [["子どもの", 0.82], ["*教育資金*", 1.26]]],
    [2.6, [["3人が", 2.62], ["*別々の場所*に", 3.14], ["置いたら", 3.88]], 64],
    [4.5, [["子どもは", 4.54], ["*6歳*", 4.94]]],
    [5.44, [["大学まで、", 5.46], ["あと*12年*", 6.14]]],
    [7.1, [["Aさんは", 7.12], ["全部*銀行*に", 7.66]]],
    [8.54, [["Bさんは", 8.56], ["全部*株*に", 9.12]]],
    [10.0, [["Cさんは", 10.04], ["半分を*株*に、", 10.74]]],
    [11.72, [["半分は", 11.74], ["*米国債*に", 12.24], ["分けました", 12.86]], 72],
  ];
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  const IB: [number, MK, string, string, "iris" | "slash" | "up"][] = [
    [0, "guilloche", "#F7C531", "#FFE45C", "iris"], [0.78, "ledger", "#2FA65A", "#5CCB7E", "up"], [2.56, "stacks", "#F7C531", "#FFE45C", "up"],
    [4.44, "calendar", "#2FA65A", "#5CCB7E", "up"], [7.04, "vault", "#F7C531", "#FFE45C", "iris"], [8.48, "candle", "#2FA65A", "#5CCB7E", "up"],
    [9.98, "twolines", "#F7C531", "#FFE45C", "up"], [12.9, "guilloche", "#2FA65A", "#5CCB7E", "iris"],
  ];
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const bgLayer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={`bg${j}`} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><ComicBg c={c1} c2={c2} c3={COMIC_DOT[c1] ?? "rgba(0,0,0,0.18)"} lt={lt} cx={j % 2 ? 540 : 520} cy={j % 3 === 1 ? 760 : 880} /></div>; };
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * wp}px)` }}>
    {bi > 0 && t - IB[bi][0] < 0.22 ? bgLayer(bi - 1) : null}{bgLayer(bi)}
    {el}
    {ci >= 0 ? <Cap2 t={t} chunks={ICAP[ci][1]} fs={ICAP[ci][2] ? ICAP[ci][2]! * 0.8 : 62} /> : null}
  </div>;
};


// ── 図解：v7のグラフ（Kyoiku3Reel）を枠なしで背景に直接のせる ──
// 冒頭 → 図解：ピッピッとスピード線が走って、カメラが一気に下の図解へ飛ぶ（マーケ博士の入り方・12/26）
const WH0 = BOARD_AT + 0.2, WHD = 0.3;
const whip = (t: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, (t - WH0) / WHD)));
const Board: React.FC<{ t: number }> = ({ t }) => {
  if (t < WH0) return null;
  const w = whip(t);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w)}px)` }}>
    <Paper bg="#FBF6D8" />
    <Kyoiku3Reel board />
  </div>;
};
const Speed: React.FC<{ t: number }> = ({ t }) => {
  const el: React.ReactNode[] = [];
  [BOARD_AT - 0.34, BOARD_AT - 0.17, BOARD_AT, BOARD_AT + 0.14].forEach((at, b) => {
    for (let j = 0; j < 4; j++) {
      const d = t - at - j * 0.025; if (d < 0 || d > 0.2) continue;
      const y = 300 + rnd(b * 9 + j) * 1150, L = 300 + rnd(b * 5 + j + 40) * 500;
      const x = 1180 - (d / 0.2) * (1180 + L + 200);
      el.push(<div key={`${b}${j}`} style={{ position: "absolute", left: x, top: y, width: L, height: 8 + (j % 2) * 6, borderRadius: 8, background: "#fff", boxShadow: `0 0 0 4px ${INK}` }} />);
    }
  });
  // 着いたら「ポン」と輪が広がる
  const r = t - (WH0 + WHD);
  if (r > 0 && r < 0.45) { const q = eo(r / 0.45); el.push(<div key="ring" style={{ position: "absolute", left: 540 - 520 * q, top: 700 - 520 * q, width: 1040 * q, height: 1040 * q, borderRadius: "50%", border: `${18 * (1 - q) + 2}px solid ${GOLD}`, opacity: 1 - q }} />); }
  return <>{el}</>;
};
// ── たいちさん：ジョブズのように話しながら手と体を使う（12/25）──
// 声の大きさ（0〜1）
const useAmp = () => {
  const f = useCurrentFrame();
  const ad = useAudioData(staticFile("kyoiku3v2-narration.wav"));
  if (!ad) return 0;
  const v = visualizeAudio({ fps: 30, frame: f, audioData: ad, numberOfSamples: 16 });
  return Math.min(1, (v.reduce((x, y) => x + y, 0) / v.length) * 6);
};
// 話のフレーズごとのジェスチャー（最初の約1.4秒はジェスチャー、長いフレーズは残りを口パク）
const GEST: [number, string][] = [
  [13.6, "explain_both"], [14.96, "point_upright"], [17.28, "happy_big"], [18.74, "hand_cheek"],
  [20.14, "one_finger"], [22.36, "shock"], [23.52, "question"],
  [26.62, "clap"], [28.5, "point_upright"], [32.74, "explain_both"],
  [34.9, "point_upright"], [36.7, "head_hold"], [38.4, "worry"], [39.76, "two_fingers"], [40.9, "three_fingers"],
  [42.7, "point_upright"], [43.84, "explain_both"], [46.84, "stop_hand"], [48.48, "ok_circle"],
  [50.48, "relief"], [52.3, "hmm_doubt"],
  [54.1, "one_finger"], [56.02, "scared"], [58.68, "point_upright"], [60.56, "sad"],
  [63.6, "explain_both"], [66.12, "two_fingers"], [68.48, "point_up"], [71.42, "point_upright"], [73.54, "palm_right"], [76.38, "ok_hand"],
  [78.32, "talk"], [79.8, "one_finger"], [81.96, "wave_no"], [83.3, "explain_both"], [85.6, "thumbs_up"],
];
const HOLD = 1.4;
const TaichiTalk: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  if (t < BOARD_AT + 0.15) return null;
  let k = 0; GEST.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, g] = t < GEST[0][0] ? [BOARD_AT + 0.15, "talk"] as [number, string] : GEST[k];
  const next = k + 1 < GEST.length ? GEST[k + 1][0] : 99;
  const keep = g === "thumbs_up" || g === "head_hold" || g === "shock" || next - at0 < 2.3;
  const talking = g === "talk" || (!keep && t > at0 + HOLD);
  const pose = talking ? (amp > 0.45 ? "talk_open" : amp > 0.18 ? "talk_mid" : "talk_closed") : g;
  const swAt = talking && g !== "talk" ? at0 + HOLD : at0;
  const p = sp(t, swAt, 8, 260); // 切り替わる瞬間に弾む
  const enter = eo((t - BOARD_AT - 0.15) / 0.35);
  const bob = -amp * 16 + Math.sin(t * 3.1) * 4;           // 声に合わせて体が上下
  const lean = Math.sin(t * 1.7) * 2.2 + (pose.startsWith("point") ? 4 : 0) + (pose === "shock" || pose === "scared" ? -5 : 0);
  const H = 360;
  const isTalk = pose.startsWith("talk_");
  return <div style={{ position: "absolute", left: 240, top: 1505 + (1 - enter) * 420 + bob, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.86 + 0.14 * p}) scaleX(${1.1 - 0.1 * p})`, transformOrigin: "50% 100%" }}>
    {isTalk
      ? <div style={{ width: H * 0.68, height: H, overflow: "hidden", position: "relative" }}><Img src={staticFile(`gen/taichi_${pose}.png`)} style={{ position: "absolute", height: H * 900 / 866, left: "50%", top: -H * 20 / 866, transform: "translateX(-50%)" }} /></div>
      : <Pic n={`taichi_${pose}`} h={H} />}
  </div>;
};

export const Kyoiku3Pop8: React.FC = () => {
  const tn = useCurrentFrame() / 30;
  const t = n2o(tn); // 前の声の時刻に読み替え
  const amp = useAmp();
  const hits = [0.3, 1.76, 4.94, 6.44, 12.9];
  let shake = 0; hits.forEach((h) => { const d = t - h; if (d > 0 && d < 0.25) shake += Math.sin(d * 60) * 12 * (1 - d / 0.25); });
  const sf = (file: string, at: number, volume = 0.13) => ({ file: `user/${file}`, at: Math.round(o2n(at) * 30), volume });
  const cues = [
    { file: "user/u11", at: 0, volume: 0.15 },
    ...Array.from({ length: 7 }).map((_, k) => sf("u06", 1.14 + k * 0.12, 0.05)), sf("u04", 1.78, 0.15),
    sf("u03s", 3.14, 0.1), sf("u02s", 3.3, 0.1),
    ...Array.from({ length: 3 }).map((_, k) => sf("u06", 4.62 + k * 0.12, 0.05)), sf("u02s", 4.94, 0.15),
    sf("u03s", 6.1, 0.08), sf("u04", 6.44, 0.14),
    ...Array.from({ length: 4 }).map((_, k) => sf("u06", 7.66 + k * 0.17, 0.05)), sf("u08", 7.9, 0.13),
    ...Array.from({ length: 4 }).map((_, k) => sf("u06", 9.12 + k * 0.17, 0.05)), sf("u08", 9.4, 0.13),
    sf("u05s", 10.9, 0.12), sf("u08", 11.24, 0.12), sf("u08", 12.24, 0.12), sf("u09", 12.9, 0.11),
    sf("u03", BOARD_AT, 0.12),
    ...K3_CUES().filter((c) => c.at >= Math.round((o2n(BOARD_AT) + 0.2) * 30)),
  ];
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px) scale(${shake ? 1.03 : 1})` }}>
      <Intro8 t={t} />
      <Taichi t={t} amp={amp} />
      <Board t={t} />
      <Speed t={t} />
    </div>
    <Audio src={staticFile("kyoiku3v2-narration.wav")} />
    <SfxTrack cues={cues} />
  </AbsoluteFill>;
};
