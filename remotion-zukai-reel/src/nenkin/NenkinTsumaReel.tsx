import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, tt, EXPO, spr, rnd, Coin, TypeCap, Paper, buildTiming } from "../moshi/reelKit";

// ════════════════════════════════════════════════════════════════════
//  夫が亡くなったら妻の年金はどうなる v2（12/28 作り直し：「デザインもアニメも手抜き」への答え）
//  台本：assets/script_nenkin_tsuma.md ／ 画像：public/gen/nk_* ＋ iz_wife_65 ／ 声：public/nenkin-tsuma-narration.wav（65.55秒）
//  作り：冒頭＝Qカード。図解＝場面ごとに白いカード（色の見出し帯）＋立体の積み木。カメラは上へ進み、山場で寄る。
//  積み木は「落ちて着地でつぶれる→ほこり」「割れて破片が落ちる」「ハサミで切る」「弧を描いて飛ぶ」。金額はカウントアップ。
// ════════════════════════════════════════════════════════════════════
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
  o1: 2.4, o2: 5.36, o3: 6.52, b1: 9.74, b2: 12.39, b3: 14.77, b4: 17.47, b5: 19.53, c1: 22.97, c2: 26.25, c3: 28.77,
  d1: 31.25, d2: 34.63, d3: 37.51, d4: 39.87, d5: 42.59, d6: 43.75, d7: 46.69, d8: 50.81, d9: 52.82, d10: 56.56, e1: 60.44, e2: 62.15,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 65.45, 8, 0.3);
export const NT_END = VOICE_END + 0.35;
export const NENKIN_TSUMA_FRAMES = Math.ceil(NT_END * 30);
// 言った瞬間（単語の実測）
const ZENBU = 16.91, FOUR = 18.85, THREE = 22.29, FUERU = 55.22;

const W = 1080;
const SA = 0, SB = 1920, SC = 3840, SD = 5760, SE = 7680;
const FLOOR = 1140; // 積み木の床（いいね列 y1150 より上）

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
// 場面のカード（白い角丸＋色の見出し帯＋付箋のタグ＋打ち込みの見出し）
const SecCard: React.FC<{ t: number; at: number; tag: string; title: string; band: string; tagBg?: string }> = ({ t, at, tag, title, band, tagBg = RED }) => {
  const k = ez(t, at, at + 0.45, 0, 1);
  if (k <= 0) return null;
  const tk = interpolate(t - at - 0.2, [0, 0.1, 0.18], [1.8, 0.94, 1], clamp);
  const n = Math.max(0, Math.floor((t - at - 0.35) * 15));
  const fl = ez(t, at + 0.3, at + 0.8, 0, 1);
  return <>
    <div style={{ position: "absolute", left: 92, top: 340, width: 896, height: 990, borderRadius: 40, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 16px 0 rgba(46,44,38,0.12), 0 26px 40px rgba(90,70,20,0.14)", transform: `translateY(${(1 - k) * 120}px)`, opacity: k, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 128, background: band, borderBottom: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 128, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.13) 2px, transparent 2.6px)", backgroundSize: "26px 26px" }} />
    </div>
    <div style={{ position: "absolute", left: 112, top: 372, display: "flex", alignItems: "center", gap: 22, transform: `translateY(${(1 - k) * 120}px)`, opacity: k }}>
      {t > at + 0.2 ? <div style={{ position: "relative", background: tagBg, color: "#fff", padding: "8px 24px", ...K, fontSize: 40, transform: `rotate(-5deg) scale(${tk})`, boxShadow: "3px 6px 0 rgba(46,44,38,0.85)", border: `4px solid ${INK}`, borderRadius: 10 }}>
        <div style={{ position: "absolute", left: "50%", top: -16, width: 70, height: 24, marginLeft: -35, background: "rgba(255,255,255,0.7)", transform: "rotate(6deg)" }} />{tag}</div> : null}
      <div style={{ ...K, fontSize: 60, color: INK, whiteSpace: "nowrap" }}>{title.slice(0, n)}</div>
    </div>
    {/* 床（棚板）：真ん中から左右へ伸びる */}
    <div style={{ position: "absolute", left: 540 - 420 * fl, width: 840 * fl, top: FLOOR, height: 16, borderRadius: 8, background: "linear-gradient(#D9B27A, #B98C4E)", border: `4px solid ${INK}`, boxSizing: "border-box", opacity: fl > 0 ? 1 : 0 }} />
  </>;
};
// つなぎの線（カードの下→次のカードの上）
const Link: React.FC<{ t: number; at: number; y0: number }> = ({ t, at, y0 }) => {
  const k = ez(t, at, at + 0.5, 0, 1); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 537, top: y0 + 1330, height: (1920 + 340 - 1330) * k, borderLeft: `8px dashed ${GRN}`, opacity: 0.6 }} />;
};

// ══ カメラ（場面の頭で上へ1枚分スクロール。山場でグッと寄る）══
type CK = { at: number; y: number; z: number; fx: number; fy: number; d: number };
const CAM: CK[] = [
  { at: 0, y: SA, z: 1, fx: 540, fy: 900, d: 0.01 },
  { at: T("b1") - 0.35, y: SB, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: THREE - 0.1, y: SB, z: 1.07, fx: 560, fy: 860, d: 0.45 },
  { at: T("c1") - 0.3, y: SC, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("c3") + 0.25, y: SC, z: 1.07, fx: 470, fy: 1150, d: 0.45 },
  { at: T("d1") - 0.35, y: SD, z: 1, fx: 540, fy: 900, d: 0.5 },
  { at: T("d8") + 0.05, y: SD, z: 1.13, fx: 760, fy: 820, d: 0.4 },
  { at: T("d9") + 0.1, y: SD, z: 1, fx: 760, fy: 820, d: 0.5 },
  { at: T("e1") - 0.35, y: SE, z: 1, fx: 540, fy: 900, d: 0.5 },
];
const camAt = (t: number) => {
  let p = { ...CAM[0] };
  for (let i = 1; i < CAM.length; i++) {
    const c = CAM[i]; if (t < c.at) break;
    const k = EXPO(Math.min(1, (t - c.at) / c.d));
    p = { ...c, y: p.y + (c.y - p.y) * k, z: p.z + (c.z - p.z) * k, fx: p.fx + (c.fx - p.fx) * k, fy: p.fy + (c.fy - p.fy) * k };
  }
  return p;
};
const SHAKES: [number, number][] = [[T("o2") + 0.1, 10], [ZENBU + 0.05, 12], [THREE + 0.05, 9], [T("c3") + 0.4, 10], [T("d8") + 0.2, 12], [T("d9") + 0.45, 10]];
const shakeAt = (t: number) => SHAKES.reduce((a, [at, amp]) => { const q = t - at; return q < 0 || q > 0.45 ? a : a + amp * Math.exp(-q * 9) * Math.sin(q * 70); }, 0);
const FLASHES = [THREE + 0.05, T("c3") + 0.4, T("d8") + 0.2];

