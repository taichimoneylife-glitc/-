import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, tt, EXPO, spr, rnd, Coin, TypeCap, buildTiming } from "../moshi/reelKit";
import { TsumaHook } from "./TsumaHook";

// ════════════════════════════════════════════════════════════════════
//  夫が亡くなったら妻の年金はどうなる v3（12/29）＝ 実写のQカード冒頭（TsumaHook）＋「相談アニメ型」の図解
//  参考：assets/ref/analysis_benkyou_imi.md（2〜3秒ごとに場面が押し出されて切り替わる・上に色帯の見出し・
//        「結論！」「解説」「まとめ」の章の文字・比べる時は話していない方を灰色に・困った場面は渦）
//  台本：assets/script_nenkin_tsuma.md ／ 声：public/nenkin-tsuma-narration.wav の 2.30秒から（冒頭の質問は実写に置き換え）
//  時間はすべて「声のファイルの秒」。画面全体では OFF 秒うしろにずれる。
// ════════════════════════════════════════════════════════════════════
import { TSUMA_MOUTH } from "./tsumaMouth";
const HOOK = 2.633; // 実写の長さ
const CUT = 2.3; // 声のファイルのここから使う（質問の後の無音）
const OFF = 0.45; // 実写の声の終わり(2.38)→図解の声(2.43+OFF)まで約0.5秒
const LINES: [string, string][] = [
  ["o1", "夫の年金は|全部そのまま妻が引き継げる"], ["o2", "実はそうではなくて"], ["o3", "夫の年金が!半分も残らない!|家もあるので解説します"],
  ["b1", "まず 奥さんがずっと*専業主婦*の場合"], ["b2", "奥さんの国民年金は|*そのまま*受け取れます"], ["b3", "なくなるのは|夫の国民年金の!全部!と"], ["b4", "夫の厚生年金の!4分の1!"],
  ["b5", "残るのは|夫の厚生年金の*4分の3*だけです"],
  ["c1", "だから 夫の厚生年金が|月5万円違うだけで"], ["c2", "妻の年金は|月約*3万7千円*"], ["c3", "年間で約*45万円*変わります"],
  ["d1", "次に 共働きで|奥さんにも*厚生年金*がある場合"], ["d2", "奥さんは まず|自分の厚生年金を受け取って"], ["d3", "夫の厚生年金の4分の3か"], ["d4", "夫婦の厚生年金を|半分ずつ足した額"],
  ["d5", "その*多い方*から"], ["d6", "自分の厚生年金を引いた分だけが|上乗せされます"], ["d7", "例えば 夫の厚生年金が10万円|奥さんが6万円なら"], ["d8", "上乗せは|月!2万円!だけです"],
  ["d9", "夫の年金17万円がなくなっても|増えるのは2万円なんです"], ["d10", "つまり 奥さんの厚生年金が多いほど|上乗せは!少なく!なります"],
  ["e1", "まずは ねんきん定期便で"], ["e2", "夫と自分の厚生年金がいくらか|*確認*してみてください"],
];
const VOICE: Record<string, number> = {
  o1: 2.44, o2: 5.18, o3: 6.42, b1: 9.58, b2: 12.34, b3: 14.7, b4: 17.44, b5: 19.36, c1: 22.92, c2: 26.26, c3: 28.74,
  d1: 31.14, d2: 34.6, d3: 37.4, d4: 39.74, d5: 42.5, d6: 43.64, d7: 46.66, d8: 50.76, d9: 52.74, d10: 56.52, e1: 60.34, e2: 62.0,
};
const VEND = 65.3;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const N_END = VEND + 0.35;
export const NT3_FRAMES = Math.ceil((N_END + OFF) * 30);
const W = 1080;
// 図解だけの版（12/29 たいちさん「解説しますまではこっちで作る。その後を全部図解で」）：声のファイルの ZS 秒から
const ZS = 9.77; // 「解説します」の「ます」が残らないように（12/29）
export const NTZ_FRAMES = Math.ceil((N_END - ZS) * 30);
const FLOOR = 1150;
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
// ドンと押されるハンコ文字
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
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; origin?: string; children: React.ReactNode }> = ({ t, at, out, x, y, origin = "50% 50%", children }) => {
  const k = popK(t, at), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, transformOrigin: origin, opacity: Math.min(1, k * 2) * o, whiteSpace: "nowrap" }}>{children}</div>;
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

