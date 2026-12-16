import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { F, K } from "../components/zukaiKit";
import { SfxTrack } from "../components/sfx";
import { clamp, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 父が亡くなった時、母がすでに認知症だったら — トライアル版（上下2画面でA家とB家を同時に比べる）
//  設計書：assets/moshi/souzoku_blueprint.md ／ 台本：assets/moshi/script_souzoku_ninchisho.md
//  作り：こどもNISA v2 と同じ（章の切り替え・写真カード・付箋の見出し・強調は暗く＋ズーム）
//  主役：父の財産の2つの箱（実家・預金）と「いつ考えたか」の時間の帯（A家＝亡くなった後／B家＝元気なうち）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, GOLD = "#F0BC3E", GOLDD = "#C8921A", DEP = "#4F9BDB", PINK = "#E8789A", CREAM = "#FFFDF6";
const tt = (f: number) => f / 30;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

// ── 台本（字幕）── [キー, 字幕（*緑* !赤! |改行）]
const LINES: [string, string][] = [
  ["s01", "もしも、父が亡くなった時、|母がすでに!認知症!だったら"], ["s02", "家族で決めた分け方が、|そのままでは通らない場合があります"],
  ["s03", "A家とB家"], ["s04", "どちらも父は82歳、母は79歳、子どもは2人"], ["s05", "父名義の財産は、実家と預金"], ["s06", "母は、話し合いの内容を|理解するのが難しい状態です"],
  ["s07", "A家は、父が亡くなってから考えました"], ["s08", "子ども2人は「母は実家に住んで、|名義は長男にしよう」と決めます"],
  ["s09", "でも遺言がなければ、遺産の分け方は|!相続人全員の話し合い!で決めるもの"], ["s10", "母を抜いて決めることも、|子どもが勝手に母の代わりに署名することもできません"],
  ["s11", "名義変更も、預金の手続きも、思うように進みません"], ["s12", "母の介護費に父の預金を使いたくても、|すぐには使えないこともあります"],
  ["s13", "進めるには、家庭裁判所に申し立てて、|母に成年後見人などをつけてもらう方法があります"], ["s14", "ただ、家族の希望どおりに分けられるとは限りません"],
  ["s16", "B家は、父が元気なうちに、家族で話し合っていました"], ["s17", "選んだのは*家族信託*"], ["s18", "契約するのは、父と長男なので"], ["s19", "母が認知症でも、父が判断できるうちなら|選べる場合があります"],
  ["s20", "父が生きている間は父のために"], ["s21", "亡くなったあとは、母のために長男が管理する契約です"], ["s22", "だから父が亡くなっても、託した財産は"], ["s23", "遺産分割の話し合いをせずに、|*長男が管理を続けられます*"], ["s24", "母の介護費も、託したお金から払えています"],
  ["s25", "相続は、家族構成や財産の状況によって、|必要な対策が大きく変わります"], ["s26", "正解はご家庭ごとに違いますが、|*親が元気なうちだからこそ*選べる対策もあります"], ["s27", "年末年始は、家族でこういう話ができる、|数少ない機会です"],
];
// 声（public/souzoku-narration.wav：AI音声3本目・長い間を詰めて108.4秒→89.7秒・音量をそろえた）の各行の始まりの秒
const VOICE: Record<string, number> = {
  s01: 0.14, s02: 3.27, s03: 6.62, s04: 7.69, s05: 11.89, s06: 14.27, s07: 17.81, s08: 20.27, s09: 24.46, s10: 29.83, s11: 34.11, s12: 37.68, s13: 42.03, s14: 47.44,
  s16: 50.46, s17: 53.7, s18: 55.46, s19: 57.59, s20: 61.5, s21: 63.44, s22: 66.78, s23: 69.29, s24: 72.9, s25: 75.52, s26: 80.63, s27: 85.33,
};
const VOICE_END = 89.15;
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
const SUBS: [number, string][] = [];
LINES.forEach(([k, s], i) => { TM[k] = VOICE[k]; SUBS.push([VOICE[k], s]); const nx = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] : VOICE_END + 0.2; TE[k] = nx - 0.2; });
const END = VOICE_END + 1.6;
const T = (k: string) => TM[k];
const TEND = (k: string) => TE[k];
// ── 動きの部品 ──
const spr = (f: number, at: number, damping = 11, stiffness = 140) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness, mass: 0.9 } });
const fadeIn = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [0, 1], clamp);
const fadeOut = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const live = (t: number, a: number, b?: number) => t >= a && (b === undefined || t < b + 0.45);