// ══ A：冒頭（Qカード → 全部？ → ✕ → 半分も残らない）══
const QW: [string, number, "g" | "y" | null][] = [["夫", 0.0, "g"], ["が亡くなったら", 0.32, null], ["妻の年金", 1.06, "y"], ["は", 1.74, null], ["どうなる", 1.92, null]];
const QCard: React.FC<{ t: number }> = ({ t }) => {
  const k = popK(t, 0);
  const q = popK(t, 2.3);
  const tag = (s: string, c: "g" | "y" | null, at: number, i: number) => {
    const a = popK(t, at); if (a <= 0) return null;
    const st: React.CSSProperties = c ? { background: c === "g" ? "#BFE8C8" : "#FFD96A", border: `5px solid ${c === "g" ? GRN : GOLDD}`, borderRadius: 14, padding: "0 12px", margin: "0 4px" } : {};
    return <span key={i} style={{ display: "inline-block", ...st, transform: `scale(${0.5 + 0.5 * a}) translateY(${(1 - a) * 18}px)`, opacity: Math.min(1, a * 2) }}>{s}</span>;
  };
  const wob = Math.sin(t * 1.8) * 0.6;
  return <div style={{ position: "absolute", left: 90, top: 330, width: 900, transform: `scale(${0.6 + 0.4 * k}) rotate(${wob}deg)`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
    <div style={{ position: "relative", background: "#FFFBEA", border: `14px solid #3E9A4E`, borderRadius: 34, padding: "70px 30px 40px", boxShadow: "0 14px 0 #2C7A3A, 0 24px 30px rgba(60,50,20,0.18)",
      backgroundImage: "radial-gradient(rgba(62,154,78,0.10) 2px, transparent 2.5px)", backgroundSize: "22px 22px" }}>
      <div style={{ ...K, fontSize: 80, color: INK, lineHeight: 1.45, textAlign: "center", whiteSpace: "nowrap" }}>
        <div>{QW.slice(0, 2).map(([w, at, c], i) => tag(w, c, at, i))}</div>
        <div>{QW.slice(2).map(([w, at, c], i) => tag(w, c, at, i + 2))}
          {q > 0 ? <span style={{ display: "inline-block", color: RED, fontSize: 110, marginLeft: 4, transform: `scale(${q}) rotate(${(1 - q) * -40 + 8 + Math.sin(t * 5) * 4}deg)`, lineHeight: 0.8 }}>？</span> : null}
        </div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: -62, transform: `translateX(-50%) scale(${popK(t, 0.15)}) rotate(${Math.sin(t * 2.4) * 6}deg)`, width: 112, height: 112, borderRadius: "50%", background: GOLD, border: "8px solid #3E9A4E", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 64, color: "#2C7A3A" }}>Q
        <div style={{ position: "absolute", right: -26, bottom: -4, width: 36, height: 36, borderRadius: "50%", background: GOLD, border: "6px solid #3E9A4E" }} />
      </div>
    </div>
  </div>;
};
const Opening: React.FC<{ t: number }> = ({ t }) => {
  const o3 = T("o3");
  const qOut = ez(t, o3 - 0.05, o3 + 0.35, 0, 1);
  const coupleOut = ez(t, o3 - 0.05, o3 + 0.3, 0, 1);
  const arrow = ez(t, T("o1") + 0.4, T("o1") + 1.0, 0, 1);
  const brk = o3 + 1.05;
  const barW = 860, keep = 0.48;
  return <>
    {qOut < 1 ? <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transform: `translateY(${-qOut * 260}px)`, opacity: 1 - qOut }}><QCard t={t} /></div> : null}
    {coupleOut < 1 ? <div style={{ opacity: 1 - coupleOut }}>
      <Who t={t} at={0.85} x={540} bottom={1330} h={620} seq={[["nk_couple_65", 0]]} />
      {arrow > 0 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M 445 960 C 480 860, 600 860, 640 950" fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
        {arrow > 0.95 ? <path d="M 618 925 L 648 968 L 598 962 Z" fill={GRN} stroke={GRN} strokeWidth={6} strokeLinejoin="round" /> : null}
      </svg> : null}
      <Slam t={t} at={T("o1") + 0.9} out={T("o2") + 0.15} x={540} y={820} rot={-3}><Pill bg={GRN} fs={50}>全部そのまま？</Pill></Slam>
      <Slam t={t} at={T("o2") + 0.1} x={540} y={900} rot={-12}><div style={{ ...K, fontSize: 340, color: RED, lineHeight: 1, WebkitTextStroke: "18px #fff", paintOrder: "stroke fill" }}>✕</div></Slam>
      <Slam t={t} at={T("o2") + 0.3} x={540} y={1150} rot={3}><Pill bg={RED} fs={48}>実はそうではない</Pill></Slam>
    </div> : null}
    {/* 夫の年金の帯 → 半分以上が割れて落ちる */}
    {t > o3 ? <>
      <Pop t={t} at={o3 + 0.1} x={540} y={400}><div style={{ ...K, fontSize: 64, color: INK }}>夫の年金</div></Pop>
      {(() => {
        const k = ez(t, o3 + 0.2, o3 + 0.8, 0, 1);
        const left = 540 - barW / 2, top = 470, h = 170;
        return <>
          <div style={{ position: "absolute", left, top, width: barW * (t < brk ? k : keep), height: h, background: `linear-gradient(${PG.t}, ${PG.b} 40%, ${PG.s})`, border: `6px solid ${INK}`, boxSizing: "border-box", borderRadius: t < brk ? 22 : "22px 0 0 22px", borderRightStyle: t < brk ? "solid" : "dashed" }} />
          {t >= brk - 0.25 && t < brk ? <Cracks t={t} at={brk - 0.25} x={left + barW * (keep + (1 - keep) / 2)} bottom={top + h} w={barW * (1 - keep)} h={h} /> : null}
          <Shatter t={t} at={brk} x={left + barW * (keep + (1 - keep) / 2)} bottom={top + h} w={barW * (1 - keep)} h={h} p={PG} />
          {t >= brk ? <div style={{ position: "absolute", left: left + barW * keep, top, width: barW * (1 - keep), height: h, border: `5px dashed ${RED}`, borderRadius: "0 22px 22px 0", boxSizing: "border-box", background: "repeating-linear-gradient(45deg, rgba(232,88,74,0.16) 0 14px, transparent 14px 28px)", opacity: ez(t, brk + 0.2, brk + 0.5, 0, 1) }} /> : null}
        </>;
      })()}
      <Slam t={t} at={brk + 0.35} x={540} y={760} rot={-3}><BigTxt fs={104}>半分も残らない</BigTxt></Slam>
      <Who t={t} at={o3 + 0.5} x={330} bottom={1300} h={360} seq={[["nk_photo_frame", 0]]} from={-1} />
      <Who t={t} at={o3 + 0.7} x={720} bottom={1320} h={430} seq={[["nk_wife_65_worry", 0]]} from={1} />
      <Pop t={t} at={brk + 0.9} x={880} y={940}><div style={{ ...K, fontSize: 90, color: SUB, transform: `rotate(${Math.sin(t * 4) * 8}deg)` }}>？</div></Pop>
    </> : null}
  </>;
};

