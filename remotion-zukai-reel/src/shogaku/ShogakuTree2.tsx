import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, tt, EXPO, spr, rnd, Coin, TypeCap, buildTiming } from "../moshi/reelKit";
import { camEase, rrect, plen, pAt, pd, Tip, Defs, P } from "../canvas/penKit";

// ════════════════════════════════════════════════════════════════════
//  奨学金 v2（12/30）＝ v1のデザインのまま、動きを参考2（線画キャンバス）の実測どおりに。部品 src/canvas/penKit.tsx
//  奨学金の全体像（12/30）＝ 完全ツリー型。設計書 assets/shogaku/blueprint_v2.md
//  1本の大きな木（ワールド座標）を最後まで置き、カメラが枝から枝へ渡る。場面は切り替えない。
//  たいちさんの実写「…解説します」の後ろにつなぐ部品なので、0秒から本題。
//  声：public/shogaku-narration.wav（たいちクローンv4・88.04秒・-14LUFS）。時間はすべて声の秒。
// ════════════════════════════════════════════════════════════════════
const W = 1080;
const FLOOR = 1150;
export const LINES: [string, string][] = [
  ["a1", "奨学金は|返さなくていい*給付型*と"], ["a2", "借りて返す*貸与型*に分かれ"], ["a3", "貸与型はさらに|*利子なし*と*利子あり*に分かれます"],
  ["b1", "給付型は主に*4つ*あり"], ["b2", "*JASSO*の給付型奨学金"], ["b3", "*大学独自*の奨学金"], ["b4", "*自治体*の奨学金"], ["b5", "*民間財団*の奨学金"],
  ["b6", "ちなみに JASSOの給付型は"], ["b7", "*入学金や授業料の減免*も|受けられる場合があります"], ["b8", "JASSOしか知らないと"], ["b9", "ほかに申し込めたのに|そのまま終わることもあるんで"], ["b10", "!要チェック!です"],
  ["c1", "次に貸与型"], ["c2", "利子なしの*第一種*は|*成績と家計*の基準があるから"], ["c3", "!借りられる人が限られる!"], ["c4", "利子ありの*第二種*は|基準が比較的ゆるい分"], ["c5", "*利息*がかかる"],
  ["d1", "ここからは この利子ありの|*金利*の話です"], ["d2", "ここ数年で|一気に上がってて"], ["d3", "4年前の3月に|借り終わった人は*0.369%*"], ["d4", "それが今は!3%!"],
  ["d5", "例えば*480万円*借りた場合"], ["d6", "金利0.5%と3%では|返済総額に"], ["d7", "!約130万円!もの差が出ます"],
  ["e1", "ここが*一番の注意点*"], ["e2", "この金利 借りる時に|決まるんではなくて"], ["e3", "*借り終わる時*|つまり*卒業する時*に"], ["e4", "決まる人が多いです"],
  ["e5", "申し込んだ時は低くても"], ["e6", "借り終わった時の金利で|返済が始まります"],
  ["f1", "さらに金利の決め方は|*固定*と*見直し*の2つ"], ["f2", "固定はすでに|*上限の3%*"], ["f3", "見直しも今は*2%台*で"], ["f4", "このまま金利が上がれば|上限に近づくかもしれません"],
  ["f5", "ちなみに 固定と見直しは"], ["f6", "*在学中の所定の期限*まで|なら変えられるので"], ["f7", "借り終える前に一度|借り方や金利を"], ["f8", "確認してみてください"],
  ["g1", "奨学金を検討している人は"], ["g2", "まずは*給付型*"], ["g3", "*利子なしの貸与型*"], ["g4", "最後に*利子あり*"], ["g5", "この順番で|考えてみてください"],
];
export const VOICE: Record<string, number> = {
  a1: 0.0, a2: 2.34, a3: 3.86, b1: 7.02, b2: 8.56, b3: 10.3, b4: 11.8, b5: 13.06, b6: 14.94, b7: 16.58, b8: 19.62, b9: 20.8, b10: 23.42,
  c1: 24.2, c2: 25.12, c3: 28.36, c4: 29.68, c5: 32.34, d1: 33.18, d2: 35.96, d3: 37.7, d4: 41.5, d5: 43.14, d6: 45.44, d7: 49.04,
  e1: 51.08, e2: 52.92, e3: 55.36, e4: 57.58, e5: 58.58, e6: 60.02, f1: 62.26, f2: 65.38, f3: 67.62, f4: 69.68, f5: 72.68, f6: 74.32, f7: 77.2, f8: 79.54,
  g1: 80.66, g2: 82.54, g3: 83.56, g4: 84.96, g5: 86.06,
};
export const VEND = 87.92;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const SHOGAKU_TREE2_FRAMES = Math.ceil(END * 30);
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

// ══ 参考2の動き（光るペン先で描く・薄く出て3コマで濃く）══
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const PenPath: React.FC<{ t: number; at: number; dur: number; pts: P[]; w?: number; c?: string; under?: string; uw?: number; dash?: string; hideAt?: number }> = ({ t, at, dur, pts, w = 6, c = INK, under, uw = 0, dash, hideAt }) => {
  if (t < at || (hideAt !== undefined && t >= hideAt)) return null;
  const L = plen(pts), u = lin01(t, at, at + dur), tp = pAt(pts, L * u), d = pd(pts);
  const tipO = u < 1 ? 1 : 1 - lin01(t, at + dur, at + dur + 0.13);
  const da = `${L * u} ${L + 10}`;
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    {under ? <path d={d} fill="none" stroke={under} strokeWidth={uw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} /> : null}
    {dash ? <><mask id={`m${Math.round(at * 100)}`} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 8} strokeDasharray={da} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} mask={`url(#m${Math.round(at * 100)})`} /></>
      : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />}
    <Tip x={tp[0]} y={tp[1]} o={tipO} s={1.2} />
  </svg>;
};
// 枠を右上から時計回りに描く → 中身が0.15秒で出る（戻り値：中身の濃さ）
const drawIn = (t: number, at: number, dur = 0.25) => lin01(t, at + dur * 0.8, at + dur + 0.15);
const Outline: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; r: number; bw: number; dur?: number }> = ({ t, at, x, y, w, h, r, bw, dur = 0.25 }) =>
  <PenPath t={t} at={at} dur={dur} pts={rrect(x + bw / 2, y + bw / 2, w - bw, h - bw, r - bw / 2)} w={bw} hideAt={at + dur + 0.2} />;
