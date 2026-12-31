import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT_SERIF, FONT_SERIF_B } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { Pic } from "./gkParts";
import { GK3_MOUTH } from "./mouth3";

// ════════════════════════════════════════════════════════════════════
//  銀行リール × 参考4（ふるさと納税）完全まね 試作（0〜36秒）
//  参考4を1コマずつ測った数字（assets/ref4_furusato_analysis.md）をそのまま使う：
//   背景＝古い紙／黒ネオン、明朝、深い赤、左の章の縦線＋章の札、光る点が全部を描く、
//   枠は2つの光る点が上の真ん中から左右に分かれて描く（4コマ）、下線12コマ、
//   ピント送り（ほかをぼかす）、横ブレで入る大きい字（3コマ）、灰→白（4コマ）、ぼかし→くっきり（4コマ）、
//   場面転換：横すべり（横ブレ6コマ）／グリッチ（5＋4コマ）、カメラは14コマのS字
// ════════════════════════════════════════════════════════════════════
const F = (t: number) => Math.round(t * 30);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const eo = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// 参考の色（ピクセルを測った値）
const P_C = "#EDDEB2", P_E = "#C5A972";
const RED = "#A8200F", DRED = "#94240F", INK = "#2B2016", GOLD = "#F2C35B", CREAM = "#F7EAD0";
const NEON = "#FF4E22";
const SERIF: React.CSSProperties = { fontFamily: `${FONT_SERIF_B}, serif`, fontWeight: 700 };
const SERIF9: React.CSSProperties = { fontFamily: `${FONT_SERIF}, serif`, fontWeight: 900 };

// 参考のカメラ（11.27〜11.73秒を1コマずつ測った進み方・14コマ）
const CAMT = [0, 1, 3, 6, 10, 16, 23, 33, 43, 50, 56, 60, 63, 65, 66].map((v) => v / 66);
const camE = (u: number) => { const x = Math.min(1, Math.max(0, u)) * (CAMT.length - 1); const i = Math.min(CAMT.length - 2, Math.floor(x)); return CAMT[i] + (CAMT[i + 1] - CAMT[i]) * (x - i); };
const CAMD = 14 / 30;

type P = [number, number];
const plen = (p: P[]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const pAt = (p: P[], d: number): P => { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l) { const k = l ? d / l : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } d -= l; } return p[p.length - 1]; };
const pd = (p: P[]) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join("");

// ── 光る点（ペン先）──
const Dot: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) => o <= 0 ? null : <g opacity={o}>
  <circle cx={x} cy={y} r={26 * s} fill="url(#r4glow)" />
  <circle cx={x} cy={y} r={7 * s} fill="#FFE2C8" />
</g>;
const Defs: React.FC = () => <defs>
  <radialGradient id="r4glow"><stop offset="0" stopColor="#FFB08A" stopOpacity={0.95} /><stop offset="0.4" stopColor="#FF5A2A" stopOpacity={0.55} /><stop offset="1" stopColor="#FF3A10" stopOpacity={0} /></radialGradient>