// ══════════ 背景（場面ごとに色と柄を変え、柄自体もゆっくり流れる）══════════
type BgK = "dots" | "q" | "swirl" | "rays";
const SCN: { id: string; a: number; b: number; bg: BgK; c: string }[] = [
  { id: "kan", a: 2.0, b: 5.15, bg: "q", c: "#CFE6FA" },
  { id: "chigau", a: 5.15, b: 6.38, bg: "swirl", c: "#9AA0A8" },
  { id: "ketsu", a: 6.38, b: 8.92, bg: "dots", c: "#FAD3DD" },
  { id: "kai", a: 8.92, b: 9.55, bg: "rays", c: "#D8F08C" },
  { id: "c1", a: 9.5, b: 24.35, bg: "dots", c: "#FFF1C2" },
  { id: "diff", a: 24.35, b: 31.05, bg: "dots", c: "#FFE0C4" },
  { id: "c2", a: 31.05, b: 37.3, bg: "dots", c: "#DCF1D6" },
  { id: "calc", a: 37.3, b: 50.65, bg: "dots", c: "#D3EEE2" },
  { id: "dake", a: 50.65, b: 52.7, bg: "swirl", c: "#9AA0A8" },
  { id: "vs", a: 52.7, b: 56.45, bg: "dots", c: "#E5DEF7" },
  { id: "tsu", a: 56.45, b: 60.25, bg: "dots", c: "#D6E9FA" },
  { id: "mato", a: 60.25, b: 99, bg: "dots", c: "#FFF4D0" },
];
const SC = (id: string) => SCN.find((s) => s.id === id)!;
const QPAT = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><text x='18' y='70' font-size='56' font-weight='900' font-family='sans-serif' fill='rgba(255,255,255,0.75)'>?</text><text x='78' y='118' font-size='40' font-weight='900' font-family='sans-serif' fill='rgba(255,255,255,0.55)'>?</text></svg>`);
const BgLayer: React.FC<{ s: (typeof SCN)[number]; t: number }> = ({ s, t }) => {
  if (s.bg === "dots") return <AbsoluteFill style={{ background: s.c }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.75) 7px, transparent 7.8px)", backgroundSize: "64px 64px", backgroundPosition: `${t * 22}px ${t * 14}px` }} />
  </AbsoluteFill>;
  if (s.bg === "q") return <AbsoluteFill style={{ background: s.c, backgroundImage: `url("data:image/svg+xml,${QPAT}")`, backgroundSize: "120px 120px", backgroundPosition: `${t * 26}px ${-t * 18}px` }} />;
  if (s.bg === "swirl") return <AbsoluteFill style={{ background: s.c, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540 - 1400, top: 900 - 1400, width: 2800, height: 2800, background: "repeating-conic-gradient(from 0deg, #8A9098 0deg 10deg, #A7ADB4 10deg 20deg)", transform: `rotate(${t * 50}deg)`, borderRadius: "50%" }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 47%, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)" }} />
  </AbsoluteFill>;
  return <AbsoluteFill style={{ background: s.c, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 540 - 1400, top: 860 - 1400, width: 2800, height: 2800, background: "repeating-conic-gradient(from 0deg, #F7E56A 0deg 9deg, #C7EC74 9deg 18deg)", transform: `rotate(${t * 30}deg)` }} />
  </AbsoluteFill>;
};
const BG: React.FC<{ t: number; from?: number }> = ({ t, from = 0 }) => {
  let i = 0; SCN.forEach((s, k) => { if (t >= s.a) i = k; });
  const cur = SCN[i], first = cur.a <= from + 0.01, prev = i > 0 && !first ? SCN[i - 1] : null;
  const k = first ? 1 : ez(t, cur.a, cur.a + 0.3, 0, 1);
  return <AbsoluteFill>
    {prev && k < 1 ? <BgLayer s={prev} t={t} /> : null}
    <AbsoluteFill style={{ clipPath: k < 1 ? `polygon(${100 - k * 140}% 0, 100% 0, 100% 100%, ${140 - k * 140}% 100%)` : undefined }}><BgLayer s={cur} t={t} /></AbsoluteFill>
  </AbsoluteFill>;
};
// 場面：右から押し出されて入り、左へ押し出されて出る
const Scene: React.FC<{ t: number; id: string; children: React.ReactNode }> = ({ t, id, children }) => {
  const s = SC(id);
  if (t < s.a - 0.02 || t > s.b + 0.3) return null;
  const x = t < s.a + 0.34 ? (1 - ez(t, s.a, s.a + 0.34, 0, 1)) * W : t > s.b ? -ez(t, s.b, s.b + 0.28, 0, 1, Easing.in(Easing.cubic)) * W : 0;
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}</AbsoluteFill>;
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
const NOTES: [number, number, string][] = [
  [9.7, 17.3, "※夫婦とも65歳以上・国民年金は満額（約7万円）で計算"],
  [17.3, 24.3, "※夫の厚生年金＝定期便の老齢厚生年金（加給年金は含まない）"],
  [24.5, 31, "※金額は例（夫の厚生年金×4分の3で計算）"],
  [31.2, 37.3, "※夫婦とも65歳以上・妻が生計を維持されていた場合"],
  [37.4, 50.6, "※65歳以上の妻の遺族厚生年金（日本年金機構）"],
  [56.6, 60.2, "※夫の厚生年金10万円の例"],
  [60.4, 63.9, "※50歳未満の定期便は、これまでの加入実績の額"],
  [63.9, 99, "※2028年4月の見直しは主に60歳未満が対象（この計算は変わらない）"],
];
const Note: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  const o = vis(t, a, b, 0.2) * Math.max(0, 1 - (camAt(t).z - 1) * 40); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, bottom: 1920 - 1328, maxWidth: 920, background: "rgba(255,253,246,0.95)", border: `3px solid ${SUB}`, borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, opacity: o * Math.min(1, (t - a) / 0.2) }}>{children}</div>;
};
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
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: "scale(1.15)", transformOrigin: `540px ${FLOOR}px` }}>{children}</div>;
const PX = 20; // 1万円＝20px（ケース①）
const Shelf: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = ez(t, at, at + 0.45, 0, 1); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 540 - 440 * k, width: 880 * k, top: FLOOR, height: 16, borderRadius: 8, background: "linear-gradient(#D9B27A, #B98C4E)", border: `4px solid ${INK}`, boxSizing: "border-box" }} />;
};
const pulse = (t: number, at: number, d = 0.9) => (t < at || t > at + d ? 0 : Math.sin(Math.PI * (t - at) / d));
const dropTf = (t: number, at: number) => `translateY(${dropY(t, at)}px) scale(${1 + squash(t, at + 0.3)}, ${1 - squash(t, at + 0.3)})`;

// ══ ① 勘違い：夫の年金が全部そのまま妻へ？ ══
const SKan: React.FC<{ t: number }> = ({ t }) => {
  const ar = arc(t, 3.3, 0.8, 330, 760, 770, 740, 260);
  const env = popK(t, 2.6);
  return <Scene t={t} id="kan">
    <Band t={t} at={2.15} label="よくある" title="勘違い" c="#3B82C4" />
    <Who t={t} at={2.15} x={260} bottom={1140} h={560} seq={[["nk_husband_65", 0]]} from={-1} />
    <Who t={t} at={2.25} x={810} bottom={1140} h={560} seq={[["iz_wife_65", 0]]} from={1} />
    {env > 0 ? <div style={{ position: "absolute", left: ar.x - 120, top: ar.y - 85, transform: `scale(${(0.4 + 0.6 * env) * (1 + 0.25 * Math.sin(ar.k * Math.PI))}) rotate(${Math.sin(ar.k * Math.PI) * -14}deg)` }}>
      <Pic n="iz_pension_envelope" h={170} />
      <div style={{ position: "absolute", left: 30, top: -50 }}><Pill bg={GOLDD} fs={36}>夫の年金</Pill></div>
    </div> : null}
    <Bubble t={t} at={4.05} x={540} y={500} fs={66}>全部<span style={{ color: RED }}>そのまま</span>？</Bubble>
  </Scene>;
};
// ══ ② 実は ちがう ══
const SChigau: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="chigau">
  <Who t={t} at={5.2} x={540} bottom={1310} h={820} seq={[["taichi_full_cross_no", 0]]} />
  <Slam t={t} at={5.25} x={540} y={400} rot={-3}><BigTxt c={INK} fs={84}>実は…</BigTxt></Slam>
  <Slam t={t} at={5.6} x={560} y={540} rot={-5}><BigTxt c={RED} fs={150}>ちがう！</BigTxt></Slam>
</Scene>;
// ══ ③ 結論！（看板を持つ）══
const SKetsu: React.FC<{ t: number }> = ({ t }) => {
  const bd = popK(t, 6.6, 12, 150);
  const hp = pulse(t, 7.34, 0.5);
  return <Scene t={t} id="ketsu">
    <Who t={t} at={6.42} x={540} bottom={1240} h={760} seq={[["taichi_full_present", 0]]} />
    <Slam t={t} at={6.45} x={300} y={380} rot={-7}>
      <div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 70, padding: "14px 46px", ...K, fontSize: 96, color: "#E8457A", boxShadow: "0 10px 0 rgba(46,44,38,0.2)" }}>結論！</div>
    </Slam>
    {bd > 0 ? <div style={{ position: "absolute", left: 140, top: 860, width: 800, transform: `translateY(${(1 - bd) * 300}px) rotate(${(1 - bd) * 6 - 1}deg)`, opacity: Math.min(1, bd * 2) }}>
      <div style={{ background: "#FFFDF6", border: `10px solid #C8954E`, outline: `5px solid ${INK}`, borderRadius: 22, padding: "26px 20px", textAlign: "center", boxShadow: "0 14px 0 rgba(46,44,38,0.25)" }}>
        <div style={{ ...K, fontSize: 60, color: INK }}>夫の年金が</div>
        <div style={{ ...K, fontSize: 92, color: RED, lineHeight: 1.15, transform: `scale(${1 + hp * 0.12})` }}>半分も残らない</div>
        <div style={{ ...K, fontSize: 60, color: INK }}>家もある</div>
      </div>
    </div> : null}
  </Scene>;
};
// ══ ④ 解説 ══
const SKai: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="kai">
  <Who t={t} at={8.94} x={830} bottom={1260} h={660} seq={[["taichi_full_point_upright", 0]]} from={1} />
  {["解", "説"].map((ch, i) => { const at = 8.95 + i * 0.09; const k = ez(t, at, at + 0.22, 0, 1); if (k <= 0) return null;
    return <div key={i} style={{ position: "absolute", left: 70 + i * 290, top: 560, transform: `translateX(${(1 - k) * -700}px) rotate(${(1 - k) * -20 - 4}deg)`, ...K, fontSize: 300, color: "#F2507E", WebkitTextStroke: `34px #fff`, paintOrder: "stroke fill", filter: `drop-shadow(0 0 0 ${INK}) drop-shadow(8px 12px 0 rgba(46,44,38,0.6))`, lineHeight: 1 }}>{ch}</div>; })}
