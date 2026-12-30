import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, spring } from "remotion";
import { GEN_AVAILABLE } from "../genManifest";
import { K, clamp, INK, RED, SUB, GOLD, rnd } from "../moshi/reelKit";
import { rrect, plen, pAt, pd, Tip, Defs, P } from "../canvas/penKit";

// ════════════════════════════════════════════════════════════════════
//  銀行リール（2027年 お金を銀行に置いたままの家庭）の部品（12/30）
//  動きの速さは参考2（線画キャンバス）と参考3（3D）で1コマずつ測った値を使う。
// ════════════════════════════════════════════════════════════════════
export const W = 1080;
export const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const oc = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
export const io = (x: number) => Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, x)));
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export const ez = (t: number, a: number, b: number, from: number, to: number, e: (x: number) => number = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
export const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spring({ frame: Math.round((t - at) * 30), fps: 30, config: { damping: d, stiffness: s, mass: 0.9 } }));
export const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
// 薄く少し大きく出て3コマでピタッ（参考2の実測）
export const ghost = (t: number, at: number) => { const u = lin01(t, at, at + 0.1); return { o: 0.25 + 0.75 * u, s: 1.08 - 0.08 * oc(u) }; };
export const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };
export const cnt = (t: number, at: number, dur: number, from: number, to: number, dp = 0) => {
  const v = ez(t, at, at + dur, from, to, Easing.out(Easing.cubic));
  return dp ? v.toFixed(dp) : String(Math.round(v));
};

export const Pic: React.FC<{ n: string; h?: number; w?: number; style?: React.CSSProperties }> = ({ n, h, w, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h ?? "auto", width: w ?? "auto", display: "block", ...style }} />
  : <div style={{ width: w ?? 200, height: h ?? 200, border: `3px dashed ${SUB}`, ...K, fontSize: 24, color: SUB, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>;

// ── 光るペン先で線を描く（薄く出て3コマで濃く）──
export const PenPath: React.FC<{ t: number; at: number; dur: number; pts: P[]; w?: number; c?: string; under?: string; uw?: number; dash?: string; hideAt?: number; tip?: boolean }> = ({ t, at, dur, pts, w = 6, c = INK, under, uw = 0, dash, hideAt, tip = true }) => {
  if (t < at || (hideAt !== undefined && t >= hideAt)) return null;
  const L = plen(pts), u = lin01(t, at, at + dur), tp = pAt(pts, L * u), d = pd(pts);
  const tipO = u < 1 ? 1 : 1 - lin01(t, at + dur, at + dur + 0.13);
  const da = `${L * u} ${L + 10}`;
  const id = `m${Math.round(at * 100)}_${Math.round(pts[0][0])}_${Math.round(pts[0][1])}`;
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    {under ? <path d={d} fill="none" stroke={under} strokeWidth={uw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} /> : null}
    {dash ? <><mask id={id} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 8} strokeDasharray={da} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} mask={`url(#${id})`} /></>
      : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />}
    {tip ? <Tip x={tp[0]} y={tp[1]} o={tipO} s={1.2} /> : null}
  </svg>;
};
export const drawIn = (t: number, at: number, dur = 0.25) => lin01(t, at + dur * 0.8, at + dur + 0.15);
export const Outline: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; r: number; bw: number; dur?: number }> = ({ t, at, x, y, w, h, r, bw, dur = 0.25 }) =>
  <PenPath t={t} at={at} dur={dur} pts={rrect(x + bw / 2, y + bw / 2, w - bw, h - bw, r - bw / 2)} w={bw} hideAt={at + dur + 0.2} />;