const Pop: React.FC<{ at: number; children: React.ReactNode; out?: number; from?: number; origin?: string; rot?: number }> = ({ at, children, out, from = 0.4, origin = "50% 50%", rot = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at);
  const o = Math.min(1, s * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1);
  return <div style={{ transform: `scale(${from + (1 - from) * s}) rotate(${(1 - s) * rot}deg)`, transformOrigin: origin, opacity: o }}>{children}</div>;
};
// 手前に倒れてくるカード（3D）
const FlipIn: React.FC<{ at: number; children: React.ReactNode; out?: number }> = ({ at, children, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 13, 120);
  return <div style={{ perspective: 900 }}><div style={{ transform: `rotateX(${(1 - s) * -75}deg) translateY(${(1 - s) * -30}px)`, transformOrigin: "50% 0%", opacity: Math.min(1, s * 2.5) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>{children}</div></div>;
};
// 1字ずつ下からせり上がる文字
const Rise: React.FC<{ at: number; text: string; style: React.CSSProperties; step?: number }> = ({ at, text, style, step = 0.035 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <span style={{ display: "inline-block", whiteSpace: "nowrap", ...style }}>{[...text].map((ch, i) => {
    const s = spr(f, at + i * step, 12, 170);
    return <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}><span style={{ display: "inline-block", transform: `translateY(${(1 - s) * 110}%)`, opacity: Math.min(1, s * 3) }}>{ch === " " ? " " : ch}</span></span>;
  })}</span>;
};
// メーターのように回る数字
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string; unitFs?: number }> = ({ value, fs, color, unit = "万円", unitFs }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  let place = [...s].filter((d) => d !== ",").length - 1;
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1 }}>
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
      <span style={{ fontSize: unitFs ?? fs * 0.5, marginLeft: 6, marginBottom: fs * 0.08 }}>{unit}</span>
    </span>
  );
};
const Coin: React.FC<{ s?: number; spin?: number }> = ({ s = 70, spin = 0 }) => {
  const sx = Math.cos(spin);
  const face = sx >= 0;
  return <div style={{ width: s, height: s, transform: `scaleX(${Math.max(0.12, Math.abs(sx))})`, borderRadius: "50%", background: face ? `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, ${GOLDD})` : `radial-gradient(circle at 60% 40%, #F7D77A, ${GOLDD})`, border: `${Math.max(3, s * 0.06)}px solid #8A5E0B`, boxShadow: `inset 0 -${s * 0.06}px 0 rgba(0,0,0,0.18), 0 ${s * 0.08}px ${s * 0.12}px rgba(120,80,0,0.25)`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: "#7A520A", boxSizing: "border-box" }}>{face ? "¥" : ""}</div>;
};
const Burst: React.FC<{ at: number; x: number; y: number; c?: string; n?: number; r?: number; seed?: number }> = ({ at, x, y, c = GOLD, n = 12, r = 90, seed = 1 }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0 || d > 0.7) return null;
  const p = Easing.out(Easing.cubic)(d / 0.7);
  return <>{Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(i + seed) * 0.4;
    const rr = r * (0.6 + rnd(i * 3 + seed) * 0.6) * p;
    const s = (1 - p) * (8 + rnd(i * 7 + seed) * 8);
    return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * rr - s / 2, top: y + Math.sin(a) * rr - s / 2, width: s, height: s, borderRadius: i % 3 === 0 ? 2 : "50%", background: i % 2 ? c : "#fff", transform: `rotate(${a}rad)`, boxShadow: `0 0 8px ${c}` }} />;
  })}
    <div style={{ position: "absolute", left: x - r * p, top: y - r * p, width: r * 2 * p, height: r * 2 * p, borderRadius: "50%", border: `${Math.max(1, 6 * (1 - p))}px solid ${c}`, opacity: 1 - p }} />
  </>;
};
const CoinArc: React.FC<{ at: number; x0: number; y0: number; x1: number; y1: number; h?: number; dur?: number; s?: number; label?: string; seed?: number; lc?: string }> = ({ at, x0, y0, x1, y1, h = 200, dur = 0.6, s = 56, label, seed = 1, lc = GOLDD }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0) return null;
  const p = Math.min(1, d / dur);
  const e = Easing.inOut(Easing.quad)(p);
  const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * h;
  const landed = d >= dur;
  const after = d - dur;
  if (after > 1.1) return null;
  return <>
    {!landed ? <>
      {[1, 2, 3, 4].map((k) => { const pe = Math.max(0, e - k * 0.04); const tx = x0 + (x1 - x0) * pe, ty = y0 + (y1 - y0) * pe - Math.sin(Math.PI * pe) * h; return <div key={k} style={{ position: "absolute", left: tx - 5, top: ty - 5, width: 10, height: 10, borderRadius: "50%", background: GOLD, opacity: 0.5 - k * 0.1, boxShadow: `0 0 10px ${GOLD}` }} />; })}
      <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 }}><Coin s={s} spin={d * 14} /></div>
    </> : <div style={{ position: "absolute", left: x1 - s / 2, top: y1 - s / 2 + Math.sin(Math.min(1, after / 0.25) * Math.PI) * -14, opacity: fadeOut(f, at + dur + 0.25, 6) }}><Coin s={s} spin={0} /></div>}
    <Burst at={at + dur} x={x1} y={y1} seed={seed} />
    {label && landed ? <div style={{ position: "absolute", left: x1 - 100, top: y1 - 74 - after * 60, width: 200, textAlign: "center", opacity: Math.min(1, (1.1 - after) * 2), ...K, fontSize: 34, color: lc, textShadow: "0 3px 0 #fff, 2px 0 0 #fff, -2px 0 0 #fff", whiteSpace: "nowrap" }}>{label}</div> : null}
  </>;
};
// 付箋の見出し
const Sticky: React.FC<{ at: number; c: string; children: React.ReactNode; size?: number; out?: number }> = ({ at, c, children, size = 46, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at, 10, 160);
  return <div style={{ transform: `translateY(${(1 - s) * -120}px) rotate(${-3 + (1 - s) * -12}deg) scale(${0.7 + 0.3 * s})`, transformOrigin: "20% 0%", opacity: Math.min(1, s * 3) * (out !== undefined ? fadeOut(f, out, 8) : 1) }}>
    <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 28px 8px", boxShadow: `3px ${6 + (1 - s) * 20}px ${12 + (1 - s) * 20}px rgba(90,70,20,0.22)`, ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
      {children}
    </div>
  </div>;
};
// テープで留めた写真カード（落ちてきて、ふわっと揺れる）
// きらっと横切る光（2秒に1回くらい・0.5秒で通り抜ける）
const Shine: React.FC<{ period?: number; off?: number; w?: number; op?: number }> = ({ period = 2.2, off = 0, w = 90, op = 0.7 }) => {
  const f = useCurrentFrame();
  const ph = (((f / 30 + off) % period) + period) % period;
  if (ph > 0.55) return null;
  const x = interpolate(ph, [0, 0.55], [-30, 130]);
  return <div style={{ position: "absolute", top: "-20%", bottom: "-20%", left: `${x}%`, width: w, background: `linear-gradient(90deg, transparent, rgba(255,255,255,${op}), transparent)`, transform: "skewX(-20deg)", pointerEvents: "none" }} />;
};
const March: React.FC<{ c: string; r?: number; w?: number }> = ({ c, r = 22, w = 5 }) => {
  const f = useCurrentFrame();
  return <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}><rect x={w / 2} y={w / 2} width="calc(100% - 5px)" height="calc(100% - 5px)" rx={r} fill="none" stroke={c} strokeWidth={w} strokeDasharray="14 10" strokeDashoffset={-f * 2.4} /></svg>;
};
const Photo: React.FC<{ n: string; s: number; at: number; out?: number; rot?: number; cap?: string; capC?: string; k?: number }> = ({ n, s, at, out, rot = -3, cap, capC = INK, k = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const p = spr(f, at, 12, 120);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  const sway = 0;
  return <div style={{ opacity: Math.min(1, p * 2.5) * o, transform: `translateY(${(1 - p) * -70}px) rotate(${rot + (1 - p) * rot * 3 + sway}deg) scale(${0.85 + 0.15 * p})`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "relative", background: "#fff", padding: `16px 16px ${cap ? 12 : 16}px`, boxShadow: `0 ${18 + (1 - p) * 20}px ${34 + (1 - p) * 20}px rgba(90,70,20,0.20), 0 3px 0 rgba(90,70,20,0.08)`, borderRadius: 6 }}>
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, marginLeft: -60, background: "rgba(255,229,138,0.85)", transform: `rotate(${-rot * 1.5 + 2}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,0.06)" }} />
      <div style={{ position: "relative", width: s, height: s, background: "linear-gradient(180deg, #FFF8E8, #F6EBD0)", borderRadius: 2, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}><GenSlot name={n} size={s * 0.96} /><Shine off={k * 0.5 + at} w={s * 0.22} period={1.5} /></div>
      {cap ? <div style={{ ...K, fontSize: 32, color: capC, textAlign: "center", marginTop: 10, whiteSpace: "nowrap" }}>{cap}</div> : null}
    </div>
  </div>;
};
const Card: React.FC<{ children: React.ReactNode; w?: number; c?: string; pad?: string; bw?: number; dash?: boolean }> = ({ children, w, c = INK, pad = "14px 24px", bw = 4, dash }) => (
  <div style={{ width: w, background: "#fff", border: `${bw}px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 22, padding: pad, boxSizing: "border-box", boxShadow: "0 16px 34px rgba(90,70,20,0.14), 0 4px 0 rgba(90,70,20,0.08)" }}>{children}</div>
);
const Block: React.FC<{ w: number; h: number; c: string; children?: React.ReactNode; fs?: number; ink?: string; shine?: number }> = ({ w, h, c, children, fs = 40, ink = "#fff", shine = 0 }) => (
  <div style={{ position: "relative", width: w, height: Math.max(0, h), borderRadius: 18, background: `linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink, whiteSpace: "nowrap", overflow: "hidden", boxShadow: "0 14px 28px rgba(90,70,20,0.18)" }}>
    {children}
    <div style={{ position: "absolute", top: -20, bottom: -20, width: 60, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)" }} />
  </div>
);
// 枠が線で描かれてから、中身が入る
const DrawIn: React.FC<{ at: number; w: number; h: number; c: string; children: React.ReactNode; r?: number; out?: number }> = ({ at, w, h, c, children, r = 18, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.4)) return null;
  const p = grow(f, at, 8);
  const s = spr(f, at + 0.22, 12, 170);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  return <div style={{ position: "relative", width: w, height: h, opacity: o }}>
    <svg width={w + 8} height={h + 8} style={{ position: "absolute", left: -4, top: -4, overflow: "visible" }}><rect x={4} y={4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={4} pathLength={1} style={{ strokeDasharray: `${p} 1` }} opacity={1 - Math.min(1, s)} /></svg>
    <div style={{ opacity: Math.min(1, s * 2), transform: `scale(${0.92 + 0.08 * s})` }}>{children}</div>
  </div>;
};
// 線で描くアイコン
type IconK = "car" | "bag" | "school" | "lock" | "gift" | "plane" | "pen";
const Icon: React.FC<{ k: IconK; s?: number; c?: string; at: number }> = ({ k, s = 120, c = INK, at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 14);
  const paths: Record<IconK, string[]> = {
    car: ["M6 80 L6 64 Q6 56 16 54 L32 52 L44 36 Q48 31 56 31 L80 31 Q88 31 92 37 L104 52 Q114 54 114 64 L114 80 L100 80 M76 80 L48 80 M24 80 L6 80", "M24 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M76 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M48 52 L56 40 L86 40 L96 52 Z"],
    bag: ["M25 40 L95 40 L105 108 L15 108 Z", "M42 40 Q42 14 60 14 Q78 14 78 40"],
    school: ["M15 108 L15 52 L60 22 L105 52 L105 108 Z", "M48 108 L48 78 L72 78 L72 108", "M60 22 L60 6 L80 12 L60 16"],
    lock: ["M32 55 L32 38 Q32 14 60 14 Q88 14 88 38 L88 55", "M22 55 L98 55 L98 108 L22 108 Z", "M60 75 L60 90"],
    gift: ["M18 50 L102 50 L102 70 L18 70 Z", "M26 70 L26 108 L94 108 L94 70", "M60 50 L60 108", "M60 50 Q40 20 30 36 Q26 48 60 50 Q94 48 90 36 Q80 20 60 50"],
    plane: ["M14 74 L100 42 Q116 37 112 50 L30 86 Z", "M64 62 L50 98 L62 96 L84 56", "M30 84 L20 62 L32 62 L44 78"],
    pen: ["M30 96 L84 22 L100 34 L46 108 L26 112 Z", "M76 34 L92 46"],
  };
  return <svg width={s} height={s} viewBox="0 0 120 120" style={{ overflow: "visible" }}>{paths[k].map((d, i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />)}</svg>;
};
const Chip: React.FC<{ c?: string; bg?: string; fs?: number; children: React.ReactNode; dash?: boolean }> = ({ c = INK, bg = "#fff", fs = 32, children, dash }) => (
  <span style={{ display: "inline-block", background: bg, border: `4px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 14, padding: "4px 16px", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", boxShadow: "0 8px 18px rgba(90,70,20,0.12)", lineHeight: 1.25, textAlign: "center" }}>{children}</span>
);
// 吹き出し
const Bubble: React.FC<{ children: React.ReactNode; c?: string; tail?: "l" | "r" | "b" }> = ({ children, c = INK, tail = "b" }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#fff", border: `4px solid ${c}`, borderRadius: 26, padding: "10px 24px", ...K, fontSize: 38, color: c, whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(90,70,20,0.14)" }}>
    {children}
    <div style={{ position: "absolute", width: 26, height: 26, background: "#fff", borderRight: `4px solid ${c}`, borderBottom: `4px solid ${c}`, transform: "rotate(45deg)", ...(tail === "b" ? { left: "50%", bottom: -16, marginLeft: -13 } : tail === "l" ? { left: 30, bottom: -16 } : { right: 30, bottom: -16 }) }} />
  </div>
);
// 矢印を線で描く
const Arrow: React.FC<{ at: number; d: string; c?: string; w?: number }> = ({ at, d, c = INK, w = 7 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 12);
  return <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><marker id={`ah${c.replace("#", "")}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={c} /></marker></defs>
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} markerEnd={p > 0.97 ? `url(#ah${c.replace("#", "")})` : undefined} />
  </svg>;
};
// 注意書き（30px以上・背景つき）
const Note: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = SUB }) => (
  <div style={{ display: "inline-block", background: CREAM, border: `3px solid ${c}`, borderRadius: 14, padding: "6px 18px", ...K, fontSize: 30, color: INK, lineHeight: 1.4, boxShadow: "0 8px 18px rgba(90,70,20,0.10)" }}>{children}</div>
);

// 字幕：1字ずつ光って定着 → 次の行の直前にぼけて消える
const splitAt = (plain: string) => {
  if (plain.length <= 17) return -1;
  const ci = [...plain].map((c, i) => (c === "、" ? i + 1 : -1)).filter((i) => i > 5 && i < plain.length - 3);
  if (ci.length) return ci.reduce((a, b) => (Math.abs(b - plain.length / 2) < Math.abs(a - plain.length / 2) ? b : a));
  const P = "はをにでがのてらもや";
  let best = -1, bd = 99;
  for (let i = 4; i < plain.length - 3; i++) { if (!P.includes(plain[i - 1])) continue; const d = Math.abs(i - plain.length / 2); if (d < bd) { bd = d; best = i; } }
  return best;
};
const TypeCap: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  SUBS.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > END || t < TEND("s02") + 0.1) return null;
  const [st, raw] = SUBS[i];
  const nx = i + 1 < SUBS.length ? SUBS[i + 1][0] : END + 1;
  const out = interpolate(t, [nx - 0.14, nx], [0, 1], clamp);
  const chars: { ch: string; m: string }[] = [];
  let m = "";
  let mbr = -1;
  for (const ch of raw) { if (ch === "|") { mbr = chars.length; continue; } if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m }); }
  const br = mbr >= 0 ? mbr : splitAt(chars.map((c) => c.ch).join(""));
  const lines = br < 0 ? [chars] : [chars.slice(0, br), chars.slice(br)];
  const longest = Math.max(...lines.map((l) => l.reduce((a, c) => a + (c.m ? 1.1 : 1), 0)));
  const fs = Math.min(48, Math.floor(840 / Math.max(1, longest)));
  let idx = 0;
  return <div style={{ position: "absolute", left: 100, right: 100, top: 1340, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const d = t - (st + (idx++) * 0.035);
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: fs, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? Math.round(fs * 1.1) : fs, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)` }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};

// ── この動画だけの部品 ──
type IcoK = "house" | "book" | "care" | "court";
const Ico: React.FC<{ k: IcoK; s?: number; c?: string; at: number }> = ({ k, s = 90, c = INK, at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 14);
  const paths: Record<IcoK, string[]> = {
    house: ["M14 56 L60 18 L106 56", "M26 48 L26 104 L94 104 L94 48", "M50 104 L50 74 L70 74 L70 104"],
    book: ["M24 14 L92 14 L92 106 L24 106 Z", "M36 14 L36 106", "M48 40 L80 40 M48 56 L80 56 M48 72 L70 72"],
    care: ["M60 100 C24 74 14 52 26 36 C38 22 54 28 60 40 C66 28 82 22 94 36 C106 52 96 74 60 100 Z", "M48 58 L72 58 M60 46 L60 70"],
    court: ["M14 40 L60 14 L106 40 Z", "M26 46 L26 92 M48 46 L48 92 M72 46 L72 92 M94 46 L94 92", "M14 100 L106 100"],
  };
  return <svg width={s} height={s} viewBox="0 0 120 120" style={{ overflow: "visible" }}>{paths[k].map((d, i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />)}</svg>;
};
// 父の財産の箱（実家・預金）
const Asset: React.FC<{ k: "house" | "book"; label: string; at: number; w?: number; lockAt?: number; sub?: string; c?: string }> = ({ k, label, at, w = 380, lockAt, sub, c = GOLD }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  return <DrawIn at={at} w={w} h={130} c={GOLDD}>
    <div style={{ position: "relative", width: w, height: 130, borderRadius: 18, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 16, padding: "0 22px", boxShadow: "0 14px 28px rgba(90,70,20,0.18)", filter: lockAt !== undefined && t >= lockAt ? `saturate(${1 - 0.7 * grow(f, lockAt, 10)})` : undefined }}>
      <Ico k={k} s={84} c={INK} at={at + 0.2} />
      <div><div style={{ ...K, fontSize: 46, color: INK, lineHeight: 1.05 }}>{label}</div>{sub ? <div style={{ ...K, fontSize: 26, color: SUB }}>{sub}</div> : null}</div>
      {lockAt === undefined || t < lockAt ? <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 14 }}><Shine off={at * 3} w={70} op={0.8} period={1.8} /></div> : null}
      {lockAt !== undefined && t >= lockAt ? <div style={{ position: "absolute", right: 16, top: 18, transform: `translateY(${(1 - spr(f, lockAt, 10, 180)) * -60}px)`, opacity: Math.min(1, spr(f, lockAt) * 2) }}><Icon k="lock" s={86} c={RED} at={lockAt} /></div> : null}
    </div>
  </DrawIn>;
};
// 「いつ考えたか」の時間の帯
const Cross: React.FC<{ x: number; y: number; s: number; at: number; c?: string }> = ({ x, y, s, at, c = RED }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p1 = grow(f, at, 5), p2 = grow(f, at + 0.15, 5);
  return <svg width={s} height={s} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, overflow: "visible" }}>
    <line x1={s * 0.1} y1={s * 0.1} x2={s * 0.1 + s * 0.8 * p1} y2={s * 0.1 + s * 0.8 * p1} stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
    <line x1={s * 0.9} y1={s * 0.1} x2={s * 0.9 - s * 0.8 * p2} y2={s * 0.1 + s * 0.8 * p2} stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
  </svg>;
};
const punch = (f: number, at: number, amp = 0.12) => { const d = f - F(at); if (d < 0) return 1; return interpolate(d, [0, 3, 7, 12], [1, 1 + amp, 1 - amp * 0.35, 1], clamp); };

// ── 表紙（いつもの黄色いノート）：0.1秒で写真・0.5秒で父の財産の箱 → 家族の決めごと → 線で消える＋カギ ──
// ════════ トライアル：上下2画面 ════════
// 上＝A家（亡くなってから考えた）／下＝B家（元気なうちに話し合った）。最初から最後まで2つの家を並べ続ける。
// 寄る・揺れる・往復する丸は使わない。動きは声に合わせて1回ずつ出るものだけ（＋写真の上をきらっと横切る光）。
const PX = 90, PW = 900, PH = 548;
const PY = { A: 138, B: 708 };
const RX = 390; // 右側（箱・出来事）の左端（パネル内）
const SUBTITLE = { A: "亡くなってから考えた", B: "元気なうちに話し合った" };

// パネル内で使う小さな財産の箱
const Mini: React.FC<{ k: IcoK; label: string; at: number; sub: string; sub2?: string; sub2At?: number; lockAt?: number; okAt?: number; c?: string }> = ({ k, label, at, sub, sub2, sub2At, lockAt, okAt, c = GOLD }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at) return null;
  const p = spr(f, at, 11, 160);
  const locked = lockAt !== undefined && t >= lockAt;
  const ok = okAt !== undefined && t >= okAt;
  const s2 = sub2 && sub2At !== undefined && t >= sub2At;
  return <div style={{ position: "relative", width: 235, height: 100, borderRadius: 16, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", boxShadow: "0 10px 20px rgba(90,70,20,0.16)", transform: `scale(${(0.6 + 0.4 * p) * (locked ? punch(f, lockAt!, 0.1) : 1) * (ok ? punch(f, okAt!, 0.12) : 1)})`, opacity: Math.min(1, p * 2), filter: locked ? `saturate(${1 - 0.75 * grow(f, lockAt!, 10)})` : undefined, overflow: "hidden" }}>
    <Ico k={k} s={62} c={INK} at={at + 0.1} />
    <div><div style={{ ...K, fontSize: 38, color: INK, lineHeight: 1.05 }}>{label}</div><div style={{ ...K, fontSize: 24, color: s2 ? GRN : SUB, whiteSpace: "nowrap" }}>{s2 ? sub2 : sub}</div></div>
    {locked ? <div style={{ position: "absolute", right: 4, top: 4, transform: `translateY(${(1 - spr(f, lockAt!, 10, 180)) * -50}px)` }}><Icon k="lock" s={52} c={RED} at={lockAt!} /></div> : null}
    {ok ? <div style={{ position: "absolute", right: 6, top: 6, width: 44, height: 44, borderRadius: "50%", background: GRN, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: "#fff", transform: `scale(${spr(f, okAt!, 9, 200)})` }}>✓</div> : null}
  </div>;
};
// パネルの中に、ある時間だけ出すもの
const In: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; children: React.ReactNode; flip?: boolean }> = ({ a, b, x, y, w, children, flip }) => {
  const t = tt(useCurrentFrame());
  if (t < a || (b !== undefined && t > b + 0.4)) return null;
  return <Abs x={x} y={y} style={{ width: w }}>{flip ? <FlipIn at={a} out={b}>{children}</FlipIn> : <Pop at={a} out={b}>{children}</Pop>}</Abs>;
};
const PNote: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => (
  <In a={a} b={b} x={20} y={372} w={PW - 40}><div style={{ textAlign: "center" }}><Note>{children}</Note></div></In>
);
const Big: React.FC<{ c: string; children: React.ReactNode; fs?: number; solid?: boolean }> = ({ c, children, fs = 40, solid }) => (
  <div style={{ display: "inline-block", background: solid ? c : "#fff", color: solid ? "#fff" : c, border: `4px solid ${solid ? INK : c}`, borderRadius: 16, padding: "6px 20px", ...K, fontSize: fs, lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: "0 10px 20px rgba(90,70,20,0.14)" }}>{children}</div>
);
// 写真（パネル左）を時間で切り替える
const Pic: React.FC<{ n: string; a: number; b?: number; k?: number }> = ({ n, a, b, k = 0 }) => (
  <Abs x={20} y={26}><Photo n={n} s={320} at={a} out={b} rot={k % 2 ? 2 : -2} k={k} /></Abs>
);

const Panel: React.FC<{ id: "A" | "B"; dimFrom?: number; dimTo?: number; children: React.ReactNode; glowAt?: number }> = ({ id, dimFrom, dimTo, children, glowAt }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  const c = id === "A" ? RED : GRN;
  const enter = spr(f, T("s03") + (id === "A" ? 0.0 : 0.15), 13, 150);
  const dim = dimFrom !== undefined && dimTo !== undefined ? Math.min(grow(f, dimFrom, 10), 1 - grow(f, dimTo, 10)) : 0;
  const glow = glowAt !== undefined && t >= glowAt ? grow(f, glowAt, 10) : 0;
  return <div style={{ position: "absolute", left: PX, top: PY[id], width: PW, height: PH, transform: `translateX(${(1 - enter) * (id === "A" ? -1100 : 1100)}px)` }}>
    <div style={{ position: "absolute", inset: 0, background: "#FFFEFB", border: `5px solid ${INK}`, borderRadius: 26, boxShadow: glow ? `0 0 0 ${8 * glow}px ${GRN}55, 0 16px 30px rgba(90,70,20,0.16)` : "0 16px 30px rgba(90,70,20,0.16)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 66, background: c, borderBottom: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 22, top: 6, ...K, fontSize: 44, color: "#fff", lineHeight: "54px" }}>{id}家</div>
      <div style={{ position: "absolute", left: 128, top: 13, ...K, fontSize: 32, color: "#fff", opacity: t >= (id === "A" ? T("s07") : T("s16")) ? 1 : 0.0, whiteSpace: "nowrap" }}>{SUBTITLE[id]}</div>
      <div style={{ position: "absolute", left: 0, top: 66, right: 0, bottom: 0 }}>{children}</div>
      {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: `rgba(247,244,238,${0.62 * dim})` }} /> : null}
    </div>
  </div>;
};

// ── A家 ──
const PanelA: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s = (k: string) => T(k);
  return <Panel id="A" dimFrom={s("s16")} dimTo={s("s25")}>
    <Pic n="sk_family_a" a={s("s03")} b={s("s07") - 0.1} />
    <Pic n="sk_a_altar" a={s("s07")} b={s("s08") - 0.1} k={1} />
    <Pic n="sk_a_siblings_decide" a={s("s08")} b={s("s10") - 0.1} k={2} />
    <Pic n="sk_a_sign_stop" a={s("s10")} b={s("s11") - 0.1} k={3} />
    <Pic n="sk_a_bank_stuck" a={s("s11")} b={s("s13") - 0.1} k={4} />
    <Pic n="sk_a_court" a={s("s13")} b={s("s13") + 1.5} k={5} />
    <Pic n="sk_a_guardian" a={s("s13") + 1.6} k={6} />
    {/* 財産の箱 */}
    <Abs x={RX} y={18}><div style={{ display: "flex", gap: 20 }}>
      <Mini k="house" label="実家" at={s("s05") + 0.3} sub="名義：父" lockAt={s("s11") + 0.5} />
      <Mini k="book" label="預金" at={s("s05") + 0.8} sub="名義：父" lockAt={s("s11") + 1.1} />
    </div></Abs>
    {/* 出来事 */}
    <In a={s("s04") + 0.3} b={s("s06") - 0.1} x={RX} y={150}><Big c={INK} fs={34}>父82・母79・子ども2人</Big></In>
    <In a={s("s06") + 0.3} b={s("s07") - 0.1} x={RX} y={150} flip><Big c={RED} fs={32}>母：話し合いの理解が難しい</Big></In>
    <In a={s("s07") + 0.4} b={s("s08") - 0.1} x={RX} y={150}><Big c={RED} fs={34} solid>父が亡くなったあとに考えた</Big></In>
    <In a={s("s08") + 0.6} b={s("s10") - 0.1} x={RX} y={145}><div style={{ background: "#FFE58A", padding: "10px 22px", ...K, fontSize: 34, color: INK, lineHeight: 1.4, boxShadow: "3px 8px 16px rgba(90,70,20,0.2)", transform: "rotate(-2deg)", width: 440 }}>子ども2人で決めた<br />母は実家・名義は長男</div></In>
    <In a={s("s09") + 0.3} b={s("s10") - 0.1} x={RX} y={285}><Big c={RED} fs={28}>遺言なし → 相続人<span style={{ fontSize: 34 }}>全員</span>で話し合い</Big></In>
    {t >= s("s09") + 1.0 && t < s("s10") + 0.3 ? <Abs x={RX + 40} y={360}><div style={{ display: "flex", gap: 26 }}>{[["母", RED], ["長男", INK], ["長女", INK]].map(([l, c], i) => <Pop key={l} at={s("s09") + 1.0 + i * 0.25}><div style={{ width: 96, height: 96, borderRadius: "50%", background: "#fff", border: `5px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 32, color: c }}>{l}</div></Pop>)}</div></Abs> : null}
    <In a={s("s10") + 0.2} b={s("s11") - 0.1} x={RX} y={150}><Big c={INK} fs={34}>母を抜いて決める</Big></In>
    <In a={s("s10") + 1.5} b={s("s11") - 0.1} x={RX} y={255}><Big c={INK} fs={34}>母の代わりに署名</Big></In>
    {t >= s("s10") && t < s("s11") ? <><Cross x={RX + 400} y={182} s={80} at={s("s10") + 0.8} /><Cross x={RX + 400} y={287} s={80} at={s("s10") + 2.1} /></> : null}
    <In a={s("s11") + 1.5} b={s("s12") - 0.1} x={RX} y={160}><Big c={RED} fs={38}>手続きが 進まない</Big></In>
    <In a={s("s12") + 0.2} b={s("s13") - 0.1} x={RX} y={150} flip><div style={{ display: "flex", alignItems: "center", gap: 12 }}><Big c={PINK} fs={34}>母の介護費</Big><span style={{ ...K, fontSize: 28, color: RED, whiteSpace: "nowrap" }}>← すぐには使えない</span></div></In>
    {t >= s("s12") + 0.6 && t < s("s13") ? <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0 }}><line x1={RX + 372} y1={118} x2={RX + 372} y2={118 + 30 * grow(f, s("s12") + 0.6, 8)} stroke={GOLDD} strokeWidth={8} strokeLinecap="round" /><line x1={RX + 342} y1={150} x2={RX + 402} y2={150} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={grow(f, s("s12") + 0.9, 5)} /></svg> : null}
    <PNote a={s("s12") + 1.2} b={s("s13") - 0.1}>※分け方が決まる前でも、一部なら<br />引き出せる制度があります（上限あり）</PNote>
    <In a={s("s13") + 0.4} b={s("s14") - 0.1} x={RX} y={150}><Big c={INK} fs={32}>家庭裁判所に申し立て</Big></In>
    <In a={s("s13") + 1.6} b={s("s14") - 0.1} x={RX} y={250}><Big c={INK} fs={32}>→ 母に成年後見人など</Big></In>
    <PNote a={s("s13") + 2.4} b={s("s14") - 0.1}>※後見人などは家庭裁判所が選びます<br />相続が終わっても、母の財産管理は続きます</PNote>
    <In a={s("s14") + 0.3} b={s("s25") - 0.1} x={RX} y={160} flip><Big c={RED} fs={36}>家族の希望どおりとは<br />限らない</Big></In>
    <In a={s("s25") + 0.2} x={RX} y={160} flip><Big c={RED} fs={40} solid>手続きが 止まる</Big></In>
  </Panel>;
};