// ══ B：専業主婦 ══
const U = 24;
const B4 = () => T("b4") + 0.25;
const B5LIFT = () => T("b5") + 0.55;
const Sengyo: React.FC<{ t: number }> = ({ t }) => {
  const b1 = T("b1");
  if (t < b1 - 0.5 || t > T("c1") + 0.8) return null;
  const hx = 410, wx = 670, bw = 220;
  const hK = 6.9 * U, hW = 13.2 * U, q = hW / 4, wK = 6.9 * U;
  const dWK = b1 + 1.0, dHK = b1 + 1.3, dHW = b1 + 1.6;
  const crack = ZENBU - 0.2, brk = ZENBU + 0.05;
  const fallLand = brk + 0.32; // 厚生が床に落ちる
  const scis = FOUR - 0.4, cut = FOUR + 0.05;
  const b4 = B4(), lift = B5LIFT(), land = lift + 0.7;
  const hwBottom = t < brk ? FLOOR - hK : FLOOR - hK + hK * Math.min(1, ((t - brk) / 0.32) ** 2);
  const fly = arc(t, lift, 0.7, hx, FLOOR, wx, FLOOR - wK, 230);
  const remain = 3 * q;
  const lit = t > T("b2") + 0.35 && t < T("b3");
  const total = t > land + 0.2;
  const dropTf = (at: number) => `translateY(${dropY(t, at)}px) scale(${1 + squash(t, at + 0.3) * 0.6}, ${1 - squash(t, at + 0.3)})`;
  return <div style={{ position: "absolute", left: 0, top: SB, width: W, height: 1920 }}>
    <SecCard t={t} at={b1 - 0.25} tag="ケース①" title="ずっと専業主婦" band="#FFD86B" />
    <Who t={t} at={b1 + 0.45} x={200} bottom={FLOOR} h={350} seq={[["nk_husband_65", 0], ["nk_photo_frame", ZENBU]]} from={-1} />
    <Who t={t} at={b1 + 0.6} x={885} bottom={FLOOR} h={350} seq={[["iz_wife_65", 0], ["nk_wife_65_worry", T("b3") + 0.2], ["nk_wife_65_relief", land + 0.3]]} from={1} />
    {/* 妻：国民年金 */}
    {t > dWK ? <Block3D x={wx} bottom={FLOOR} w={bw} h={wK} p={PK} label="国民年金" amt={t > dWK + 0.3 ? `約${cnt(t, dWK + 0.3, 0.5, 0, 7)}万円` : undefined} tf={dropTf(dWK)} glow={lit ? 0.7 + 0.3 * Math.sin(t * 8) : 0} seed={1} /> : null}
    <Dust t={t} at={dWK + 0.3} x={wx} y={FLOOR} w={bw} />
    <Pop t={t} at={T("b2") + 0.45} out={T("b4")} x={wx + 30} y={FLOOR - wK - 70}><Pill bg={GRN} fs={44}>✓ そのまま</Pill></Pop>
    {/* 夫：国民年金（割れる） */}
    {t > dHK && t < brk ? <Block3D x={hx} bottom={FLOOR} w={bw} h={hK} p={t > crack ? PR : PK} label="国民年金" amt={t > dHK + 0.3 ? `約${cnt(t, dHK + 0.3, 0.5, 0, 7)}万円` : undefined} tf={dropTf(dHK)} seed={2} /> : null}
    <Dust t={t} at={dHK + 0.3} x={hx} y={FLOOR} w={bw} />
    {t > crack && t < brk ? <Cracks t={t} at={crack} x={hx} bottom={FLOOR} w={bw} h={hK} /> : null}
    <Shatter t={t} at={brk} x={hx} bottom={FLOOR} w={bw} h={hK} p={PR} />
    <Slam t={t} at={brk + 0.1} out={T("b4") + 0.2} x={hx} y={560} rot={-4}><Pill bg={RED} fs={46}>国民年金は 全部なくなる</Pill></Slam>
    {/* 夫：厚生年金（4つに分けて1つ切る → 残り¾が妻へ飛ぶ） */}
    {t > dHW && t < lift ? <>
      {(() => {
        const cq = Math.max(0, t - cut);
        if (cq > 0.9) return null;
        return <Block3D x={hx - cq * 160} bottom={hwBottom - remain + cq * cq * 900} w={bw} h={q} p={t > b4 ? PR : PG} label={t > b4 ? "¼" : undefined} fs={44}
          tf={`translateY(${t < dHW + 0.3 ? dropY(t, dHW) : 0}px) rotate(${-cq * 70}deg)`} o={interpolate(cq, [0.5, 0.9], [1, 0], clamp)} seed={3} shadow={false} />;
      })()}
      <Block3D x={hx} bottom={hwBottom} w={bw} h={remain} p={PG} label={t > b4 ? undefined : "厚生年金"} amt={t > b4 || t < dHW + 0.3 ? undefined : `約${cnt(t, dHW + 0.3, 0.6, 0, 13)}万円`} fs={36}
        tf={`translateY(${t < dHW + 0.3 ? dropY(t, dHW) : 0}px) scale(${1 + (squash(t, dHW + 0.3) + squash(t, fallLand)) * 0.6}, ${1 - squash(t, dHW + 0.3) - squash(t, fallLand)})`} seed={4}>
        {t > b4 ? <div style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: q * i, height: q, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: INK, borderTop: i ? `4px dashed rgba(46,44,38,0.7)` : undefined, opacity: ez(t, b4 + i * 0.12, b4 + i * 0.12 + 0.2, 0, 1) }}>¼</div>)}
        </div> : null}
      </Block3D>
      {t > b4 && t < cut ? <div style={{ position: "absolute", left: hx - bw / 2 - 30, width: bw + 80, top: hwBottom - remain - 3, borderTop: `7px dashed ${RED}`, opacity: ez(t, b4, b4 + 0.3, 0, 1) }} /> : null}
    </> : null}
    <Dust t={t} at={dHW + 0.3} x={hx} y={FLOOR - hK} w={bw} />
    <Dust t={t} at={fallLand} x={hx} y={FLOOR} w={bw} />
    {/* ハサミ */}
    {t > scis && t < cut + 0.5 ? <div style={{ position: "absolute", left: ez(t, scis, cut, hx + 300, hx - 200, IO) - 95, top: hwBottom - remain - 85, transform: `rotate(-90deg) scale(${1 + 0.1 * Math.sin(t * 40)})`, opacity: interpolate(t, [scis, scis + 0.1, cut + 0.3, cut + 0.5], [0, 1, 1, 0], clamp) }}><Pic n="nk_scissors" h={170} /></div> : null}
    {t > cut && t < cut + 0.3 ? <div style={{ position: "absolute", left: hx - bw / 2 - 40, width: bw + 100, top: hwBottom - remain - 6, height: 12, background: "#fff", boxShadow: `0 0 24px 8px rgba(255,240,180,0.9)`, opacity: interpolate(t, [cut, cut + 0.3], [1, 0], clamp) }} /> : null}
    <Pop t={t} at={cut + 0.15} out={lift} x={hx - 170} y={hwBottom - remain - 40}><div style={{ ...K, fontSize: 64, color: RED, WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>－¼</div></Pop>
    <Pop t={t} at={cut + 0.45} out={lift + 0.1} x={hx} y={hwBottom - remain - 60}><Pill bg={GOLDD} fs={44}>残るのは ¾</Pill></Pop>
    {/* ¾ が妻へ飛ぶ */}
    {t >= lift ? <Block3D x={fly.x} bottom={fly.y} w={bw} h={remain} p={PG} label="夫の厚生年金 ¾" amt={`約${cnt(t, land, 0.5, 13, 10)}万円`} fs={30}
      tf={`rotate(${Math.sin(fly.k * Math.PI) * -8}deg) scale(${1 + squash(t, land) * 0.6}, ${1 - squash(t, land)})`} glow={total ? 0.5 + 0.3 * Math.sin(t * 6) : 0} shadow={fly.k >= 1} seed={5} /> : null}
    <Dust t={t} at={land} x={wx} y={FLOOR - wK} w={bw} />
    <Sparks t={t} at={land} x={wx} y={FLOOR - wK - remain / 2} n={12} r={170} />
    {/* 合計 */}
    <Slam t={t} at={land + 0.25} x={wx} y={FLOOR - wK - remain - 70} rot={-3}>
      <div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, padding: "4px 22px", ...K, fontSize: 56, color: INK, boxShadow: "0 7px 0 rgba(46,44,38,0.85)" }}>妻の年金 約<span style={{ color: GRN, fontSize: 70 }}>{cnt(t, land + 0.25, 0.7, 7, 17)}</span>万円</div>
    </Slam>
    {/* 床の下：まとめ */}
    {t > land + 0.6 ? <div style={{ position: "absolute", left: 100, width: 740, top: FLOOR + 32, height: 140, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0, opacity: ez(t, land + 0.6, land + 0.9, 0, 1), transform: `translateY(${ez(t, land + 0.6, land + 0.9, 30, 0)}px)` }}>
      <div style={{ ...K, fontSize: 44, color: SUB, position: "relative", whiteSpace: "nowrap" }}>夫の年金 約20万円
        <div style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 7, background: RED, transformOrigin: "0 50%", transform: `scaleX(${ez(t, land + 1.0, land + 1.3, 0, 1)})` }} /></div>
      <div style={{ ...K, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>→ 残るのは <span style={{ color: RED, fontSize: 64 }}>約10万円</span></div>
    </div> : null}
  </div>;
};

