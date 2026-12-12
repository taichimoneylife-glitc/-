import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { F } from "./components/zukaiKit";
import { FONT_SERIF } from "./components/font";
import { clamp } from "./components/emphKit";
import { LINES, T, END, SA, SB, at20, NOTE, tt, ease, INOUT, OUT, rnd, lineAt } from "./retire/common";

// ════════════════════════════════════════════════════════════════════
//  お試し③「川」：お金＝水の流れ。川の太さ＝残っているお金。1枚の長い地図をカメラが下へたどる（参考⑫の流れ図の形）
//  上の池（退職金2,000万）→ 2本に分かれる → Aの川を下る（毎年わき道へ100万流れ出て、どんどん細る → 86歳で干上がる）
//  → 上へ戻ってBの川を下る（半分は金色の水路＝米国債。毎年そこから50万が跳ねて本流に入る → 85歳で水路が合流してまた太くなる）
//  → 引いて2本の終わりを比べる → 全体の地図を引きで見せてしめ
//  色：濃い赤の背景・白く光る明朝・水は白、米国債は金
// ════════════════════════════════════════════════════════════════════
const W = "#FFF6F0", GOLD = "#FFD27A", SOFT = "rgba(255,240,235,0.55)", PINK = "#FFB3B3";
const SER: React.CSSProperties = { fontFamily: FONT_SERIF, fontWeight: 900 };
const GLOW = "0 0 18px rgba(255,255,255,0.55), 0 0 4px rgba(255,255,255,0.4)";
const GGLOW = "0 0 18px rgba(255,210,122,0.7)";

const ageA = (t: number) => interpolate(t, [T("a3"), T("a4") + 0.2, T("a5") + 0.2], [65, 75, 85], clamp);
const ageB = (t: number) => interpolate(t, [T("b3") + 0.3, T("b9")], [65, 85], clamp);
const yearAtB = (y: number) => interpolate(y, [65, 85], [T("b3") + 0.3, T("b9")]);
const Y0 = 1000, PY = 110;
const yOf = (age: number) => Y0 + (age - 65) * PY;
const ageOf = (y: number) => 65 + (y - Y0) / PY;
const wv = (v: number) => 10 + Math.max(0, v) * 0.075;
const XA = 260, XB = 620, XG = 790;
const mx = (base: number, y: number) => base + Math.sin((y - Y0) / 240) * 14;

// ── カメラ ───────────────────────────────────────
type Cam = { x: number; y: number; s: number };
const SEG: [number, (t: number) => Cam][] = [
  [0, (t) => ({ x: 540, y: 500 - t * 14, s: 1.06 - t * 0.02 })],
  [T("o2") - 0.1, () => ({ x: 540, y: 720, s: 0.9 })],
  [T("o3") - 0.2, () => ({ x: 480, y: 880, s: 0.95 })],
  [T("a1") - 0.35, () => ({ x: 380, y: 1060, s: 1.25 })],
  [T("a3"), (t) => ({ x: 380, y: yOf(ageA(t)) + 60, s: 1.25 })],
  [T("a7") - 0.2, () => ({ x: 380, y: yOf(85.7), s: 1.25 })],
  [T("a9") - 0.2, () => ({ x: 380, y: yOf(85.6) + 60, s: 1.12 })],
  [T("b1") - 0.55, () => ({ x: 700, y: 1040, s: 1.25 })],
  [T("b3"), (t) => ({ x: 700, y: yOf(ageB(t)) + 60, s: 1.25 })],
  [T("b10") - 0.2, () => ({ x: 700, y: yOf(85) + 80, s: 1.2 })],
  [T("b13") - 0.2, () => ({ x: 680, y: yOf(85) + 260, s: 1.12 })],
  [T("c1") - 0.45, () => ({ x: 480, y: yOf(84.6), s: 0.78 })],
  [T("c5") - 0.25, (t) => ({ x: 540, y: 1950 + (t - T("c5")) * 70, s: 0.4 + Math.max(0, t - T("c5")) * 0.025 })],
];
const cam = (t: number): Cam => {
  let p = SEG[0][1](t);
  for (let i = 1; i < SEG.length; i++) {
    const [st, fn] = SEG[i];
    const k = interpolate(t, [st, st + 0.85], [0, 1], { ...clamp, easing: INOUT });
    if (k <= 0) break;
    const q = fn(t);
    p = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, s: p.s + (q.s - p.s) * k };
  }
  return p;
};

