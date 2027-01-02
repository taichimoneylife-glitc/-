import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, interpolateColors, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { K, clamp, INK, GOLD, GOLDD, Burst, Coin } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  教育資金3人「たいちオリジナル型」試作 v2（冒頭17秒） 12/25
//  ・背景＝「たいちの お金の街」：1本の通りを左から右へ旅していく。空の色が場面ごとに変わり、
//    太陽はコイン。家→銀行→株のビル→米国債の館→大学 が通りに並び、場面が変わるたびにカメラが横へ流れる
//  ・お金が主役：コインが降って山になる／山が3つに分かれて滑る／1枚ずつ弧を描いて建物へ入る／山が真ん中から割れる
//  ・かわもと型の“型”（キャラが下に立つ・大きな絵1つ＋太字字幕）だけ借り、柄やハンコなどの見た目は使わない
// ════════════════════════════════════════════════════════════════════
export const K3POP2_END = 17.25;
export const K3POP2_FRAMES = Math.round(K3POP2_END * 30);

const YEL = "#FFD43B", BLU = "#3D8BFF", GRN = "#22A35E", ORG = "#FF8A2B", RED = "#E8553B";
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
  { at: 13.38, sky: ["#17A39A", "#A6EEE6"], cam: 5000, pose: "taichi_full_walk_right" },
  { at: 14.88, sky: ["#3AA8F0", "#C4E8FF"], cam: 6000, pose: "taichi_full_present" },
];
const PAN = 0.42;
const scIdx = (t: number) => { let i = 0; SC.forEach((s, j) => { if (t >= s.at) i = j; }); return i; };
const camAt = (t: number) => {
  const i = scIdx(t);
  const from = i > 0 ? SC[i - 1].cam : SC[0].cam;
  let x = from + (SC[i].cam - from) * ease((t - SC[i].at) / PAN);
  if (i === 9) x += (t - SC[9].at - PAN > 0 ? (t - SC[9].at - PAN) * 260 : 0); // 子どもが大きくなる間は歩き続ける
  return x;
};
const skyAt = (t: number, k: 0 | 1) => {
  const i = scIdx(t);
  if (i === 0) return SC[0].sky[k];
  const p = ease((t - SC[i].at) / 0.3);
  return interpolateColors(p, [0, 1], [SC[i - 1].sky[k], SC[i].sky[k]]);
};