</defs>;
// 線を描く（光る点が先を走る）。neon＝黒の上の光る線
const Pen: React.FC<{ t: number; at: number; dur: number; pts: P[]; w?: number; c?: string; neon?: boolean; dot?: boolean; hold?: boolean }> = ({ t, at, dur, pts, w = 4, c = RED, neon = false, dot = true }) => {
  if (t < at) return null;
  const L = plen(pts), u = eo(lin(t, at, at + dur)), tp = pAt(pts, L * u);
  const dotO = u < 1 ? 1 : 1 - lin(t, at + dur, at + dur + 0.2);
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    <path d={pd(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * u} ${L + 10}`} style={neon ? { filter: `drop-shadow(0 0 6px ${NEON}) drop-shadow(0 0 16px rgba(255,70,20,0.8))` } : undefined} />
    {dot ? <Dot x={tp[0]} y={tp[1]} o={dotO} /> : null}
  </svg>;
};
// 枠：上の真ん中から2つの光る点が左右に分かれて描く（参考 23.97〜24.10秒＝4コマ）
const Box2: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; dur?: number; c?: string; sw?: number; neon?: boolean; fill?: string }> = ({ t, at, x, y, w, h, dur = 0.14, c = RED, sw = 4, neon, fill }) => {
  if (t < at) return null;
  const cx = x + w / 2;
  const A: P[] = [[cx, y], [x + w, y], [x + w, y + h], [cx, y + h]];
  const B: P[] = [[cx, y], [x, y], [x, y + h], [cx, y + h]];
  const fk = lin(t, at + dur, at + dur + 0.1);
  return <>
    {fill ? <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: fill, opacity: fk }} /> : null}
    <Pen t={t} at={at} dur={dur} pts={A} w={sw} c={c} neon={neon} />
    <Pen t={t} at={at} dur={dur} pts={B} w={sw} c={c} neon={neon} />
  </>;
};
// 出し方
const blurIn = (t: number, at: number, d = 0.14): React.CSSProperties => { const k = lin(t, at, at + d); return { opacity: k, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined, transform: `scale(${1.05 - 0.05 * k})` }; };
const greyIn = (t: number, at: number, from = "#555", to = "#fff"): string => { const k = lin(t, at, at + 0.14); return k >= 1 ? to : interpolateColor(from, to, k); };
const interpolateColor = (a: string, b: string, k: number) => { const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
// 横ブレで入る（参考 4.03〜4.13秒＝3コマ）
const HB: React.FC<{ id: string; s: number }> = ({ id, s }) => <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={`${s} 0`} /></filter></svg>;
const SlideIn: React.FC<{ t: number; at: number; children: React.ReactNode; d?: number; dx?: number }> = ({ t, at, children, d = 0.1, dx = -140 }) => {
  if (t < at) return null;
  const k = eo(lin(t, at, at + d)), s = (1 - k) * 26, id = `hb${Math.round(at * 100)}`;
  return <><HB id={id} s={s} /><div style={{ transform: `translateX(${dx * (1 - k)}px)`, opacity: Math.min(1, 0.3 + k), filter: s > 0.5 ? `url(#${id})` : undefined }}>{children}</div></>;
};
// ピント送り：その間だけほかをぼかして薄く
const focusK = (t: number, iv: [number, number][]) => iv.reduce((a, [p, q]) => Math.max(a, lin(t, p, p + 0.2) * (1 - lin(t, q, q + 0.25))), 0);
const focusSt = (k: number): React.CSSProperties => (k > 0 ? { filter: `blur(${k * 7}px)`, opacity: 1 - 0.5 * k } : {});

// ── 背景 ──
const Paper: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 60% at 50% 46%, ${P_C} 0%, #E6D3A2 45%, #D6BC86 78%, ${P_E} 100%)` }}>
  <AbsoluteFill style={{ backgroundImage: "repeating-radial-gradient(circle at 30% 20%, rgba(120,90,40,0.025) 0 2px, transparent 2px 5px)", mixBlendMode: "multiply" }} />
</AbsoluteFill>;
const Black: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 50%, #1A0A06 0%, #070605 60%, #030403 100%)" }} />;
// 奥のぼけたコイン（参考：四隅でゆっくり）
const Bokeh: React.FC<{ t: number; items: [number, number, number][]; o?: number }> = ({ t, items, o = 1 }) => <>{items.map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x - r + Math.sin(t * 0.5 + i) * 10, top: y - r + Math.cos(t * 0.4 + i) * 8, width: r * 2, height: r * 2, borderRadius: "50%", background: "radial-gradient(circle at 40% 38%, #F6D36A, #C99A2A 70%, #8A6416)", filter: `blur(${r * 0.16}px)`, opacity: 0.55 * o * Math.min(1, t * 2 + 0.3) }} />)}</>;
// 左の章の縦線＋章の札（参考：線は上から0.2秒、札は+0.27秒）
const Rail: React.FC<{ t: number; at: number; label: string }> = ({ t, at, label }) => {
  if (t < at) return null;
  const k = eo(lin(t, at, at + 0.22)), ck = lin(t, at + 0.27, at + 0.4);
  return <>
    <div style={{ position: "absolute", left: 30, top: 0, width: 4, height: 1920 * k, background: DRED, opacity: 0.85 }} />
    <div style={{ position: "absolute", left: 22, top: 176, width: 20, height: 20, borderRadius: 10, border: `3px solid ${DRED}`, background: P_C, opacity: ck }} />
    <div style={{ position: "absolute", left: 50, top: 166, padding: "4px 20px", borderRadius: 22, background: RED, color: CREAM, ...SERIF, fontSize: 30, letterSpacing: 2, opacity: ck, filter: ck < 1 ? `blur(${(1 - ck) * 6}px)` : undefined }}>{label}</div>
  </>;
};
// 字幕：紙の上＝赤い箱＋左の縦棒／黒の上＝白い字だけ。替わる時は一瞬二重（参考 7.7秒・2コマ）
type CapT = [number, number, string, "box" | "plain"];
const Cap: React.FC<{ t: number; caps: CapT[] }> = ({ t, caps }) => {
  const c = caps.find(([a, b]) => t >= a && t < b); if (!c) return null;
  const [a, , txt, kind] = c;
  const ghost = t - a < 0.07;
  const parts = txt.split("*");
  const body = parts.map((s, i) => i % 2 ? <span key={i} style={{ color: kind === "box" ? "#FFE3A6" : GOLD, fontSize: "1.12em" }}>{s}</span> : <span key={i}>{s}</span>);
  const box = kind === "box"
    ? <div style={{ display: "inline-block", background: "#A72515", border: "3px solid #6E140A", boxShadow: "inset 0 0 0 2px rgba(255,150,130,0.55), 0 6px 14px rgba(60,20,5,0.35)", padding: "10px 30px 12px", color: CREAM, ...SERIF, fontSize: txt.length > 22 ? 38 : 44, whiteSpace: "nowrap" }}>｜{body}</div>
    : <div style={{ display: "inline-block", color: "#fff", ...SERIF, fontSize: txt.length > 22 ? 40 : 46, whiteSpace: "nowrap", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{body}</div>;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1392, textAlign: "center", opacity: Math.min(1, (t - a) / 0.07 + 0.4) }}>
    {ghost ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translate(10px,-3px)", opacity: 0.35 }}>{box}</div> : null}
    {box}
  </div>;
};
// たいち（切り抜き・白いふち）。big＝図がない所は真ん中に大きく
const Taichi: React.FC<{ t: number; x: number; y: number; size: number; o?: number }> = ({ t, x, y, size, o = 1 }) => {
  if (o <= 0) return null;
  const f = Math.round(t * 30), lv = f < GK3_MOUTH.length ? GK3_MOUTH.charCodeAt(f) - 48 : 0;
  const img = (f % 96 >= 92 && lv === 0) ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size, width: size, height: size, opacity: o, filter: "url(#r4outline)" }}><Pic n={img} h={size} /></div>;
};
const OutlineDef: React.FC = () => <svg width={0} height={0} style={{ position: "absolute" }}><filter id="r4outline" x="-10%" y="-10%" width="120%" height="120%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d" /><feFlood floodColor="#fff" /><feComposite in2="d" operator="in" result="w" />
  <feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2" /><feFlood floodColor="rgba(0,0,0,0.25)" /><feComposite in2="d2" operator="in" result="s" />
  <feMerge><feMergeNode in="s" /><feMergeNode in="w" /><feMergeNode in="SourceGraphic" /></feMerge>