// 文字・札：薄く少し大きく出て3コマでピタッ
const ghost = (t: number, at: number) => { const u = lin01(t, at, at + 0.1); return { o: 0.25 + 0.75 * u, s: 1.08 - 0.08 * (1 - Math.pow(1 - u, 3)) }; };
// 黄色い点線の囲み（右上から時計回り）
const DashBox: React.FC<{ t: number; at: number; out: number; x: number; y: number; w: number; h: number }> = ({ t, at, out, x, y, w, h }) => {
  if (t < at || t > out + 0.12) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - lin01(t, out, out + 0.1) }}><PenPath t={t} at={at} dur={0.33} pts={rrect(x, y, w, h, 22)} w={7} c={GOLD} dash="22 13" /></div>;
};
// 黄色いマーカー（文字の下半分・左から3〜4コマで走る）
const Marker: React.FC<{ t: number; at: number; c?: string; children: React.ReactNode }> = ({ t, at, c = "rgba(244,190,62,0.85)", children }) => {
  const m = 1 - Math.pow(1 - lin01(t, at, at + 0.13), 3);
  return <span style={{ position: "relative", display: "inline-block" }}><span style={{ position: "absolute", left: -6, bottom: "4%", height: "42%", width: `calc(${m * 100}% + 12px)`, background: c, zIndex: 0 }} /><span style={{ position: "relative", zIndex: 1 }}>{children}</span></span>;
};
// ドンと押されるハンコ文字
const Slam: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = -4, children }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const q = t - at;
  const s = 1.25 - 0.25 * (1 - Math.pow(1 - lin01(t, at, at + 0.1), 3));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, opacity: (0.3 + 0.7 * lin01(t, at, at + 0.1)) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const BigTxt: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 92, children }) => (
  <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.16)}px #fff`, paintOrder: "stroke fill", lineHeight: 1.05, textAlign: "center", filter: "drop-shadow(0 8px 0 rgba(60,40,10,0.15))" }}>{children}</div>
);
const Pill: React.FC<{ bg: string; fs?: number; c?: string; children: React.ReactNode }> = ({ bg, fs = 40, c = "#fff", children }) => (
  <div style={{ display: "inline-block", background: bg, color: c, borderRadius: 999, padding: "8px 28px", ...K, fontSize: fs, whiteSpace: "nowrap", border: `4px solid ${INK}`, boxShadow: "0 7px 0 rgba(46,44,38,0.85)" }}>{children}</div>
);
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; origin?: string; children: React.ReactNode }> = ({ t, at, out, x, y, origin = "50% 50%", children }) => {
  const o = vis(t, at, out); if (t < at || o <= 0) return null;
  const g = ghost(t, at);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${g.s})`, transformOrigin: origin, opacity: g.o * o, whiteSpace: "nowrap" }}>{children}</div>;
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
// ══════════ 色 ══════════
const G1 = "#3FA866", G1S = "#26794A"; // 給付型（緑）
const Y1 = "#F4BE3E", Y1S = "#C88E12"; // 貸与型（黄）
const LIME = "#9BD77A", LIMES = "#5E9F45"; // 第一種
const OR = "#F59B4C", ORS = "#C2692A"; // 第二種（利子あり）
const ROOTC = "#2E8B57", ROOTS = "#1B5E3A";
const LINEC = "#6BBF83";

// ══════════ ワールド（大きな1枚の紙）の配置 ══════════
const ROOT = { x: 750, y: 110 };
const KY = { x: 380, y: 470 }, TY = { x: 1120, y: 470 };
const LEAF = [100, 287, 474, 661], LEAFY = 850;
const T1 = { x: 950, y: 840 }, T2 = { x: 1310, y: 840 };
const PA_ = { x: 20, y: 1060, w: 720, h: 360 };
const PB_ = { x: 20, y: 1470, w: 720, h: 560 };
const PC_ = { x: 770, y: 1010, w: 720, h: 550 };
const DX = 640, DW = 850;
const D1 = 1660, D2 = 2290, D3 = 2920, D4 = 3550, D5 = 4180, DH = 560, D5H = 500;

// ══════════ カメラ ══════════
const CAM: [number, number, number, number][] = [
  [0, 750, 110, 1.35], [0.9, 750, 110, 1.35], [1.7, 750, 360, 0.75], [3.7, 750, 360, 0.75], [4.5, 750, 500, 0.613], [7.0, 750, 500, 0.613],
  [7.75, 380, 690, 1.2], [14.9, 380, 690, 1.2], [15.55, 380, 1230, 1.25], [19.55, 380, 1230, 1.25], [20.2, 380, 1740, 1.25], [24.1, 380, 1740, 1.25],
  [24.85, 1130, 660, 1.2], [25.2, 1130, 660, 1.2], [25.9, 1130, 1275, 1.25], [33.1, 1130, 1275, 1.25],
  [33.95, 1065, D1 + DH / 2 - 15, 1.06], [43.05, 1065, D1 + DH / 2 - 15, 1.06], [43.75, 1065, D2 + DH / 2 - 15, 1.06], [50.95, 1065, D2 + DH / 2 - 15, 1.06],
  [51.7, 1065, D3 + DH / 2 - 15, 1.16], [62.15, 1065, D3 + DH / 2 - 15, 1.16], [62.85, 1065, D4 + DH / 2 - 15, 1.06], [72.6, 1065, D4 + DH / 2 - 15, 1.06],
  [73.3, 1065, D5 + D5H / 2 - 15, 1.08], [78.5, 1065, D5 + D5H / 2 - 15, 1.08],
  // 最後：すぐ寄る（借り方・金利のチェック）→ そのまま木へ一気に場面転換（参考2の動き）。全体の地図はいらない（12/30）
  [79.1, 1170, D5 + 330, 1.55], [79.95, 1170, D5 + 330, 1.55], [80.55, 750, 700, 0.613], [99, 750, 700, 0.613],
];
const camAt = (t: number) => {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const [a, x0, y0, z0] = CAM[i], [b, x1, y1, z1] = CAM[i + 1];
  // 参考の実測：動き出してから0.6秒で着く（長い区間は0.6秒で動いて残りは止まる）。止まっている間は1pxも動かない
  const D = Math.min(0.6, b - a);
  const k = camEase((t - a) / D);
  const z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * k);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z };
};
const SCX = 540, SCY = 855;

// ══════════ 灰色に沈める ══════════
const dimIv = (t: number, ivs: [number, number][]) => ivs.reduce((a, [p, q]) => Math.max(a, ez(t, p, p + 0.35, 0, 1) * (1 - ez(t, q, q + 0.35, 0, 1))), 0);
const DIM: Record<string, [number, number][]> = {
  K: [[24.2, 80.6]], T: [[7.0, 24.2]], T1: [[7.0, 24.2], [29.68, 80.6]], T2: [[7.0, 25.1]], CL: [[29.68, 99]],
};
const dg = (t: number, id: string) => dimIv(t, DIM[id] ?? []);
const gray = (k: number): React.CSSProperties => (k > 0 ? { filter: `grayscale(${k}) brightness(${1 - 0.08 * k})`, opacity: 1 - 0.5 * k } : {});

// ══════════ 木の部品 ══════════
const parseD = (d: string): P[] => {
  const tk = d.match(/[MHV]|-?[\d.]+/g) ?? []; const out: P[] = []; let x = 0, y = 0, i = 0;
  while (i < tk.length) { const c = tk[i++]; if (c === "M") { x = +tk[i++]; y = +tk[i++]; } else if (c === "H") x = +tk[i++]; else if (c === "V") y = +tk[i++]; out.push([x, y]); }
  return out;
};
const elb = (x1: number, y1: number, x2: number, y2: number, my?: number) => { const m = my ?? (y1 + y2) / 2; return `M${x1} ${y1} V${m} H${x2} V${y2}`; };
const Conn: React.FC<{ t: number; at: number; d: string; dur?: number; dim?: number; c?: string }> = ({ t, at, d, dur = 0.45, dim = 0, c = LINEC }) => {
  if (t < at) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, ...gray(dim) }}><PenPath t={t} at={at} dur={dur} pts={parseD(d)} w={8} c={c} under={INK} uw={17} /></div>;
};
// 立体の箱（上から落ちて着地・つぶれて戻る）
const Node: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; label: string; sub?: string; c: string; cs: string; ink?: string; img?: string; ih?: number; fs?: number; dim?: number; glow?: number; pulse?: number }> =
  ({ t, at, x, y, w, h, label, sub, c, cs, ink = "#fff", img, ih = 120, fs = 66, dim = 0, glow = 0, pulse }) => {
  if (t < at) return null;
  const ci = at < 0 ? 1 : drawIn(t, at);
  const pb = pulse !== undefined ? 1 + 0.08 * Math.max(0, 1 - Math.abs(t - pulse - 0.12) / 0.14) : 1;
  return <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${pb})`, transformOrigin: "50% 100%", ...gray(dim) }}>
    {at >= 0 ? <Outline t={t} at={at} x={0} y={0} w={w} h={h} r={30} bw={6} /> : null}
    <div style={{ opacity: ci }}><div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: c, border: `6px solid ${INK}`, borderRadius: 30, boxShadow: `0 16px 0 ${cs}, 0 16px 0 6px ${INK}, 0 30px 26px rgba(70,50,10,0.28)${glow > 0 ? `, 0 0 ${50 * glow}px ${18 * glow}px rgba(255,220,90,${0.9 * glow})` : ""}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "rgba(255,255,255,0.28)" }} />
    </div>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "0 18px" }}>
      {img ? <Pic n={img} h={ih} /> : null}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...K, fontSize: fs, color: ink, lineHeight: 1.1, whiteSpace: "nowrap", WebkitTextStroke: ink === "#fff" ? `8px ${INK}` : undefined, paintOrder: "stroke fill" }}>{label}</div>
        {sub ? <div style={{ ...K, fontSize: fs * 0.5, color: INK, background: "rgba(255,255,255,0.92)", borderRadius: 999, padding: "2px 18px", marginTop: 6, whiteSpace: "nowrap", border: `3px solid ${INK}` }}>{sub}</div> : null}
      </div>
    </div></div>
  </div>;
};
// 給付型の葉（白いカード：建物の絵＋名前）
const Leaf: React.FC<{ t: number; at: number; x: number; img: string; label: string; dim?: number; glow?: number }> = ({ t, at, x, img, label, dim = 0, glow = 0 }) => {
  if (t < at) return null;
  const ci = drawIn(t, at, 0.22);
  return <div style={{ position: "absolute", left: x - 86, top: LEAFY - 120, width: 172, height: 240, ...gray(dim) }}>
    <Outline t={t} at={at} x={0} y={0} w={172} h={240} r={24} bw={5} dur={0.22} />
    <div style={{ opacity: ci }}><div style={{ position: "absolute", inset: 0, background: "#fff", border: `5px solid ${INK}`, borderRadius: 24, boxShadow: `0 10px 0 ${G1S}, 0 10px 0 5px ${INK}${glow > 0 ? `, 0 0 ${44 * glow}px ${14 * glow}px rgba(255,220,90,${0.95 * glow})` : ""}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 14, display: "flex", justifyContent: "center" }}><Pic n={img} h={140} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", ...K, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>{label}</div>
  </div></div>;
};
// 枠（葉の中の詳しい図）
const Panel: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; tag: string; tc: string; dim?: number }> = ({ t, at, x, y, w, h, tag, tc, dim = 0 }) => {
  if (t < at) return null;
  const ci = drawIn(t, at, 0.3), g = ghost(t, at + 0.3);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...gray(dim) }}>
    <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.93)", border: `5px solid ${INK}`, borderRadius: 34, boxShadow: "0 12px 0 rgba(60,50,30,0.22)", opacity: ci }} />
    <Outline t={t} at={at} x={0} y={0} w={w} h={h} r={34} bw={5} dur={0.3} />
    {t >= at + 0.3 ? <div style={{ position: "absolute", left: 26, top: -30, opacity: g.o, transform: `scale(${g.s})`, transformOrigin: "0 50%", background: tc, border: `5px solid ${INK}`, borderRadius: 16, padding: "4px 22px", ...K, fontSize: 38, color: "#fff", WebkitTextStroke: `6px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(46,44,38,0.85)" }}>{tag}</div> : null}
  </div>;
};
const Chip: React.FC<{ bg: string; c?: string; fs?: number; children: React.ReactNode }> = ({ bg, c = "#fff", fs = 40, children }) =>
  <div style={{ display: "inline-block", background: bg, color: c, border: `4px solid ${INK}`, borderRadius: 16, padding: "4px 20px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(46,44,38,0.85)" }}>{children}</div>;
const Stamp: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 72, children }) =>
  <div style={{ border: `${Math.round(fs * 0.12)}px solid ${c}`, borderRadius: 20, padding: "0 26px", ...K, fontSize: fs, color: c, background: "rgba(255,255,255,0.94)", whiteSpace: "nowrap" }}>{children}</div>;
const Img_: React.FC<{ t: number; at: number; x: number; y: number; n: string; h: number; out?: number; dim?: number; wob?: number }> = ({ t, at, x, y, n, h, out, dim = 0, wob = 0 }) => {
  const o = vis(t, at, out); if (t < at || o <= 0) return null;
  const u = lin01(t, at, at + 0.15), s = 1.05 - 0.05 * (1 - Math.pow(1 - u, 3));
  const r = wob > 0 && t >= wob ? Math.sin((t - wob) * 40) * 6 * Math.exp(-(t - wob) * 5) : 0;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${s}) rotate(${r}deg)`, transformOrigin: "50% 100%", opacity: u * o, ...gray(dim) }}><Pic n={n} h={h} /></div>;
};