// ── 通りの建物（自作のシンプルな線画）──
const B = (x: number, w: number, h: number, fill: string, children?: React.ReactNode) => (
  <g transform={`translate(${x - w / 2},${HORIZON - h})`}>{children ?? <rect width={w} height={h} rx={10} fill={fill} stroke={INK} strokeWidth={6} />}</g>
);
const Street: React.FC = () => (
  <g>
    {/* 家 */}
    <g transform={`translate(${420 - 120},${HORIZON - 210})`}>
      <polygon points="0,90 120,0 240,90" fill="#E8553B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={20} y={88} width={200} height={122} fill="#FFF4DE" stroke={INK} strokeWidth={6} />
      <rect x={100} y={130} width={44} height={80} fill="#B5763C" stroke={INK} strokeWidth={5} />
      <rect x={40} y={115} width={40} height={36} fill="#9AD3FF" stroke={INK} strokeWidth={5} />
      <rect x={162} y={115} width={40} height={36} fill="#9AD3FF" stroke={INK} strokeWidth={5} />
    </g>
    {/* 木と小さな家（すき間） */}
    {[900, 1300, 1950, 2250, 3050, 3950, 4900, 5350, 5700].map((x, i) => (
      <g key={i} transform={`translate(${x},${HORIZON})`}>
        <rect x={-8} y={-70} width={16} height={70} fill="#8A5A2B" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-100} r={48 + (i % 3) * 8} fill={i % 2 ? "#4CBF6B" : "#3AA65A"} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    {[1120, 1750, 5150].map((x, i) => B(x, 150, 120 + i * 20, ["#FFE08A", "#FFC2D4", "#C8E6FF"][i]))}
    {/* 銀行 */}
    <g transform={`translate(${2600 - 170},${HORIZON - 250})`}>
      <polygon points="0,70 170,0 340,70" fill="#DCE9F7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={10} y={70} width={320} height={22} fill="#C9D9EC" stroke={INK} strokeWidth={5} />
      {[40, 110, 200, 270].map((cx) => <rect key={cx} x={cx} y={92} width={30} height={130} fill="#fff" stroke={INK} strokeWidth={5} />)}
      <rect x={140} y={140} width={60} height={82} fill={BLU} stroke={INK} strokeWidth={5} />
      <rect x={0} y={222} width={340} height={28} fill="#C9D9EC" stroke={INK} strokeWidth={6} />
      <text x={170} y={58} textAnchor="middle" style={{ ...K, fontSize: 34 }} fill={INK}>銀行</text>
    </g>
    {/* 株のビル（窓に上がる線） */}
    <g transform={`translate(${3500 - 120},${HORIZON - 330})`}>
      <rect width={240} height={330} rx={12} fill="#E5F7EC" stroke={INK} strokeWidth={6} />
      <rect x={24} y={30} width={192} height={120} rx={8} fill="#123B2A" stroke={INK} strokeWidth={5} />
      <polyline points="40,130 80,100 110,115 150,70 200,48" fill="none" stroke="#4CE08A" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={30 + c * 66} y={175 + r * 46} width={46} height={30} fill="#A9EBC4" stroke={INK} strokeWidth={4} />))}
      <text x={120} y={-14} textAnchor="middle" style={{ ...K, fontSize: 38 }} fill={INK}>株</text>
    </g>
    {/* 米国債の館（巻物の紋） */}
    <g transform={`translate(${4400 - 160},${HORIZON - 260})`}>
      <rect y={60} width={320} height={200} rx={10} fill="#FFF1DE" stroke={INK} strokeWidth={6} />
      <polygon points="-10,62 160,0 330,62" fill={ORG} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={110} y={95} width={100} height={64} rx={10} fill="#FFFDF4" stroke={INK} strokeWidth={5} />
      <circle cx={160} cy={160} r={14} fill={RED} stroke={INK} strokeWidth={4} />
      <rect x={135} y={190} width={50} height={70} fill="#B5763C" stroke={INK} strokeWidth={5} />
      <text x={160} y={-12} textAnchor="middle" style={{ ...K, fontSize: 34 }} fill={INK}>米国債</text>
    </g>
    {/* 大学（時計台） */}
    <g transform={`translate(${6300 - 200},${HORIZON - 360})`}>
      <rect x={150} y={0} width={100} height={170} fill="#F3E6D3" stroke={INK} strokeWidth={6} />
      <circle cx={200} cy={60} r={34} fill="#fff" stroke={INK} strokeWidth={5} />
      <line x1={200} y1={60} x2={200} y2={38} stroke={INK} strokeWidth={5} /><line x1={200} y1={60} x2={218} y2={66} stroke={INK} strokeWidth={5} />
      <rect y={170} width={400} height={190} rx={8} fill="#F3E6D3" stroke={INK} strokeWidth={6} />
      {[30, 110, 250, 330].map((x) => <rect key={x} x={x} y={210} width={44} height={60} fill="#9AD3FF" stroke={INK} strokeWidth={4} />)}
      <rect x={170} y={270} width={60} height={90} fill="#8A5A2B" stroke={INK} strokeWidth={5} />
      <text x={200} y={-16} textAnchor="middle" style={{ ...K, fontSize: 38 }} fill={INK}>大学</text>
    </g>
  </g>
);