</Scene>;

// ══ ⑤ ケース① 専業主婦 ══
const HX = 420, WX = 680, BW = 190;
const SC1: React.FC<{ t: number }> = ({ t }) => {
  const hKgone = t >= 16.95;
  const fall = ez(t, 17.0, 17.25, 0, 1, Easing.in(Easing.quad));
  const cut = t >= 19.25;
  const hGh = cut ? 195 : 260;
  const mv = arc(t, 21.7, 0.5, HX, FLOOR - 140 * (1 - fall), WX, FLOOR - 140, 220);
  const moved = t >= 21.7;
  const scX = interpolate(t, [18.85, 19.25], [HX + 230, HX - 230], clamp);
  return <Scene t={t} id="c1">
    <Band t={t} at={9.65} label="ケース①" title="ずっと専業主婦" c="#E8932A" />
    <Stage>
    <Shelf t={t} at={9.8} />
    <Who t={t} at={9.75} x={205} bottom={FLOOR} h={400} seq={[["nk_husband_65", 0], ["nk_photo_frame", 15.38]]} from={-1} />
    <Who t={t} at={9.85} x={870} bottom={FLOOR} h={400} seq={[["iz_wife_65", 0], ["nk_wife_65_worry", 15.4], ["nk_wife_65_relief", 22.3]]} from={1} />
    {/* 夫：国民年金 */}
    {t >= 10.2 && !hKgone ? <Block3D x={HX} bottom={FLOOR} w={BW} h={140} p={PK} label="国民年金" amt="7万" fs={32} tf={dropTf(t, 10.2)} seed={1} /> : null}
    <Cracks t={t} at={16.6} x={HX} bottom={FLOOR} w={BW} h={140} />
    <Shatter t={t} at={16.95} x={HX} bottom={FLOOR} w={BW} h={140} p={PK} />
    {/* 夫：厚生年金（4分の1を切って、残りを妻へ） */}
    {t >= 10.45 ? <Block3D x={moved ? mv.x : HX} bottom={moved ? mv.y : FLOOR - 140 * (1 - fall)} w={BW} h={hGh} p={PG} label={cut ? "4分の3" : "厚生年金"} amt={cut ? "約10万" : "13万"} fs={32} tf={moved ? `rotate(${Math.sin(mv.k * Math.PI) * 10}deg)` : dropTf(t, 10.45)} seed={2} glow={pulse(t, 22.14, 0.7)} /> : null}
    {t >= 18.5 && t < 19.25 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{[1, 2, 3].map((i) => <line key={i} x1={HX - BW / 2 - 10} x2={HX - BW / 2 - 10 + (BW + 40) * ez(t, 18.5 + i * 0.05, 18.8 + i * 0.05, 0, 1)} y1={FLOOR - 260 + 65 * i} y2={FLOOR - 260 + 65 * i} stroke={RED} strokeWidth={6} strokeDasharray="14 9" />)}</svg> : null}
    {t >= 18.75 && t < 19.5 ? <div style={{ position: "absolute", left: scX - 70, top: FLOOR - 195 - 70, transform: `rotate(${Math.sin(t * 40) * 12 - 90}deg)` }}><Pic n="nk_scissors" h={140} /></div> : null}
    <Shatter t={t} at={19.25} x={HX} bottom={FLOOR - 195} w={BW} h={65} p={PR} />
    {/* 妻：国民年金 */}
    {t >= 10.7 ? <Block3D x={WX} bottom={FLOOR} w={BW} h={140} p={PK} label="国民年金" amt="7万" fs={32} tf={dropTf(t, 10.7)} seed={3} glow={pulse(t, 13.62, 1.2)} /> : null}
    <Dust t={t} at={10.5} x={HX} y={FLOOR} w={BW} /><Dust t={t} at={11.0} x={WX} y={FLOOR} w={BW} />
    <Pop t={t} at={11.2} out={14.6} x={540} y={560}><Pill bg={INK} fs={50}>夫婦で 約27万円</Pill></Pop>
    <Pop t={t} at={13.62} out={16.4} x={WX} y={FLOOR - 200}><Pill bg={GRN} fs={40}>✓ そのまま</Pill></Pop>
    <Slam t={t} at={16.85} out={18.4} x={650} y={600}><BigTxt fs={88}>全部なくなる</BigTxt></Slam>
    <Slam t={t} at={18.8} out={20.0} x={650} y={600}><BigTxt fs={110}>4分の1</BigTxt></Slam>
    <Slam t={t} at={22.14} out={22.42} x={600} y={620}><BigTxt c={GRN} fs={88}>4分の3だけ</BigTxt></Slam>
    <BigShow t={t} a={22.42} b={24.2}>
      <Big fs={76}>夫の年金 <span style={{ color: GOLD }}>約20万円</span></Big>
      <Big fs={70}>↓</Big>
      <Big fs={92}>残るのは <span style={{ color: GOLD }}>約{cnt(t, 22.7, 0.5, 20, 10)}万円</span></Big>
      <div style={{ height: 20 }} />
      <Big fs={130} c={RED}>半分も残らない</Big>
    </BigShow>
      </Stage>
  </Scene>;
};