// ══════════ 木の上の部分（根・1段目・2段目）══════════
const Tree: React.FC<{ t: number }> = ({ t }) => {
  const dK = dg(t, "K"), dT = dg(t, "T"), d1 = dg(t, "T1"), d2 = dg(t, "T2");
  const gl = (at: number) => (t >= at ? interpolate(t - at, [0, 0.15, 1.2], [0, 1, 0.55], clamp) * (t > 87.9 ? 0 : 1) : 0);
  return <>
    <Conn t={t} at={0.9} d={elb(ROOT.x - 60, ROOT.y + 70, KY.x, KY.y - 85, 290)} dim={dK} />
    <Conn t={t} at={2.34} d={elb(ROOT.x + 60, ROOT.y + 70, TY.x, TY.y - 85, 290)} dim={dT} />
    <Conn t={t} at={5.0} d={elb(TY.x - 40, TY.y + 85, T1.x, T1.y - 80, 670)} dim={Math.max(dT, d1)} />
    <Conn t={t} at={5.7} d={elb(TY.x + 40, TY.y + 85, T2.x, T2.y - 80, 670)} dim={Math.max(dT, d2)} />
    {LEAF.map((x, i) => <Conn key={i} t={t} at={[8.4, 10.15, 11.65, 12.9][i]} d={elb(KY.x, KY.y + 85, x, LEAFY - 120, 670)} dim={dK} />)}
    <Node t={t} at={-1} x={ROOT.x} y={ROOT.y} w={480} h={160} label="奨学金" c={ROOTC} cs={ROOTS} img="sg_root" ih={130} fs={84} />
    <Node t={t} at={1.32} x={KY.x} y={KY.y} w={470} h={170} label="給付型" sub="返さなくていい" c={G1} cs={G1S} img="sg_gift" ih={140} fs={70} dim={dK} glow={gl(83.04)} pulse={7.1} />
    <Node t={t} at={2.76} x={TY.x} y={TY.y} w={470} h={170} label="貸与型" sub="借りて返す" c={Y1} cs={Y1S} img="sg_loan" ih={110} fs={70} dim={dT} pulse={3.95} />
    <Node t={t} at={5.15} x={T1.x} y={T1.y} w={330} h={160} label="第一種" sub="利子なし" c={LIME} cs={LIMES} fs={62} dim={d1} glow={gl(83.56)} pulse={25.4} />
    <Node t={t} at={5.82} x={T2.x} y={T2.y} w={330} h={160} label="第二種" sub="利子あり" c={OR} cs={ORS} fs={62} dim={d2} glow={gl(85.58)} pulse={29.9} />
    {/* 利子ありには小さな赤いコイン */}
    {t >= 6.2 ? <div style={{ position: "absolute", left: T2.x + 120, top: T2.y - 110, transform: `scale(${popK(t, 6.2)}) rotate(${Math.sin(t * 3) * 8}deg)`, ...gray(d2) }}><div style={{ width: 70, height: 70, borderRadius: "50%", background: "#E8553E", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 34, color: "#fff" }}>利</div></div> : null}
    {/* 主に4つ */}
    <Pop t={t} at={8.0} out={15.3} x={KY.x + 300} y={KY.y + 150}><div style={{ transform: "rotate(6deg)", ...gray(dK) }}><Chip bg={GOLD} c={INK} fs={46}>主に 4つ</Chip></div></Pop>
    {LEAF.map((x, i) => <Leaf key={i} t={t} at={[8.56, 10.3, 11.8, 13.06][i]} x={x} img={["sg_jasso", "sg_univ", "sg_city", "sg_foundation"][i]} label={["JASSO", "大学独自", "自治体", "民間財団"][i]} dim={dK} glow={i > 0 ? dimIv(t, [[20.75, 22.9]]) : i === 0 ? dimIv(t, [[15.0, 19.5]]) * 0.8 : 0} />)}
  </>;
};