// 白いカード（右上から時計回りに枠を描く→中身）＋左上の見出し札
export const Panel: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; tag?: string; tc?: string; bg?: string; children?: React.ReactNode }> = ({ t, at, x, y, w, h, tag, tc = "#3FA866", bg = "rgba(255,255,255,0.95)", children }) => {
  if (t < at) return null;
  const ci = drawIn(t, at, 0.3), g = ghost(t, at + 0.3);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, background: bg, border: `5px solid ${INK}`, borderRadius: 34, boxShadow: "0 12px 0 rgba(60,50,30,0.22)", opacity: ci }} />
    <Outline t={t} at={at} x={0} y={0} w={w} h={h} r={34} bw={5} dur={0.3} />
    {tag && t >= at + 0.3 ? <div style={{ position: "absolute", left: 26, top: -32, opacity: g.o, transform: `scale(${g.s})`, transformOrigin: "0 50%", background: tc, border: `5px solid ${INK}`, borderRadius: 16, padding: "4px 22px", ...K, fontSize: 40, color: "#fff", WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(46,44,38,0.85)" }}>{tag}</div> : null}
    <div style={{ position: "absolute", inset: 0, opacity: ci }}>{children}</div>
  </div>;
};
export const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; origin?: string; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, origin = "50% 50%", rot = 0, children }) => {
  const o = vis(t, at, out); if (t < at || o <= 0) return null;
  const g = ghost(t, at);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${g.s}) rotate(${rot}deg)`, transformOrigin: origin, opacity: g.o * o, whiteSpace: "nowrap" }}>{children}</div>;
};
// ぽよんと弾んで出る（強め）
export const Boing: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = 0, children }) => {
  const k = popK(t, at, 9, 190), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k}) rotate(${rot + (1 - k) * -12}deg)`, opacity: Math.min(1, k * 2) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
export const Chip: React.FC<{ bg: string; c?: string; fs?: number; children: React.ReactNode }> = ({ bg, c = "#fff", fs = 40, children }) =>
  <div style={{ display: "inline-block", background: bg, color: c, border: `4px solid ${INK}`, borderRadius: 16, padding: "4px 20px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(46,44,38,0.85)" }}>{children}</div>;
export const Stamp2D: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 72, children }) =>
  <div style={{ border: `${Math.round(fs * 0.12)}px solid ${c}`, borderRadius: 20, padding: "0 26px", ...K, fontSize: fs, color: c, background: "rgba(255,255,255,0.94)", whiteSpace: "nowrap" }}>{children}</div>;
