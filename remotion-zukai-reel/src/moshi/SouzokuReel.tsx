import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { F, K } from "../components/zukaiKit";
import { SfxTrack } from "../components/sfx";
import { clamp, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 父が亡くなった時、母がすでに認知症だったら（AI音声・全部図解）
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

// 章（番号・色・場面の横位置）。最後のひとつ前までが番号つき
const XP = [0, 1080, 2160, 3240, 4320];
const C1 = T("s03") + 0.05;
const CHAP = (): [number, string, string, number][] => [
  [C1, "01", INK, XP[1]], [T("s07") - 0.55, "02", RED, XP[2]], [T("s16") - 0.55, "03", GRN, XP[3]], [T("s25") - 0.55, "04", GOLDD, XP[4]],
];
// 強調：そこだけ明るく、他は暗く＋ズーム（場面の中の座標）
type Focus = { a: number; b: number; x: number; y: number; w: number; h: number; z: number };
const FOCUS = (): Focus[] => [
  { a: T("s14") + 0.4, b: TEND("s14") + 0.1, x: 150, y: 560, w: 780, h: 600, z: 1.0 },
  { a: T("s19") + 0.3, b: T("s20") - 0.2, x: 300, y: 1075, w: 480, h: 115, z: 1.0 },
  { a: T("s23") + 0.2, b: T("s24") - 0.15, x: 100, y: 860, w: 880, h: 370, z: 1.0 },
];

/*COMP*/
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

/*CHAP*/
const ChapNo: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  for (const [c0, n, c] of CHAP()) {
    if (!n) continue;
    const d = t - c0;
    if (d < -0.15 || d > 0.95) continue;
    const big = interpolate(d, [-0.15, 0.15], [0, 1], ease);
    const fly = interpolate(d, [0.5, 0.95], [0, 1], { ...clamp, easing: EXPO });
    const x = 540 + (150 - 540) * fly, y = 760 + (268 - 760) * fly, fs = 300 + (72 - 300) * fly;
    return <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...K, fontSize: fs, color: c, lineHeight: 1, filter: big < 1 ? `blur(${(1 - big) * 14}px)` : undefined, opacity: big, textShadow: fly < 1 ? "0 10px 30px rgba(90,70,20,0.2)" : undefined }}>{n}</div>;
  }
  return null;
};
const ChapMark: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const [c0, n, c] = CHAP()[i];
  if (tt(f) < c0 + 0.95 || !n) return null;
  return <div style={{ position: "absolute", left: 150, top: 268, transform: "translate(-50%,-50%)", ...K, fontSize: 72, color: c, lineHeight: 1 }}>{n}</div>;
};
const cutFx = (t: number) => {
  for (const [c0] of CHAP()) {
    const d = t - c0;
    if (c0 === C1) continue; // 1章目は表紙がめくれて入る
    if (d > -0.3 && d < 0) { const p = (d + 0.3) / 0.3; return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 - 0.04 * p }; }
    if (d >= 0 && d < 0.45) { const p = 1 - Easing.out(Easing.cubic)(d / 0.45); return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 + 0.05 * p }; }
  }
  return { blur: 0, op: 1, sc: 1 };
};
const camAt = (t: number) => { let L = XP[1]; for (const [c0, , , x] of CHAP()) if (t >= c0) L = x; return L; };

/*FOC*/
const focusAt = (t: number) => {
  for (const q of FOCUS()) {
    const k = Math.min(interpolate(t, [q.a, q.a + 0.4], [0, 1], ease), interpolate(t, [q.b - 0.3, q.b], [1, 0], ease));
    if (k > 0) return { q, k };
  }
  return null;
};
const camZoom = (t: number) => {
  const fo = focusAt(t);
  let last = 0; for (const [c0] of CHAP()) if (t >= c0) last = c0;
  const push = 1 + 0 * last;
  if (!fo) return { zk: push, tx: (1 - push) * 540, ty: (1 - push) * 760, fo };
  const { q, k } = fo;
  const cx = q.x + q.w / 2, cy = q.y + q.h / 2;
  const zk = push * (1 + (q.z - 1) * k);
  return { zk, tx: cx + (540 - cx) * 0.55 * k - cx * zk, ty: cy + (760 - cy) * 0.55 * k - cy * zk, fo };
};
const Spot: React.FC = () => {
  const f = useCurrentFrame();
  const { zk, tx, ty, fo } = camZoom(tt(f));
  if (!fo) return null;
  const { q, k } = fo;
  const pad = 14;
  return <div style={{ position: "absolute", left: (q.x - pad) * zk + tx, top: (q.y - pad) * zk + ty, width: (q.w + pad * 2) * zk, height: (q.h + pad * 2) * zk, borderRadius: 26, boxShadow: `0 0 0 3000px rgba(28,20,6,${0.55 * k})`, outline: `4px solid rgba(255,255,255,${0.85 * k})`, outlineOffset: 2, pointerEvents: "none" }} />;
};