// ══ ⑥ 5万円ちがうと ══
const Panel: React.FC<{ t: number; x: number; at: number; from: number; on: boolean; dk: number; v: number; dropAt: number; resAt: number }> = ({ t, x, at, from, on, dk, v, dropAt, resAt }) => {
  const k = ez(t, at, at + 0.35, 0, 1); if (k <= 0) return null;
  const P = 22, base = 1100;
  const res = popK(t, resAt, 11, 150);
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `translateX(${(1 - k) * from * 600}px)`, ...dimF(on, dk) }}>
    <div style={{ position: "absolute", left: x, top: 440, width: 450, height: 700, background: "#fff", border: `5px solid ${INK}`, borderRadius: 30, boxShadow: "0 12px 0 rgba(46,44,38,0.15)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center" }}><Pill bg="#E0663A" fs={34}>夫の厚生年金 {v}万円</Pill></div>
    </div>
    {t >= dropAt ? <Block3D x={x + 120} bottom={base} w={140} h={v * P} p={PG} label="夫" amt={`${v}万`} fs={30} tf={dropTf(t, dropAt)} shadow={false} seed={v} /> : null}
    {res > 0 ? <>
      <div style={{ position: "absolute", left: x + 205, top: base - 120, ...K, fontSize: 64, color: GRN, opacity: res }}>→</div>
      <Block3D x={x + 340} bottom={base} w={140} h={v * 0.75 * P * Math.min(1, res)} p={PG2} label="妻へ" amt={`${v * 0.75}万`} fs={28} shadow={false} seed={v + 1} />
    </> : null}
  </div>;
};
const SDiff: React.FC<{ t: number }> = ({ t }) => {
  const dk = (a: number, b: number) => (t < a ? 0 : t < b ? ez(t, a, a + 0.25, 0, 1) : ez(t, b, b + 0.25, 1, 0));
  const leftOn = !(t >= 25.4 && t < 26.2), rightOn = !(t >= 24.9 && t < 25.4);
  return <Scene t={t} id="diff">
    <Band t={t} at={24.45} label="だから" title="5万円ちがうと…" c="#E0663A" />
    <Panel t={t} x={70} at={24.45} from={-1} on={leftOn} dk={dk(25.4, 26.2)} v={10} dropAt={24.95} resAt={26.4} />
    <Panel t={t} x={560} at={24.6} from={1} on={rightOn} dk={dk(24.9, 25.4)} v={15} dropAt={25.35} resAt={26.6} />
    <Pop t={t} at={27.46} x={540} y={740}><div style={{ background: RED, color: "#fff", border: `5px solid ${INK}`, borderRadius: 24, padding: "10px 30px", ...K, fontSize: 56, boxShadow: "0 8px 0 rgba(46,44,38,0.85)" }}>差は 月約3.7万円</div></Pop>
    <BigShow t={t} a={29.55} b={30.95} coins>
      <Big fs={90}>年間で</Big>
      <Big fs={190} c={GOLD}>約{cnt(t, 29.62, 0.6, 0, 45)}万円</Big>
      <Big fs={80}>変わる</Big>
    </BigShow>
  </Scene>;
};

// ══ ⑦ ケース② 共働き ══
const SC2: React.FC<{ t: number }> = ({ t }) => <Scene t={t} id="c2">
  <Band t={t} at={31.15} label="ケース②" title="共働き" c="#3E9A4E" />
    <Stage>
  <Shelf t={t} at={31.3} />
  <Who t={t} at={31.3} x={205} bottom={FLOOR} h={400} seq={[["nk_husband_65", 0]]} from={-1} />
  <Who t={t} at={31.4} x={870} bottom={FLOOR} h={400} seq={[["nk_wife_65_work", 0]]} from={1} />
  {t >= 31.9 ? <Block3D x={HX} bottom={FLOOR} w={BW} h={140} p={PK} label="国民年金" amt="7万" fs={32} tf={dropTf(t, 31.9)} seed={1} /> : null}
  {t >= 32.15 ? <Block3D x={HX} bottom={FLOOR - 140} w={BW} h={200} p={PG} label="厚生年金" amt="10万" fs={32} tf={dropTf(t, 32.15)} seed={2} /> : null}
  {t >= 32.5 ? <Block3D x={WX} bottom={FLOOR} w={BW} h={140} p={PK} label="国民年金" amt="7万" fs={32} tf={dropTf(t, 32.5)} seed={3} /> : null}
  {t >= 33.25 ? <Block3D x={WX} bottom={FLOOR - 140} w={BW} h={120} p={PG2} label="厚生年金" amt="6万" fs={30} tf={dropTf(t, 33.25)} seed={4} glow={Math.max(pulse(t, 33.6, 0.8), pulse(t, 35.25, 1.4))} /> : null}
  <Dust t={t} at={32.2} x={HX} y={FLOOR} w={BW} /><Dust t={t} at={32.8} x={WX} y={FLOOR} w={BW} />
  <Pop t={t} at={35.3} x={WX - 40} y={FLOOR - 470}><Pill bg={GRN} fs={40}>① まず自分の分</Pill></Pop>
    </Stage>
  </Scene>;