// ── B家 ──
const PanelB: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s = (k: string) => T(k);
  return <Panel id="B" dimFrom={s("s07")} dimTo={s("s16")} glowAt={s("s26") + 0.4}>
    <Pic n="sk_family_b" a={s("s03") + 0.15} b={s("s16") - 0.1} />
    <Pic n="sk_b_family_talk" a={s("s16")} b={s("s18") - 0.1} k={1} />
    <Pic n="sk_b_contract" a={s("s18")} b={s("s22") - 0.1} k={2} />
    <Pic n="sk_b_son_mom" a={s("s22")} k={3} />
    <Abs x={RX} y={18}><div style={{ display: "flex", gap: 20 }}>
      <Mini k="house" label="実家" at={s("s05") + 0.45} sub="名義：父" sub2="長男が管理" sub2At={s("s23") + 0.3} okAt={s("s23") + 0.3} />
      <Mini k="book" label="預金" at={s("s05") + 0.95} sub="名義：父" sub2="長男が管理" sub2At={s("s23") + 0.7} okAt={s("s23") + 0.7} />
    </div></Abs>
    <In a={s("s04") + 0.9} b={s("s06") - 0.1} x={RX} y={150}><Big c={INK} fs={34}>父82・母79・子ども2人</Big></In>
    <In a={s("s06") + 0.6} b={s("s16") - 0.1} x={RX} y={150} flip><Big c={RED} fs={32}>母：話し合いの理解が難しい</Big></In>
    <In a={s("s16") + 0.4} b={s("s17") - 0.1} x={RX} y={150}><Big c={GRN} fs={34} solid>父が元気なうちに話し合った</Big></In>
    <In a={s("s17") + 0.05} b={s("s22") - 0.1} x={RX} y={128}><div style={{ position: "relative", overflow: "hidden", borderRadius: 18 }}><Big c={GRN} fs={54} solid>家族信託</Big><Shine period={1.6} w={70} /></div></In>
    <In a={s("s18") + 0.2} b={s("s20") - 0.1} x={RX} y={206}><div style={{ display: "flex", alignItems: "center", gap: 12 }}><Big c={GOLDD} fs={34}>父</Big><span style={{ ...K, fontSize: 40, color: INK }}>⇄</span><Big c={GRN} fs={34}>長男</Big><span style={{ ...K, fontSize: 28, color: SUB, whiteSpace: "nowrap" }}>で契約</span></div></In>
    <In a={s("s19") + 0.2} b={s("s20") - 0.1} x={RX} y={274} flip><div style={{ position: "relative", padding: "8px 18px", background: "#fff", borderRadius: 16, ...K, fontSize: 26, color: INK, whiteSpace: "nowrap", lineHeight: 1.35 }}><March c={PINK} r={16} /><span style={{ color: PINK, fontSize: 30 }}>母（認知症）</span>は契約の外<br />父が判断できるうちなら選べる場合あり</div></In>
    <PNote a={s("s19") + 1.6} b={s("s20") - 0.1}>※父に判断する力があるうちに<br />契約しておく必要があります</PNote>
    {t >= s("s20") && t < s("s25") ? <Abs x={RX} y={225}><div style={{ display: "flex", width: 490, height: 66, borderRadius: 14, overflow: "hidden", border: `4px solid ${INK}` }}>
      <div style={{ width: `${50 * grow(f, s("s20") + 0.1, 12)}%`, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>父のために</div>
      <div style={{ width: `${50 * grow(f, s("s21") + 0.1, 12)}%`, background: "#F6C9C0", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>母のために</div>
    </div><div style={{ marginTop: 8, height: 12, width: 490 * grow(f, s("s21") + 0.9, 14), background: GRN, borderRadius: 6 }} /><div style={{ ...K, fontSize: 28, color: GRN, opacity: grow(f, s("s21") + 1.2, 8) }}>ずっと 長男が管理</div></Abs> : null}
    <In a={s("s23") + 0.2} b={s("s24") - 0.1} x={RX} y={130}><Big c={GRN} fs={28}>遺産分割の話し合い なしで続く</Big></In>
    <PNote a={s("s23") + 1.2} b={s("s24") - 0.1}>※信託していない財産は話し合いが必要です<br />遺留分にも注意</PNote>
    <In a={s("s24") + 0.1} b={s("s25") - 0.1} x={RX} y={130} flip><div style={{ display: "flex", alignItems: "center", gap: 12 }}><Big c={PINK} fs={32}>母の介護費</Big><span style={{ ...K, fontSize: 28, color: GRN, whiteSpace: "nowrap" }}>← 託したお金から</span></div></In>
    {[0, 1, 2].map((i) => <CoinArc key={i} at={s("s24") + 0.6 + i * 0.4} x0={RX + 380} y0={250} x1={RX + 100} y1={165} h={60} dur={0.45} s={38} seed={i + 90} />)}
    <PNote a={s("s24") + 1.4} b={s("s25") - 0.1}>※生活費・介護費に使うことを<br />契約の目的に入れておきます</PNote>
    <In a={s("s25") + 0.5} x={RX} y={160} flip><Big c={GRN} fs={40} solid>管理が 続く</Big></In>
    <In a={s("s26") + 0.5} x={RX} y={265}><Big c={GRN} fs={34}>元気なうちに 選べる対策</Big></In>
  </Panel>;
};

// ── 表紙（0.1秒で写真・タイトル）→ 2画面へ ──
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const end = T("s03") - 0.1;
  if (t > end + 0.5) return null;
  const go = interpolate(t, [end - 0.1, end + 0.4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const l1 = "もしも 父が亡くなった時", l2 = "母がすでに認知症だったら";
  const typ = (s: string, a: number, b: number) => s.slice(0, Math.floor(interpolate(t, [a, b], [0, s.length], clamp)));
  const s2 = T("s02"), strike = s2 + 1.1;
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - go, transform: `translateY(${-go * 80}px)` }}>
    <Abs x={0} y={170} style={{ width: 1080, textAlign: "center", ...K, fontSize: 66, lineHeight: 1.3, color: INK, whiteSpace: "nowrap" }}>
      <div>{typ(l1, 0.15, 1.2)}</div>
      <div>{(() => { const x = typ(l2, 1.2, 2.7); const i = x.indexOf("認知症"); return i < 0 ? x : <>{x.slice(0, i)}<span style={{ color: RED }}>{x.slice(i)}</span></>; })()}</div>
    </Abs>
    <Abs x={(1080 - 532) / 2} y={360}><Photo n="sk_cover" s={500} at={0.1} rot={-2} /></Abs>
    {t >= s2 + 0.1 ? <Abs x={0} y={930} style={{ width: 1080, textAlign: "center" }}><Pop at={s2 + 0.1} rot={-8}><span style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "10px 28px", ...K, fontSize: 44, color: INK, boxShadow: "3px 8px 16px rgba(90,70,20,0.22)", transform: "rotate(-2deg)" }}>家族で決めた：母は実家・名義は長男
      {t >= strike ? <span style={{ position: "absolute", left: 14, right: 14, top: "50%", height: 7, background: RED, borderRadius: 3, transform: `scaleX(${grow(f, strike, 7)})`, transformOrigin: "0 50%" }} /> : null}</span></Pop></Abs> : null}
    {t >= strike + 0.4 ? <Abs x={0} y={1030} style={{ width: 1080, textAlign: "center" }}><Rise at={strike + 0.4} text="そのままでは 通らない場合も" style={{ ...K, fontSize: 48, color: RED }} /></Abs> : null}
  </div>;
};