// ══ A：JASSOの減免 ══
const PanA: React.FC<{ t: number }> = ({ t }) => {
  const d = dg(t, "K"), X = PA_.x, Y = PA_.y;
  return <div style={{ position: "absolute", inset: 0, ...gray(d) }}>
    <Conn t={t} at={14.93} d={`M${LEAF[0]} ${LEAFY + 128} V${Y}`} dur={0.33} />
    <Panel t={t} at={15.24} x={X} y={Y} w={PA_.w} h={PA_.h} tag="JASSOの給付型" tc={G1} />
    <Img_ t={t} at={15.45} x={X + 200} y={Y + 70} n="sg_tuition_cut" h={250} wob={18.0} />
    <Pop t={t} at={16.62} x={X + 530} y={Y + 110}><Chip bg="#fff" c={INK} fs={50}>入学金</Chip></Pop>
    <Pop t={t} at={17.34} x={X + 530} y={Y + 210}><Chip bg="#fff" c={INK} fs={50}>授業料</Chip></Pop>
    {t >= 18.02 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[110, 210].map((yy, i) => <line key={i} x1={X + 430} y1={Y + yy} x2={X + 430 + 200 * ez(t, 18.02 + i * 0.06, 18.22 + i * 0.06, 0, 1)} y2={Y + yy} stroke={RED} strokeWidth={9} strokeLinecap="round" />)}
    </svg> : null}
    <Slam t={t} at={18.22} x={X + 560} y={Y + 300} rot={-7}><Stamp fs={70}>減免</Stamp></Slam>
    <Pop t={t} at={18.9} x={X + 220} y={Y + 335}><Chip bg={G1} fs={34}>受けられる場合あり</Chip></Pop>
  </div>;
};
// ══ B：JASSOしか知らないと ══
const PanB: React.FC<{ t: number }> = ({ t }) => {
  const d = dg(t, "K"), X = PB_.x, Y = PB_.y, IH = 430, IW = IH * 0.931, IX = X + 300 - IW / 2, IY = Y + 100;
  const doors = [0.165, 0.46, 0.76];
  return <div style={{ position: "absolute", inset: 0, ...gray(d) }}>
    <Conn t={t} at={19.58} d={`M${X + 300} ${PA_.y + PA_.h} V${Y}`} dur={0.28} />
    <Panel t={t} at={19.84} x={X} y={Y} w={PB_.w} h={PB_.h} tag="JASSOしか知らないと…" tc={G1} />
    <Img_ t={t} at={20.0} x={X + 300} y={IY} n="sg_student_one" h={IH} />
    <Pop t={t} at={20.1} x={X + 300} y={IY + IH * 0.56}><Chip bg={G1} fs={30}>JASSO</Chip></Pop>
    {doors.map((r, i) => { const at = 20.85 + i * 0.12; const k = popK(t, at); if (k <= 0) return null;
      const bl = 0.5 + 0.5 * Math.sin((t - at) * 9);
      return <div key={i}>
        <div style={{ position: "absolute", left: IX + IW * r - 44, top: IY + 2, width: 88, height: IH * 0.36, borderRadius: 10, boxShadow: `0 0 ${20 + 16 * bl}px ${8 + 6 * bl}px rgba(255,214,70,${0.75 * k})`, opacity: t > 23.4 ? 1 - ez(t, 23.4, 23.8, 0, 1) * 0.6 : 1 }} />
        <div style={{ position: "absolute", left: IX + IW * r, top: IY - 34, transform: `translate(-50%,-50%) scale(${k})` }}><Chip bg={GOLD} c={INK} fs={30}>{["大学", "自治体", "財団"][i]}</Chip></div>
      </div>; })}
    <Pop t={t} at={21.9} x={X + 590} y={Y + 250}><div style={{ ...K, fontSize: 44, color: INK, textAlign: "center", lineHeight: 1.25 }}>ほかにも<br /><Marker t={t} at={22.0}>申し込めた</Marker></div></Pop>
    <Slam t={t} at={23.42} x={X + 560} y={Y + 440} rot={-9}><Stamp fs={64}>要チェック</Stamp></Slam>
  </div>;
};
// ══ C：第一種／第二種 ══
const PanC: React.FC<{ t: number }> = ({ t }) => {
  const X = PC_.x, Y = PC_.y, dl = dg(t, "CL") * 0.85, dr = dimIv(t, [[25.1, 29.68]]) * 0.85;
  return <>
    <Conn t={t} at={25.23} d={`M${T1.x} ${T1.y + 88} V${Y}`} dur={0.3} />
    <Conn t={t} at={29.8} d={`M${T2.x} ${T2.y + 88} V${Y}`} dur={0.3} />
    <Panel t={t} at={25.5} x={X} y={Y} w={PC_.w} h={PC_.h} tag="借りられる人" tc={Y1S} />
    <div style={{ position: "absolute", left: X + 360, top: Y + 40, width: 5, height: PC_.h - 70, background: "rgba(46,44,38,0.15)", borderRadius: 3, opacity: t > 25.6 ? 1 : 0 }} />
    <div style={{ position: "absolute", inset: 0, ...gray(dl) }}>
      <Img_ t={t} at={26.7} x={X + 95} y={Y + 50} n="sg_grades" h={160} />
      <Img_ t={t} at={27.22} x={X + 265} y={Y + 50} n="sg_budget" h={170} />
      <Pop t={t} at={26.8} x={X + 95} y={Y + 245}><Chip bg="#fff" c={INK} fs={36}>成績</Chip></Pop>
      <Pop t={t} at={27.3} x={X + 265} y={Y + 245}><Chip bg="#fff" c={INK} fs={36}>家計</Chip></Pop>
      <Pop t={t} at={27.7} x={X + 180} y={Y + 312}><Chip bg={LIMES} fs={34}>基準が2つ</Chip></Pop>
      <Img_ t={t} at={28.36} x={X + 120} y={Y + 350} n="sg_gate_narrow" h={180} />
      <Slam t={t} at={28.8} x={X + 265} y={Y + 450} rot={-8}><Stamp fs={44}>限られる</Stamp></Slam>
    </div>
    <DashBox t={t} at={32.7} out={33.9} x={X + 380} y={Y + 20} w={320} h={PC_.h - 40} />
    <div style={{ position: "absolute", inset: 0, ...gray(dr) }}>
      <Img_ t={t} at={30.44} x={X + 540} y={Y + 40} n="sg_gate_wide" h={230} />
      <Pop t={t} at={31.3} x={X + 540} y={Y + 300}><Chip bg="#fff" c={INK} fs={34}>基準 ゆるめ</Chip></Pop>
      <Img_ t={t} at={32.34} x={X + 520} y={Y + 350} n="sg_coin_interest" h={150} />
      <Pop t={t} at={32.6} x={X + 620} y={Y + 470}><Chip bg="#E8553E" fs={40}>＋利息</Chip></Pop>
    </div>
  </>;
};
// ══ D1：金利のグラフ ══
const GX0 = 740, GX1 = 1400, GY0 = D1 + 480, GY1 = D1 + 130;
const gy = (r: number) => GY0 - (r / 3.2) * (GY0 - GY1);
const PanD1: React.FC<{ t: number }> = ({ t }) => {
  const k = ez(t, 37.7, 42.3, 0, 1, Easing.inOut(Easing.quad));
  const N = 40, pts = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [GX0 + 40 + (GX1 - GX0 - 80) * u, gy(0.369 + (3 - 0.369) * Math.pow(u, 1.7))]; });
  const shown = pts.slice(0, Math.max(1, Math.round(k * N)) + 1);
  const tip = shown[shown.length - 1];
  return <>
    <Conn t={t} at={33.12} d={`M${T2.x + 165} ${T2.y} H1530 V${D1 - 40} H1065 V${D1}`} dur={0.45} c={OR} />
    <Panel t={t} at={33.55} x={DX} y={D1} w={DW} h={DH} tag="第二種の金利" tc={ORS} />
    {t >= 34.0 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: ez(t, 34.0, 34.4, 0, 1) }}>
      <line x1={GX0} y1={GY0} x2={GX1} y2={GY0} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={GX0} y1={GY0} x2={GX0} y2={GY1 - 30} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {t >= 41.5 ? <line x1={GX0} y1={gy(3)} x2={GX0 + (GX1 - GX0) * ez(t, 41.5, 41.9, 0, 1)} y2={gy(3)} stroke={RED} strokeWidth={5} strokeDasharray="16 12" /> : null}
      {k > 0 ? <polyline points={shown.map((p) => p.join(",")).join(" ")} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {k > 0 ? <polyline points={shown.map((p) => p.join(",")).join(" ")} fill="none" stroke={OR} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {k > 0 ? <circle cx={tip[0]} cy={tip[1]} r={20} fill="#fff" stroke={INK} strokeWidth={6} /> : null}
    </svg> : null}
    {t >= 34.0 ? <div style={{ position: "absolute", left: GX0 + 20, top: GY0 + 14, ...K, fontSize: 34, color: INK, opacity: ez(t, 34.0, 34.4, 0, 1) }}>4年前</div> : null}
    {t >= 41.5 ? <div style={{ position: "absolute", left: GX1 - 80, top: GY0 + 14, ...K, fontSize: 34, color: INK }}>今</div> : null}
    <Pop t={t} at={36.8} x={1010} y={D1 + 210}><div style={{ ...K, fontSize: 46, color: RED, transform: "rotate(-14deg)" }}><Marker t={t} at={36.9}>一気に上昇</Marker></div></Pop>
    <Pop t={t} at={39.72} x={GX0 + 150} y={gy(0.369) - 70}><Chip bg="#fff" c={INK} fs={46}>0.369%</Chip></Pop>
    <Pop t={t} at={41.7} x={GX0 + 160} y={gy(3) - 2}><Chip bg={RED} fs={30}>上限 3%</Chip></Pop>
    <Pop t={t} at={42.3} x={GX1 - 90} y={gy(3) + 80}><div style={{ ...K, fontSize: 90, color: RED, WebkitTextStroke: `12px #fff`, paintOrder: "stroke fill" }}>3%</div></Pop>
  </>;
};
// ══ D2：480万円で約130万円の差 ══
const PanD2: React.FC<{ t: number }> = ({ t }) => {
  const U = 0.55, BOT = D2 + 510, BW = 210, XL = 840, XR = 1290;
  const gb = ez(t, 44.4, 45.1, 0, 1, Easing.out(Easing.cubic));
  const base = 480 * U * gb;
  const iL = 24 * U * ez(t, 46.2, 46.6, 0, 1), iR = 159 * U * ez(t, 47.25, 47.9, 0, 1, Easing.out(Easing.back(1.3)));
  const PRED: typeof PK = { b: "#E8553E", t: "#F59A86", s: "#B23A26", ink: "#fff" };
  return <>
    <Conn t={t} at={43.08} d={`M1065 ${D1 + DH} V${D2}`} dur={0.33} c={OR} />
    <Panel t={t} at={43.4} x={DX} y={D2} w={DW} h={DH} tag="480万円 借りた場合" tc={ORS} />
    <Block3D x={XL} bottom={BOT} w={BW} h={base} p={PK} label={gb > 0.7 ? "480万円" : undefined} fs={40} seed={1} />
    <Block3D x={XR} bottom={BOT} w={BW} h={base} p={PK} label={gb > 0.7 ? "480万円" : undefined} fs={40} seed={2} />
    <Block3D x={XL} bottom={BOT - base} w={BW} h={iL} p={PRED} shadow={false} />
    <Block3D x={XR} bottom={BOT - base} w={BW} h={iR} p={PRED} label={iR > 60 ? "利息" : undefined} fs={40} shadow={false} glow={dimIv(t, [[49.2, 50.9]])} />
    <Pop t={t} at={45.82} x={XL + 10} y={BOT - 504 * U - 110}><Chip bg={G1} fs={44}>金利 0.5%</Chip></Pop>
    <Pop t={t} at={46.9} x={XR + 10} y={BOT - 639 * U - 110}><Chip bg="#E8553E" fs={44}>金利 3%</Chip></Pop>
    <Pop t={t} at={47.98} x={XL + 10} y={BOT - 504 * U - 45}><div style={{ ...K, fontSize: 40, color: INK }}>約505万円</div></Pop>
    <Pop t={t} at={48.2} x={XR + 10} y={BOT - 639 * U - 45}><div style={{ ...K, fontSize: 40, color: RED }}>約639万円</div></Pop>
    {t >= 49.1 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={XL - BW / 2} y1={BOT - base - iL} x2={XL - BW / 2 + (XR + BW / 2 + 30 - XL + BW / 2) * ez(t, 49.1, 49.4, 0, 1)} y2={BOT - base - iL} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />
    </svg> : null}
    <Pop t={t} at={50.95} x={1065} y={D2 + 330}><div style={{ ...K, fontSize: 40, color: "#fff", background: "#E8553E", border: `4px solid ${INK}`, borderRadius: 16, padding: "4px 14px", textAlign: "center", lineHeight: 1.15 }}>差<br />約130万円</div></Pop>
  </>;
};
// ══ D3：金利が決まるのは卒業する時 ══
const PanD3: React.FC<{ t: number }> = ({ t }) => {
  const LY = D3 + 330, XA = 800, XB = 1340;
  const fly = ez(t, 55.4, 56.3, 0, 1, Easing.inOut(Easing.cubic));
  const tagX = XA + (XB - XA) * fly, tagY = D3 + 100 - Math.sin(fly * Math.PI) * 60;
  const click = t >= 56.58 ? interpolate(t - 56.58, [0, 0.08, 0.25], [1.35, 0.92, 1], clamp) : 1;
  return <>
    <Conn t={t} at={50.98} d={`M1065 ${D2 + DH} V${D3}`} dur={0.33} c={OR} />
    <Panel t={t} at={51.3} x={DX} y={D3} w={DW} h={DH} tag="ここが一番の注意点" tc={RED} />
    {t >= 52.0 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={XA - 70} y1={LY} x2={XA - 70 + (XB - XA + 160) * ez(t, 52.0, 52.6, 0, 1)} y2={LY} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {t >= 52.6 ? <polygon points={`${XB + 104},${LY} ${XB + 74},${LY - 20} ${XB + 74},${LY + 20}`} fill={INK} /> : null}
    </svg> : null}
    <Img_ t={t} at={52.1} x={XA} y={D3 + 110} n="sg_apply" h={200} />
    <Img_ t={t} at={52.3} x={XB} y={D3 + 70} n="sg_grad" h={250} out={61.2} />
    <Img_ t={t} at={61.22} x={XB} y={D3 + 70} n="sg_grad_shock" h={250} wob={61.3} />
    <Pop t={t} at={61.5} x={XB - 150} y={D3 + 240}><Pic n="sg_notice" h={110} /></Pop>
    <Pop t={t} at={52.2} x={XA} y={LY + 50}><div style={{ ...K, fontSize: 36, color: INK }}>申込み</div></Pop>
    <Pop t={t} at={52.4} x={XB} y={LY + 50}><div style={{ ...K, fontSize: 36, color: INK }}>卒業＝借り終わり</div></Pop>
    <Pop t={t} at={52.6} x={(XA + XB) / 2} y={LY - 36}><div style={{ ...K, fontSize: 34, color: SUB }}>在学中</div></Pop>
    {t >= 53.24 ? <div style={{ position: "absolute", left: tagX, top: tagY, transform: `translate(-50%,-50%) scale(${popK(t, 53.24) * click})` }}>
      <div style={{ background: t >= 56.58 ? RED : "#fff", border: `5px solid ${INK}`, borderRadius: 18, padding: "4px 22px", ...K, fontSize: 48, color: t >= 56.58 ? "#fff" : INK, whiteSpace: "nowrap", boxShadow: t >= 56.58 ? "0 0 30px 10px rgba(255,200,80,0.8)" : "0 6px 0 rgba(46,44,38,0.85)" }}>{t >= 56.58 ? "金利が決まる" : "金利は？"}</div>
    </div> : null}
    {t >= 54.64 && t < 56.0 ? <div style={{ position: "absolute", left: XA, top: D3 + 100, transform: `translate(-50%,-50%) scale(${popK(t, 54.64)})`, ...K, fontSize: 150, color: RED, opacity: 1 - ez(t, 55.5, 56.0, 0, 1) }}>×</div> : null}
    <DashBox t={t} at={56.6} out={62.1} x={XB - 175} y={D3 + 30} w={320} h={480} />
    <Pop t={t} at={58.9} x={XA} y={LY + 120}><Chip bg={G1} fs={38}>低くても</Chip></Pop>
    <Pop t={t} at={60.4} x={XB} y={LY + 120}><Chip bg="#E8553E" fs={38}>この金利で返す</Chip></Pop>
  </>;
};
// ══ D4：固定と見直し ══
const Gauge: React.FC<{ t: number; x: number; at: number; v: number; vAt: number; c: string; lab: string; ghost?: number }> = ({ t, x, at, v, vAt, c, lab, ghost }) => {
  const k = popK(t, at); if (k <= 0) return null;
  const T0 = D4 + 250, H = 260, Wd = 120;
  const f = ez(t, vAt, vAt + 0.8, 0, v, Easing.out(Easing.cubic));
  return <div style={{ position: "absolute", left: x - Wd / 2, top: T0, width: Wd, height: H, transform: `scale(${0.5 + 0.5 * k})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
    <div style={{ position: "absolute", inset: 0, border: `6px solid ${INK}`, borderRadius: 26, background: "#fff", overflow: "hidden" }}>
      {ghost && t >= 70.5 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${(ghost / 3) * 100}%`, background: `repeating-linear-gradient(45deg, rgba(232,85,62,0.35) 0 10px, rgba(255,255,255,0) 10px 20px)`, opacity: 0.5 + 0.5 * Math.sin(t * 8) }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${(f / 3) * 100}%`, background: c }} />
    </div>
    <div style={{ position: "absolute", left: -30, right: -30, top: -4, borderTop: `5px dashed ${RED}`, opacity: t >= 66.4 ? 1 : 0 }} />
    {t >= vAt + 0.3 ? <div style={{ position: "absolute", left: Wd + 14, top: H * (1 - f / 3) - 30, ...K, fontSize: 52, color: c === OR ? RED : INK, whiteSpace: "nowrap" }}>{lab}</div> : null}
  </div>;
};
const PanD4: React.FC<{ t: number }> = ({ t }) => {
  const XF = 860, XV = 1250;
  return <>
    <Conn t={t} at={62.18} d={`M1065 ${D3 + DH} V${D4}`} dur={0.33} c={OR} />
    <Panel t={t} at={62.5} x={DX} y={D4} w={DW} h={DH} tag="金利の決め方は2つ" tc={ORS} />
    <Img_ t={t} at={63.76} x={XF - 90} y={D4 + 60} n="sg_lock" h={140} />
    <Img_ t={t} at={64.24} x={XV - 90} y={D4 + 60} n="sg_review" h={140} />
    <Pop t={t} at={63.8} x={XF + 70} y={D4 + 130}><Chip bg={OR} fs={46}>固定</Chip></Pop>
    <Pop t={t} at={64.3} x={XV + 80} y={D4 + 130}><Chip bg={Y1S} fs={46}>見直し</Chip></Pop>
    <Gauge t={t} x={XF - 60} at={65.38} v={3} vAt={66.4} c={OR} lab="3%" />
    <Gauge t={t} x={XV - 60} at={67.62} v={2.2} vAt={68.4} c={GOLD} lab="2%台" ghost={2.85} />
    <Pop t={t} at={66.5} x={DX + 70} y={D4 + 245}><div style={{ ...K, fontSize: 30, color: RED }}>上限</div></Pop>
    <Slam t={t} at={67.05} x={XF + 120} y={D4 + 440} rot={-8}><Stamp fs={44}>上限</Stamp></Slam>
    {t >= 70.5 ? <div style={{ position: "absolute", left: XV - 85, top: D4 + 170 - ((t - 70.5) * 60) % 40, ...K, fontSize: 70, color: RED, opacity: 0.6 + 0.4 * Math.sin(t * 8) }}>↑</div> : null}
    <Pop t={t} at={71.7} x={XV + 100} y={D4 + 470}><div style={{ ...K, fontSize: 44, color: RED, transform: "rotate(-6deg)" }}><Marker t={t} at={71.8}>近づくかも</Marker></div></Pop>
  </>;
};
// ══ D5：在学中なら変えられる ══
const PanD5: React.FC<{ t: number }> = ({ t }) => {
  const SX = 1250, SY = D5 + 160;
  const pos = t < 76.2 ? 0 : t < 77.6 ? ez(t, 76.2, 76.45, 0, 1, Easing.out(Easing.back(1.6))) : 1 - ez(t, 77.6, 77.85, 0, 1, Easing.out(Easing.back(1.6)));
  const kk = popK(t, 74.4);
  return <>
    <Conn t={t} at={72.63} d={`M1065 ${D4 + DH} V${D5}`} dur={0.33} c={OR} />
    <Panel t={t} at={72.95} x={DX} y={D5} w={DW} h={D5H} tag="在学中なら変えられる" tc={ORS} />
    <Img_ t={t} at={73.4} x={850} y={D5 + 120} n="sg_check" h={250} />
    {kk > 0 ? <div style={{ position: "absolute", left: SX - 170, top: SY - 55, width: 340, height: 110, transform: `scale(${kk})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: "#fff", border: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 20, top: 0, height: 110, lineHeight: "110px", ...K, fontSize: 36, color: pos < 0.5 ? "#fff" : SUB, zIndex: 2 }}>固定</div>
      <div style={{ position: "absolute", right: 16, top: 0, height: 110, lineHeight: "110px", ...K, fontSize: 36, color: pos >= 0.5 ? "#fff" : SUB, zIndex: 2 }}>見直し</div>
      <div style={{ position: "absolute", top: 10, left: 10 + pos * 150, width: 170, height: 78, borderRadius: 999, background: pos < 0.5 ? OR : GOLDD, border: `4px solid ${INK}` }} />
    </div> : null}
    <Pop t={t} at={74.8} x={SX} y={D5 + 270}><Chip bg="#fff" c={INK} fs={38}>在学中の期限まで</Chip></Pop>
    <DashBox t={t} at={74.9} out={78.45} x={SX - 205} y={D5 + 88} w={410} h={232} />
    {[["借り方", 79.0], ["金利", 79.45]].map(([s, at], i) => { const k = popK(t, (at as number) - 0.4); return k > 0 ? <div key={i} style={{ position: "absolute", left: SX - 200 + i * 210, top: D5 + 340, transform: `scale(${k})`, display: "flex", alignItems: "center", gap: 8, ...K, fontSize: 40, color: INK }}>
      <div style={{ width: 50, height: 50, borderRadius: 10, border: `5px solid ${INK}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: G1, fontSize: 46 }}>{t >= (at as number) ? "✓" : ""}</div>{s as string}</div> : null; })}
  </>;
};

// ══════════ 画面に固定するもの ══════════
// 背景：ノートの紙（黄色）。罫線はカメラに少しついてくる
const Paper: React.FC<{ cam: { x: number; y: number; z: number } }> = ({ cam }) => {
  const oy = (-cam.y * cam.z * 0.35) % 72;
  return <AbsoluteFill style={{ background: "#FFF3C8" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(95,160,100,0.22) 3px, transparent 3px)", backgroundSize: "100% 72px", backgroundPosition: `0 ${oy}px` }} />
    <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: 4, background: "rgba(220,120,90,0.35)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.5), rgba(255,255,255,0) 60%)" }} />
  </AbsoluteFill>;
};
// いまどこ？（パンくず）
const CRUMB: [number, number, string[]][] = [
  [7.6, 15.3, ["奨学金", "給付型"]], [15.3, 19.6, ["奨学金", "給付型", "JASSO"]], [19.6, 24.2, ["奨学金", "給付型"]],
  [24.2, 25.1, ["奨学金", "貸与型"]], [25.1, 29.68, ["奨学金", "貸与型", "利子なし"]], [29.68, 33.18, ["奨学金", "貸与型", "利子あり"]],
  [33.18, 62.2, ["奨学金", "利子あり", "金利"]], [62.2, 80.5, ["奨学金", "利子あり", "金利の決め方"]],
];
const Crumb: React.FC<{ t: number }> = ({ t }) => {
  const c = CRUMB.find(([a, b]) => t >= a && t < b + 0.25); if (!c) return null;
  const [a, b, items] = c; const o = vis(t, a, b + 0.25, 0.25) * Math.min(1, (t - a) / 0.2);
  return <div style={{ position: "absolute", left: 80, top: 262, display: "flex", alignItems: "center", gap: 10, opacity: o }}>
    {items.map((s, i) => <React.Fragment key={i}>
      {i > 0 ? <div style={{ ...K, fontSize: 34, color: SUB }}>›</div> : null}
      <div style={{ background: i === items.length - 1 ? (items[1] === "給付型" ? G1 : OR) : "#fff", color: i === items.length - 1 ? "#fff" : INK, border: `4px solid ${INK}`, borderRadius: 14, padding: "2px 16px", ...K, fontSize: 34, whiteSpace: "nowrap", transform: `translateY(${i === items.length - 1 ? (1 - ez(t, a, a + 0.25, 0, 1)) * -20 : 0}px)` }}>{s}</div>
    </React.Fragment>)}
  </div>;
};
// 右上の小さな木（いまここ）
const Mini: React.FC<{ t: number }> = ({ t }) => {
  if (t < 7.6 || t > 80.75) return null;
  const o = vis(t, 7.6, 80.75, 0.25) * Math.min(1, (t - 7.6) / 0.25);
  const on = t < 24.2 ? "K" : t < 25.1 ? "T" : t < 29.68 ? "T1" : "T2";
  const P: Record<string, [number, number]> = { R: [65, 14], K: [25, 52], T: [105, 52], T1: [82, 92], T2: [128, 92], k1: [8, 92], k2: [25, 92], k3: [42, 92] };
  const dot = (id: string, r: number) => { const hit = id === on || (on === "K" && id.startsWith("k")); return <circle key={id} cx={P[id][0]} cy={P[id][1]} r={hit ? r + 3 : r} fill={hit ? (on === "K" || id.startsWith("k") ? G1 : on === "T2" ? OR : on === "T1" ? LIMES : Y1) : "#E4DCC0"} stroke={INK} strokeWidth={3} />; };
  return <div style={{ position: "absolute", left: 848, top: 262, width: 150, height: 120, background: "rgba(255,255,255,0.9)", border: `4px solid ${INK}`, borderRadius: 16, opacity: o }}>
    <svg width={150} height={120} viewBox="-6 0 150 110"><g stroke={INK} strokeWidth={3} fill="none">
      <path d="M65 14 V33 H25 V52 M65 33 H105 V52 M105 52 V72 H82 V92 M105 72 H128 V92 M25 52 V72 H8 V92 M25 72 V92 M25 72 H42 V92" />
    </g>{["R", "K", "T", "T1", "T2", "k1", "k2", "k3"].map((id) => dot(id, id === "R" ? 9 : 8))}</svg>
  </div>;
};
// 注記（1行・字幕のすぐ上）
export const NOTES: [number, number, string][] = [
  [8.6, 14.9, "※JASSO＝日本学生支援機構"],
  [16.6, 19.6, "※減免には家計などの条件があります"],
  [37.7, 41.45, "※2022年3月に借り終わった人（固定方式）"],
  [41.5, 43.1, "※2026年7〜11月に借り終わった人（固定方式）"],
  [43.6, 51.0, "※月10万円×4年・20年返還の単純計算"],
  [65.4, 72.6, "※上限3%は基本月額の分（増額分は別）"],
];
// 最後の呼びかけだけ、喋るたいち（テロップ箱の左上から顔を出す・声に合わせて口パク）12/30 お試し
const TALK_F0 = 2316;
const TALK_MOUTH = "000121222222222222222222211011112222200012221122022222100002222222220011022222211022222221222200221100000011222222200022222200222210222100222122000222222221000122210222221000022221222102220000112221122222211222222002222222221022100000000122221222222112221121222222000000222221222222222222200222222222022220201222002221100000000000000000";
const TalkTaichi: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const f = Math.round(t * 30);
  if (t < a - 0.1 || t > b + 0.4) return null;
  const k = f - TALK_F0;
  const lv = k >= 0 && k < TALK_MOUTH.length ? TALK_MOUTH.charCodeAt(k) - 48 : 0;
  const blink = f % 84 >= 80 && lv === 0;
  // ①②③を指さす（①は上・②は右上・③は右を指しながら口パク）
  const POSE: [number, number, string][] = [[83.04, 83.56, "taichi_point_up"], [83.56, 85.58, "taichi_point_upright"], [85.58, 86.5, "__ptalk"]];
  const pz = POSE.find(([p0, p1]) => t >= p0 && t < p1);
  let img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  if (pz) img = pz[2] === "__ptalk" ? (lv >= 1 ? "taichi_point_talk_open" : "taichi_point_talk_closed") : pz[2];
  const lastSw = [83.04, 83.56, 85.58, 86.5].filter((x) => t >= x).pop();
  const hop = lastSw === undefined ? 0 : Math.sin(Math.min(1, (t - lastSw) / 0.22) * Math.PI) * 18;
  const inP = outCubicS(lin01(t, a, a + 0.25)), outP = lin01(t, b, b + 0.3);
  // ①②③の所は手まで見えるように、少し上に上がる
  const up = outCubicS(lin01(t, 82.2, 82.55));
  const S = 270 + up * 40;
  return <div style={{ position: "absolute", left: 100 - up * 10, top: 1140 - up * 100 - hop + (1 - inP) * 220 + outP * 220, width: S, height: S, opacity: Math.min(inP * 3, 1) * (1 - outP) }}>
    <Img src={staticFile(`gen/${img}.png`)} style={{ width: S, height: S, objectFit: "contain", objectPosition: "50% 100%" }} />
  </div>;
};
const outCubicS = (x: number) => 1 - Math.pow(1 - x, 3);
const Note: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  const o = vis(t, a, b, 0.2); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 540, transform: "translateX(-50%)", bottom: 1920 - 1328, maxWidth: 760, background: "rgba(255,253,246,0.96)", border: `3px solid ${SUB}`, borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", opacity: o * Math.min(1, (t - a) / 0.2) }}>{children}</div>;
};
// 約130万円：重く落とす（ポップにしない）
// お札（本物に似せない：無地の色＋¥。ひらひら回りながら奥行きをつけて降る）
const BILLC = [["#7CC495", "#4E9A6A"], ["#F3CF6E", "#C9A23E"], ["#9CCBE0", "#5E96AF"]];
const BillRain: React.FC<{ t: number; a: number; b: number; n?: number }> = ({ t, a, b, n = 42 }) => {
  if (t < a || t > b + 0.4) return null;
  return <AbsoluteFill style={{ perspective: 1200, overflow: "hidden" }}>{Array.from({ length: n }, (_, i) => {
    const d = 0.35 + rnd(i * 3.1) * 0.55, s0 = a + rnd(i * 7.7) * 1.0; const q = t - s0; if (q < 0) return null;
    const depth = rnd(i * 5.3), sc = 0.7 + depth * 0.8, sp = 900 + depth * 700;
    const y = -220 + q * sp, x = 60 + rnd(i * 2.2) * 960 + Math.sin(q * (3 + rnd(i) * 3) + i) * 70;
    if (y > 2000) return null;
    const [c1, c2] = BILLC[i % 3];
    const ry = Math.sin(q * (5 + rnd(i * 9) * 4) + i) * 45, rx = 18 + Math.sin(q * 4 + i) * 16, rz = (rnd(i * 4.4) - 0.5) * 80 + q * 60 * (i % 2 ? 1 : -1);
    const o = Math.min(1, q / 0.1) * (1 - lin01(t, b, b + 0.3)) * (0.55 + depth * 0.45);
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 220 * sc, height: 110 * sc, transform: `translate(-50%,-50%) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`, opacity: o, filter: depth < 0.3 ? "blur(2px)" : undefined, zIndex: Math.round(depth * 10) }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${c1}, ${c2})`, border: `${4 * sc}px solid ${INK}`, borderRadius: 10 * sc, boxShadow: "0 10px 18px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", inset: 10 * sc, border: `${3 * sc}px solid rgba(255,255,255,0.7)`, borderRadius: 6 * sc }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 62 * sc, height: 62 * sc, transform: "translate(-50%,-50%)", borderRadius: "50%", background: "rgba(255,255,255,0.92)", border: `${3 * sc}px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40 * sc, color: INK }}>¥</div>
    </div>;
  })}</AbsoluteFill>;
};
const Heavy: React.FC<{ t: number }> = ({ t }) => {
  const a = 49.2, b = 50.95; if (t < a || t > b + 0.3) return null;
  const o = ez(t, a, a + 0.2, 0, 1) * (1 - ez(t, b, b + 0.3, 0, 1));
  const chars = ["約", "1", "3", "0", "万", "円"];
  return <AbsoluteFill style={{ opacity: o }}>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(40,30,30,0.72), rgba(20,16,14,0.9) 70%)" }} />
    <BillRain t={t} a={a + 0.15} b={b} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
      {chars.map((c, i) => { const at = a + 0.06 + i * 0.1; if (t < at) return <div key={i} style={{ width: c === "約" || c === "万" || c === "円" ? 120 : 150 }} />;
        const dy = -500 * Math.max(0, 1 - (t - at) / 0.13) ** 2, sq = squash(t, at + 0.13, 0.2);
        return <div key={i} style={{ ...K, fontSize: c === "約" || c === "万" || c === "円" ? 120 : 230, lineHeight: 1, color: c === "約" || c === "万" || c === "円" ? "#fff" : "#FF6B57", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
    <Pop t={t} at={50.3} x={540} y={980}><div style={{ ...K, fontSize: 96, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>もの差</div></Pop>
  </AbsoluteFill>;
};
// 最後の順番（① ② ③）と「この順番で」
const Order: React.FC<{ t: number; cam: { x: number; y: number; z: number } }> = ({ t, cam }) => {
  if (t < 82.9) return null;
  const S = (wx: number, wy: number) => [SCX + (wx - cam.x) * cam.z, SCY + (wy - cam.y) * cam.z];
  const marks: [number, number, number, string][] = [[83.04, KY.x - 160, KY.y - 112, "1"], [83.56, T1.x - 152, T1.y - 92, "2"], [85.58, T2.x - 150, T2.y - 92, "3"]];
  return <>
    {marks.map(([at, wx, wy, n]) => { const k = popK(t, at, 10, 180); if (k <= 0) return null; const [x, y] = S(wx, wy);
      return <div key={n} style={{ position: "absolute", left: x - 48, top: y - 48, width: 96, height: 96, borderRadius: "50%", background: GOLD, border: `6px solid ${INK}`, boxShadow: `inset 0 -8px 0 ${GOLDD}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, color: INK, transform: `scale(${k}) rotate(${(1 - k) * -90}deg)` }}>{n}</div>; })}
    <Pop t={t} at={86.06} x={540} y={290}><Chip bg={GRN} fs={56}>この順番で考える</Chip></Pop>
  </>;
};