// ══ ⑧ 上乗せの計算（A か B の多い方 − 自分の分）══
const P3 = 30, AX = 230, BX = 520, OX = 820, CW = 170;
const SCalc: React.FC<{ t: number }> = ({ t }) => {
  const aGrow = ez(t, 38.9, 39.4, 1, 0.75);
  const aDim = ez(t, 42.92, 43.2, 0, 1);
  const slide = ez(t, 43.7, 44.6, 0, 1, IO);
  const bx = BX + (OX - BX) * slide;
  const bFade = ez(t, 46.0, 46.4, 1, 0);
  const top = t >= 45.82;
  return <Scene t={t} id="calc">
    <Band t={t} at={37.4} label="計算" title="上乗せはいくら？" c="#2E8A6A" />
    <Stage>
    <Shelf t={t} at={37.4} />
    {/* A：夫×4分の3 */}
    <div style={{ position: "absolute", inset: 0, ...dimF(false, aDim) }}>
      {t >= 37.45 ? <Block3D x={AX} bottom={FLOOR} w={CW} h={300} p={PG} dash label="" o={popK(t, 37.45)} shadow={false} /> : null}
      {t >= 37.6 ? <Block3D x={AX} bottom={FLOOR} w={CW} h={300 * aGrow * Math.min(1, popK(t, 37.6))} p={PG} label={aGrow < 0.8 ? "4分の3" : "夫の厚生"} amt={aGrow < 0.8 ? "7.5万" : "10万"} fs={30} seed={5} /> : null}
      <Pop t={t} at={37.5} x={AX} y={FLOOR - 360}><Pill bg="#3B82C4" fs={44}>A</Pill></Pop>
    </div>
    {/* B：夫の半分＋妻の半分（後で妻の分の後ろへ動いて、はみ出た所が上乗せ） */}
    <div style={{ position: "absolute", inset: 0, opacity: bFade }}>
      {t >= 39.9 ? <Block3D x={bx} bottom={FLOOR} w={CW} h={150} p={PG} label={slide > 0 ? "" : "夫の半分"} amt={slide > 0 ? "" : "5万"} fs={26} tf={dropTf(t, 39.9)} seed={6} glow={pulse(t, 42.92, 0.8)} /> : null}
      {t >= 40.9 ? <Block3D x={bx} bottom={FLOOR - 150} w={CW} h={90} p={PG2} label={slide > 0 ? "" : "妻の半分 3万"} fs={24} tf={dropTf(t, 40.9)} seed={7} /> : null}
      <Pop t={t} at={39.8} out={43.6} x={BX} y={FLOOR - 360}><Pill bg="#E0663A" fs={44}>B</Pill></Pop>
      <Pop t={t} at={42.32} out={43.6} x={BX} y={FLOOR - 290}><Pill bg={INK} fs={40}>8万</Pill></Pop>
      {t >= 42.92 && t < 43.6 ? <div style={{ position: "absolute", left: BX - 45, top: FLOOR - 470, transform: `scale(${popK(t, 42.92)}) rotate(${Math.sin(t * 6) * 5}deg)` }}><Crown /></div> : null}
    </div>
    <Pop t={t} at={42.95} out={43.7} x={BX + 150} y={FLOOR - 470}><Pill bg={GOLDD} fs={40}>多い方</Pill></Pop>
    {/* 妻の自分の厚生年金 6万 */}
    {t >= 37.4 ? <Block3D x={OX} bottom={FLOOR} w={CW} h={180 * Math.min(1, popK(t, 37.45))} p={PG2} label="自分の厚生" amt="6万" fs={26} seed={8} /> : null}
    <Pop t={t} at={37.5} x={OX} y={FLOOR - 240}><Pill bg={GRN} fs={36}>妻の分</Pill></Pop>
    {top ? <Block3D x={OX} bottom={FLOOR - 180} w={CW} h={60} p={PA} label="上乗せ 2万" fs={26} tf={`scale(${1 + pulse(t, 45.82, 0.5) * 0.12})`} glow={pulse(t, 45.82, 1.2)} seed={9} /> : null}
    <Sparks t={t} at={45.85} x={OX} y={FLOOR - 210} c={GRN} />
    <Pop t={t} at={46.1} x={640} y={760}><div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 24, padding: "8px 24px", ...K, fontSize: 46, color: INK, boxShadow: "0 8px 0 rgba(46,44,38,0.2)" }}>8万 − 6万 ＝ <span style={{ color: GRN }}>上乗せ 2万</span></div></Pop>
    <Ring t={t} at={48.6} x={AX} y={FLOOR - 150} w={230} h={360} />
    <Ring t={t} at={49.94} x={OX} y={FLOOR - 110} w={230} h={260} />
      </Stage>
  </Scene>;
};