</filter></svg>;
// アイコンを光る線でなぞる→中が色づく（参考 0〜0.4秒：なぞり8コマ＋色4コマ）
const NeonIcon: React.FC<{ t: number; at: number; img: string; x: number; y: number; h: number; w: number; dark?: boolean }> = ({ t, at, img, x, y, h, w, dark = true }) => {
  if (t < at) return null;
  const l = x - w / 2, tp = y - h / 2;
  const house: P[] = [[l + w * 0.5, tp], [l + w, tp + h * 0.38], [l + w * 0.92, tp + h * 0.38], [l + w * 0.92, tp + h], [l + w * 0.08, tp + h], [l + w * 0.08, tp + h * 0.38], [l, tp + h * 0.38], [l + w * 0.5, tp]];
  const fk = lin(t, at + 0.27, at + 0.4);
  const outO = 1 - lin(t, at + 0.4, at + 0.7);
  return <>
    <div style={{ opacity: outO }}><Pen t={t} at={at} dur={0.27} pts={house} w={6} c={NEON} neon dot /></div>
    <div style={{ position: "absolute", left: l, top: tp, width: w, height: h, display: "flex", justifyContent: "center", alignItems: "flex-end", opacity: fk, filter: `brightness(${0.4 + 0.6 * fk})${dark ? " drop-shadow(0 0 14px rgba(255,70,20,0.75))" : ""}` }}><Pic n={img} h={h} /></div>
  </>;
};
const Big: React.FC<{ fs: number; c?: string; children: React.ReactNode; gold?: boolean; w9?: boolean }> = ({ fs, c = RED, children, gold, w9 = true }) =>
  <div style={{ ...(w9 ? SERIF9 : SERIF), fontSize: fs, lineHeight: 1.1, whiteSpace: "nowrap", color: c, ...(gold ? { background: "linear-gradient(180deg,#FFE7A0,#F2B640 55%,#C9861E)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 10px rgba(255,140,40,0.55))" } : {}) }}>{children}</div>;
const At: React.FC<{ x: number; y: number; children: React.ReactNode; st?: React.CSSProperties; anchor?: "c" | "l" }> = ({ x, y, children, st, anchor = "c" }) =>
  <div style={{ position: "absolute", left: x, top: y, transform: anchor === "c" ? "translate(-50%,-50%)" : "translate(0,-50%)", whiteSpace: "nowrap" }}><div style={{ transformOrigin: anchor === "c" ? "50% 50%" : "0% 50%", ...st }}>{children}</div></div>;