/*CAP*/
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
const BX0 = 130, BX1 = 950, BMID = 540;
const Band: React.FC<{ y: number; at: number; pins: { x: number; at: number; c: string; label: string; ghost?: boolean }[]; glow?: number }> = ({ y, at, pins, glow = 0 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const g = grow(f, at, 14);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1300 }}>
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={BX0} y={y} width={(BMID - BX0) * g} height={34} rx={10} fill={GRN} opacity={0.35 + 0.65 * glow + 0.1} />
      {glow > 0 ? <rect x={BX0 - 8} y={y - 8} width={BMID - BX0 + 16} height={50} rx={14} fill="none" stroke={GRN} strokeWidth={4} opacity={glow * (0.6 + 0.4 * Math.sin(f / 5))} /> : null}
      <rect x={BMID} y={y} width={(BX1 - BMID) * Math.max(0, g * 2 - 1)} height={34} rx={10} fill="#C9C1AE" />
      <line x1={BMID} x2={BMID} y1={y - 30} y2={y + 64} stroke={INK} strokeWidth={5} opacity={g} />
      {g >= 1 ? (() => { const ph = ((tt(f) - at) / 2.4) % 1; return <><circle cx={BX0 + (BX1 - BX0) * ph} cy={y + 17} r={22} fill="#fff" opacity={0.5} /><circle cx={BX0 + (BX1 - BX0) * ph} cy={y + 17} r={11} fill="#fff" stroke={INK} strokeWidth={4} /></>; })() : null}
      <text x={BMID} y={y - 40} textAnchor="middle" fontSize={28} fontWeight={900} fill={INK} fontFamily={FONT} opacity={g}>父が亡くなる</text>
      <text x={(BX0 + BMID) / 2} y={y + 72} textAnchor="middle" fontSize={28} fontWeight={900} fill={GRN} fontFamily={FONT} opacity={g}>父が元気なうち</text>
      <text x={(BMID + BX1) / 2} y={y + 72} textAnchor="middle" fontSize={28} fontWeight={900} fill={SUB} fontFamily={FONT} opacity={g}>亡くなったあと</text>
    </svg>
    {pins.map((p, i) => { if (tt(f) < p.at) return null; const s = spr(f, p.at, 9, 170); return <div key={i} style={{ position: "absolute", left: p.x - 110, top: y - 96 + (1 - s) * -24, width: 220, textAlign: "center", opacity: (p.ghost ? 0.45 : 1) * Math.min(1, s * 2) }}>
      <span style={{ display: "inline-block", background: p.c, color: "#fff", ...K, fontSize: 28, borderRadius: 12, padding: "2px 14px", border: `3px solid ${INK}`, whiteSpace: "nowrap" }}>{p.label}</span>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `20px solid ${p.c}` }} />
      <div style={{ width: 22, height: 22, margin: "2px auto 0", borderRadius: "50%", background: p.c, border: `4px solid ${INK}`, boxShadow: p.ghost ? undefined : `0 0 0 ${8 + Math.sin(f / 4) * 4}px ${p.c}33` }} />
    </div>; })}
  </div>;
};
// 人のまる（相続人）
const Node: React.FC<{ x: number; y: number; at: number; label: string; c?: string; dash?: boolean }> = ({ x, y, at, label, c = INK, dash }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const s = spr(f, at, 10, 170);
  return <div style={{ position: "absolute", left: x - 75, top: y - 75, width: 150, height: 150, borderRadius: "50%", background: "#fff", border: `6px ${dash ? "dashed" : "solid"} ${c}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: c, transform: `scale(${s})`, boxShadow: "0 12px 24px rgba(90,70,20,0.16)" }}>{label}</div>;
};
// ×を線で描く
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
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const end = T("s03") - 0.35;
  if (t > end + 0.6) return null;
  const go = interpolate(t, [end, end + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = 1;
  const l1 = "もしも 父が亡くなった時", l2 = "母がすでに認知症だったら";
  const typ = (s: string, a: number, b: number) => s.slice(0, Math.floor(interpolate(t, [a, b], [0, s.length], clamp)));
  const s2 = T("s02"), strike = s2 + 1.1, lock = s2 + 1.4;
  return <div style={{ position: "absolute", left: 90, top: 230, width: 900, height: 1010, transform: `translate(${-go * 300}px, ${-go * 520}px) scale(${zoom * (1 - go * 0.85)})`, opacity: 1 - interpolate(go, [0.6, 1], [0, 1], clamp), transformOrigin: "0% 0%" }}>
    <div style={{ position: "absolute", inset: 0, background: CREAM, border: `8px solid ${INK}`, borderRadius: 26, boxShadow: `10px 14px 0 ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 56, background: PINK, borderRight: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 56, right: 0, top: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.12) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
    </div>
    <div style={{ position: "absolute", left: 56, right: 0, top: 30, textAlign: "center", ...K, fontSize: 60, lineHeight: 1.28, color: INK, whiteSpace: "nowrap" }}>
      <div>{typ(l1, T("s01"), T("s01") + 1.1)}</div>
      <div>{(() => { const s = typ(l2, T("s01") + 1.1, T("s01") + 2.6); const i = s.indexOf("認知症"); return i < 0 ? s : <>{s.slice(0, i)}<span style={{ color: RED }}>{s.slice(i)}</span></>; })()}</div>
    </div>
    {/* 写真：大きく・タイトルの下 */}
    <Abs x={56 + (844 - 472) / 2} y={240}><Photo n="sk_cover" s={430} at={0.1} rot={-2} /></Abs>
    {/* 父の財産の箱：0.5秒から入ってくる */}
    {[["house", "実家", 0.5, 120], ["book", "預金", 0.75, 490]].map(([k, l, at, x], i) => { const p = spr(f, at as number, 11, 150); return t >= (at as number) ? <Abs key={i} x={x as number} y={742}><div style={{ transform: `translateX(${(1 - p) * (i ? 300 : -300)}px)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ position: "relative", width: 330, height: 96, borderRadius: 16, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${GOLD}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, padding: "0 16px", boxShadow: "0 10px 22px rgba(90,70,20,0.18)", filter: t >= lock ? `saturate(${1 - 0.7 * grow(f, lock, 10)})` : undefined }}>
        <Ico k={k as IcoK} s={64} c={INK} at={(at as number) + 0.1} />
        <div><div style={{ ...K, fontSize: 40, color: INK, lineHeight: 1 }}>{l as string}</div><div style={{ ...K, fontSize: 22, color: SUB }}>名義：父</div></div>
        {t >= lock + i * 0.25 ? <div style={{ position: "absolute", right: 12, top: 12, transform: `translateY(${(1 - spr(f, lock + i * 0.25, 10, 180)) * -50}px)` }}><Icon k="lock" s={66} c={RED} at={lock + i * 0.25} /></div> : null}
      </div></div></Abs> : null; })}
    {/* 家族で決めたこと → 線で消える */}
    {t >= s2 + 0.1 ? <Abs x={56} y={858} style={{ width: 844, textAlign: "center" }}><Pop at={s2 + 0.1} rot={-8}><span style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "8px 26px", ...K, fontSize: 40, color: INK, boxShadow: "3px 8px 16px rgba(90,70,20,0.22)", transform: "rotate(-2deg)" }}>家族で決めた：母は実家・名義は長男
      {t >= strike ? <span style={{ position: "absolute", left: 14, right: 14, top: "50%", height: 6, background: RED, borderRadius: 3, transform: `scaleX(${grow(f, strike, 7)})`, transformOrigin: "0 50%" }} /> : null}</span></Pop></Abs> : null}
    {t >= lock + 0.3 ? <Abs x={56} y={940} style={{ width: 844, textAlign: "center" }}><Rise at={lock + 0.3} text="そのままでは 通らない場合も" style={{ ...K, fontSize: 38, color: RED }} /></Abs> : null}
  </div>;
};

// ════════ 01：A家とB家 ════════
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("s07") + 0.5) return null;
  return <div style={{ position: "absolute", left: XP[1], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={0} /><Abs x={226} y={230}><Sticky at={T("s03") + 0.2} c={INK}>同じ家族構成の 2つの家</Sticky></Abs>
    <Abs x={110} y={340}><Photo n="sk_family_a" s={386} at={T("s03") + 0.2} rot={-3} cap="A家" capC={RED} /></Abs>
    <Abs x={584} y={340}><Photo n="sk_family_b" s={386} at={T("s03") + 0.6} rot={3} cap="B家" capC={GRN} k={2} /></Abs>
    {t >= T("s04") + 0.2 ? <Abs x={110} y={830} style={{ width: 860, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <FlipIn at={T("s04") + 0.2}><Chip fs={30}>父82・母79・子ども2人</Chip></FlipIn>
      <Pop at={T("s04") + 0.8}><div style={{ width: 50, height: 50, borderRadius: "50%", background: "#7B5CF0", color: "#fff", ...K, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>＝</div></Pop>
      <FlipIn at={T("s04") + 1.1}><Chip fs={30}>父82・母79・子ども2人</Chip></FlipIn>
    </Abs> : null}
    {t >= T("s05") ? <Abs x={0} y={920} style={{ width: 1080, textAlign: "center" }}><Pop at={T("s05")}><span style={{ ...K, fontSize: 32, color: SUB }}>父名義の財産</span></Pop></Abs> : null}
    <Abs x={140} y={970}><Asset k="house" label="実家" at={T("s05") + 0.3} w={380} /></Abs>
    <Abs x={560} y={970}><Asset k="book" label="預金" at={T("s05") + 0.9} w={380} /></Abs>
    {/* 両家の母に「？」 */}
    {[[350, T("s06") + 0.4], [755, T("s06") + 0.7]].map(([x, at], i) => t >= at ? <Abs key={i} x={x - 40} y={400}><Pop at={at} rot={20}><div style={{ width: 80, height: 80, borderRadius: "50%", background: "#fff", border: `5px solid ${RED}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 52, color: RED, boxShadow: "0 10px 20px rgba(90,70,20,0.18)" }}>？</div></Pop></Abs> : null)}
    {t >= T("s06") + 1.0 ? <Abs x={0} y={1130} style={{ width: 1080, textAlign: "center" }}><FlipIn at={T("s06") + 1.0}><Chip c={RED} fs={34}>どちらの母も 話し合いの理解が難しい</Chip></FlipIn></Abs> : null}
  </div>;
};

// ════════ 02：A家　亡くなってから考えた ════════
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("s07") - 1.0 || t > T("s16") + 0.5) return null;
  const s09 = T("s09"), s10 = T("s10"), s11 = T("s11"), s12 = T("s12"), s13 = T("s13"), s14 = T("s14");
  const tilt = t >= s14 + 0.3 ? 14 * grow(f, s14 + 0.3, 18) : 0;
  return <div style={{ position: "absolute", left: XP[2], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={1} /><Abs x={226} y={230}><Sticky at={T("s07") - 0.3} c={RED}>A家　亡くなってから考えた</Sticky></Abs>
    <Band y={400} at={T("s07") + 0.1} pins={[{ x: 760, at: T("s07") + 0.7, c: RED, label: "A家が考えた" }]} />
    {/* 仏壇 → 子ども2人で決める */}
    <Abs x={290} y={540}><Photo n="sk_a_altar" s={430} at={T("s07") + 0.4} out={T("s08") - 0.1} rot={-2} /></Abs>
    <Abs x={110} y={540}><Photo n="sk_a_siblings_decide" s={420} at={T("s08") + 0.05} out={s09 - 0.1} rot={-3} /></Abs>
    {t >= T("s08") + 0.7 && t < s09 + 0.4 ? <Abs x={600} y={640}><Pop at={T("s08") + 0.7} out={s09 - 0.1} rot={-12}><div style={{ background: "#FFE58A", padding: "18px 26px", ...K, fontSize: 40, color: INK, lineHeight: 1.45, boxShadow: "3px 10px 18px rgba(90,70,20,0.22)", transform: "rotate(3deg)" }}>決めたこと<br /><span style={{ fontSize: 44 }}>・母は実家に住む</span><br /><span style={{ fontSize: 44 }}>・名義は長男</span></div></Pop></Abs> : null}
    {/* 相続人全員の話し合い */}
    {t >= s09 && t < s11 + 0.4 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, s11 - 0.1, 8) }}>
      <Abs x={110} y={505} style={{ width: 860, textAlign: "center" }}><FlipIn at={s09 + 0.1}><Card c={INK} w={860} pad="10px 20px"><span style={{ ...K, fontSize: 38, color: INK }}>遺言がない → <span style={{ color: RED }}>相続人 全員で話し合い</span></span></Card></FlipIn></Abs>
      <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}>{[[540, 700], [330, 950], [750, 950]].map(([x, y], i) => t >= s09 + 0.8 + i * 0.2 ? <line key={i} x1={x} y1={y} x2={540} y2={870} stroke={SUB} strokeWidth={6} strokeDasharray="12 10" strokeDashoffset={f * 2.4} opacity={grow(f, s09 + 0.8 + i * 0.2, 8)} /> : null)}{t >= s09 + 1.4 ? [0, 1, 2, 3, 4, 5].map((j) => { const i = j % 3; const [x, y] = [[540, 700], [330, 950], [750, 950]][i]; const ph = ((t - s09 - 1.4) / 0.8 + i / 3 + (j > 2 ? 0.5 : 0)) % 1; return <circle key={"d" + j} cx={x + (540 - x) * ph} cy={y + (870 - y) * ph} r={20} fill={i ? INK : RED} opacity={Math.sin(ph * Math.PI)} />; }) : null}</svg>
      {t >= s09 + 0.6 ? <Abs x={440} y={830}><Pop at={s09 + 0.6}><div style={{ width: 200, height: 80, borderRadius: 40, background: "#E8D9B5", border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: INK }}>話し合い</div></Pop></Abs> : null}
      <Node x={540} y={700} at={s09 + 0.8} label="母" c={RED} />
      <Node x={330} y={950} at={s09 + 1.0} label="長男" />
      <Node x={750} y={950} at={s09 + 1.2} label="長女" />
      {/* 母を抜く ✗・代わりに署名 ✗ */}
      {t >= s10 ? <Abs x={110} y={1080} style={{ width: 860, display: "flex", justifyContent: "space-between" }}>
        <FlipIn at={s10 + 0.1}><div style={{ position: "relative" }}><Chip c={INK} fs={32}>母を抜いて決める</Chip></div></FlipIn>
        <FlipIn at={s10 + 1.4}><div style={{ position: "relative" }}><Chip c={INK} fs={32}>母の代わりに署名</Chip></div></FlipIn>
      </Abs> : null}
      <Cross x={480} y={1110} s={70} at={s10 + 0.6} />
      <Cross x={600} y={1110} s={70} at={s10 + 2.0} />
      {t >= s10 + 0.3 ? <div style={{ position: "absolute", left: 465, top: 625, width: 150, height: 150, borderRadius: "50%", border: `6px solid ${RED}`, opacity: 0.4 + 0.4 * Math.sin(f / 4) }} /> : null}
    </div> : null}
    {/* 手続きが止まる */}
    {t >= s11 - 0.1 && t < s13 + 0.4 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, s13 - 0.1, 8) }}>
      <Abs x={140} y={540}><Asset k="house" label="実家" sub="名義変更" at={s11} w={380} lockAt={s11 + 0.6} /></Abs>
      <Abs x={560} y={540}><Asset k="book" label="預金" sub="手続き" at={s11 + 0.2} w={380} lockAt={s11 + 1.2} /></Abs>
      <Abs x={110} y={720}><Photo n="sk_a_bank_stuck" s={330} at={s11 + 0.8} rot={-3} cap="思うように進まない" /></Abs>
      {t >= s12 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M760 690 L760 ${690 + 170 * grow(f, s12 + 0.1, 14)}`} stroke={GOLDD} strokeWidth={10} strokeLinecap="round" />
        {t >= s12 + 0.6 ? <><rect x={680} y={860} width={160 * grow(f, s12 + 0.6, 6)} height={16} rx={8} fill={RED} /><text x={760} y={905} textAnchor="middle" fontSize={30} fontWeight={900} fill={RED} fontFamily={FONT} opacity={grow(f, s12 + 0.7, 6)}>すぐには使えない</text></> : null}
      </svg> : null}
      {t >= s12 + 0.3 ? <Abs x={590} y={960}><FlipIn at={s12 + 0.3}><Card c={PINK} w={340} pad="10px 18px"><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Ico k="care" s={70} c={PINK} at={s12 + 0.4} /><span style={{ ...K, fontSize: 38, color: INK, whiteSpace: "nowrap" }}>母の介護費</span></div></Card></FlipIn></Abs> : null}
      {t >= s12 + 1.0 ? <Abs x={0} y={1130}><Pop at={s12 + 1.0}><div style={{ width: 1080, textAlign: "center" }}><Note>※分け方が決まる前でも、一部なら<br />引き出せる制度があります（上限あり）</Note></div></Pop></Abs> : null}
    </div> : null}
    {/* 家庭裁判所 → 成年後見人など */}
    {t >= s13 - 0.1 && t < s14 + 0.4 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, s14 - 0.1, 8) }}>
      <Abs x={110} y={540}><Photo n="sk_a_court" s={360} at={s13} rot={-3} cap="家庭裁判所に申し立て" /></Abs>
      <Arrow at={s13 + 1.2} d="M500 760 C 540 720 560 720 590 760" c={INK} />
      <Abs x={600} y={540}><Photo n="sk_a_guardian" s={360} at={s13 + 1.6} rot={3} cap="成年後見人などがつく" k={2} /></Abs>
      {t >= s13 + 2.6 ? <Abs x={0} y={1030}><Pop at={s13 + 2.6}><div style={{ width: 1080, textAlign: "center" }}><Note>※成年後見人などは家庭裁判所が選びます<br />相続が終わっても、母の財産管理は続きます</Note></div></Pop></Abs> : null}
    </div> : null}
    {/* 天びん：母の利益 */}
    {t >= s14 - 0.1 ? <div style={{ position: "absolute", inset: 0, opacity: grow(f, s14 - 0.1, 8) }}>
      <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M540 600 L540 930 M440 950 L640 950" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={540} cy={600} r={16} fill={INK} />
        <g transform={`rotate(${-tilt} 540 600)`}>
          <line x1={250} y1={600} x2={830} y2={600} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {[[250, RED, "母の利益"], [830, SUB, "家族の希望"]].map(([x, c, l], i) => <g key={i} transform={`rotate(${tilt} ${x} 600)`}>
            <line x1={x as number} y1={600} x2={(x as number) - 80} y2={720} stroke={INK} strokeWidth={4} /><line x1={x as number} y1={600} x2={(x as number) + 80} y2={720} stroke={INK} strokeWidth={4} />
            <path d={`M${(x as number) - 110} 720 Q${x} 790 ${(x as number) + 110} 720 Z`} fill={i ? "#EDE5CF" : "#F6C9C0"} stroke={INK} strokeWidth={5} />
            <text x={x as number} y={760} textAnchor="middle" fontSize={32} fontWeight={900} fill={c as string} fontFamily={FONT}>{l}</text>
          </g>)}
        </g>
      </svg>
      {t >= s14 + 0.3 ? <Abs x={0} y={995} style={{ width: 1080, textAlign: "center" }}><Pop at={s14 + 0.3}><Chip c={RED} fs={34}>後見人が守るのは 母の利益</Chip></Pop></Abs> : null}
      {t >= s14 + 1.0 ? <Abs x={0} y={1095} style={{ width: 1080, textAlign: "center" }}><Rise at={s14 + 1.0} text="家族の希望どおりとは 限らない" style={{ ...K, fontSize: 52, color: INK }} /></Abs> : null}
    </div> : null}
  </div>;
};

// ════════ 03：B家　元気なうちに話し合った ════════
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("s16") - 1.0 || t > T("s25") + 0.5) return null;
  const s17 = T("s17"), s18 = T("s18"), s20 = T("s20"), s21 = T("s21"), s22 = T("s22"), s24 = T("s24");
  return <div style={{ position: "absolute", left: XP[3], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={2} /><Abs x={226} y={230}><Sticky at={T("s16") - 0.3} c={GRN}>B家　元気なうちに話し合った</Sticky></Abs>
    <Band y={416} at={T("s16") + 0.1} pins={[{ x: 760, at: T("s16") + 0.1, c: RED, label: "A家", ghost: true }, { x: 330, at: T("s16") + 0.7, c: GRN, label: "B家が考えた" }]} />
    <Abs x={294} y={560}><Photo n="sk_b_family_talk" s={460} at={T("s16") + 0.4} out={s17 - 0.1} rot={-2} /></Abs>
    {/* 家族信託 */}
    <Abs x={240} y={510}><DrawIn at={s17 + 0.05} w={600} h={120} c={GRN}><Block w={600} h={120} c={GRN} fs={62} shine={interpolate(t, [s17 + 0.5, s17 + 1.3], [0, 1], clamp)}>家族信託</Block></DrawIn></Abs>
    {/* 契約は父と長男・母は外 */}
    {t >= s18 && t < s20 + 0.4 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, s20 - 0.1, 8) }}>
      <Abs x={110} y={720}><FlipIn at={s18 + 0.1}><Card c={GOLDD} w={240} pad="12px 10px"><div style={{ textAlign: "center", ...K, fontSize: 42, color: INK }}>父</div><div style={{ textAlign: "center", ...K, fontSize: 26, color: SUB }}>たのむ人</div></Card></FlipIn></Abs>
      <Abs x={730} y={720}><FlipIn at={s18 + 0.5}><Card c={GRN} w={240} pad="12px 10px"><div style={{ textAlign: "center", ...K, fontSize: 42, color: INK }}>長男</div><div style={{ textAlign: "center", ...K, fontSize: 26, color: SUB }}>管理する人</div></Card></FlipIn></Abs>
      <Abs x={380} y={680}><Photo n="sk_b_contract" s={290} at={s18 + 0.3} rot={-2} cap="契約は 父と長男" /></Abs>
      <Abs x={300} y={1082}><FlipIn at={T("s19") + 0.1}><div style={{ position: "relative", width: 480, border: `5px solid transparent`, borderRadius: 22, background: "#fff", padding: "10px 16px", boxSizing: "border-box", textAlign: "center" }}><March c={PINK} /><div style={{ ...K, fontSize: 34, color: PINK }}>母（認知症）</div><div style={{ ...K, fontSize: 30, color: INK }}>契約の外なので 選べる場合あり</div></div></FlipIn></Abs>
      {t >= T("s19") + 1.4 ? <Abs x={0} y={1198}><Pop at={T("s19") + 1.4}><div style={{ width: 1080, textAlign: "center" }}><Note>※父に判断する力があるうちに契約が必要です</Note></div></Pop></Abs> : null}
    </div> : null}
    {/* 父のため → 母のため／長男がずっと管理 */}
    {t >= s20 - 0.1 ? <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <rect x={130} y={665} width={410 * grow(f, s20, 14)} height={80} rx={16} fill={GOLD} stroke={INK} strokeWidth={4} />
        {t >= s21 ? <rect x={540} y={665} width={410 * grow(f, s21, 14)} height={80} rx={16} fill="#F6C9C0" stroke={INK} strokeWidth={4} /> : null}
        <line x1={540} x2={540} y1={650} y2={760} stroke={INK} strokeWidth={5} opacity={grow(f, s20 + 0.2, 8)} />
        <text x={335} y={718} textAnchor="middle" fontSize={36} fontWeight={900} fill={INK} fontFamily={FONT} opacity={grow(f, s20 + 0.4, 8)}>父のために</text>
        {t >= s21 ? <text x={745} y={718} textAnchor="middle" fontSize={36} fontWeight={900} fill={INK} fontFamily={FONT} opacity={grow(f, s21 + 0.3, 8)}>母のために</text> : null}
        {t >= s21 + 0.8 ? <><line x1={130} x2={130 + 820 * grow(f, s21 + 0.8, 16)} y1={790} y2={790} stroke={GRN} strokeWidth={14} strokeLinecap="round" />{(() => { const ph = ((t - s21 - 0.8) / 1.6) % 1; return t >= s21 + 1.3 ? <circle cx={130 + 820 * ph} cy={790} r={14} fill="#fff" stroke={GRN} strokeWidth={6} /> : null; })()}<text x={540} y={835} textAnchor="middle" fontSize={32} fontWeight={900} fill={GRN} fontFamily={FONT} opacity={grow(f, s21 + 1.2, 8)}>ずっと 長男が管理</text></> : null}
      </svg>
      {t >= s20 + 0.4 ? <div style={{ position: "absolute", left: 130, top: 665, width: 820, height: 80, borderRadius: 16, overflow: "hidden" }}><Shine w={120} period={1.3} op={0.75} /></div> : null}
      {/* 関所：A家は止まる／B家は通らずに管理が続く */}
      {t >= s22 ? <Abs x={110} y={890}><FlipIn at={s22 + 0.1} out={s24 - 0.1}><div style={{ position: "relative", width: 440, border: `5px solid transparent`, borderRadius: 22, background: "#fff", padding: "12px 16px", boxSizing: "border-box", opacity: 0.85 }}><March c={RED} /><div style={{ ...K, fontSize: 28, color: SUB }}>A家は</div><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon k="lock" s={60} c={RED} at={s22 + 0.3} /><span style={{ ...K, fontSize: 31, color: RED, whiteSpace: "nowrap" }}>遺産分割の話し合い</span></div></div></FlipIn></Abs> : null}
      <Abs x={630} y={870}><Photo n="sk_b_son_mom" s={270} at={s22 + 0.5} rot={3} cap="長男が管理を続ける" capC={GRN} k={1} /></Abs>
      {t >= T("s23") + 0.2 && t < s24 + 0.4 ? <Abs x={110} y={1040} style={{ width: 510, whiteSpace: "nowrap" }}><Pop at={T("s23") + 0.2} out={s24 - 0.1} origin="0% 50%"><Note>※信託していない財産は<br />話し合いが必要。遺留分にも注意</Note></Pop></Abs> : null}
      {/* 介護費も払える */}
      {t >= s24 ? <Abs x={110} y={900}><FlipIn at={s24 + 0.05}><Card c={PINK} w={440} pad="12px 18px"><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Ico k="care" s={76} c={PINK} at={s24 + 0.1} /><div><div style={{ ...K, fontSize: 40, color: INK, whiteSpace: "nowrap", lineHeight: 1.1 }}>母の介護費も</div><div style={{ ...K, fontSize: 26, color: GRN, whiteSpace: "nowrap" }}>託したお金から</div></div></div></Card></FlipIn></Abs> : null}
      {[0, 1, 2, 3].map((i) => <CoinArc key={i} at={s24 + 0.5 + i * 0.4} x0={70} y0={850} x1={158} y1={945} h={40} dur={0.45} s={40} seed={i + 5} />)}
      {t >= s24 + 1.2 ? <Abs x={110} y={1040} style={{ width: 510, whiteSpace: "nowrap" }}><Pop at={s24 + 1.2} origin="0% 50%"><Note>※生活費・介護費に使うことを<br />契約の目的に入れておきます</Note></Pop></Abs> : null}
    </div> : null}
  </div>;
};

// ════════ 04：親が元気なうちに ════════
const FamCard: React.FC<{ x: number; at: number; c: string; title: string; photo: string; lines: string[]; k: number; pops: number[] }> = ({ x, at, c, title, photo, lines, k, pops }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at) return null;
  const js = spr(f, at, 10, 150);
  let sc = 1; for (const p of pops) sc *= punch(f, p);
  const bob = 0;
  return <Abs x={x} y={340}><div style={{ transform: `translateY(${(1 - js) * 300 + bob}px) rotate(${(1 - js) * (k ? 10 : -10) }deg) scale(${sc})`, opacity: Math.min(1, js * 2.5), transformOrigin: "50% 60%" }}>
    <div style={{ width: 410, height: 500, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 18px 36px rgba(90,70,20,0.16)" }}>
      <div style={{ height: 76, background: c, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: "#fff", borderBottom: `5px solid ${INK}` }}>{title}</div>
      <div style={{ position: "relative", display: "flex", justifyContent: "center", marginTop: 8, overflow: "hidden" }}><GenSlot name={photo} size={250} /><Shine off={k * 0.75} w={80} period={1.5} /></div>
      <div style={{ textAlign: "center", ...K, fontSize: 32, color: INK, lineHeight: 1.35, marginTop: 4 }}>{lines.map((l, i) => <div key={i} style={{ color: i ? c : INK }}>{l}</div>)}</div>
    </div>
  </div></Abs>;
};
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("s25") - 1.0) return null;
  const s25 = T("s25"), s26 = T("s26"), s27 = T("s27");
  const topics = ["実家は どうする？", "お金の管理は？", "介護のときは？"];
  return <div style={{ position: "absolute", left: XP[4], top: 0, width: 1080, height: 1920 }}>
    <ChapMark i={3} /><Abs x={226} y={230}><Sticky at={s25 - 0.3} c={GOLDD}>親が元気なうちに</Sticky></Abs>
    {t < s27 + 0.4 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, s27 - 0.1, 8) }}>
      <FamCard x={110} at={s25 + 0.2} c={RED} title="A家" photo="sk_a_court" lines={["亡くなってから", "手続きが 止まる"]} k={0} pops={[s26 + 0.3]} />
      <FamCard x={560} at={s25 + 0.6} c={GRN} title="B家" photo="sk_b_son_mom" lines={["元気なうちに", "管理が 続く"]} k={1} pops={[s26 + 0.3]} />
      {t >= s25 + 1.6 && t < s26 + 0.3 ? <Abs x={110} y={890} style={{ width: 860, textAlign: "center" }}><div style={{ opacity: 1 - grow(f, s26, 8) }}><div style={{ ...K, fontSize: 30, color: SUB, marginBottom: 10 }}>家族構成・財産によって 対策は変わる（例）</div><div style={{ display: "flex", gap: 16, justifyContent: "center" }}>{["遺言", "家族信託", "任意後見"].map((w, i) => <Pop key={w} at={s25 + 1.8 + i * 0.3} rot={i % 2 ? 8 : -8}><Chip c={[DEP, GRN, GOLDD][i]} fs={36}>{w}</Chip></Pop>)}</div></div></Abs> : null}
      <Band y={990} at={s26 + 0.3} pins={[{ x: 290, at: s26 + 0.4, c: GRN, label: "選べる対策がある" }]} glow={t >= s26 + 0.6 ? grow(f, s26 + 0.6, 12) : 0} />
    </div> : null}
    {/* 年末年始 */}
    <Abs x={244} y={450}><Photo n="sk_newyear" s={560} at={s27 + 0.2} rot={-2} cap="年末年始は 家族で話せる機会" /></Abs>
    {topics.map((w, i) => { const at = s27 + 0.9 + i * 0.6; const x = [130, 640, 380][i], y = [355, 370, 1120][i]; return t >= at ? <Abs key={w} x={x} y={y}><Pop at={at} rot={i % 2 ? 10 : -10}><div style={{ transform: "none" }}><div style={{ transform: `scale(${punch(f, at + 1.2 + Math.floor(Math.max(0, t - at - 1.2) / 1.2) * 1.2 + i * 0.0, 0.1)})` }}><Bubble c={[DEP, GRN, PINK][i]} tail={i === 2 ? "b" : i ? "r" : "l"}>{w}</Bubble></div></div></Pop></Abs> : null; })}
  </div>;
};

// ── 世界とカメラ ──
const World: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const L = camAt(t);
  const fx = cutFx(t);
  const { zk, tx: cx, ty: cy } = camZoom(t);
  const sw = 0, swy = 0;
  return <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${sw}px, ${swy}px) scale(${fx.sc})`, transformOrigin: "50% 45%", filter: fx.blur > 0.6 ? `blur(${fx.blur}px)` : undefined, opacity: fx.op }}>
      <div style={{ position: "absolute", left: -300, top: -500, width: 1700, height: 2900, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${cx}px, ${cy}px) scale(${zk})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
          <Scene1 /><Scene2 /><Scene3 /><Scene4 />
        </div>
      </div>
    </div>
    <Spot />
    <ChapNo />
  </>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  ...CHAP().filter(([c0]) => c0 > 1.2).map(([c0]) => sf("u03s", c0 - 0.05, 0.12)),
  sf("u02s", T("s02") + 0.1), sf("u02s", T("s04") + 0.8), sf("u02s", T("s05") + 0.3), sf("u02s", T("s05") + 0.9), sf("u02s", T("s06") + 0.4),
  sf("u02s", T("s07") + 0.7), sf("u02s", T("s08") + 0.7), sf("u02s", T("s09") + 0.1), sf("u04", T("s10") + 0.6, 0.11), sf("u04", T("s10") + 2.0, 0.11),
  sf("u02s", T("s11") + 0.6), sf("u02s", T("s11") + 1.2), sf("u02s", T("s12") + 0.6), sf("u02s", T("s13") + 1.6), sf("u02s", T("s14") + 0.3),
  sf("u02s", T("s16") + 0.7), sf("u05s", T("s17") + 0.05, 0.13), sf("u02s", T("s19") + 0.1), sf("u02s", T("s21") + 0.8), sf("u02s", T("s22") + 0.5),
  ...[0, 1, 2, 3].map((i) => sf("u10", T("s24") + 1.05 + i * 0.4, i ? 0.06 : 0.09)),
  sf("u02s", T("s25") + 0.2), sf("u02s", T("s25") + 0.6), sf("u02s", T("s26") + 0.3), sf("u02s", T("s27")), sf("u02s", T("s27") + 0.9), sf("u02s", T("s27") + 1.5), sf("u02s", T("s27") + 2.1),
];

export const SOUZOKU_FRAMES = F(END + 0.3);
export const SouzokuReel: React.FC = () => {
  const t = tt(useCurrentFrame());
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <Audio src={staticFile("souzoku-narration.wav")} />
      <SfxTrack cues={CUES()} />
      <World />
      <Cover />
      {t >= T("s03") + 0.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...K, fontSize: 30, color: INK, background: CREAM, borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>※わかりやすくした例です。実際の手続きは家庭ごとに違います</div>
      </div> : null}
      {t >= TEND("s02") + 0.1 ? <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} /> : null}
      <TypeCap />
    </AbsoluteFill>
  );
};