// ── 川の形 ──────────────────────────────────────
const bank = (base: number, y0: number, y1: number, width: (y: number) => number) => {
  if (y1 <= y0 + 1) return "";
  const L: string[] = [], R: string[] = [];
  for (let y = y0; y <= y1; y += 14) { const x = mx(base, y), w = width(y) / 2; L.push(`${x - w},${y}`); R.push(`${x + w},${y}`); }
  const x = mx(base, y1), w = width(y1) / 2;
  L.push(`${x - w},${y1}`); R.push(`${x + w},${y1}`);
  return [...L, ...R.reverse()].join(" ");
};
const flowLines = (base: number, y0: number, y1: number, width: (y: number) => number, f: number, key: string, col = "rgba(150,10,30,0.28)") =>
  y1 <= y0 + 1 ? null : [-0.27, 0, 0.27].map((k, i) => {
    const pts: string[] = [];
    for (let y = y0; y <= y1; y += 20) pts.push(`${mx(base, y) + k * width(y)},${y}`);
    return <polyline key={key + i} points={pts.join(" ")} fill="none" stroke={col} strokeWidth={5} strokeDasharray="18 36" strokeDashoffset={-f * 5 - i * 11} strokeLinecap="round" />;
  });

// 世界の中に置く文字
const Lbl: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; align?: "left" | "center" | "right"; size?: number; c?: string; glow?: string }> = ({ x, y, at, out, children, align = "left", size = 46, c = W, glow = GLOW }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.4)) return null;
  const k = ease(f, at, 0.5);
  const o = out !== undefined ? 1 - ease(f, out, 0.4) : 1;
  const blur = (1 - k) * 10;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tx}, ${(1 - k) * 24}px)`, opacity: k * o, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...SER, fontSize: size, color: c, textShadow: glow, whiteSpace: "nowrap", textAlign: align, lineHeight: 1.3 }}>{children}</div>;
};

// ── 地図（世界）──────────────────────────────────
const World: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  // 池と分かれ道
  const pool = ease(f, 0.1, 0.9);
  const fork = ease(f, T("o2"), 1.1, INOUT);
  const forkA = "M540,470 C540,720 260,720 260,1000";
  const forkB = "M540,470 C540,720 620,720 620,1000";
  // A
  const aRun = t >= T("a3");
  const headA = !aRun ? Y0 : Math.min(yOf(85), yOf(ageA(t)));
  const dry = ease(f, T("a8") - 0.1, 0.7, INOUT);
  const wA = (y: number) => y <= yOf(85) ? wv(at20(SA, ageOf(y))) : Math.max(4, wv(88) * (1 - (y - yOf(85)) / 110));
  const headA2 = headA + (t >= T("a8") - 0.1 ? 110 * dry : 0);
  // B
  const moved = ease(f, T("b1") + 0.5, 0.9, INOUT);
  const bRun = t >= T("b3");
  const headB = !bRun ? Y0 : Math.min(yOf(85), yOf(ageB(t)));
  const merge = ease(f, T("b11") + 0.2, 1.1, INOUT);
  const wB = (y: number) => {
    if (y <= yOf(85)) return wv(at20(SB, ageOf(y)));
    return wv(44 + 1000 * Math.min(1, merge * 1.4) * interpolate(y, [yOf(85), yOf(85) + 120], [0.15, 1], clamp));
  };
  const tailB = t >= T("b11") ? yOf(85) + 230 * merge : headB;
  // 金色の水路（米国債）
  const gold = "M640,1000 C640,1090 790,1070 790,1160 L790,3150 C790,3260 640,3230 640,3330";
  const gLen = 120 + 2000 + 300; // おおよその長さ
  const gHead = t < T("b2") - 0.3 ? 0 : interpolate(t, [T("b2") - 0.3, T("b2") + 0.6], [0, 260], clamp) + (bRun ? Math.max(0, Math.min(1990, headB - 1160)) : 0) + (t >= T("b11") ? 300 * merge : 0);
  return <>
    <svg width={1080} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="wat" x1="0" x2="1"><stop offset="0" stopColor="#FFE9E4" /><stop offset="0.5" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFE2DC" /></linearGradient>
        <linearGradient id="gw" x1="0" x2="1"><stop offset="0" stopColor="#F7B84B" /><stop offset="0.5" stopColor="#FFE6A8" /><stop offset="1" stopColor="#F2AE3A" /></linearGradient>
      </defs>
      {/* 年の目盛り（うすい点線） */}
      {[65, 70, 75, 80, 85].map((a) => <g key={a} opacity={0.22}><line x1={40} x2={1040} y1={yOf(a)} y2={yOf(a)} stroke={W} strokeWidth={2} strokeDasharray="6 14" /></g>)}
      {/* これから流れる道（うすい点線の岸） */}
      {[[XA, 1000, 3310], [XB, 1000, 3200]].map(([b, y0, y1], i) => <g key={i} opacity={0.18}>
        {[-1, 1].map((sgn) => <polyline key={sgn} points={Array.from({ length: Math.ceil((y1 - y0) / 30) + 1 }, (_, j) => { const y = y0 + j * 30; return `${mx(b, y) + sgn * 70},${y}`; }).join(" ")} fill="none" stroke={W} strokeWidth={2} strokeDasharray="4 12" />)}
      </g>)}
      {/* 池のさざなみ */}
      {[0, 1, 2].map((i) => { const d = ((f / 45) + i / 3) % 1; return <ellipse key={i} cx={540} cy={430} rx={250 + d * 160} ry={120 + d * 80} fill="none" stroke={W} strokeWidth={3} opacity={(1 - d) * 0.4 * pool} />; })}
      {/* 池 */}
      <g filter="url(#glow)" opacity={pool}>
        <ellipse cx={540} cy={430} rx={250 * (0.6 + 0.4 * pool)} ry={120 * (0.6 + 0.4 * pool)} fill="url(#wat)" />
      </g>
      <ellipse cx={540} cy={430} rx={210} ry={92} fill="none" stroke="rgba(150,10,30,0.25)" strokeWidth={4} strokeDasharray="20 30" strokeDashoffset={-f * 3} opacity={pool} />
      {/* 分かれ道 */}
      {[forkA, forkB].map((d, i) => <g key={i}>
        <path d={d} fill="none" stroke="url(#wat)" strokeWidth={wv(2000)} strokeLinecap="butt" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fork} filter="url(#glow)" />
        {fork > 0.98 ? [-60, 0, 60].map((dx) => <path key={dx} d={d} transform={`translate(${dx * 0.7},0)`} fill="none" stroke="rgba(150,10,30,0.25)" strokeWidth={5} strokeDasharray="18 36" strokeDashoffset={-f * 5} strokeLinecap="round" />) : null}
      </g>)}
      <g opacity={t >= T("b1") - 0.5 && t < T("c1") - 0.4 ? 0.3 : 1}>
      {/* Aの川 */}
      <g filter="url(#glow)"><polygon points={bank(XA, Y0, headA2, wA)} fill="url(#wat)" opacity={1 - 0.6 * (t >= T("a8") ? dry : 0) * 0} /></g>
      {flowLines(XA, Y0, headA2, wA, f, "fa")}
      {/* Aの毎年のわき道（旅行・暮らしへ流れ出る） */}
      {Array.from({ length: 20 }).map((_, i) => {
        const y = yOf(65.55 + i);
        if (!aRun || headA < y) return null;
        const x0 = mx(XA, y) - wA(y) / 2 + 6;
        const k = Math.min(1, (headA - y) / 40);
        return <g key={i} opacity={0.85}>
          <path d={`M${x0},${y} C${x0 - 60},${y} ${x0 - 70},${y + 30} ${x0 - 110},${y + 70}`} fill="none" stroke={W} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
          {[0, 1, 2].map((j) => { const d = ((f / 20 + j / 3 + i * 0.13) % 1); return <circle key={j} cx={x0 - 110 - d * 30} cy={y + 70 + d * 60} r={6} fill={W} opacity={(1 - d) * k} />; })}
        </g>;
      })}
      {/* Aの干上がった所（ひび） */}
      {t >= T("a8") ? <g opacity={ease(f, T("a8") + 0.4, 0.5)} stroke={PINK} strokeWidth={4} fill="none" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => { const y = yOf(86) + 20 + i * 34, x = XA - 60 + rnd(i) * 120; return <path key={i} d={`M${x},${y} l${14 + rnd(i + 3) * 20},${10} l${-8},${16} l${18},${8}`} />; })}
      </g> : null}
      </g>
      <g opacity={t >= T("a1") && t < T("b1") - 0.5 ? 0.3 : 1}>
      {/* 金色の水路（米国債） */}
      {gHead > 0 ? <>
        <path d={gold} fill="none" stroke="url(#gw)" strokeWidth={wv(1000)} strokeLinecap="butt" pathLength={gLen} strokeDasharray={`${gHead} ${gLen}`} filter="url(#glow)" opacity={t >= T("b11") ? 1 : 1} />
        <polyline points={Array.from({ length: 50 }, (_, j) => { const y = 1160 + j * 40; return `${XG},${Math.min(y, 1160 + Math.max(0, gHead - 260))}`; }).join(" ")} fill="none" stroke="rgba(150,70,0,0.3)" strokeWidth={5} strokeDasharray="18 36" strokeDashoffset={-f * 5} />
      </> : null}
      {/* Bの川（預金） */}
      <g filter="url(#glow)"><polygon points={bank(XB, Y0, Math.max(headB, tailB), wB)} fill="url(#wat)" /></g>
      {flowLines(XB, Y0, Math.max(headB, tailB), wB, f, "fb")}
      {/* Bの毎年：わき道へ（使う）と、金の水路から跳ねてくる利息 */}
      {Array.from({ length: 20 }).map((_, i) => {
        const y = yOf(65.55 + i);
        if (!bRun || headB < y) return null;
        const x0 = mx(XB, y) - wB(y) / 2 + 6;
        const xr = mx(XB, y) + wB(y) / 2;
        const k = Math.min(1, (headB - y) / 40);
        const hopT = yearAtB(65.5 + i);
        const hk = interpolate(t, [hopT, hopT + 0.5], [0, 1], { ...clamp, easing: OUT });
        const g0 = XG - wv(1000) / 2;
        return <g key={i}>
          <path d={`M${x0},${y} C${x0 - 40},${y} ${x0 - 50},${y + 30} ${x0 - 80},${y + 60}`} fill="none" stroke={W} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.8} />
          <path d={`M${g0},${y - 30} Q${(g0 + xr) / 2},${y - 110} ${xr},${y - 10}`} fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - hk} filter="url(#glow)" />
          {hk > 0 && hk < 1 ? <circle cx={g0 + (xr - g0) * hk} cy={y - 30 - Math.sin(hk * Math.PI) * 70 + 20 * hk} r={12} fill={GOLD} /> : null}
        </g>;
      })}
      </g>
      {/* 妻・孫へ */}
      {t >= T("b13") ? <path opacity={1 - ease(f, T("c1") - 0.5, 0.4)} d={`M600,3460 C600,3540 470,3540 470,3610`} fill="none" stroke={W} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, T("b13"), 0.7)} filter="url(#glow)" /> : null}
      {t >= T("b14") ? <path opacity={1 - ease(f, T("c1") - 0.5, 0.4)} d={`M640,3460 C640,3540 770,3540 770,3610`} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, T("b14"), 0.7)} filter="url(#glow)" /> : null}
    </svg>
    {/* ── 地図の文字 ── */}
    <Lbl x={540} y={410} at={0.3} align="center" size={60} c="#B0102A" glow="none">2,000万円</Lbl>
    <Lbl x={540} y={250} at={0.15} out={T("a1")} align="center" size={44}>退職金</Lbl>
    <Lbl x={260} y={1020} at={T("o3")} out={T("a3") - 0.3} align="center" size={44}>Aさん<span style={{ fontSize: 30, opacity: 0.8 }}>　65歳</span></Lbl>
    <Lbl x={620} y={1020} at={T("o3") + 0.15} out={T("a1") - 0.3} align="center" size={44}>Bさん<span style={{ fontSize: 30, opacity: 0.8 }}>　65歳</span></Lbl>
    <Lbl x={440} y={600} at={T("o4")} out={T("a1") - 0.3} align="center" size={40} c={W}>毎年 <span style={{ color: PINK }}>100万円</span> 使う<br /><span style={{ fontSize: 30, opacity: 0.8 }}>旅行・暮らし</span></Lbl>
    {/* A */}
    <Lbl x={380} y={1100} at={T("a1") + 0.2} out={T("a3") + 0.5} size={40}>全部 <span style={{ fontSize: 54 }}>預金</span></Lbl>
    <Lbl x={380} y={1200} at={T("a2")} out={T("a3") + 1.2} size={36} c={SOFT}>利息 年0.4%<br /><span style={{ color: W, fontSize: 44 }}>ほとんど つかない</span></Lbl>
    <Lbl x={380} y={yOf(75) - 30} at={T("a4")} out={T("b1") - 0.6} size={36} c={SOFT}>75歳<br /><span style={{ color: W, fontSize: 56 }}>約1,060万円</span></Lbl>
    <Lbl x={380} y={yOf(85) - 40} at={T("a5")} out={T("b1") - 0.6} size={36} c={SOFT}>85歳<br /><span style={{ color: W, fontSize: 56 }}>約90万円</span></Lbl>
    <Lbl x={380} y={yOf(86) + 10} at={T("a8") + 0.3} out={T("b1") - 0.6} size={46} c={PINK} glow="0 0 18px rgba(255,120,120,0.6)">86歳で 底をつく</Lbl>
    {/* B */}
    <Lbl x={560} y={1060} at={T("b1") + 0.3} out={T("b3") + 0.8} align="right" size={34} c={SOFT}>Bさん　預金<br /><span style={{ color: W, fontSize: 46 }}>1,000万</span></Lbl>
    
    <Lbl x={845} y={yOf(66) - 120} at={yearAtB(65.6)} out={T("b6")} size={34} c={GOLD} glow={GGLOW}>利息<br />+50万</Lbl>
    {([["b6", "♨", "夫婦で温泉"], ["b7", "✈", "友達と旅行"], ["b8", "⌂", "家族旅行"]] as const).map(([k, ic, l]) => <Lbl key={k} x={905} y={yOf(ageB(T(k))) - 40} at={T(k)} out={T("b9") - 0.3} align="center" size={30}><span style={{ fontSize: 64 }}>{ic}</span><br />{l}</Lbl>)}
    <Lbl x={545} y={yOf(85) - 40} at={T("b10")} out={T("c1") - 0.5} align="right" size={44}>85歳</Lbl>
    <Lbl x={560} y={yOf(85) + 150} at={T("b12")} out={T("c1") - 0.5} align="right" size={36} c={SOFT}>手元に<br /><span style={{ color: W, fontSize: 56 }}>約1,040万円</span></Lbl>
    <Lbl x={470} y={3630} at={T("b13") + 0.4} out={T("c1") - 0.5} align="center" size={36}><span style={{ fontSize: 56 }}>♡</span><br />妻に残せる</Lbl>
    <Lbl x={770} y={3630} at={T("b14") + 0.4} out={T("c1") - 0.5} align="center" size={36} c={GOLD} glow={GGLOW}><span style={{ fontSize: 56 }}>✉</span><br />孫にお年玉</Lbl>
  </>;
};

// ── 画面に固定の文字（上のメーター・カード・字幕）────────────────
const HUD: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const inA = t >= T("a1") && t < T("a9") - 0.2, inB = t >= T("b1") && t < T("b13") - 0.2;
  if (!inA && !inB) return null;
  const o = inA ? ease(f, T("a1"), 0.4) * (1 - ease(f, T("a9") - 0.5, 0.3)) : ease(f, T("b1"), 0.4) * (1 - ease(f, T("b13") - 0.5, 0.3));
  const age = inA ? (t < T("a3") ? 65 : ageA(t)) : (t < T("b3") ? 65 : ageB(t));
  const dep = inA ? (t < T("a3") ? 2000 : at20(SA, age)) : (t < T("b3") ? 2000 - 1000 * ease(f, T("b1") + 0.5, 0.9, INOUT) : at20(SB, age)) + (inB ? 1000 * ease(f, T("b11") + 0.2, 1.1, INOUT) : 0);
  const bond = inB && t >= T("b1") + 0.5 ? 1000 * (1 - ease(f, T("b11") + 0.2, 1.1, INOUT)) : 0;
  return <div style={{ position: "absolute", left: 90, right: 90, top: 150, display: "flex", justifyContent: "space-between", alignItems: "flex-end", opacity: o, ...SER, color: W, textShadow: GLOW }}>
    <div><div style={{ fontSize: 30, opacity: 0.75 }}>{inA ? "Aさん" : "Bさん"}</div><div style={{ fontSize: 76, lineHeight: 1 }}>{Math.floor(age)}<span style={{ fontSize: 36 }}>歳</span></div></div>
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: 30, opacity: 0.75 }}>預金</div>
      <div style={{ fontSize: 64, lineHeight: 1, color: dep < 300 ? PINK : W }}>{Math.round(dep).toLocaleString()}<span style={{ fontSize: 30 }}>万円</span></div>
      {bond > 1 ? <div style={{ fontSize: 34, color: GOLD, textShadow: GGLOW, marginTop: 6 }}>＋米国債 {Math.round(bond).toLocaleString()}万円</div> : null}
    </div>
  </div>;
};
const Card: React.FC<{ at: number; out: number; y?: number; children: React.ReactNode }> = ({ at, out, y = 330, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > out + 0.4) return null;
  const k = ease(f, at, 0.5) * (1 - ease(f, out, 0.4));
  return <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px)`, filter: k < 0.95 ? `blur(${(1 - k) * 8}px)` : undefined }}>
    <div style={{ display: "inline-block", padding: "26px 40px", border: `2px solid ${SOFT}`, borderRadius: 26, background: "rgba(60,0,10,0.55)", ...SER, color: W, textShadow: GLOW }}>{children}</div>
  </div>;
};
const BR: Record<string, string> = { "あと何年お金が持つのかが気になり始めます": "あと何年お金が持つのかが", "年5％の利息がつく20年満期の米国債に": "年5％の利息がつく", "使う100万円のうち半分は利息から": "使う100万円のうち", "米国債が満期を迎え1,000万円がそのまま戻ってきます": "米国債が満期を迎え" };
const splitTwo = (s: string): string[] => {
  if (BR[s]) return [BR[s], s.slice(BR[s].length)];
  if (s.length <= 16) return [s];
  let best = -1, bd = 99;
  for (let i = 4; i < s.length - 3; i++) { if (!"はをにでがのてらもや".includes(s[i - 1])) continue; const d = Math.abs(i - s.length / 2); if (d < bd) { bd = d; best = i; } }
  return best < 0 ? [s] : [s.slice(0, best), s.slice(best)];
};
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const idx = lineAt(t);
  if (idx < 0 || t >= T("c5") - 0.1) return null;
  const [k, s] = LINES[idx];
  const kk = ease(f, T(k), 0.3);
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1300, textAlign: "center", opacity: kk, filter: kk < 0.95 ? `blur(${(1 - kk) * 6}px)` : undefined }}>
    {splitTwo(s).map((ln, i) => <div key={i} style={{ ...SER, fontSize: 54, lineHeight: 1.32, color: W, textShadow: GLOW }}>{ln}</div>)}
  </div>;
};