// ════════════════════════ 場面 ════════════════════════
// S1 黒 0〜4.0：銀行をネオンでなぞる→タイトル→「大損」（赤い×を2画＋ピント送り）
const S1: React.FC<{ t: number }> = ({ t }) => {
  const fk = focusK(t, [[3.48, 9]]);
  return <AbsoluteFill>
    <Black />
    <Bokeh t={t} items={[[90, 230, 70], [1000, 1760, 130], [980, 300, 40]]} />
    <div style={{ position: "absolute", inset: 0, ...focusSt(fk) }}>
      <NeonIcon t={t} at={0} img="gk_bank2" x={540} y={480} w={330} h={330} />
      <At x={540} y={740} st={blurIn(t, 0.0)}><Big fs={92} gold>2027年</Big></At>
      <At x={540} y={850} st={blurIn(t, 0.98)}><Big fs={78} c="#fff" w9={false}>お金を銀行に</Big></At>
      <At x={540} y={950} st={blurIn(t, 1.92)}><Big fs={78} c="#fff" w9={false}>置いたままの家庭</Big></At>
    </div>
    <At x={540} y={1065}><div style={{ ...SERIF, fontSize: 60, color: greyIn(t, 2.82, "#3a3a3a"), opacity: t >= 2.82 ? 1 : 0, filter: `blur(${fk * 7}px)` }}>知らないうちに</div></At>
    {/* 赤い×（2画・各4コマ） */}
    <Pen t={t} at={3.48} dur={0.13} pts={[[370, 320], [710, 640]]} w={18} c={NEON} neon dot />
    <Pen t={t} at={3.62} dur={0.13} pts={[[710, 320], [370, 640]]} w={18} c={NEON} neon dot />
    <At x={540} y={1230} st={blurIn(t, 3.55)}><Big fs={190} c="#FF3B1E"><span style={{ filter: "drop-shadow(0 0 18px rgba(255,60,20,0.7))" }}>大損</span></Big></At>
  </AbsoluteFill>;
};
// S2 紙 4.0〜11.1：2026年 1年で3回 → 年表（6月・9月・12月）→ カメラ下へ → 1989年 → 37年ぶり（ピント送り）
const S2: React.FC<{ t: number }> = ({ t }) => {
  const cam = t < 7.46 ? 0 : 640 * camE((t - 7.46) / CAMD);
  const fk = focusK(t, [[9.98, 99]]);
  return <AbsoluteFill>
    <Paper />
    <Bokeh t={t} items={[[1010, 260, 60], [60, 1700, 110]]} o={0.7} />
    <div style={{ position: "absolute", left: 0, top: -cam, width: 1080, height: 3000 }}>
      <div style={{ position: "absolute", inset: 0, ...focusSt(fk) }}>
        <At x={540} y={360} st={blurIn(t, 4.04)}><div style={{ ...SERIF, fontSize: 58, color: INK }}>2026年 日本は</div></At>
        <At x={540} y={500}><SlideIn t={t} at={5.7}><Big fs={138}>1年で3回</Big></SlideIn></At>
        <Pen t={t} at={6.0} dur={0.4} pts={[[260, 590], [820, 590]]} w={4} />
        {/* 年表：光る点が線を描く→6月・9月・12月 */}
        <Pen t={t} at={6.62} dur={0.5} pts={[[150, 800], [930, 800]]} w={5} />
        {[["6月", 300, 6.7], ["9月", 540, 6.86], ["12月", 780, 7.02]].map(([m, x, at]) => { const k = lin(t, at as number, (at as number) + 0.12); return k <= 0 ? null : <React.Fragment key={m as string}>
          <div style={{ position: "absolute", left: (x as number) - 14, top: 786, width: 28, height: 28, borderRadius: 14, background: RED, boxShadow: "0 0 14px rgba(255,80,30,0.8)", opacity: k }} />
          <At x={x as number} y={740} st={{ ...blurIn(t, at as number), ...SERIF, fontSize: 40, color: INK }}>{m}</At>
          <At x={x as number} y={870} st={{ ...blurIn(t, (at as number) + 0.05), ...SERIF9, fontSize: 46, color: RED }}>利上げ</At>
        </React.Fragment>; })}
        {/* カメラと一緒に線が下へ → 1989年 */}
        <Pen t={t} at={7.46} dur={CAMD} pts={[[540, 920], [540, 1260]]} w={4} />
        <Box2 t={t} at={8.3} x={300} y={1260} w={480} h={150} />
        <At x={540} y={1335} st={blurIn(t, 8.4)}><div style={{ ...SERIF9, fontSize: 70, color: RED }}>1989年</div></At>
        <At x={540} y={1210} st={blurIn(t, 7.74)}><div style={{ ...SERIF, fontSize: 40, color: INK }}>■ バブルのころ以来</div></At>
      </div>
      <At x={540} y={1560} st={blurIn(t, 9.98, 0.12)}><Big fs={180}>37年ぶり</Big></At>
      <Pen t={t} at={10.3} dur={0.4} pts={[[200, 1665], [880, 1665]]} w={5} />
    </div>
    <Rail t={t} at={4.04} label="いま" />
  </AbsoluteFill>;
};
// S3 黒 11.1〜18.2：真ん中に大きいたいち＋問い → たいちは右下へ → 「2027年 やるべき対策」ネオン枠 → 下線が画面の外へ
const S3: React.FC<{ t: number }> = ({ t }) => {
  const sh = eo(lin(t, 14.25, 14.6));
  const tx = 540 + (870 - 540) * sh, ty = 1370 + (1880 - 1370) * sh, ts = 560 - (560 - 300) * sh;
  const q1 = 1 - lin(t, 14.15, 14.3);
  return <AbsoluteFill>
    <Black />
    <Bokeh t={t} items={[[80, 300, 50], [1010, 1500, 90]]} o={0.6} />
    <div style={{ opacity: q1 }}>
      <At x={540} y={430} st={blurIn(t, 11.16)}><div style={{ ...SERIF, fontSize: 56, color: "#fff" }}>では この利上げが</div></At>
      <At x={540} y={545} st={blurIn(t, 12.14)}><div style={{ ...SERIF, fontSize: 64, color: "#fff" }}>私たちの<span style={{ color: GOLD }}>家計</span>に</div></At>
      <At x={540} y={690} st={blurIn(t, 13.18)}><Big fs={104} c="#fff">どう影響するのか？</Big></At>
    </div>
    {t >= 14.25 ? <>
      <At x={540} y={430} st={blurIn(t, 14.32)}><div style={{ ...SERIF, fontSize: 56, color: "#fff" }}>今回は</div></At>
      <At x={540} y={590} st={blurIn(t, 15.12)}><Big fs={150} gold>2027年</Big></At>
      <Box2 t={t} at={16.22} x={170} y={700} w={740} h={170} neon c={NEON} sw={5} dur={0.16} />
      <At x={540} y={785} st={blurIn(t, 16.3)}><Big fs={92} c="#fff">やるべき対策</Big></At>
      <At x={540} y={960} st={blurIn(t, 17.08)}><div style={{ ...SERIF, fontSize: 56, color: "#fff" }}>も含めて解説します</div></At>
      {/* 下線がそのまま画面の右外へ → 次の場面へ */}
      <Pen t={t} at={17.55} dur={0.6} pts={[[220, 1030], [1180, 1030]]} w={6} c={NEON} neon />
    </> : null}
    <Taichi t={t} x={tx} y={ty} size={ts} />
  </AbsoluteFill>;
};
// S4 紙 18.2〜36.0：背景のちがい → 1989年の枝を下へ（景気→株・土地→利上げ→給料＞物価→6%台→増える時代）
const CAMS4: [number, number][] = [[18.2, 0], [22.22, 470], [26.88, 1240], [29.56, 1900], [32.44, 2250], [34.9, 2700]];
const camS4 = (t: number) => { let i = 0; while (i < CAMS4.length - 1 && t >= CAMS4[i + 1][0]) i++; if (i === 0) return CAMS4[0][1]; const [a, y1] = CAMS4[i], y0 = CAMS4[i - 1][1]; return y0 + (y1 - y0) * camE((t - a) / CAMD); };
const HBar: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; v: number; fillAt: number; hatch?: boolean }> = ({ t, at, x, y, w, h, v, fillAt, hatch }) => {
  const k = eo(lin(t, fillAt, fillAt + 0.33));
  return <>
    <Box2 t={t} at={at} x={x} y={y} w={w} h={h} sw={3} />
    {k > 0 ? <div style={{ position: "absolute", left: x + 5, top: y + 5, width: (w - 10) * v * k, height: h - 10, background: hatch ? `repeating-linear-gradient(45deg, ${DRED} 0 6px, rgba(148,36,15,0.25) 6px 14px)` : DRED }} /> : null}
  </>;
};
const VBar: React.FC<{ t: number; at: number; x: number; bottom: number; w: number; hMax: number; v: number; fillAt: number }> = ({ t, at, x, bottom, w, hMax, v, fillAt }) => {
  const k = eo(lin(t, fillAt, fillAt + 0.33));
  return <>
    <Box2 t={t} at={at} x={x} y={bottom - hMax} w={w} h={hMax} sw={3} />
    {k > 0 ? <div style={{ position: "absolute", left: x + 5, top: bottom - 5 - (hMax - 10) * v * k, width: w - 10, height: (hMax - 10) * v * k, background: DRED }} /> : null}
  </>;
};
const S4: React.FC<{ t: number }> = ({ t }) => {
  const cam = camS4(t);
  const fBack = focusK(t, [[20.6, 22.15]]);
  const fEnd = focusK(t, [[34.9, 99]]);
  const r26 = lin(t, 22.22, 22.5); // 2026年の枝はぼかして薄く
  // 虫めがね（6%台と約3%の差）
  const mg = lin(t, 33.6, 34.0);
  return <AbsoluteFill>
    <Paper />
    <Bokeh t={t} items={[[1000, 420, 70], [70, 1650, 120], [960, 1780, 60]]} o={0.7} />
    <div style={{ position: "absolute", left: 0, top: -cam, width: 1080, height: 4000 }}>
      <div style={{ position: "absolute", inset: 0, ...focusSt(Math.max(fBack, fEnd)) }}>
        <At x={540} y={330} st={blurIn(t, 18.32)}><div style={{ ...SERIF, fontSize: 56, color: INK }}>実はバブルの時と今回では</div></At>
        {/* 根から2つへ */}
        <Pen t={t} at={18.7} dur={0.3} pts={[[540, 390], [540, 440], [290, 440], [290, 500]]} w={4} />
        <Pen t={t} at={19.4} dur={0.3} pts={[[540, 440], [790, 440], [790, 500]]} w={4} />
        <Box2 t={t} at={18.95} x={110} y={500} w={360} h={150} />
        <At x={290} y={575} st={blurIn(t, 19.05)}><div style={{ ...SERIF9, fontSize: 64, color: RED }}>1989年</div></At>
        <div style={{ ...focusSt(r26 * 0.9) }}>
          <Box2 t={t} at={19.6} x={610} y={500} w={360} h={150} />
          <At x={790} y={575} st={blurIn(t, 19.7)}><div style={{ ...SERIF9, fontSize: 64, color: RED }}>2026年</div></At>
        </div>
        {/* 1989年の枝：景気 */}
        <Pen t={t} at={22.22} dur={CAMD} pts={[[290, 650], [290, 900]]} w={4} />
        <Box2 t={t} at={22.66} x={110} y={900} w={360} h={130} />
        <At x={290} y={965} st={blurIn(t, 22.72)}><div style={{ ...SERIF, fontSize: 54, color: INK }}>景気 <span style={{ color: RED }}>◎</span></div></At>
        {/* 株・土地：棒が下から満ちる */}
        <Pen t={t} at={23.2} dur={0.25} pts={[[290, 1030], [290, 1080], [560, 1080], [560, 1110]]} w={4} />
        <VBar t={t} at={23.4} x={500} bottom={1480} w={120} hMax={360} v={0.95} fillAt={23.5} />
        <VBar t={t} at={23.85} x={700} bottom={1480} w={120} hMax={360} v={0.88} fillAt={23.95} />
        <At x={560} y={1520} st={blurIn(t, 23.44)}><div style={{ ...SERIF, fontSize: 44, color: INK }}>株</div></At>
        <At x={760} y={1520} st={blurIn(t, 23.88)}><div style={{ ...SERIF, fontSize: 44, color: INK }}>土地</div></At>
        <At x={660} y={1060}><SlideIn t={t} at={24.26}><div style={{ ...SERIF9, fontSize: 64, color: RED }}>上がりすぎ</div></SlideIn></At>
        {/* 熱を冷ます利上げ */}
        <Pen t={t} at={25.06} dur={0.3} pts={[[440, 1300], [300, 1300]]} w={4} />
        <Box2 t={t} at={25.34} x={90} y={1220} w={210} h={160} />
        <At x={195} y={1300} st={blurIn(t, 25.4)}><div style={{ ...SERIF, fontSize: 46, color: INK, textAlign: "center", lineHeight: 1.2 }}>熱を<br />冷ます</div></At>
        <At x={195} y={1440}><SlideIn t={t} at={26.36}><div style={{ ...SERIF9, fontSize: 60, color: RED }}>利上げ</div></SlideIn></At>
        {/* 給料＞物価 */}
        <Pen t={t} at={26.88} dur={CAMD} pts={[[540, 1560], [540, 1700]]} w={4} />
        <VBar t={t} at={27.6} x={300} bottom={2160} w={150} hMax={420} v={0.9} fillAt={27.7} />
        <VBar t={t} at={28.2} x={630} bottom={2160} w={150} hMax={420} v={0.55} fillAt={28.3} />
        <At x={375} y={2200} st={blurIn(t, 27.68)}><div style={{ ...SERIF, fontSize: 46, color: INK }}>給料</div></At>
        <At x={705} y={2200} st={blurIn(t, 28.26)}><div style={{ ...SERIF, fontSize: 46, color: INK }}>物価</div></At>
        <At x={540} y={1960} st={blurIn(t, 28.66)}><div style={{ ...SERIF9, fontSize: 120, color: RED }}>＞</div></At>
        {/* 1年定期 6%台 と 物価 約3%（横の棒が左→右に満ちる） */}
        <Pen t={t} at={29.56} dur={CAMD} pts={[[540, 2240], [540, 2380]]} w={4} />
        <At x={120} y={2420} anchor="l" st={blurIn(t, 30.22)}><div style={{ ...SERIF, fontSize: 44, color: INK }}>■ 1年定期の金利</div></At>
        <At x={120} y={2520} anchor="l" st={blurIn(t, 31.44)}><Big fs={130}>6%台</Big></At>
        <Pen t={t} at={31.6} dur={0.4} pts={[[120, 2600], [960, 2600]]} w={4} />
        <HBar t={t} at={30.4} x={120} y={2640} w={840} h={84} v={0.95} fillAt={31.0} />
        <At x={120} y={2780} anchor="l" st={blurIn(t, 32.44)}><div style={{ ...SERIF, fontSize: 44, color: INK }}>■ 物価（前年比）約3%</div></At>
        <HBar t={t} at={32.5} x={120} y={2830} w={840} h={84} v={0.48} fillAt={33.3} hatch />
        {/* 虫めがね：差の所に小さい丸 → 2本の線 → 大きい丸 */}
        {mg > 0 ? <svg width={1080} height={4000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <circle cx={560} cy={2872} r={44} fill="none" stroke={RED} strokeWidth={4} opacity={mg} />
          <line x1={540} y1={2915} x2={480 - 30 * mg} y2={2915 + 110 * mg} stroke={RED} strokeWidth={3} />
          <line x1={600} y1={2915} x2={680 + 30 * mg} y2={2915 + 110 * mg} stroke={RED} strokeWidth={3} />
        </svg> : null}
        {lin(t, 33.85, 34.1) > 0 ? <div style={{ position: "absolute", left: 420, top: 3020, width: 300, height: 300, borderRadius: 150, border: `5px solid ${RED}`, overflow: "hidden", background: P_C, transform: `scale(${eo(lin(t, 33.85, 34.1))})` }}>
          <div style={{ position: "absolute", left: 0, top: 40, width: 300, height: 100, background: DRED }} />
          <div style={{ position: "absolute", left: 0, top: 160, width: 150, height: 100, background: `repeating-linear-gradient(45deg, ${DRED} 0 10px, rgba(148,36,15,0.25) 10px 22px)` }} />
          <div style={{ position: "absolute", left: 150, top: 150, width: 6, height: 120, background: RED }} />
        </div> : null}
        <At x={830} y={3260} st={blurIn(t, 34.1)}><div style={{ ...SERIF, fontSize: 42, color: RED }}>この差が増える</div></At>
      </div>
      <At x={540} y={3440} st={blurIn(t, 34.9, 0.12)}><Big fs={130}>お金が増える時代</Big></At>
      <Pen t={t} at={35.15} dur={0.4} pts={[[90, 3530], [990, 3530]]} w={5} />
    </div>
    <Rail t={t} at={18.2} label="背景のちがい" />
  </AbsoluteFill>;
};

// ════════════════════════ 場面転換 ════════════════════════
// 横すべり：0.2秒（横ブレ6コマ）。出る方は左へ、入る方は右から
const Whip: React.FC<{ t: number; at: number; out: React.ReactNode; inn: React.ReactNode }> = ({ t, at, out, inn }) => {
  const u = lin(t, at, at + 0.2), e = Easing.inOut(Easing.cubic)(u), s = Math.sin(Math.PI * u) * 60;
  const id = `wh${Math.round(at * 10)}`;
  return <AbsoluteFill>
    <HB id={id} s={s} />
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${-1080 * e}px)`, filter: s > 1 ? `url(#${id})` : undefined }}>{out}</div>
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${1080 * (1 - e)}px)`, filter: s > 1 ? `url(#${id})` : undefined }}>{inn}</div>
  </AbsoluteFill>;
};
// グリッチ：5コマ（出る場面を横に切ってずらす＋赤い横線）→ 黒の上で赤い横線4コマ
const Glitch: React.FC<{ t: number; at: number; out: React.ReactNode; inn: React.ReactNode }> = ({ t, at, out, inn }) => {
  const f = F(t) - F(at);
  const lines = (n: number, seed: number) => Array.from({ length: n }, (_, i) => { const r = rnd(seed * 31 + i), r2 = rnd(seed * 17 + i * 3); return <div key={i} style={{ position: "absolute", left: r2 * 900 - 100, top: r * 1920, width: 120 + rnd(i + seed) * 420, height: 4, background: "#FF4022", boxShadow: "0 0 8px #FF3A10" }} />; });
  if (f < 5) {
    const N = 9;
    return <AbsoluteFill>
      {Array.from({ length: N }, (_, i) => { const dx = (rnd(f * 13 + i) - 0.5) * 90 * (f + 1) / 3; return <div key={i} style={{ position: "absolute", inset: 0, clipPath: `inset(${(i * 100) / N}% 0 ${100 - ((i + 1) * 100) / N}% 0)`, transform: `translateX(${dx}px)` }}>{out}</div>; })}
      <div style={{ position: "absolute", inset: 0, transform: "translateX(8px)", mixBlendMode: "screen", opacity: 0.35, background: "rgba(255,0,0,0.25)" }} />
      {lines(12 + f * 3, f + 1)}
    </AbsoluteFill>;
  }
  return <AbsoluteFill>{inn}{f < 9 ? lines(14 - (f - 5) * 3, f + 7) : null}</AbsoluteFill>;
};

// ════════════════════════ 字幕・注記・音 ════════════════════════
const CAPS: CapT[] = [
  [0, 2.8, "2027年 お金を銀行に置いたままの家庭", "plain"], [2.82, 4.0, "知らないうちに*大損*します", "plain"],
  [4.04, 7.42, "2026年 日本は*1年で3回*利上げしました", "box"], [7.46, 11.1, "これ バブルの1989年以来 *37年ぶり*", "box"],
  [11.16, 14.3, "では この利上げが 私たちの家計に…", "plain"], [14.32, 18.1, "今回は *2027年* やるべき対策も含めて解説します", "plain"],
  [18.32, 22.1, "実はバブルの時と今回では *背景*が全く違います", "box"], [22.22, 25.0, "当時は景気が良く *株*も*土地*も上がりすぎており", "box"],
  [25.06, 26.84, "その熱を冷ますための*利上げ*でした", "box"], [26.88, 29.5, "しかも給料は*物価以上*に上がっていて", "box"],
  [29.56, 32.4, "1年の定期預金でも金利は*6%台*", "box"], [32.44, 36.0, "銀行に預けていても お金が*増える*時代だったんです", "box"],
];
const NOTES: [number, number, string, boolean][] = [
  [4.6, 11.0, "※日銀 2026年6月・9月・12月に利上げ（政策金利1.5%程度）", false],
  [29.6, 35.95, "※1990〜91年ごろ 1年定期 約6%・物価 前年比 約3%", false],
];
const Note: React.FC<{ t: number }> = ({ t }) => <>{NOTES.map(([a, b, s], i) => { const o = lin(t, a, a + 0.2) * (1 - lin(t, b - 0.2, b)); return o <= 0 ? null : <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 1335, textAlign: "center", opacity: o }}><span style={{ ...SERIF, fontSize: 30, color: "#5A4630", background: "rgba(247,234,208,0.92)", border: "2px solid rgba(120,90,50,0.5)", padding: "3px 14px" }}>{s}</span></div>; })}</>;