// ══ ⑨ 月2万円だけ（困った：渦）══
const SDake: React.FC<{ t: number }> = ({ t }) => {
  const g = interpolate(t - 51.74, [0, 0.1, 0.5], [0, 0.8, 0], clamp);
  return <Scene t={t} id="dake">
    <Who t={t} at={50.7} x={540} bottom={1300} h={470} seq={[["nk_wife_65_surprised", 0]]} from={-1} />
    <Slam t={t} at={50.8} x={540} y={440}><BigTxt c={INK} fs={80}>上乗せは</BigTxt></Slam>
    <Slam t={t} at={51.74} x={540} y={630} rot={-3}><BigTxt fs={200}>月2万円</BigTxt></Slam>
    <Slam t={t} at={52.3} x={700} y={790} rot={4}><BigTxt c={INK} fs={100}>だけ</BigTxt></Slam>
    <Speed t={t} a={51.7} b={52.75} x={540} y={630} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, rgba(255,250,225,0.95), rgba(255,250,225,0) 60%)", opacity: g }} />
    <Burst t={t} at={51.76} x={540} y={630} cols={["#9AA0A8", GOLD, "#fff"]} />
  </Scene>;
};
// ══ ⑩ 17万円 なくなる vs 2万円 増える ══
const SVs: React.FC<{ t: number }> = ({ t }) => {
  const swap = ez(t, 55.55, 55.8, 0, 1);
  const gone = t >= 54.65;
  return <Scene t={t} id="vs">
    <Band t={t} at={52.8} label="くらべると" title="なくなる vs 増える" c="#7B5CF0" />
    <Stage>
    <Shelf t={t} at={52.9} />
    <div style={{ position: "absolute", inset: 0, ...dimF(false, swap) }}>
      <Pop t={t} at={52.95} x={290} y={570}><Pill bg={RED} fs={46}>なくなる</Pill></Pop>
      {!gone && t >= 53.0 ? <Block3D x={290} bottom={FLOOR} w={210} h={140} p={PK} label="国民年金" amt="7万" fs={30} o={popK(t, 53.0)} seed={1} /> : null}
      {!gone && t >= 53.1 ? <Block3D x={290} bottom={FLOOR - 140} w={210} h={200} p={PG} label="厚生年金" amt="10万" fs={30} o={popK(t, 53.1)} seed={2} /> : null}
      <Cracks t={t} at={54.45} x={290} bottom={FLOOR} w={210} h={340} />
      <Shatter t={t} at={54.65} x={290} bottom={FLOOR} w={210} h={140} p={PK} />
      <Shatter t={t} at={54.65} x={290} bottom={FLOOR - 140} w={210} h={200} p={PG} />
      <Pop t={t} at={53.56} x={290} y={FLOOR - 470}><BigTxt c={RED} fs={96}>17万円</BigTxt></Pop>
    </div>
    <div style={{ position: "absolute", inset: 0, ...dimF(false, 1 - swap) }}>
      <Pop t={t} at={52.95} x={790} y={570}><Pill bg={GRN} fs={46}>増える</Pill></Pop>
      {t >= 55.68 ? <Block3D x={790} bottom={FLOOR} w={210} h={44} p={PA} label="" tf={dropTf(t, 55.68)} seed={3} /> : null}
      {t >= 55.68 ? <div style={{ position: "absolute", left: 790 - 70, top: FLOOR - 230, transform: `scale(${popK(t, 55.75)})` }}><Coin s={140} spin={t * 4} /></div> : null}
      <Pop t={t} at={55.75} x={790} y={FLOOR - 470}><BigTxt c={GRN} fs={96}>2万円</BigTxt></Pop>
      <Sparks t={t} at={55.8} x={790} y={FLOOR - 160} />
    </div>
      </Stage>
  </Scene>;
};
// ══ ⑪ つまり：妻の厚生年金が多いほど上乗せは少なく ══
const STsu: React.FC<{ t: number }> = ({ t }) => {
  const cols = [{ x: 250, own: 6, add: 2, at: 57.0 }, { x: 540, own: 8, add: 1, at: 57.5 }, { x: 830, own: 10, add: 0, at: 58.0 }];
  const P = 25;
  const up = ez(t, 58.5, 58.9, 0, 1), dn = ez(t, 59.56, 59.95, 0, 1);
  return <Scene t={t} id="tsu">
    <Band t={t} at={56.55} label="つまり" title="多いほど 上乗せは減る" c="#3B82C4" />
    <Stage>
    <Shelf t={t} at={56.6} />
    {cols.map((c, i) => t >= c.at ? <React.Fragment key={i}>
      <Block3D x={c.x} bottom={FLOOR} w={170} h={c.own * P} p={PG2} label="妻の厚生" amt={`${c.own}万`} fs={26} tf={dropTf(t, c.at)} seed={i} />
      {c.add > 0 ? <Block3D x={c.x} bottom={FLOOR - c.own * P} w={170} h={c.add * P} p={PA} tf={dropTf(t, c.at + 0.15)} seed={i + 4} /> : null}
      <Pop t={t} at={c.at + 0.25} x={c.x} y={FLOOR - c.own * P - c.add * P - 70}><Pill bg={c.add ? GRN : SUB} fs={34}>上乗せ {c.add ? `${c.add}万` : "0円"}</Pill></Pop>
    </React.Fragment> : null)}
    <Slam t={t} at={59.56} x={720} y={560} rot={-4}><BigTxt fs={100}>上乗せ↓</BigTxt></Slam>
    {dn > 0 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M 250 ${FLOOR - 330} Q 560 ${FLOOR - 420} 830 ${FLOOR - 330}`} stroke={RED} strokeWidth={10} strokeDasharray="20 12" fill="none" opacity={dn} /></svg> : null}
      </Stage>
  </Scene>;
};
// ══ ⑫ まとめ：ねんきん定期便で確認 ══
const SMato: React.FC<{ t: number }> = ({ t }) => {
  const k = popK(t, 60.4, 12, 150);
  const l1 = "ねんきん定期便で", l2 = "夫と自分の厚生年金を確認";
  const n1 = Math.max(0, Math.floor((t - 60.6) * 14)), n2 = Math.max(0, Math.floor((t - 62.0) * 12));
  const tb = popK(t, 61.3, 12, 140);
  return <Scene t={t} id="mato">
    <Band t={t} at={60.35} label="まとめ" title="まずは定期便をチェック" c="#E8A21E" />
    {k > 0 ? <div style={{ position: "absolute", left: 80, top: 410, width: 920, height: 300, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxShadow: "0 12px 0 rgba(46,44,38,0.15)", backgroundImage: "repeating-linear-gradient(transparent 0 86px, #CFE3F2 86px 90px)", transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 2), padding: "40px 40px", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 64, color: INK, lineHeight: 1.4 }}>{l1.slice(0, n1)}</div>
      <div style={{ ...K, fontSize: 60, color: INK, lineHeight: 1.4 }}>{l2.slice(0, n2)}</div>
      <div style={{ position: "absolute", right: 30, top: -40, width: 40, height: 200, background: "linear-gradient(90deg, #F6C443, #E9A61E)", border: `4px solid ${INK}`, borderRadius: 8, transform: "rotate(35deg)" }} />
    </div> : null}
    {tb > 0 ? <div style={{ position: "absolute", left: 80, top: 760, transform: `translateY(${(1 - tb) * 200}px) rotate(${(1 - tb) * -8 - 2}deg)`, opacity: Math.min(1, tb * 2) }}><Pic n="nk_teikibin" h={380} /></div> : null}
    <Ring t={t} at={63.06} x={260} y={910} w={260} h={120} />
    <Ring t={t} at={63.58} x={480} y={1040} w={260} h={120} />
    <Pop t={t} at={63.1} x={330} y={800}><Pill bg={RED} fs={32}>夫の厚生年金</Pill></Pop>
    <Pop t={t} at={63.6} x={560} y={1150}><Pill bg={RED} fs={32}>自分の厚生年金</Pill></Pop>
  </Scene>;
};


// ══ テロップの右横の小さいたいち：大事なセリフの所だけ、声に合わせて口パク（楽天・財形のリールと同じ形・12/29）══
const TALKS: [number, number][] = [[19.36, 22.35], [28.74, 31.0], [50.76, 56.4], [62.0, 99]];
const MiniTalk: React.FC<{ t: number }> = ({ t }) => {
  const w = TALKS.find(([a, b]) => t >= a - 0.1 && t < b + 0.3);
  if (!w) return null;
  const [a, b] = w;
  const inP = ez(t, a - 0.1, a + 0.2, 0, 1, Easing.out(Easing.back(1.6)));
  const outP = ez(t, b, b + 0.28, 0, 1, Easing.in(Easing.cubic));
  const f = Math.floor(t * 30);
  const lv = TSUMA_MOUTH.charCodeAt(Math.min(TSUMA_MOUTH.length - 1, f)) - 48;
  const n = f % 84 >= 80 && lv === 0 ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  const sq = interpolate(t - a, [0.2, 0.3, 0.42], [1, 0.94, 1], clamp);
  return <div style={{ position: "absolute", left: 838 + (1 - inP) * 300 + outP * 300, top: 1300 + Math.sin(t * 6) * 3, width: 190, height: 190, transform: `scaleY(${sq}) scaleX(${2 - sq})`, transformOrigin: "50% 100%", display: "flex", justifyContent: "center" }}><Pic n={n} h={190} /></div>;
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
const CAMK: [number, number, number, number][] = [
  [9.5, 1, 540, 900], [16.75, 1.12, 420, 900], [17.7, 1, 540, 900], [18.75, 1.16, 420, 860], [19.7, 1, 540, 900], [21.65, 1.06, 560, 950], [22.4, 1, 540, 900],
  [27.4, 1.08, 540, 780], [28.6, 1, 540, 900], [42.85, 1.1, 520, 950], [43.6, 1, 540, 900], [45.75, 1.16, 820, 1000], [46.6, 1, 540, 900],
  [54.4, 1.12, 290, 1000], [55.5, 1.12, 790, 1050], [56.3, 1, 540, 900], [59.5, 1.08, 720, 700], [60.2, 1, 540, 900],
];
const camAt = (t: number) => { let z = 1, fx = 540, fy = 900; for (const [at, cz, cx, cy] of CAMK) { if (t < at) break; const k = EXPO(Math.min(1, (t - at) / 0.35)); z = z + (cz - z) * k; fx = fx + (cx - fx) * k; fy = fy + (cy - fy) * k; } return { z, fx, fy }; };
const SHK: [number, number][] = [[16.95, 14], [19.25, 10], [22.45, 20], [29.62, 18], [51.74, 20], [54.65, 16], [59.56, 8]];
const shakeAt = (t: number) => SHK.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.5 ? a : a + amp * Math.exp(-q * 8) * Math.sin(q * 75); }, 0);

// ══════════ ナビ：たいちさんの顔が上で話して、場面ごとに反応する ══════════
const NAVI: [number, string][] = [
  [9.6, "talk"], [13.62, "taichi_thumbs_up"], [14.8, "taichi_worry"], [16.8, "taichi_shock"], [17.5, "talk"], [18.8, "taichi_surprise"], [19.5, "talk"], [22.1, "taichi_shock"],
  [24.4, "taichi_point_up"], [25.0, "talk"], [27.4, "taichi_surprise"], [28.7, "talk"], [29.6, "taichi_shock"],
  [31.1, "taichi_idea"], [32.0, "talk"], [37.4, "taichi_think_chin"], [38.4, "talk"], [42.9, "taichi_idea"], [43.6, "talk"], [45.8, "taichi_happy_big"], [46.7, "talk"],
  [52.7, "taichi_worry"], [53.5, "talk"], [55.6, "taichi_sad"], [56.5, "taichi_point_up"], [57.2, "talk"], [59.5, "taichi_worry"],
];
const NAVI_OFF: [number, number][] = [[22.42, 31.4], [50.6, 56.7], [60.2, 99]];
const BUB: [number, number, React.ReactNode][] = [
  [9.9, 12.2, <>夫婦の年金は <span style={{ color: RED }}>約27万円</span></>],
  [13.7, 14.6, <>妻の分は <span style={{ color: GRN }}>そのまま</span>！</>],
  [14.8, 16.6, <>じゃあ <span style={{ color: RED }}>なくなる</span>のは？</>],
  [20.0, 21.6, <>残りが <span style={{ color: GRN }}>妻へ</span></>],
  [31.4, 34.4, <>奥さんも <span style={{ color: GRN }}>働いてきた</span>場合</>],
  [37.5, 39.6, <>候補は <span style={{ color: "#3B82C4" }}>A</span> と <span style={{ color: "#E0663A" }}>B</span></>],
  [46.7, 50.5, <>夫<span style={{ color: RED }}>10万</span>・妻<span style={{ color: RED }}>6万</span>だと…</>],
  [56.6, 58.4, <>妻の厚生年金が <span style={{ color: GRN }}>多いほど</span>…</>],
];
const NAVI_FLAP = ["taichi_talk_closed", "taichi_talk_mid", "taichi_talk_open", "taichi_talk_mid"];
const speaking = (t: number) => LINES.some(([k], i) => { const a = VOICE[k]; const b = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] - 0.3 : VEND; return t >= a && t < b; });
const Navi: React.FC<{ t: number }> = ({ t }) => {
  if (t < 9.6) return null;
  const off = NAVI_OFF.find(([a, b]) => t >= a - 0.1 && t < b + 0.15);
  const hide = off ? Math.min(ez(t, off[0] - 0.1, off[0] + 0.1, 0, 1), ez(t, off[1] - 0.1, off[1] + 0.15, 1, 0)) : 0;
  const k = popK(t, 9.6, 11, 160) * (1 - hide);
  if (k <= 0.01) return null;
  const cur = [...NAVI].reverse().find(([a]) => t >= a)!;
  const n = cur[1] === "talk" ? (speaking(t) ? NAVI_FLAP[Math.floor(t * 9 + rnd(Math.floor(t * 3)) * 2) % 4] : "taichi_talk_closed") : cur[1];
  const sw = popK(t, cur[0], 9, 220);
  const bob = Math.sin(t * 7) * (cur[1] === "talk" && speaking(t) ? 5 : 2);
  const bub = BUB.find(([a, b]) => t >= a && t < b + 0.25);
  return <>
    <div style={{ position: "absolute", left: 50, top: 392, width: 270, height: 290, transform: `translateX(${(1 - k) * -340}px) translateY(${bob}px) scale(${cur[1] === "talk" ? 1 : 0.92 + 0.08 * sw})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: 10, top: 20, width: 250, height: 250, borderRadius: "50%", background: "#fff", border: `6px solid ${INK}`, boxShadow: "0 8px 0 rgba(46,44,38,0.25)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -10, top: 8, width: 270, display: "flex", justifyContent: "center" }}><Pic n={n} h={270} /></div>
      </div>
    </div>
    {bub ? <Bubble t={t} at={bub[0]} out={bub[1] + 0.25} x={660} y={520} tail="l" fs={48}>{bub[2]}</Bubble> : null}
  </>;
};

// ══════════ 組み立て ══════════
const Diagram: React.FC<{ zukai?: boolean }> = ({ zukai }) => {
  const t = useT();
  if (t < 1.9) return null;
  const r = interpolate(t, [1.95, 2.18], [0, 2300], { ...clamp, easing: Easing.in(Easing.cubic) });
  const capOn = t >= (zukai ? VOICE.b1 : VOICE.o1) && t < N_END;
  return <AbsoluteFill style={{ clipPath: t < 2.18 ? `circle(${r}px at 770px 1110px)` : undefined, overflow: "hidden" }}>
    <BG t={t} from={zukai ? ZS : 0} />
    {(() => { const c = camAt(t), sh = shakeAt(t); return <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.6}px) scale(${c.z})`, transformOrigin: `${c.fx}px ${c.fy}px` }}>
      {zukai ? null : <><SKan t={t} /><SChigau t={t} /><SKetsu t={t} /><SKai t={t} /></>}
      <SC1 t={t} /><SDiff t={t} /><SC2 t={t} /><SCalc t={t} /><SDake t={t} /><SVs t={t} /><STsu t={t} /><SMato t={t} />
    </AbsoluteFill>; })()}
    <Speed t={t} a={16.85} b={17.6} x={420} y={900} c={INK} /><Speed t={t} a={18.85} b={19.6} x={420} y={860} c={INK} /><Speed t={t} a={54.6} b={55.3} x={290} y={980} c={INK} />
    <MiniTalk t={t} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    {capOn ? <div style={{ position: "absolute", left: 80, top: 1340, width: 760, height: 146, background: "rgba(255,253,246,0.97)", border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)" }} /> : null}
    <div style={{ position: "absolute", left: -20, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={zukai ? SUBS.filter(([a]) => a >= VOICE.b1) : SUBS} end={N_END} top={1356} /></div>
  </AbsoluteFill>;
};
const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  sf("u05s", 3.3, 0.1), sf("u03s", 5.15, 0.1), sf("u02s", 5.6), sf("u05s", 6.45, 0.1), sf("u03s", 8.95, 0.1),
  sf("u02s", 10.5, 0.08), sf("u02s", 11.0, 0.08), sf("u08", 13.62, 0.08), sf("u03s", 16.95, 0.1), sf("u03s", 19.25, 0.1), sf("u05s", 21.7, 0.08), sf("u04", 22.45, 0.12),
  sf("u03s", 24.35, 0.08), sf("u02s", 25.25, 0.08), sf("u02s", 25.65, 0.08), sf("u05s", 27.46, 0.08), sf("u04", 29.6, 0.12),
  sf("u03s", 31.05, 0.08), sf("u02s", 32.45, 0.08), sf("u02s", 33.55, 0.08), sf("u03s", 37.3, 0.08), sf("u02s", 40.2, 0.08), sf("u02s", 42.95, 0.1), sf("u05s", 45.85, 0.1),
  sf("u03s", 50.65, 0.08), sf("u04", 51.74, 0.12), sf("u03s", 52.7, 0.08), sf("u03s", 54.65, 0.1), sf("u02s", 55.75, 0.1),
  sf("u03s", 56.45, 0.08), sf("u02s", 57.25, 0.07), sf("u02s", 57.75, 0.07), sf("u02s", 58.25, 0.07), sf("u03s", 60.25, 0.08), sf("u02s", 63.1, 0.08), 
];
export const NenkinTsuma3Reel: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT }}>
  <Sequence durationInFrames={F(HOOK) + 1}><TsumaHook /></Sequence>
  <Sequence from={F(OFF)}>
    <Diagram />
    <Sequence from={F(CUT)}><Audio src={staticFile("nenkin-tsuma-narration.wav")} startFrom={F(CUT)} /></Sequence>
    <SfxTrack cues={CUES} />
  </Sequence>
</AbsoluteFill>;

// 図解だけ（「まず 奥さんがずっと専業主婦の場合」から最後まで）。たいちさんの実写トークの後ろにつなぐ
export const NenkinTsumaZukai: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT }}>
  <Sequence from={-F(ZS)}>
    <Diagram zukai />
    <Audio src={staticFile("nenkin-tsuma-narration.wav")} />
    <SfxTrack cues={CUES.filter((c) => c.at >= F(ZS) + 12)} />
  </Sequence>
</AbsoluteFill>;