export const RETIRE_RIVER_FRAMES = F(END + 0.4);
export const RetireRiver: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const c = cam(t);
  const end = ease(f, T("c5") - 0.2, 0.9, INOUT);
  // c2：差の線（カメラが止まっている間の画面位置）
  const sx = (x: number) => 540 + (x - c.x) * c.s, sy = (y: number) => 960 + (y - c.y) * c.s;
  const cmp = t >= T("c2") && t < T("c5") - 0.2;
  const strike = interpolate(t, [T("a9") + 1.0, T("a9") + 1.6], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #A8122C 0%, #6E0A1C 55%, #3A040E 100%)", overflow: "hidden" }}>
    {/* 霧・光の粒 */}
    {Array.from({ length: 26 }).map((_, i) => { const d = ((f / (300 + i * 9)) + rnd(i)) % 1; return <div key={i} style={{ position: "absolute", left: rnd(i + 3) * 1080, top: 1920 - d * 2100, width: 4 + rnd(i) * 6, height: 4 + rnd(i) * 6, borderRadius: 9, background: W, opacity: 0.12 + 0.25 * Math.sin(d * Math.PI), filter: "blur(1px)" }} />; })}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 4000, transformOrigin: "0 0", transform: `translate(${540 - c.x * c.s}px, ${960 - c.y * c.s}px) scale(${c.s})`, opacity: 1 - 0.72 * end }}>
      <World />
    </div>
    <HUD />
    {/* a6：20年の利息 */}
    <Card at={T("a6")} out={T("a7") - 0.1}><div style={{ fontSize: 34, opacity: 0.8 }}>20年でついた利息</div><div style={{ fontSize: 44 }}>たった <span style={{ fontSize: 96 }}>約90</span>万円</div></Card>
    {/* a9〜a10：打ち消し */}
    {t >= T("a9") && t < T("b1") - 0.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", ...SER, color: W, textShadow: GLOW, opacity: ease(f, T("a9"), 0.4) * (1 - ease(f, T("b1") - 0.6, 0.3)) }}>
      <div style={{ position: "relative", display: "inline-block", fontSize: 58, opacity: 1 - 0.55 * strike }}>あと何年 生きられるか
        <div style={{ position: "absolute", left: -10, top: "52%", height: 6, width: `${(100 + 4) * strike}%`, background: PINK, boxShadow: "0 0 12px rgba(255,150,150,0.8)" }} />
      </div>
      {t >= T("a10") ? <div style={{ fontSize: 76, marginTop: 30, opacity: ease(f, T("a10"), 0.5), filter: `blur(${(1 - ease(f, T("a10"), 0.5)) * 10}px)` }}>あと何年<br /><span style={{ color: PINK }}>お金が持つか</span></div> : null}
    </div> : null}
    {/* B：カード */}
    <Card at={T("b2")} out={T("b3") + 0.6}><div style={{ fontSize: 56, color: GOLD, textShadow: GGLOW }}>米国債 1,000万円</div><div style={{ fontSize: 38, marginTop: 6 }}>年5%・20年満期</div></Card>
    <Card at={T("b4")} out={T("b6") - 0.2}><div style={{ fontSize: 36, opacity: 0.85 }}>毎年使う100万円</div><div style={{ fontSize: 52, marginTop: 6 }}><span style={{ color: GOLD, textShadow: GGLOW }}>利息 50万</span> ＋ <span style={{ opacity: t >= T("b5") ? 1 : 0.35, fontSize: t >= T("b5") ? 60 : 52 }}>預金 50万</span></div></Card>
    <Card at={T("b9")} out={T("b10") - 0.1}><div style={{ fontSize: 34, opacity: 0.85 }}>20年で受け取った利息</div><div style={{ fontSize: 96, color: GOLD, textShadow: GGLOW }}>{Math.round(interpolate(t, [T("b9") + 0.2, T("b9") + 1.4], [0, 1000], { ...clamp, easing: Easing.out(Easing.cubic) })).toLocaleString()}<span style={{ fontSize: 44 }}>万円</span></div></Card>
    <Card at={T("b11") + 0.2} out={T("b12") - 0.1}><div style={{ fontSize: 52, color: GOLD, textShadow: GGLOW }}>満期 1,000万円が戻る</div><div style={{ fontSize: 30, marginTop: 10, opacity: 0.9 }}>※米国債はドルで受け取ります<br />円に戻すと為替で増減します</div></Card>
    <Card at={T("b15")} out={T("c1") - 0.3}><div style={{ fontSize: 64 }}>お金を使う <span style={{ color: GOLD, textShadow: GGLOW }}>余裕</span></div></Card>
    {/* 比べる */}
    {t >= T("c1") && t < T("c5") - 0.2 ? <>
      <div style={{ position: "absolute", left: sx(XA) - 160, top: sy(yOf(85.6)) + 20, width: 320, textAlign: "center", ...SER, opacity: ease(f, T("c1") + 0.3, 0.5) }}><span style={{ display: "inline-block", background: "rgba(60,0,10,0.8)", border: `2px solid ${PINK}`, borderRadius: 18, padding: "6px 18px", fontSize: 48, color: PINK }}>約90万円</span></div>
      <div style={{ position: "absolute", left: sx(XB) - 40, top: sy(yOf(85) + 230) + 10, width: 420, textAlign: "left", ...SER, opacity: ease(f, T("c1") + 0.5, 0.5) }}><span style={{ display: "inline-block", background: "rgba(60,0,10,0.8)", border: `2px solid ${GOLD}`, borderRadius: 18, padding: "6px 18px", fontSize: 48, color: GOLD }}>約1,040万円</span></div>
    </> : null}
    {cmp ? <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: ease(f, T("c2"), 0.5) }}>
      <div style={{ display: "inline-block", background: "rgba(60,0,10,0.82)", border: `2px solid ${SOFT}`, borderRadius: 26, padding: "10px 40px", ...SER, color: W, textShadow: GLOW }}><span style={{ fontSize: 46 }}>差 </span><span style={{ fontSize: 110 }}>約960</span><span style={{ fontSize: 46 }}>万円</span></div>
    </div> : null}
    {t >= T("c3") && t < T("c5") - 0.2 ? <div style={{ position: "absolute", left: sx(XA) - 150, top: 560, width: 300, textAlign: "center", opacity: ease(f, T("c3"), 0.4) }}><span style={{ display: "inline-block", background: "rgba(60,0,10,0.82)", borderRadius: 18, padding: "8px 20px", ...SER, fontSize: 42, color: PINK, lineHeight: 1.25 }}>減っていく<br />お金</span></div> : null}
    {t >= T("c4") && t < T("c5") - 0.2 ? <div style={{ position: "absolute", left: sx(XG) - 170, top: 560, width: 300, textAlign: "center", opacity: ease(f, T("c4"), 0.4) }}><span style={{ display: "inline-block", background: "rgba(60,0,10,0.82)", borderRadius: 18, padding: "8px 20px", ...SER, fontSize: 42, color: GOLD, lineHeight: 1.25 }}>入ってくる<br />お金</span></div> : null}
    {/* しめ */}
    {t >= T("c5") - 0.1 ? <div style={{ position: "absolute", left: 40 + Math.sin(f / 9) * 60, top: 560 + Math.cos(f / 11) * 40, width: 1000, height: 800, borderRadius: 500, background: "radial-gradient(ellipse, rgba(255,200,170,0.35), transparent 65%)", opacity: ease(f, T("c5"), 0.8) * (0.6 + 0.4 * Math.sin(f / 7)) }} /> : null}
    {t >= T("c5") - 0.1 ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", ...SER, color: W, textShadow: GLOW }}>
      <div style={{ fontSize: 56, opacity: ease(f, T("c5"), 0.6), filter: `blur(${(1 - ease(f, T("c5"), 0.6)) * 10}px)` }}>お金の置き場所ひとつで</div>
      {t >= T("c6") ? <div style={{ fontSize: 84, marginTop: 30, lineHeight: 1.3, opacity: ease(f, T("c6"), 0.6), filter: `blur(${(1 - ease(f, T("c6"), 0.6)) * 10}px)` }}>老後の暮らし方が<br />変わります</div> : null}
    </div> : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1230, height: 690, background: "linear-gradient(transparent, rgba(40,0,8,0.55) 30%, rgba(40,0,8,0.75))", pointerEvents: "none" }} />
    <Caption />
    {t >= T("o4") && t < T("c5") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1460, textAlign: "center" }}><span style={{ display: "inline-block", ...SER, fontSize: 30, lineHeight: 1.35, color: W, background: "rgba(60,0,10,0.75)", border: `1px solid ${SOFT}`, borderRadius: 14, padding: "6px 20px", whiteSpace: "pre-line" }}>{NOTE}</span></div> : null}
  </AbsoluteFill>;
};