// ── 背景ぜんぶ：空（グラデ）＋コインの太陽＋雲＋遠くの丘＋通り＋野原の道 ──
const World: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const top = skyAt(t, 0), bot = skyAt(t, 1);
  const sunSpin = t * 1.6;
  return <>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${top}, ${bot} 60%)` }} />
    {/* コインの太陽：ゆっくり回って時々キラッ */}
    <div style={{ position: "absolute", left: 930, top: 300, transform: `translate(-50%,-50%)` }}>
      <div style={{ position: "absolute", left: -80, top: -80, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(rgba(255,240,170,0.7), rgba(255,240,170,0) 70%)" }} />
      <div style={{ marginLeft: -45, marginTop: -45 }}><Coin s={90} spin={sunSpin} /></div>
    </div>
    {/* 雲（遠いほどゆっくり流れる） */}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const x = ((i * 520 - cam * 0.25 - t * 18) % 3120 + 3120) % 3120 - 300;
      const y = 380 + (i % 3) * 120;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: 220, height: 70, borderRadius: 40, background: "rgba(255,255,255,0.85)", boxShadow: "60px -24px 0 -6px rgba(255,255,255,0.85), -50px -10px 0 -14px rgba(255,255,255,0.85)" }} />;
    })}
    {/* 遠くの丘 */}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M ${-((cam * 0.45) % 600) - 600} ${HORIZON - 40} ${Array.from({ length: 6 }).map((_, k) => `q 150 -110 300 0 t 300 0`).join(" ")} V 1920 H -1200 Z`} fill="rgba(255,255,255,0.35)" />
    </svg>
    {/* 通り */}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(${540 - cam},0)`}><Street /></g>
      {/* 野原と道 */}
      <rect x={0} y={HORIZON} width={1080} height={770} fill="#8FD46E" stroke={INK} strokeWidth={0} />
      <line x1={0} y1={HORIZON} x2={1080} y2={HORIZON} stroke={INK} strokeWidth={6} />
      <rect x={0} y={1400} width={1080} height={120} fill="#F2DDB0" />
      {Array.from({ length: 12 }).map((_, k) => { const x = ((k * 140 - cam) % 1680 + 1680) % 1680 - 140; return <rect key={k} x={x} y={1452} width={70} height={14} rx={7} fill="#fff" opacity={0.85} />; })}
      {Array.from({ length: 10 }).map((_, k) => { const x = ((k * 260 - cam * 1.2) % 2600 + 2600) % 2600 - 200; return <g key={k} transform={`translate(${x},${1240 + (k % 3) * 40})`}><path d="M0 0 q 10 -26 20 0 q 10 -20 20 0" fill="none" stroke="#5BAA45" strokeWidth={5} strokeLinecap="round" /></g>; })}
    </svg>
  </>;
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
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${r}deg)`, opacity: o }}>{children}</div>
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
  if (i === 1 || i === 2) { // 500万円：コインが降って山になる → 3つに分かれて滑る
    const split = i === 2 ? eo((t - 3.14) / 0.45) : 0;
    if (i === 1) el.push(<Rain key="rain" t={t} at={0.86} n={36} x={540} y={720} w={400} dur={0.85} />);
    if (i === 2) {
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
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 90, background: RED, border: `10px solid ${INK}`, borderRadius: "30px 30px 0 0" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", ...K, fontSize: 150, color: INK, lineHeight: 1 }}>{t < 6.1 ? "" : 12 - left}<span style={{ fontSize: 60 }}>{t < 6.1 ? "" : "年"}</span></div>
      </div>
    </At>);
    Array.from({ length: 12 }).forEach((_, k) => { const d = t - fly(k); if (d < 0 || d > 0.6) return; const p = d / 0.6;
      el.push(<div key={`pg${k}`} style={{ position: "absolute", left: 400 + p * (300 + k * 30), top: 430 - p * (360 + (k % 3) * 80), width: 280, height: 260, background: "#fff", border: `8px solid ${INK}`, borderRadius: 20, transform: `rotate(${p * (200 + k * 20)}deg) scale(${1 - p * 0.5})`, opacity: 1 - p }} />); });
    el.push(<Burst key="b12" at={6.46} x={540} y={600} c={YEL} n={18} r={300} />);
  }
  if (i === 5 || i === 6) { // A：全部銀行 / B：全部株 → 山のコインが1枚ずつ弧を描いて入る
    const A = i === 5, at0 = A ? 7.12 : 8.56, atAll = A ? 7.66 : 9.12, c = A ? BLU : GRN;
    const sent = Array.from({ length: 14 }).filter((_, k) => t >= atAll + k * 0.05 + 0.42).length;
    el.push(<At key="f" x={250} y={390} s={pop(t, at0)} r={-4}><Face n={A ? "ed_face_a" : "ed_face_b"} s={270} c={c} /></At>);
    el.push(<At key="fl" x={250} y={565} s={pop(t, at0 + 0.1)}><Chip c={c} fs={46}>{A ? "Aさん" : "Bさん"}</Chip></At>);
    el.push(<Pile key="pl" x={250} y={765} count={14 - sent} w={210} s={1.1} />);
    el.push(<At key="ic" x={740} y={480} s={pop(t, at0 + 0.15) * 1.15}>{A ? <BankIcon glow={sent >= 14 ? Math.max(0, 1 - (t - atAll - 1.1) / 0.5) : 0} /> : <ChartIcon t={t} at={atAll + 0.3} up={sent * 3} />}</At>);
    el.push(<Stream key="st" t={t} at={atAll} n={14} a={[250, 730]} b={[740, A ? 450 : 480]} h={280} />);
    if (t > (A ? 7.9 : 9.4)) el.push(<At key="all" x={740} y={730} s={sp(t, A ? 7.9 : 9.4, 7, 240)}><Chip c={c} fs={50}>{A ? "全部 銀行" : "全部 株"}</Chip></At>);
  }
  if (i === 7 || i === 8) { // C：山が真ん中から割れて、半分は株・半分は米国債へ
    el.push(<At key="f" x={540} y={i === 7 ? 380 : 300} s={pop(t, 10.04) * (i === 8 ? 0.7 : 1)} r={-3}><Face n="ed_face_c" s={240} c={ORG} /></At>);
    const cut = t >= 10.9;
    const sx = eo((t - 10.9) / 0.3) * 70;
    const sentL = Array.from({ length: 8 }).filter((_, k) => t >= 11.2 + k * 0.05 + 0.42).length;
    const sentR = Array.from({ length: 8 }).filter((_, k) => t >= 11.9 + k * 0.05 + 0.42).length;
    el.push(<Pile key="L" x={540 - sx} y={720} count={8 - sentL} w={150} />);
    el.push(<Pile key="R" x={540 + sx} y={720} count={8 - sentR} w={150} />);
    if (cut && t < 11.3) el.push(<div key="slash" style={{ position: "absolute", left: 535, top: 520, width: 10, height: 260 * eo((t - 10.9) / 0.1), background: "#fff", boxShadow: "0 0 24px #fff", borderRadius: 5 }} />);
    el.push(<At key="chart" x={210} y={480} s={pop(t, 10.6) * 0.78}><ChartIcon t={t} at={10.7} up={sentL * 3} /></At>);
    el.push(<Stream key="sL" t={t} at={11.2} n={8} a={[480, 690]} b={[210, 470]} h={220} />);
    if (t > 11.24) el.push(<At key="cL" x={210} y={640} s={sp(t, 11.24, 7, 240)}><Chip c={GRN} fs={42}>半分 株</Chip></At>);
    if (i === 8) {
      el.push(<At key="bond" x={870} y={480} s={pop(t, 11.74) * 0.78}><BondIcon /></At>);
      el.push(<Stream key="sR" t={t} at={11.9} n={8} a={[600, 690]} b={[870, 470]} h={220} />);
      if (t > 12.24) el.push(<At key="cR" x={870} y={640} s={sp(t, 12.24, 7, 240)}><Chip c={ORG} fs={42}>半分 米国債</Chip></At>);
      el.push(<Burst key="bd" at={12.9} x={870} y={470} c={YEL} n={14} r={180} />);
      el.push(<Burst key="bc" at={12.9} x={210} y={470} c={YEL} n={14} r={180} seed={5} />);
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

// ── たいちさん：道の上に立つ。カメラが流れる間は歩くポーズ ──
const Taichi: React.FC<{ t: number }> = ({ t }) => {
  const i = scIdx(t);
  const moving = i > 0 && t - SC[i].at < PAN && SC[i].cam !== SC[i - 1].cam;
  const jump = i === 10 && t > 16.34 ? Math.abs(Math.sin((t - 16.34) * 7)) * 60 * Math.max(0, 1 - (t - 16.34) / 0.9) : 0;
  const pose = i === 10 && t > 16.34 ? "taichi_full_jump" : moving || i === 9 ? (Math.floor(t * 6) % 2 ? "taichi_full_walk_right" : "taichi_full_stand") : SC[i].pose;
  const p = sp(t, SC[i].at + (moving ? PAN : 0), 7, 260);
  const enter = (1 - eo((t - 0.1) / 0.3)) * 600; // 最初は下から飛び出す
  return <div style={{ position: "absolute", left: 540, top: 1500 + enter - jump, transform: `translate(-50%,-100%) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={pose} h={430} style={{ position: "relative" }} />
  </div>;
};

export const Kyoiku3Pop2: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const hits = [0.3, 1.76, 4.94, 6.44, 12.9, 16.34];
  let shake = 0; hits.forEach((h) => { const d = t - h; if (d > 0 && d < 0.25) shake += Math.sin(d * 60) * 12 * (1 - d / 0.25); });
  const sf = (file: string, at: number, volume = 0.13) => ({ file: `user/${file}`, at: Math.round(at * 30), volume });
  const cues = [
    { file: "user/u11", at: 0, volume: 0.15 },
    ...Array.from({ length: 7 }).map((_, k) => sf("u06", 1.14 + k * 0.12, 0.05)), sf("u04", 1.78, 0.15),
    sf("u03s", 3.14, 0.1), sf("u02s", 3.3, 0.1),
    ...Array.from({ length: 3 }).map((_, k) => sf("u06", 4.62 + k * 0.12, 0.05)), sf("u02s", 4.94, 0.15),
    sf("u03s", 6.1, 0.08), sf("u04", 6.44, 0.14),
    ...Array.from({ length: 4 }).map((_, k) => sf("u06", 7.66 + k * 0.17, 0.05)), sf("u08", 7.9, 0.13),
    ...Array.from({ length: 4 }).map((_, k) => sf("u06", 9.12 + k * 0.17, 0.05)), sf("u08", 9.4, 0.13),
    sf("u05s", 10.9, 0.12), sf("u08", 11.24, 0.12), sf("u08", 12.24, 0.12), sf("u09", 12.9, 0.11),
    sf("u02s", 13.44, 0.09), sf("u02s", 13.94, 0.09), sf("u02s", 14.36, 0.09),
    sf("u09", 16.3, 0.11),
  ];
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <World t={t} />
      <Content t={t} />
      <Taichi t={t} />
    </div>
    <Sequence durationInFrames={Math.round(16.95 * 30)}><Audio src={staticFile("kyoiku3-narration.wav")} volume={(fr) => interpolate(fr, [Math.round(16.8 * 30), Math.round(16.95 * 30)], [1, 0], clamp)} /></Sequence>
    <SfxTrack cues={cues} />
  </AbsoluteFill>;
};