// ══ C：月5万円違うと ══
const Diff5: React.FC<{ t: number }> = ({ t }) => {
  const c1 = T("c1");
  if (t < c1 - 0.5 || t > T("d1") + 0.8) return null;
  const V = 30, bw = 150;
  const P1 = 300, P2 = 700;
  const h1 = 10 * V, s1 = 7.5 * V;
  const dA = c1 + 0.55, dB = c1 + 0.95;
  const g1 = T("c2") + 0.1, g2 = T("c2") + 0.45;
  const diffAt = T("c2") + 1.25;
  const c3 = T("c3");
  const pairs: { cx: number; hh: number; da: number; v: number; ss: number; gg: number; sv: string }[] = [
    { cx: P1, hh: 10 * V, da: dA, v: 10, ss: 7.5 * V, gg: g1, sv: "7.5" },
    { cx: P2, hh: 15 * V, da: dB, v: 15, ss: 11.25 * V, gg: g2, sv: "11.25" },
  ];
  return <div style={{ position: "absolute", left: 0, top: SC, width: W, height: 1920 }}>
    <SecCard t={t} at={c1 - 0.25} tag="だから" title="5万円ちがうと" band="#FFC9B8" />
    <Pop t={t} at={dA - 0.1} x={P1} y={505}><Pill bg="#fff" c={INK} fs={38}>夫 10万円の家</Pill></Pop>
    <Pop t={t} at={dB - 0.1} x={P2} y={505}><Pill bg="#fff" c={INK} fs={38}>夫 15万円の家</Pill></Pop>
    {pairs.map(({ cx, hh, da, v, ss, gg, sv }, i) => {
      const x0 = cx - 85, x1 = cx + 85, kk = ez(t, gg, gg + 0.5, 0, 1);
      return <React.Fragment key={i}>
        {t > da ? <Block3D x={x0} bottom={FLOOR} w={bw} h={hh} p={PG} label="夫" amt={t > da + 0.3 ? `${cnt(t, da + 0.3, 0.5, 0, v)}万` : undefined} fs={34} tf={`translateY(${dropY(t, da)}px) scale(${1 + squash(t, da + 0.3) * 0.6}, ${1 - squash(t, da + 0.3)})`} seed={6 + i} /> : null}
        <Dust t={t} at={da + 0.3} x={x0} y={FLOOR} w={bw} />
        {kk > 0 ? <Block3D x={x1} bottom={FLOOR} w={bw} h={ss * kk} p={PK} label="妻へ" amt={`${kk >= 1 ? sv : (v * 0.75 * kk).toFixed(1)}万`} fs={30} seed={8 + i} /> : null}
        {t > gg - 0.15 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: vis(t, gg - 0.15, diffAt + 0.4) }}>
          <path d={`M ${x0} ${FLOOR - hh - 40} Q ${cx} ${FLOOR - hh - 100} ${x1} ${FLOOR - ss - 40}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ez(t, gg, gg + 0.4, 0, 1)} />
        </svg> : null}
        <Pop t={t} at={gg + 0.2} out={diffAt + 0.4} x={cx} y={FLOOR - hh - 95}><Pill bg={GRN} fs={34}>×¾</Pill></Pop>
      </React.Fragment>;
    })}
    {/* 5万円の差（夫） */}
    {t > c1 + 1.6 ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: vis(t, c1 + 1.6, T("c2")) }}>
      <line x1={P1 - 160} y1={FLOOR - h1} x2={P1 - 160 + (P2 - P1 + 20) * ez(t, c1 + 1.6, c1 + 2.0, 0, 1)} y2={FLOOR - h1} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
    </svg> : null}
    <Pop t={t} at={c1 + 2.0} out={T("c2")} x={P2 - 230} y={FLOOR - h1 - 75}><BigTxt fs={56}>＋5万円</BigTxt></Pop>
    {/* 妻の差 3.75万円 */}
    {t > diffAt ? <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={P1 + 10} y1={FLOOR - s1} x2={P1 + 10 + (P2 + 175 - P1 - 10) * ez(t, diffAt, diffAt + 0.4, 0, 1)} y2={FLOOR - s1} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
      <path d={`M ${P2 + 185} ${FLOOR - s1} L ${P2 + 185} ${FLOOR - s1 - 3.75 * V * ez(t, diffAt + 0.35, diffAt + 0.7, 0, 1)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg> : null}
    <Slam t={t} at={diffAt + 0.55} x={500} y={650} rot={-3}><BigTxt fs={74}>差は 月約{cnt(t, diffAt + 0.55, 0.6, 0, 3.7, 1)}万円</BigTxt></Slam>
    {/* 年間45万円（床の下の帯） */}
    {t > c3 + 0.3 ? <div style={{ position: "absolute", left: 100, width: 740, top: FLOOR + 30, height: 150, borderRadius: 26, background: "#FFE27A", border: `5px solid ${INK}`, boxShadow: "0 8px 0 rgba(46,44,38,0.85)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, paddingLeft: 150, boxSizing: "border-box", transform: `scale(${interpolate(t - c3 - 0.3, [0, 0.1, 0.18, 0.26], [1.5, 0.95, 1.03, 1], clamp)})`, opacity: ez(t, c3 + 0.3, c3 + 0.38, 0, 1) }}>
      <div style={{ ...K, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>年間 約</div>
      <div style={{ ...K, fontSize: 112, color: RED, lineHeight: 1, minWidth: 130, textAlign: "center" }}>{cnt(t, c3 + 0.35, 0.9, 0, 45)}</div>
      <div style={{ ...K, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>万円の差</div>
    </div> : null}
    {/* 小銭がこぼれる */}
    {t > c3 + 0.4 ? Array.from({ length: 9 }, (_, i) => {
      const at = c3 + 0.4 + i * 0.09, q = t - at; if (q < 0) return null;
      const lx = 150 + rnd(i) * 80 + (i % 3) * 22, ly = FLOOR + 120 - Math.floor(i / 3) * 18;
      const y = q < 0.32 ? ly - 300 * (1 - (q / 0.32) ** 2) : ly;
      return <div key={i} style={{ position: "absolute", left: lx - 28, top: y - 28 - (q >= 0.32 ? squash(t, at + 0.32, 0.3) * 20 : 0) }}><Coin s={56} spin={q < 0.32 ? q * 18 : 0} /></div>;
    }) : null}
    <Sparks t={t} at={c3 + 0.4} x={470} y={FLOOR + 105} n={14} r={260} />
  </div>;
};

// ══ D：共働き ══
const Tomo: React.FC<{ t: number }> = ({ t }) => {
  const d1 = T("d1");
  if (t < d1 - 0.5 || t > T("e1") + 0.8) return null;
  const hx = 230, wx = 820, bw = 210, ax = 450, bx = 610, cw = 140;
  const kH = 7 * U, kW = 7 * U;
  const drops = [d1 + 0.9, d1 + 1.15, d1 + 1.4, d1 + 1.65]; // 夫国民・夫厚生・妻国民・妻厚生
  const showAmt = t > T("d7") + 0.15;
  const d10 = T("d10");
  const wk = interpolate(t, [d10 + 0.7, d10 + 1.5, d10 + 2.1, d10 + 2.9], [6, 8, 8, 10], { ...clamp, easing: IO });
  const bVal = Math.max(7.5, 5 + wk / 2), add = Math.max(0, bVal - wk);
  const hBreak = T("d9") + 0.45;
  const d3 = T("d3"), aFly = arc(t, d3 + 0.2, 0.6, hx, FLOOR - kH, ax, FLOOR, 140), aCut = d3 + 1.35;
  const d4 = T("d4"), bF1 = arc(t, d4 + 0.2, 0.6, hx, FLOOR - kH, bx, FLOOR, 160), bF2 = arc(t, d4 + 0.65, 0.6, wx, FLOOR - kW, bx, FLOOR - 5 * U, 160);
  const crown = T("d5") + 0.15;
  const d6 = T("d6"), bMove = arc(t, d6 + 0.25, 0.65, bx, FLOOR, wx, FLOOR - kW, 200), sub = d6 + 1.1, solid = d6 + 1.75;
  const landed = t >= d6 + 0.9;
  const wTop = FLOOR - kW;
  const aDim = t > crown ? 0.45 : 1;
  const dropTf = (at: number) => `translateY(${dropY(t, at)}px) scale(${1 + squash(t, at + 0.3) * 0.6}, ${1 - squash(t, at + 0.3)})`;
  const amt7 = showAmt ? `${cnt(t, T("d7") + 0.15, 0.4, 0, 7)}万円` : undefined;
  return <div style={{ position: "absolute", left: 0, top: SD, width: W, height: 1920 }}>
    <SecCard t={t} at={d1 - 0.25} tag="ケース②" title="共働き" band="#AEE3C2" tagBg={GRN} />
    <Who t={t} at={d1 + 0.45} x={hx} bottom={725} h={250} seq={[["nk_husband_65", 0], ["nk_photo_frame", hBreak]]} from={-1} />
    <Who t={t} at={d1 + 0.6} x={wx} bottom={725} h={250} seq={[["nk_wife_65_work", 0], ["nk_wife_65_surprised", T("d8") + 0.2], ["nk_wife_65_worry", d10 + 0.5]]} from={1} />
    {/* 夫の積み木（d9で割れる） */}
    {t < hBreak ? <>
      {t > drops[0] ? <Block3D x={hx} bottom={FLOOR} w={bw} h={kH} p={PK} label="国民年金" amt={amt7} tf={dropTf(drops[0])} seed={11} /> : null}
      {t > drops[1] ? <Block3D x={hx} bottom={FLOOR - kH} w={bw} h={10 * U} p={PG} label="厚生年金" amt={showAmt ? `${cnt(t, T("d7") + 0.15, 0.5, 0, 10)}万円` : undefined} tf={dropTf(drops[1])} seed={12} /> : null}
    </> : null}
    {t > hBreak - 0.25 && t < hBreak ? <Cracks t={t} at={hBreak - 0.25} x={hx} bottom={FLOOR} w={bw} h={17 * U} /> : null}
    <Shatter t={t} at={hBreak} x={hx} bottom={FLOOR} w={bw} h={17 * U} p={PR} />
    {drops.map((d, i) => <Dust key={i} t={t} at={d + 0.3} x={i < 2 ? hx : wx} y={i % 2 ? FLOOR - 7 * U : FLOOR} w={bw} />)}
    {/* 妻の積み木 */}
    {t > drops[2] ? <Block3D x={wx} bottom={FLOOR} w={bw} h={kW} p={PK} label="国民年金" amt={amt7} tf={dropTf(drops[2])} seed={13} /> : null}
    {t > drops[3] ? <Block3D x={wx} bottom={wTop} w={bw} h={wk * U} p={PG} label="自分の厚生年金" fs={28} amt={showAmt ? `${t > d10 ? Math.round(wk) : cnt(t, T("d7") + 0.15, 0.4, 0, 6)}万円` : undefined}
      tf={dropTf(drops[3])} glow={t > T("d2") + 0.3 && t < d3 ? 0.7 + 0.3 * Math.sin(t * 8) : 0} seed={14} /> : null}
    <Slam t={t} at={T("d2") + 0.4} out={d3 + 0.2} x={wx - 30} y={wTop - 6 * U - 52} rot={-3}><Pill bg={GOLDD} fs={38}>① まず自分の分</Pill></Slam>
    {/* 候補A：夫×¾ */}
    {t > d3 + 0.2 && t < d6 + 1.2 ? (() => {
      const cq = Math.max(0, t - aCut);
      return <>
        <Block3D x={aFly.x} bottom={aFly.y} w={bw + (cw - bw) * aFly.k} h={(t < aCut ? 10 : 7.5) * U} p={PG} label={aFly.k >= 1 ? "夫×¾" : undefined} amt={aFly.k >= 1 && t > aCut + 0.3 ? "7.5万" : undefined} fs={30} o={aDim * vis(t, 0, d6 + 1.2, 0.4)} shadow={aFly.k >= 1} seed={15} />
        {t > aCut && cq < 0.9 ? <Block3D x={ax + cq * 120} bottom={FLOOR - 7.5 * U + cq * cq * 900} w={cw} h={2.5 * U} p={PR} tf={`rotate(${cq * 70}deg)`} o={interpolate(cq, [0.5, 0.9], [1, 0], clamp)} shadow={false} seed={16} /> : null}
      </>;
    })() : null}
    {/* 候補B：半分ずつ */}
    {t > d4 + 0.2 && !landed ? <>
      <Block3D x={t < d6 + 0.25 ? bF1.x : bMove.x} bottom={t < d6 + 0.25 ? bF1.y : bMove.y} w={bw + (cw - bw) * bF1.k} h={5 * U} p={PG} label={bF1.k >= 1 ? "夫½" : undefined} fs={28} shadow={bF1.k >= 1 && t < d6 + 0.25} seed={17} />
      {t > d4 + 0.65 ? <Block3D x={t < d6 + 0.25 ? bF2.x : bMove.x} bottom={t < d6 + 0.25 ? bF2.y : bMove.y - 5 * U} w={bw + (cw - bw) * bF2.k} h={3 * U} p={PG2} label={bF2.k >= 1 ? "妻½" : undefined} fs={26} shadow={false} seed={18} /> : null}
    </> : null}
    <Pop t={t} at={d3 + 0.9} out={d6 + 0.3} x={ax} y={FLOOR + 62}><div style={{ ...K, fontSize: 32, color: INK, textAlign: "center", lineHeight: 1.2, opacity: t > crown ? 0.45 : 1 }}>夫の<br />4分の3</div></Pop>
    <Pop t={t} at={d4 + 1.2} out={d6 + 0.3} x={bx} y={FLOOR + 62}><div style={{ ...K, fontSize: 32, color: INK, textAlign: "center", lineHeight: 1.2 }}>半分ずつ<br />足す</div></Pop>
    {/* 多い方 */}
    {t > crown && t < d6 + 0.25 ? <div style={{ position: "absolute", left: bx - 44, top: FLOOR - 8 * U - DEP - 100 + dropY(t, crown, 200) * 0.6, ...K, fontSize: 84, color: GOLDD, transform: `rotate(${Math.sin(t * 6) * 6}deg)`, WebkitTextStroke: "4px #fff" }}>♛</div> : null}
    <Pop t={t} at={crown + 0.2} out={d6 + 0.3} x={bx} y={FLOOR - 8 * U - DEP - 150}><Pill bg={GRN} fs={36}>多い方</Pill></Pop>
    {t > crown && t < d6 + 0.25 ? <div style={{ position: "absolute", left: ax - cw / 2 - 10, width: bx - ax + cw + 40, top: FLOOR - 7.5 * U, borderTop: `5px dashed ${RED}`, opacity: 0.8 }} /> : null}
    {/* Bが重なってから：点線の枠 → 自分の分を引く → 上乗せが残る */}
    {landed ? <>
      <Block3D x={wx} bottom={wTop} w={bw + 16} h={bVal * U} p={PG} dash shadow={false} o={vis(t, d6 + 0.9, solid + 0.6, 0.4)} />
      {t < solid + 0.6 && t > sub ? <div style={{ position: "absolute", left: wx - bw / 2 - 8, width: bw + 16, top: wTop - 6 * U, height: 6 * U, background: `rgba(232,88,74,${0.35 * ez(t, sub, sub + 0.3, 0, 1)})`, opacity: vis(t, sub, solid + 0.4, 0.4), display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 38, color: RED }}>
        <span style={{ background: "#fff", borderRadius: 10, padding: "0 10px" }}>－自分の分</span></div> : null}
      {add > 0.04 && t > sub + 0.2 ? <Block3D x={wx} bottom={wTop - wk * U} w={bw} h={add * U} p={PA} tf={`scale(${t > T("d8") + 0.2 && t < T("d9") ? 1 + 0.06 * Math.max(0, Math.sin((t - T("d8")) * 9)) : 1})`} o={ez(t, sub + 0.2, solid, 0, 1)} glow={t > solid ? 0.6 : 0} seed={19} /> : null}
    </> : null}
    <Sparks t={t} at={solid} x={wx} y={wTop - 7 * U} n={12} r={150} />
    <Pop t={t} at={solid} out={T("d8") + 0.2} x={wx - 250} y={wTop - 7 * U}><Pill bg={PA.b} fs={38}>上乗せ{showAmt ? ` ${cnt(t, T("d7") + 0.15, 0.4, 0, 2)}万円` : ""}</Pill></Pop>
    {/* 月2万円だけ */}
    <Slam t={t} at={T("d8") + 0.2} out={d10 + 0.2} x={540} y={830} rot={-4}><BigTxt c={PA.b} fs={104}>月2万円<br />だけ</BigTxt></Slam>
    {/* 17万円なくなる vs 2万円 */}
    {t > hBreak + 0.1 ? <div style={{ position: "absolute", left: 100, width: 740, top: FLOOR + 30, height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, opacity: vis(t, hBreak + 0.1, d10 + 0.3) }}>
      <div style={{ background: "#FFE5DF", border: `5px solid ${RED}`, borderRadius: 22, padding: "8px 24px", textAlign: "center", transform: `scale(${popK(t, hBreak + 0.1)})` }}>
        <div style={{ ...K, fontSize: 32, color: RED }}>なくなる</div><div style={{ ...K, fontSize: 64, color: RED, lineHeight: 1, whiteSpace: "nowrap" }}>{cnt(t, hBreak + 0.15, 0.6, 0, 17)}万円</div></div>
      <div style={{ ...K, fontSize: 48, color: SUB, opacity: ez(t, FUERU - 0.2, FUERU, 0, 1) }}>でも</div>
      <div style={{ background: "#DDF3E5", border: `5px solid ${PA.b}`, borderRadius: 22, padding: "8px 24px", textAlign: "center", transform: `scale(${popK(t, FUERU)})`, opacity: t > FUERU ? 1 : 0 }}>
        <div style={{ ...K, fontSize: 32, color: PA.b }}>増える</div><div style={{ ...K, fontSize: 64, color: PA.b, lineHeight: 1, whiteSpace: "nowrap" }}>2万円</div></div>
    </div> : null}
    {/* つまり：自分の厚生年金↑ 上乗せ↓ */}
    {t > d10 + 0.3 ? <div style={{ position: "absolute", left: 345, width: 320, top: 610, display: "flex", flexDirection: "column", gap: 24, alignItems: "center", opacity: ez(t, d10 + 0.3, d10 + 0.6, 0, 1) }}>
      <div style={{ background: "#fff", border: `5px solid ${GOLDD}`, borderRadius: 22, padding: "8px 14px", textAlign: "center", width: 300, boxShadow: "0 7px 0 rgba(200,146,26,0.5)" }}>
        <div style={{ ...K, fontSize: 30, color: INK }}>自分の厚生年金</div>
        <div style={{ ...K, fontSize: 68, color: GOLDD, lineHeight: 1.05, whiteSpace: "nowrap" }}>{Math.round(wk)}万円 <span style={{ fontSize: 54, display: "inline-block", transform: `translateY(${-Math.abs(Math.sin(t * 5)) * 8}px)` }}>↑</span></div>
      </div>
      <div style={{ background: "#fff", border: `5px solid ${PA.b}`, borderRadius: 22, padding: "8px 14px", textAlign: "center", width: 300, boxShadow: "0 7px 0 rgba(31,138,85,0.4)" }}>
        <div style={{ ...K, fontSize: 30, color: INK }}>上乗せ</div>
        <div style={{ ...K, fontSize: 68, color: add < 0.5 ? RED : PA.b, lineHeight: 1.05, whiteSpace: "nowrap" }}>{Math.round(add)}万円 <span style={{ fontSize: 54, color: RED, display: "inline-block", transform: `translateY(${Math.abs(Math.sin(t * 5)) * 8}px)` }}>↓</span></div>
      </div>
    </div> : null}
    <Slam t={t} at={d10 + 3.0} x={470} y={FLOOR + 100} rot={-2}><Pill bg={RED} fs={44}>上乗せは 少なくなる</Pill></Slam>
  </div>;
};

// ══ E：ねんきん定期便で確認 ══
const Check: React.FC<{ t: number }> = ({ t }) => {
  const e1 = T("e1"), e2 = T("e2");
  if (t < e1 - 0.5) return null;
  const fk = ez(t, e1 + 0.2, e1 + 0.8, 0, 1, Easing.out(Easing.back(1.4)));
  const ring = (at: number, cx: number, cy: number, rx: number, ry: number) => {
    const p = ez(t, at, at + 0.45, 0, 1); if (p <= 0) return null;
    return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={RED} strokeWidth={11} pathLength={1} strokeDasharray="1.08 1" strokeDashoffset={1.08 - 1.08 * p} transform={`rotate(-6 ${cx} ${cy})`} strokeLinecap="round" />
    </svg>;
  };
  const line = (at: number, x0: number, y0: number, x1: number, y1: number) => {
    const p = ez(t, at, at + 0.35, 0, 1); if (p <= 0) return null;
    return <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={RED} strokeWidth={7} strokeLinecap="round" /></svg>;
  };
  const chk = (at: number, x: number, label: string) => {
    const k = popK(t, at); if (k <= 0) return null;
    const ck = ez(t, at + 0.25, at + 0.55, 0, 1);
    return <div style={{ position: "absolute", left: x, top: 1220, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, display: "flex", alignItems: "center", gap: 12, background: "#fff", border: `5px solid ${INK}`, borderRadius: 999, padding: "6px 22px 6px 10px", boxShadow: "0 7px 0 rgba(46,44,38,0.85)", whiteSpace: "nowrap" }}>
      <svg width={54} height={54}><circle cx={27} cy={27} r={24} fill={GRN} /><path d="M 14 28 L 24 38 L 41 18" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ck} /></svg>
      <span style={{ ...K, fontSize: 36, color: INK }}>{label}</span></div>;
  };
  return <div style={{ position: "absolute", left: 0, top: SE, width: W, height: 1920 }}>
    <SecCard t={t} at={e1 - 0.25} tag="最後に" title="ねんきん定期便で確認" band="#BFDDF7" tagBg="#2F7BD9" />
    {fk > 0 ? <div style={{ position: "absolute", left: 130, top: 500, width: 820, perspective: 1400 }}>
      <div style={{ transform: `rotateX(${(1 - fk) * 70}deg) translateY(${Math.sin(t * 2) * 4}px)`, transformOrigin: "50% 100%", opacity: Math.min(1, Math.max(0, fk) * 2) }}>
        <Pic n="nk_teikibin" w={820} style={{ filter: "drop-shadow(0 16px 14px rgba(90,70,20,0.2))" }} /></div>
    </div> : null}
    {ring(e2 + 0.3, 294, 782, 175, 95)}
    {ring(e2 + 0.9, 796, 818, 170, 100)}
    {line(e2 + 0.7, 294, 880, 270, 1180)}
    {line(e2 + 1.3, 760, 920, 665, 1180)}
    {chk(e2 + 1.0, 270, "夫の厚生年金")}
    {chk(e2 + 1.6, 665, "自分の厚生年金")}
    <Who t={t} at={e2 + 2.0} x={880} bottom={1130} h={290} seq={[["nk_wife_65_relief", 0]]} from={1} />
  </div>;
};

const World: React.FC = () => {
  const t = useT();
  const c = camAt(t);
  const sh = shakeAt(t);
  const drift = Math.sin(t * 0.7) * 4;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, transformOrigin: "0 0", transform: `translate(${c.fx}px, ${c.fy}px) scale(${c.z * (1 + 0.006 * Math.sin(t * 0.5))}) translate(${-c.fx + sh}px, ${-c.fy - c.y + drift + sh * 0.4}px)` }}>
    <Link t={t} at={T("b1") - 0.45} y0={SA} />
    <Link t={t} at={T("c1") - 0.4} y0={SB} />
    <Link t={t} at={T("d1") - 0.45} y0={SC} />
    <Link t={t} at={T("e1") - 0.45} y0={SD} />
    {t < T("b1") + 0.6 ? <Opening t={t} /> : null}
    <Sengyo t={t} />
    <Diff5 t={t} />
    <Tomo t={t} />
    <Check t={t} />
  </div>;
};

const Note: React.FC<{ t: number; at: number; out: number; children: React.ReactNode }> = ({ t, at, out, children }) => {
  const o = interpolate(t, [at, at + 0.3, out - 0.3, out], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, width: 920, top: 262, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ background: "rgba(255,255,255,0.95)", border: `3px solid ${INK}`, borderRadius: 14, padding: "4px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 31, color: INK, whiteSpace: "nowrap" }}>{children}</div>
  </div>;
};
const Notes: React.FC = () => {
  const t = useT();
  return <>
    <Note t={t} at={T("b1") + 0.6} out={T("b5")}>※夫婦とも65歳以上・国民年金は満額（約7万円）で計算</Note>
    <Note t={t} at={T("b5")} out={T("c1")}>※夫の加入25年以上・妻が夫に生計を維持されていた場合</Note>
    <Note t={t} at={T("c1") + 0.3} out={T("d1")}>※夫の厚生年金＝定期便の老齢厚生年金（加給年金は除く）</Note>
    <Note t={t} at={T("d7")} out={T("e1")}>※金額は例です</Note>
    <Note t={t} at={T("e2")} out={NT_END}>※50歳未満の定期便は、これまでの加入実績の額</Note>
  </>;
};
const Flash: React.FC = () => {
  const t = useT();
  const o = FLASHES.reduce((a, at) => { const q = t - at; return q < 0 || q > 0.3 ? a : Math.max(a, interpolate(q, [0, 0.05, 0.3], [0, 0.55, 0], clamp)); }, 0);
  return o > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFF8E0", opacity: o }} /> : null;
};
const CapBox: React.FC = () => { const t = useT(); const o = interpolate(t, [T("o1") - 0.2, T("o1")], [0, 1], clamp); return o > 0 ? <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)", opacity: o }} /> : null; };

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const b1 = T("b1"), c1 = T("c1"), d1 = T("d1"), e1 = T("e1"), e2 = T("e2");
  const c = [
    sf("u02s", 1.06, 0.12), sf("u02s", 2.3, 0.14), sf("u05s", T("o1") + 0.4, 0.12), sf("u03s", T("o2") + 0.1, 0.16), sf("u03s", T("o3") + 1.05, 0.15),
    sf("u05s", b1 - 0.35, 0.12), sf("u02s", b1 + 1.3, 0.12), sf("u02s", b1 + 1.6, 0.12), sf("u02s", b1 + 1.9, 0.12), sf("u02s", T("b2") + 0.45, 0.12),
    sf("u03s", ZENBU + 0.05, 0.16), sf("u03s", FOUR + 0.05, 0.15), sf("u05s", B5LIFT(), 0.13), sf("u04", THREE + 0.05, 0.2),
    sf("u05s", c1 - 0.3, 0.12), sf("u02s", c1 + 0.85, 0.12), sf("u02s", c1 + 1.25, 0.12), sf("u02s", T("c2") + 1.8, 0.13), sf("u04", T("c3") + 0.4, 0.2),
    sf("u05s", d1 - 0.35, 0.12), sf("u02s", d1 + 1.2, 0.11), sf("u02s", d1 + 1.7, 0.11), sf("u05s", T("d3") + 0.2, 0.11), sf("u05s", T("d4") + 0.2, 0.11), sf("u02s", T("d5") + 0.15, 0.12),
    sf("u05s", T("d6") + 0.25, 0.12), sf("u04", T("d8") + 0.2, 0.2), sf("u03s", T("d9") + 0.45, 0.15),
    sf("u05s", e1 - 0.35, 0.12), sf("u02s", e2 + 1.0, 0.12), sf("u02s", e2 + 1.6, 0.12),
  ];
  return [{ file: "user/u11", at: 0, volume: 0.15 }, ...c.filter((x) => x.at >= 30)];
};

export const NenkinTsumaReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("nenkin-tsuma-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <World />
    <Flash />
    <Notes />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)" }}><TypeCap subs={SUBS} end={NT_END} top={1372} /></div>
  </AbsoluteFill>
);