export const Slam: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = -4, children }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const s = 1.25 - 0.25 * oc(lin01(t, at, at + 0.1));
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, opacity: (0.3 + 0.7 * lin01(t, at, at + 0.1)) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
export const Marker: React.FC<{ t: number; at: number; c?: string; children: React.ReactNode }> = ({ t, at, c = "rgba(244,190,62,0.85)", children }) => {
  const m = oc(lin01(t, at, at + 0.13));
  return <span style={{ position: "relative", display: "inline-block" }}><span style={{ position: "absolute", left: -6, bottom: "4%", height: "42%", width: `calc(${m * 100}% + 12px)`, background: c, zIndex: 0 }} /><span style={{ position: "relative", zIndex: 1 }}>{children}</span></span>;
};
export const Big: React.FC<{ fs?: number; c?: string; sw?: number; children: React.ReactNode }> = ({ fs = 120, c = "#fff", sw, children }) => <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${sw ?? Math.round(fs * 0.14)}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.1, textAlign: "center", whiteSpace: "nowrap", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.25))" }}>{children}</div>;
export const DashBox: React.FC<{ t: number; at: number; out: number; x: number; y: number; w: number; h: number; c?: string }> = ({ t, at, out, x, y, w, h, c = GOLD }) => {
  if (t < at || t > out + 0.12) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - lin01(t, out, out + 0.1) }}><PenPath t={t} at={at} dur={0.33} pts={rrect(x, y, w, h, 22)} w={7} c={c} dash="22 13" /></div>;
};
export const Sparks: React.FC<{ t: number; at: number; x: number; y: number; c?: string; n?: number; r?: number }> = ({ t, at, x, y, c = GOLD, n = 10, r = 120 }) => {
  const q = t - at; if (q < 0 || q > 0.55) return null;
  const k = ez(t, at, at + 0.5, 0, 1, Easing.out(Easing.cubic));
  return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; const r0 = r * 0.35 + k * r * 0.5, r1 = r * 0.55 + k * r; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={9 * (1 - k) + 2} strokeLinecap="round" />; })}
  </svg>;
};
export const Dust: React.FC<{ t: number; at: number; x: number; y: number; w: number; c?: string }> = ({ t, at, x, y, w, c = "#E6D6B4" }) => {
  const q = t - at; if (q < 0 || q > 0.6) return null;
  return <>{Array.from({ length: 10 }, (_, i) => {
    const dir = i < 5 ? -1 : 1, r = rnd(i + at * 7);
    const k = ez(t, at, at + 0.55, 0, 1, Easing.out(Easing.quad));
    const s = 18 + r * 20 + k * 22;
    return <div key={i} style={{ position: "absolute", left: x + dir * (w / 2 + 6 + k * (40 + r * 90)) - s / 2, top: y - s * 0.7 - k * (8 + r * 30), width: s, height: s, borderRadius: "50%", background: c, opacity: (1 - k) * 0.85 }} />;
  })}</>;
};
// 本物に似せないお札（無地の色＋¥）
const BILLC = [["#7CC495", "#4E9A6A"], ["#F3CF6E", "#C9A23E"], ["#9CCBE0", "#5E96AF"]];
export const Bill: React.FC<{ s?: number; ci?: number; dim?: number }> = ({ s = 1, ci = 0, dim = 0 }) => {
  const [c1, c2] = BILLC[ci % 3];
  return <div style={{ position: "relative", width: 220 * s, height: 110 * s, filter: dim ? `saturate(${1 - dim * 0.8}) brightness(${1 - dim * 0.35})` : undefined }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${c1}, ${c2})`, border: `${4 * s}px solid ${INK}`, borderRadius: 10 * s }} />
    <div style={{ position: "absolute", inset: 10 * s, border: `${3 * s}px solid rgba(255,255,255,0.7)`, borderRadius: 6 * s }} />
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 62 * s, height: 62 * s, transform: "translate(-50%,-50%)", borderRadius: "50%", background: "rgba(255,255,255,0.92)", border: `${3 * s}px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40 * s, color: INK }}>¥</div>
  </div>;
};
// 札がひらひら回りながら奥行きをつけて降る
export const BillRain: React.FC<{ t: number; a: number; b: number; n?: number; dim?: number }> = ({ t, a, b, n = 42, dim = 0 }) => {
  if (t < a || t > b + 0.4) return null;
  return <AbsoluteFill style={{ perspective: 1200, overflow: "hidden" }}>{Array.from({ length: n }, (_, i) => {
    const s0 = a + rnd(i * 7.7) * 1.0; const q = t - s0; if (q < 0) return null;
    const depth = rnd(i * 5.3), sc = 0.7 + depth * 0.8, sp = 900 + depth * 700;
    const y = -220 + q * sp, x = 60 + rnd(i * 2.2) * 960 + Math.sin(q * (3 + rnd(i) * 3) + i) * 70;
    if (y > 2000) return null;
    const ry = Math.sin(q * (5 + rnd(i * 9) * 4) + i) * 45, rx = 18 + Math.sin(q * 4 + i) * 16, rz = (rnd(i * 4.4) - 0.5) * 80 + q * 60 * (i % 2 ? 1 : -1);
    const o = Math.min(1, q / 0.1) * (1 - lin01(t, b, b + 0.3)) * (0.55 + depth * 0.45);
    return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`, opacity: o, filter: depth < 0.3 ? "blur(2px)" : undefined, zIndex: Math.round(depth * 10) }}><Bill s={sc} ci={i} dim={dim} /></div>;
  })}</AbsoluteFill>;
};
// 注記（30px以上・1行・字幕のすぐ上・真ん中）
export const Note: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  const o = vis(t, a, b, 0.2); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 540, transform: "translateX(-50%)", bottom: 1920 - 1328, background: "rgba(255,253,246,0.96)", border: `3px solid ${SUB}`, borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", opacity: o * Math.min(1, (t - a) / 0.2) }}>{children}</div>;
};
// 図解ノートの紙（#FBF6D8＋罫線。罫線はカメラについてくる）
export const NotePaper: React.FC<{ camY: number }> = ({ camY }) => {
  const oy = (-camY) % 72;
  return <AbsoluteFill style={{ background: "#FBF6D8" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(95,160,100,0.22) 3px, transparent 3px)", backgroundSize: "100% 72px", backgroundPosition: `0 ${oy}px` }} />
    <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: 4, background: "rgba(220,120,90,0.35)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.5), rgba(255,255,255,0) 60%)" }} />
  </AbsoluteFill>;
};
// 画像が0.15秒でふわっと出る（wob＝その時刻にぷるっと揺れる）
export const ImgIn: React.FC<{ t: number; at: number; x: number; y: number; n: string; h: number; out?: number; wob?: number; from?: "pop" | "drop" }> = ({ t, at, x, y, n, h, out, wob, from = "pop" }) => {
  const o = vis(t, at, out); if (t < at || o <= 0) return null;
  let s = 1, dy = 0, op = 1;
  if (from === "drop") { const p = (t - at) / 0.3; dy = p >= 1 ? 0 : -380 * (1 - p * p); const sq = squash(t, at + 0.3, 0.14); s = 1; op = 1; return <div style={{ position: "absolute", left: x, top: y + dy, transform: `translate(-50%,0) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", opacity: o }}><Pic n={n} h={h} /></div>; }
  const k = popK(t, at, 10, 170); s = 0.5 + 0.5 * k; op = Math.min(1, k * 2);
  const r = wob !== undefined && t >= wob ? Math.sin((t - wob) * 40) * 6 * Math.exp(-(t - wob) * 5) : 0;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${s}) rotate(${r}deg)`, transformOrigin: "50% 100%", opacity: op * o }}><Pic n={n} h={h} style={{ filter: "drop-shadow(0 12px 10px rgba(90,70,20,0.2))" }} /></div>;
};
// 太い矢印（ペンで描く）
export const Arrow: React.FC<{ t: number; at: number; pts: P[]; c?: string; w?: number; dur?: number }> = ({ t, at, pts, c = INK, w = 10, dur = 0.3 }) => {
  if (t < at) return null;
  const n = pts.length, [x1, y1] = pts[n - 1], [x0, y0] = pts[n - 2];
  const a = Math.atan2(y1 - y0, x1 - x0), hs = w * 3.2;
  const head = lin01(t, at + dur * 0.85, at + dur + 0.08);
  return <>
    <PenPath t={t} at={at} dur={dur} pts={pts} w={w} c={c} />
    {head > 0 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><polygon points={`${x1 + Math.cos(a) * hs * 0.4},${y1 + Math.sin(a) * hs * 0.4} ${x1 + Math.cos(a + 2.5) * hs},${y1 + Math.sin(a + 2.5) * hs} ${x1 + Math.cos(a - 2.5) * hs},${y1 + Math.sin(a - 2.5) * hs}`} fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" opacity={head} transform={`translate(${x1} ${y1}) scale(${0.6 + 0.4 * head}) translate(${-x1} ${-y1})`} /></svg> : null}
  </>;
};
// 赤い斜線（よくない差）
export const Hatch: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; c?: string }> = ({ t, at, x, y, w, h, c = RED }) => {
  const k = ez(t, at, at + 0.35, 0, 1); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", border: `5px dashed ${c}`, borderRadius: 12, boxSizing: "border-box", clipPath: `inset(0 0 ${(1 - k) * 100}% 0)`, background: `repeating-linear-gradient(-45deg, rgba(232,85,59,0.55) 0 12px, rgba(232,85,59,0) 12px 26px)` }} />;
};
// ドクン（暗い見せ場の背景が重く脈打つ）
export const DarkVeil: React.FC<{ t: number; a: number; b: number; o?: number }> = ({ t, a, b, o = 0.95 }) => {
  if (t < a || t > b + 0.35) return null;
  const k = ez(t, a, a + 0.18, 0, 1) * (1 - ez(t, b, b + 0.3, 0, 1));
  return <AbsoluteFill style={{ opacity: k }}>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(46,30,30,${o * 0.96}), rgba(14,10,10,${o}) 72%)` }} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 80px rgba(120,10,10,0.45)" }} />
  </AbsoluteFill>;
};
export { INK, RED, SUB, GOLD, K, rnd };