const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
export const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u03s", 1.62), sf("u03s", 3.06), sf("u02s", 5.45, 0.1), sf("u02s", 6.12, 0.1),
  sf("u05s", 7.1), sf("u02s", 8.0, 0.1), sf("u02s", 8.86, 0.1), sf("u02s", 10.6, 0.1), sf("u02s", 12.1, 0.1), sf("u02s", 13.36, 0.1),
  sf("u05s", 15.0), sf("u02s", 16.62, 0.1), sf("u02s", 17.34, 0.1), sf("u03s", 18.22, 0.14), sf("u02s", 18.9, 0.09),
  sf("u05s", 19.7), sf("u02s", 20.85, 0.08), sf("u02s", 20.97, 0.08), sf("u02s", 21.09, 0.08), sf("u03s", 23.42, 0.14),
  sf("u05s", 24.3), sf("u02s", 26.7, 0.1), sf("u02s", 27.22, 0.1), sf("u03s", 28.8, 0.13), sf("u02s", 30.44, 0.1), sf("u03s", 32.6, 0.12),
  sf("u05s", 33.3), sf("u02s", 39.72, 0.1), sf("u04", 42.3, 0.16),
  sf("u05s", 43.25), sf("u02s", 45.82, 0.1), sf("u02s", 46.9, 0.1), sf("u03s", 47.3, 0.12), sf("u11", 49.2, 0.2),
  sf("u05s", 51.25), sf("u02s", 53.24, 0.1), sf("u03s", 54.64, 0.13), sf("u04", 56.58, 0.16), sf("u02s", 58.9, 0.09), sf("u03s", 60.4, 0.12), sf("u03s", 61.25, 0.12),
  sf("u05s", 62.35), sf("u02s", 63.8, 0.1), sf("u02s", 64.3, 0.1), sf("u03s", 67.05, 0.13), sf("u02s", 68.4, 0.09),
  sf("u05s", 72.8), sf("u02s", 76.2, 0.1), sf("u02s", 77.6, 0.09), sf("u02s", 79.0, 0.1), sf("u02s", 79.45, 0.1),
  sf("u05s", 80.6), sf("u02s", 83.04, 0.11), sf("u02s", 83.56, 0.11), sf("u02s", 85.58, 0.11), sf("u08", 86.06, 0.1),
];