const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 }, sf("u05s", 0.0, 0.08), sf("u11", 3.48, 0.2), sf("u03", 3.5, 0.12),
  sf("u03", 4.0, 0.12), sf("u05s", 5.7, 0.1), sf("u02s", 6.7, 0.08), sf("u02s", 6.86, 0.08), sf("u02s", 7.02, 0.08), sf("u05s", 7.46, 0.08), sf("u02s", 8.3, 0.08), sf("u04", 9.98, 0.15),
  sf("u03", 11.1, 0.12), sf("u02s", 13.18, 0.1), sf("u05s", 15.12, 0.1), sf("u02s", 16.22, 0.09), sf("u03", 18.2, 0.12),
  sf("u05s", 20.6, 0.1), sf("u05s", 22.22, 0.08), sf("u02s", 23.5, 0.08), sf("u02s", 23.95, 0.08), sf("u05s", 24.26, 0.09), sf("u02s", 26.36, 0.09),
  sf("u05s", 26.88, 0.08), sf("u02s", 28.66, 0.09), sf("u05s", 29.56, 0.08), sf("u02s", 31.0, 0.08), sf("u03s", 31.44, 0.12), sf("u02s", 33.85, 0.09), sf("u03s", 34.9, 0.12),
];

export const GINKO_R4_FRAMES = F(36.2);
// 場面と転換（参考と同じく：黒→横すべり→紙→グリッチ→黒→横すべり→紙）
const W1 = 3.88, G1 = 10.95, W2 = 18.12, G2 = 35.95;
export const GinkoR4: React.FC = () => {
  const t = useCurrentFrame() / 30;
  let body: React.ReactNode;
  if (t < W1) body = <S1 t={t} />;
  else if (t < W1 + 0.2) body = <Whip t={t} at={W1} out={<S1 t={t} />} inn={<S2 t={t} />} />;
  else if (t < G1) body = <S2 t={t} />;
  else if (t < G1 + 0.3) body = <Glitch t={t} at={G1} out={<S2 t={t} />} inn={<S3 t={t} />} />;
  else if (t < W2) body = <S3 t={t} />;
  else if (t < W2 + 0.2) body = <Whip t={t} at={W2} out={<S3 t={t} />} inn={<S4 t={t} />} />;
  else if (t < G2) body = <S4 t={t} />;
  else body = <Glitch t={t} at={G2} out={<S4 t={t} />} inn={<Black />} />;
  return <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
    <OutlineDef />
    <Audio src={staticFile("ginko3b-narration.wav")} endAt={F(36.2)} />
    <SfxTrack cues={CUES} />
    {body}
    {t >= 4.0 && t < 10.95 || t >= 18.2 && t < 35.95 ? <Taichi t={t} x={890} y={1330} size={260} /> : null}
    <Note t={t} />
    <Cap t={t} caps={CAPS} />
  </AbsoluteFill>;
};
void interpolate; void cl;