// ── まとめの例（2画面の境目に）・年末年始 ──
const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s25 = T("s25"), s27 = T("s27");
  return <>
    {t >= s25 + 1.2 && t < s27 + 0.4 ? <Abs x={0} y={PY.B - 58} style={{ width: 1080, textAlign: "center" }}><Pop at={s25 + 1.2} out={s27 - 0.1}><div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: "#fff", border: `4px solid ${INK}`, borderRadius: 40, padding: "8px 22px", boxShadow: "0 12px 24px rgba(90,70,20,0.2)" }}>
      <span style={{ ...K, fontSize: 28, color: SUB, whiteSpace: "nowrap" }}>対策の例</span>
      {["遺言", "家族信託", "任意後見"].map((w, i) => <Pop key={w} at={s25 + 1.5 + i * 0.3}><Chip c={[DEP, GRN, GOLDD][i]} fs={32}>{w}</Chip></Pop>)}
    </div></Pop></Abs> : null}
    {t >= s27 ? <div style={{ position: "absolute", inset: 0, background: `rgba(247,244,238,${0.75 * grow(f, s27, 10)})` }} /> : null}
    <Abs x={(1080 - 652) / 2} y={330}><Photo n="sk_newyear" s={620} at={s27 + 0.1} rot={-2} cap="年末年始は 家族で話せる機会" /></Abs>
    {["実家は どうする？", "お金の管理は？", "介護のときは？"].map((w, i) => { const at = s27 + 0.9 + i * 0.6; const x = [110, 620, 360][i], y = [240, 250, 1090][i]; return t >= at ? <Abs key={w} x={x} y={y}><Pop at={at} rot={i % 2 ? 10 : -10}><Bubble c={[DEP, GRN, PINK][i]} tail={i === 2 ? "b" : i ? "r" : "l"}>{w}</Bubble></Pop></Abs> : null; })}
  </>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("s02") + 0.1), sf("u04", T("s02") + 1.1, 0.11), sf("u03s", T("s03") - 0.05, 0.12),
  sf("u02s", T("s05") + 0.3), sf("u02s", T("s05") + 0.8), sf("u02s", T("s06") + 0.3),
  sf("u03s", T("s07") - 0.05, 0.1), sf("u02s", T("s08") + 0.6), sf("u02s", T("s09") + 0.3), sf("u04", T("s10") + 0.8, 0.11), sf("u04", T("s10") + 2.1, 0.11),
  sf("u02s", T("s11") + 0.5), sf("u02s", T("s11") + 1.1), sf("u02s", T("s12") + 0.9), sf("u02s", T("s13") + 1.6), sf("u02s", T("s14") + 0.3),
  sf("u03s", T("s16") - 0.05, 0.1), sf("u05s", T("s17") + 0.05, 0.12), sf("u02s", T("s18") + 0.2), sf("u02s", T("s19") + 0.2), sf("u02s", T("s21") + 0.9),
  sf("u02s", T("s23") + 0.3), sf("u02s", T("s23") + 0.7), ...[0, 1, 2].map((i) => sf("u10", T("s24") + 1.05 + i * 0.4, 0.07)),
  sf("u02s", T("s25") + 0.2), sf("u02s", T("s25") + 0.5), sf("u02s", T("s26") + 0.4), sf("u02s", T("s27") + 0.1), sf("u02s", T("s27") + 0.9), sf("u02s", T("s27") + 1.5), sf("u02s", T("s27") + 2.1),
];

export const SOUZOKU_SPLIT_FRAMES = F(END + 0.3);
export const SouzokuSplit: React.FC = () => {
  const t = tt(useCurrentFrame());
  return (
    <AbsoluteFill style={{ backgroundColor: "#F3EFE6", fontFamily: FONT, overflow: "hidden" }}>
      <Audio src={staticFile("souzoku-narration.wav")} />
      <SfxTrack cues={CUES()} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(120,100,60,0.10) 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }} />
      {t >= T("s03") - 0.2 ? <><PanelA /><PanelB /></> : null}
      <Ending />
      <Cover />
      {t >= T("s03") + 0.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1268, display: "flex", justifyContent: "center" }}>
        <div style={{ ...K, fontSize: 30, color: INK, background: "#FFFDF6", borderRadius: 12, padding: "2px 18px", whiteSpace: "nowrap" }}>※わかりやすくした例です。実際の手続きは家庭ごとに違います</div>
      </div> : null}
      {t >= TEND("s02") + 0.1 ? <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: "#FFFDF6", boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} /> : null}
      <TypeCap />
    </AbsoluteFill>
  );
};