export const ShogakuTree2: React.FC = () => {
  const t = tt(useCurrentFrame());
  const cam = camAt(t);
  return <AbsoluteFill style={{ backgroundColor: "#FFF3C8", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("shogaku-narration.wav")} />
    <SfxTrack cues={CUES} />
    <Paper cam={cam} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 4800, transformOrigin: "0 0", transform: `translate(${SCX - cam.x * cam.z}px, ${SCY - cam.y * cam.z}px) scale(${cam.z})` }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ez(t, 80.05, 80.4, 0, 1) }}><PanA t={t} /><PanB t={t} /><PanC t={t} /><PanD1 t={t} /><PanD2 t={t} /><PanD3 t={t} /><PanD4 t={t} /><PanD5 t={t} /></div>
      <Tree t={t} />
    </div>
    <Order t={t} cam={cam} />
    <BigShow t={t} a={42.3} b={43.05}><Big fs={110}>今は</Big><Big fs={260} c="#FF6B57">3%</Big></BigShow>
    <Heavy t={t} />
    <BigShow t={t} a={57.58} b={58.5}><Big fs={120}>卒業する時に</Big><Big fs={170} c={GOLD}>決まる</Big></BigShow>
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    <TalkTaichi t={t} a={77.15} b={END - 0.05} />
    <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: "rgba(255,253,246,0.97)", border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)" }} />
    <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={SUBS} end={END} top={1356} /></div>
  </AbsoluteFill>;
};
