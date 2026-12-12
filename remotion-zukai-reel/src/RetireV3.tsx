import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { SfxTrack } from "./components/sfx";
import { clamp, INK, RED, SUB, BND } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  退職金2,000万円「置き場所で変わる」v3 — v2（最初のグラフ比較の図解）がベース（12/12 たいちさん「最初の図解が一番しっくり」）
//  v3で足したもの：ばらちゃんの細部（ぼけて消える→ぼけから出る切り替え＋大きな章番号／字幕は1字ずつ光って定着・ぼけて消える／
//   枠は線で描かれてから中身／グラフの線の上を光が走る／利息のコインがポンポン入って財布が弾む）＋強調する所だけ明るく他は暗く＋ズーム
//  ─── 以下v2の説明 ───
//  退職金2,000万円「置き場所で変わる」v2 — 全部図解・AI音声（台本：assets/script_taishoku_beikokusai.md）
//  v2（12/12 たいちさん「ありがちすぎる。切り替え・出現・利息のコインを作り込む」）：
//   ・場面の切り替え＝ブレ（モーションブラー）＋スピード線＋ズームの沈み込み
//   ・出現＝ばね（spring）で弾む／カードは手前に倒れてくる（3D）／文字は1字ずつ下からせり上がる
//   ・数字＝メーターのように回る（オドメーター）
//   ・利息＝回転する金のコインが放物線で飛び、着地で光の粒がはじける＋「+50万」が浮かぶ
//   ・減る＝「−100万」が線からはがれて回りながら落ちる／底をつく瞬間は画面が揺れ、ひびが入る
//  計算：預金0.4%・米国債5%・税金と為替は考えないイメージ（注意書きを大きく出す）
//  余白：左右80px以内に物を置かない（scripts/edge-check.py）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, DEP = "#4F9BDB", GOLD = "#F0BC3E", GOLDD = "#C8921A", CREAM = "#FFF8E6";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const tt = (f: number) => f / 30;

// ── 台本（字幕）── [キー, 字幕, 前の間]
const LINES: [string, string, number?][] = [
  ["o1", "もしも退職金*2,000万円*を"], ["o2", "2人が別々の場所に置いたら"],
  ["o3", "2人とも65歳", 0.2], ["o4", "旅行や暮らしに毎年100万円使います"],
  ["a1", "Aさんは2,000万円を全部、銀行の預金に", 0.5], ["a2", "預金の利息はほとんどつきません"],
  ["a3", "旅行に行くたびに退職金が減っていきます"],
  ["a4", "75歳で約1,060万円"], ["a5", "85歳で!約90万円!"], ["a6", "20年でついた利息は、たった約90万円"],
  ["a7", "まだ元気なのに、退職金は残りわずか", 0.2], ["a8", "翌年には!底をつきます!"],
  ["a9", "あと何年生きられるかではなく"], ["a10", "!あと何年お金が持つのか!が気になり始めます"],
  ["b1", "Bさんは、半分の1,000万円を", 0.6], ["b2", "年5％の利息がつく、20年満期の*米国債*に"],
  ["b3", "毎年*50万円*の利息が、20年間入ってきます"], ["b4", "使う100万円のうち、半分は利息から"], ["b5", "預金から出すのは、残りの50万円だけ"],
  ["b6", "夫婦で温泉に", 0.2], ["b7", "学生時代の友達と旅行に"], ["b8", "息子夫婦と孫を連れて、家族旅行に"],
  ["b9", "20年で受け取った利息は、合計*1,000万円*", 0.4],
  ["b10", "そして85歳", 0.3], ["b11", "米国債が満期を迎え、1,000万円がそのまま戻ってきます"],
  ["b12", "手元にはまだ*約1,040万円*"], ["b13", "もしものときは、妻にお金を残せる"], ["b14", "孫へのプレゼントやお年玉にも"], ["b15", "お金を使う余裕があります"],
  ["c1", "同じ2,000万円から、同じ2,000万円を使ったのに", 0.6], ["c2", "残ったお金の差は*約960万円*"],
  ["c3", "!減っていくお金!で暮らすか", 0.4], ["c4", "*入ってくるお金*で暮らすか"],
  ["c5", "お金の置き場所ひとつで", 0.3], ["c6", "*老後の暮らし方*が変わります"],
];
const TM: Record<string, number> = {};
const SUBS: [number, string][] = [];
let END = 0;
// 声（public/retire-narration.wav：AI音声の長い間を詰めて110.8秒→88.1秒）の言葉ごとの時刻から合わせた、各行の始まりの秒
const VOICE: Record<string, number> = {
  o1: 0.0, o2: 1.86, o3: 4.06, o4: 5.6, a1: 8.46, a2: 11.82, a3: 13.82, a4: 16.68, a5: 19.4, a6: 22.04, a7: 25.4, a8: 28.24, a9: 30.22, a10: 32.3,
  b1: 35.32, b2: 37.42, b3: 41.5, b4: 45.16, b5: 48.1, b6: 51.12, b7: 52.34, b8: 54.02, b9: 56.78, b10: 60.08, b11: 61.54, b12: 65.36, b13: 68.14, b14: 70.6, b15: 72.38,
  c1: 74.58, c2: 77.76, c3: 80.94, c4: 82.76, c5: 84.48, c6: 85.76,
};
{
  LINES.forEach(([k, s]) => { TM[k] = VOICE[k]; SUBS.push([VOICE[k], s]); });
  END = 88.1 + 0.9;
}
const T = (k: string) => TM[k];

// ── 計算（預金0.4%・国債5%・税金と為替なし）──
const R = 0.004;
const SA: number[] = [2000], SB: number[] = [1000];
for (let y = 1; y <= 20; y++) { SA.push(SA[y - 1] * (1 + R) - 100); SB.push(SB[y - 1] * (1 + R) - 100 + 50); }
const at20 = (arr: number[], age: number) => { const i = Math.max(0, Math.min(19.999, age - 65)); const a = Math.floor(i); return arr[a] + (arr[a + 1] - arr[a]) * (i - a); };

// ── 動きの部品 ──
const spr = (f: number, at: number, damping = 11, stiffness = 140) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness, mass: 0.9 } });
const fadeIn = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [0, 1], clamp);
const fadeOut = (f: number, at: number, d = 6) => interpolate(f - F(at), [0, d], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;

// ばねで弾んで出る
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
    return <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}><span style={{ display: "inline-block", transform: `translateY(${(1 - s) * 110}%)`, opacity: Math.min(1, s * 3) }}>{ch === " " ? " " : ch}</span></span>;
  })}</span>;
};
// メーターのように回る数字
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string; unitFs?: number }> = ({ value, fs, color, unit = "万円", unitFs }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  const digits = [...s];
  let place = digits.filter((d) => d !== ",").length - 1;
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1 }}>
      {digits.map((d, i) => {
        if (d === ",") return <span key={i} style={{ width: fs * 0.28, textAlign: "center" }}>,</span>;
        const p = place--;
        const v = raw / 10 ** p;
        const frac = p === 0 ? 0 : Math.max(0, (v % 1) - 0.85) / 0.15; // 桁上がりの直前だけ回る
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
// 回る金のコイン
const Coin: React.FC<{ s?: number; spin?: number }> = ({ s = 70, spin = 0 }) => {
  const sx = Math.cos(spin);
  const face = sx >= 0;
  return (
    <div style={{ width: s, height: s, transform: `scaleX(${Math.max(0.12, Math.abs(sx))})`, borderRadius: "50%", background: face ? `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, ${GOLDD})` : `radial-gradient(circle at 60% 40%, #F7D77A, ${GOLDD})`, border: `${Math.max(3, s * 0.06)}px solid #8A5E0B`, boxShadow: `inset 0 -${s * 0.06}px 0 rgba(0,0,0,0.18), 0 ${s * 0.08}px ${s * 0.12}px rgba(120,80,0,0.25)`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: "#7A520A", boxSizing: "border-box" }}>{face ? "¥" : ""}</div>
  );
};
// 光の粒（はじける）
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
// 放物線で飛ぶコイン（着地で光る）
const CoinArc: React.FC<{ at: number; x0: number; y0: number; x1: number; y1: number; h?: number; dur?: number; s?: number; label?: string; seed?: number }> = ({ at, x0, y0, x1, y1, h = 220, dur = 0.75, s = 64, label, seed = 1 }) => {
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
    {label && landed ? <div style={{ position: "absolute", left: x1 - 80, top: y1 - 70 - after * 60, width: 160, textAlign: "center", opacity: Math.min(1, (1.1 - after) * 2), ...K, fontSize: 36, color: GOLDD, textShadow: "0 3px 0 #fff, 2px 0 0 #fff, -2px 0 0 #fff", whiteSpace: "nowrap" }}>{label}</div> : null}
  </>;
};
// ハンコ（ドン＋土ぼこり＋画面ゆれは親で）
const Stamp: React.FC<{ c: string; at: number; children: React.ReactNode; fs?: number; rot?: number; out?: number }> = ({ c, at, children, fs = 56, rot = -5, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.3)) return null;
  const d = f - F(at);
  const sc = interpolate(d, [0, 4, 7, 10], [2.6, 0.88, 1.06, 1], clamp);
  return <div style={{ position: "relative", display: "inline-block", transform: `scale(${sc}) rotate(${rot}deg)`, opacity: fadeIn(f, at, 3) * (out !== undefined ? fadeOut(f, out) : 1) }}>
    <span style={{ display: "inline-block", border: `9px solid ${c}`, borderRadius: 18, padding: "6px 30px", ...K, fontSize: fs, lineHeight: 1.2, color: c, background: "rgba(255,255,255,0.95)", whiteSpace: "nowrap", textAlign: "center", boxShadow: `0 ${interpolate(d, [0, 6], [30, 6], clamp)}px ${interpolate(d, [0, 6], [40, 10], clamp)}px rgba(0,0,0,0.18)` }}>{children}</span>
  </div>;
};
const shakeAt = (f: number, at: number, amp = 10, dur = 0.5) => { const d = (f - F(at)) / 30; if (d < 0 || d > dur) return 0; return Math.sin(d * 70) * amp * (1 - d / dur); };
// 付箋の見出し（叩きつけて貼る）
const Sticky: React.FC<{ at: number; c: string; children: React.ReactNode; size?: number }> = ({ at, c, children, size = 50 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const s = spr(f, at, 10, 160);
  return <div style={{ transform: `translateY(${(1 - s) * -120}px) rotate(${-3 + (1 - s) * -12}deg) scale(${0.7 + 0.3 * s})`, transformOrigin: "20% 0%", opacity: Math.min(1, s * 3) }}>
    <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 28px 8px", boxShadow: `3px ${6 + (1 - s) * 20}px ${12 + (1 - s) * 20}px rgba(90,70,20,0.22)`, ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
      {children}
    </div>
  </div>;
};
const Person: React.FC<{ n: string; s: number; at: number; k?: number; out?: number; label?: string }> = ({ n, s, at, k = 0, out, label }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const p = spr(f, at, 9, 130);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  return <div style={{ opacity: Math.min(1, p * 2) * o, transform: `translateY(${(1 - p) * 120 + Math.sin(f / 10 + k) * 5}px) scale(${0.6 + 0.4 * p}, ${0.6 + 0.4 * p + Math.sin(f / 9 + k) * 0.012})`, transformOrigin: "50% 100%" }}><GenSlot name={n} size={s} label={label} /></div>;
};
const Card: React.FC<{ children: React.ReactNode; w?: number; c?: string; pad?: string }> = ({ children, w, c = INK, pad = "14px 24px" }) => (
  <div style={{ width: w, background: "#fff", border: `4px solid ${c}`, borderRadius: 22, padding: pad, boxSizing: "border-box", boxShadow: "0 16px 34px rgba(90,70,20,0.14), 0 4px 0 rgba(90,70,20,0.08)" }}>{children}</div>
);
const Block: React.FC<{ w: number; h: number; c: string; children?: React.ReactNode; fs?: number; ink?: string; shine?: number }> = ({ w, h, c, children, fs = 40, ink = "#fff", shine = 0 }) => (
  <div style={{ position: "relative", width: w, height: Math.max(0, h), borderRadius: 18, background: `linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${c}`, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink, whiteSpace: "nowrap", overflow: "hidden", boxShadow: "0 14px 28px rgba(90,70,20,0.18)" }}>
    {children}
    <div style={{ position: "absolute", top: -20, bottom: -20, width: 60, left: `${-20 + shine * 140}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", transform: "skewX(-20deg)" }} />
  </div>
);

// 枠が線で描かれてから、中身が入る（ばらちゃんの「外形→中身」）
const DrawIn: React.FC<{ at: number; w: number; h: number; c: string; children: React.ReactNode; r?: number; out?: number }> = ({ at, w, h, c, children, r = 18, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.4)) return null;
  const p = grow(f, at, 8);
  const s = spr(f, at + 0.22, 12, 170);
  const o = out !== undefined ? fadeOut(f, out, 8) : 1;
  return <div style={{ position: "relative", width: w, height: h, opacity: o }}>
    <svg width={w + 8} height={h + 8} style={{ position: "absolute", left: -4, top: -4, overflow: "visible" }}><rect x={4} y={4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={4} strokeDasharray="1 0" pathLength={1} style={{ strokeDasharray: `${p} 1` }} opacity={1 - Math.min(1, s)} /></svg>
    <div style={{ opacity: Math.min(1, s * 2), transform: `scale(${0.92 + 0.08 * s})` }}>{children}</div>
  </div>;
};
// 章の大きな番号：真ん中にぼけから出る → 縮んで左上の見出しの横へ
const CHAP: [string, string, string][] = [["a1", "01", DEP], ["b1", "02", GOLDD], ["b9", "03", GOLDD], ["c1", "04", INK]];
const cutT = (k: string) => T(k) - 0.55;
const ChapNo: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  for (const [k, n, c] of CHAP) {
    const d = t - cutT(k);
    if (d < -0.15 || d > 0.95) continue;
    const big = interpolate(d, [-0.15, 0.15], [0, 1], ease);
    const fly = interpolate(d, [0.5, 0.95], [0, 1], { ...clamp, easing: EXPO });
    const x = 540 + (150 - 540) * fly, y = 760 + (268 - 760) * fly, fs = 300 + (72 - 300) * fly;
    return <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...K, fontSize: fs, color: c, lineHeight: 1, filter: big < 1 ? `blur(${(1 - big) * 14}px)` : undefined, opacity: big, textShadow: fly < 1 ? "0 10px 30px rgba(90,70,20,0.2)" : undefined }}>{n}</div>;
  }
  return null;
};
const ChapMark: React.FC<{ k: string; n: string; c: string }> = ({ k, n, c }) => {
  const f = useCurrentFrame();
  if (tt(f) < cutT(k) + 0.95) return null;
  return <div style={{ position: "absolute", left: 150, top: 268, transform: "translate(-50%,-50%)", ...K, fontSize: 72, color: c, lineHeight: 1 }}>{n}</div>;
};
const cutFx = (t: number) => {
  for (const [k] of CHAP) {
    const d = t - cutT(k);
    if (d > -0.3 && d < 0) { const p = (d + 0.3) / 0.3; return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 - 0.04 * p }; }
    if (d >= 0 && d < 0.45) { const p = 1 - Easing.out(Easing.cubic)(d / 0.45); return { blur: 16 * p, op: 1 - 0.9 * p, sc: 1 + 0.05 * p }; }
  }
  return { blur: 0, op: 1, sc: 1 };
};
// 強調：そこだけ明るく、他は暗く＋ズーム（場面の中の座標で指定）
type Focus = { a: number; b: number; x: number; y: number; w: number; h: number; z: number };
const FOCUS = (): Focus[] => [
  { a: T("a2") + 0.2, b: T("a3") - 0.15, x: 92, y: 356, w: 580, h: 98, z: 1.25 },
  { a: T("a5") + 0.45, b: T("a6") - 0.1, x: 690, y: 1010, w: 300, h: 190, z: 1.3 },
  { a: T("a6") + 0.3, b: T("a7") - 0.15, x: 92, y: 444, w: 600, h: 112, z: 1.2 },
  { a: T("a8") + 0.3, b: T("a9") - 0.15, x: 160, y: 1020, w: 830, h: 200, z: 1.12 },
  { a: T("a10") + 0.15, b: T("b1") - 0.8, x: 92, y: 402, w: 616, h: 186, z: 1.2 },
  { a: T("b2") + 0.55, b: T("b3") - 0.1, x: 522, y: 404, w: 426, h: 320, z: 1.18 },
  { a: T("b3") + 1.4, b: T("b4") - 0.1, x: 150, y: 730, w: 830, h: 230, z: 1.12 },
  { a: T("b5") + 0.4, b: T("b6") - 0.25, x: 528, y: 1010, w: 462, h: 130, z: 1.2 },
  { a: T("b12") + 0.25, b: T("b13") - 0.25, x: 600, y: 770, w: 380, h: 120, z: 1.28 },
  { a: T("c2") + 0.6, b: T("c3") - 0.3, x: 150, y: 860, w: 840, h: 320, z: 1.0 },
  { a: T("c3") + 0.35, b: T("c4") + 0.05, x: 110, y: 380, w: 410, h: 640, z: 1.0 },
  { a: T("c4") + 0.3, b: T("c5") - 0.1, x: 560, y: 380, w: 410, h: 640, z: 1.0 },
];
const focusAt = (t: number) => {
  for (const q of FOCUS()) {
    const k = Math.min(interpolate(t, [q.a, q.a + 0.4], [0, 1], ease), interpolate(t, [q.b - 0.3, q.b], [1, 0], ease));
    if (k > 0) return { q, k };
  }
  return null;
};
const camZoom = (t: number) => {
  const fo = focusAt(t);
  // 場面ごとに、ゆっくり寄り続ける（ほぼ気づかない程度）
  let last = 0; for (const [k] of CHAP) if (t >= cutT(k)) last = cutT(k);
  const push = 1 + Math.min(0.035, (t - last) * 0.0028) + Math.sin(t * 1.3) * 0.008;
  if (!fo) return { zk: push, tx: (1 - push) * 540, ty: (1 - push) * 760, fo };
  const { q, k } = fo;
  const cx = q.x + q.w / 2, cy = q.y + q.h / 2;
  const zk = push * (1 + (q.z - 1) * k) * (1 + 0.02 * Math.min(2.5, Math.max(0, t - q.a)) * k);
  const tx = cx + (540 - cx) * 0.55 * k - cx * zk;
  const ty = cy + (760 - cy) * 0.55 * k - cy * zk;
  return { zk, tx, ty, fo };
};
const Spot: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const { zk, tx, ty, fo } = camZoom(t);
  if (!fo) return null;
  const { q, k } = fo;
  const pad = 14;
  const x = (q.x - pad) * zk + tx, y = (q.y - pad) * zk + ty, w = (q.w + pad * 2) * zk, h = (q.h + pad * 2) * zk;
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, boxShadow: `0 0 0 3000px rgba(28,20,6,${0.58 * k})`, outline: `4px solid rgba(255,255,255,${0.85 * k * (0.7 + 0.3 * Math.sin(f / 5))})`, outlineOffset: 2, pointerEvents: "none" }} />;
};

// ── グラフ ──
const GX0 = 150, GX1 = 930, GY0 = 1170, GY1 = 650;
const gx = (age: number) => GX0 + ((age - 65) / 20) * (GX1 - GX0);
const gy = (v: number) => GY0 - (v / 2000) * (GY0 - GY1);
const Axes: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const g = grow(f, at, 16);
  return (
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 500, 1000, 1500, 2000].map((v, i) => <g key={v} opacity={fadeIn(f, at + i * 0.05)}><line x1={GX0} x2={GX0 + (GX1 - GX0) * g} y1={gy(v)} y2={gy(v)} stroke="#D8CFB8" strokeWidth={2} strokeDasharray="8 8" /><text x={GX0 - 14} y={gy(v) + 9} textAnchor="end" fontSize={26} fontWeight={800} fill={SUB} fontFamily={FONT}>{v}</text></g>)}
      <text x={GX0 - 14} y={GY1 - 34} textAnchor="end" fontSize={24} fontWeight={800} fill={SUB} fontFamily={FONT} opacity={g}>万円</text>
      <line x1={GX0} x2={GX0 + (GX1 - GX0) * g} y1={GY0} y2={GY0} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {[65, 70, 75, 80, 85].map((a, i) => <text key={a} x={gx(a)} y={GY0 + 44} textAnchor="middle" fontSize={30} fontWeight={900} fill={INK} fontFamily={FONT} opacity={fadeIn(f, at + 0.1 + i * 0.06)}>{a}歳</text>)}
    </svg>
  );
};
const Series: React.FC<{ arr: number[]; upto: number; c: string; base?: number; fill?: string; w?: number; id: string; glow?: boolean }> = ({ arr, upto, c, base = 0, fill, w = 8, id, glow = true }) => {
  const f = useCurrentFrame();
  if (upto <= 65.01) return null;
  const pts: [number, number][] = [];
  for (let a = 65; a < upto; a += 0.2) pts.push([gx(a), gy(at20(arr, a) + base)]);
  const hx = gx(upto), hy = gy(at20(arr, upto) + base);
  pts.push([hx, hy]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${d} L${hx},${gy(base)} L${gx(65)},${gy(base)} Z`;
  return (
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs><linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={fill ?? c} stopOpacity={0.34} /><stop offset="1" stopColor={fill ?? c} stopOpacity={0.04} /></linearGradient></defs>
      <path d={area} fill={`url(#g${id})`} />
      {glow ? <path d={d} fill="none" stroke={c} strokeWidth={w + 10} strokeOpacity={0.15} strokeLinejoin="round" strokeLinecap="round" /> : null}
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      {upto > 67 ? (() => { const ph = (f / 50) % 1; const a = 65 + ph * (upto - 65); return <circle cx={gx(a)} cy={gy(at20(arr, a) + base)} r={10} fill="#fff" stroke={c} strokeWidth={4} opacity={Math.sin(ph * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />; })() : null}
      <circle cx={hx} cy={hy} r={22 + Math.sin(f / 4) * 4} fill={c} opacity={0.18} />
      <circle cx={hx} cy={hy} r={12} fill="#fff" stroke={c} strokeWidth={7} />
    </svg>
  );
};
const PtLabel: React.FC<{ age: number; v: number; at: number; c: string; text: string; dx?: number; dy?: number }> = ({ age, v, at, c, text, dx = 0, dy = -90 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const s = spr(f, at, 10, 170);
  return <div style={{ position: "absolute", left: gx(age) - 140 + dx, top: gy(v) + dy, width: 280, textAlign: "center", transform: `translateY(${(1 - s) * 30}px) scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 2) }}>
    <span style={{ display: "inline-block", background: "#fff", border: `5px solid ${c}`, borderRadius: 16, padding: "4px 16px", ...K, fontSize: 40, color: c, whiteSpace: "nowrap", boxShadow: "0 10px 22px rgba(0,0,0,0.12)" }}>{text}</span>
  </div>;
};
// 線からはがれて落ちる「−100万」
const FallChip: React.FC<{ at: number; x: number; y: number; seed: number }> = ({ at, x, y, seed }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0 || d > 1.4) return null;
  const rot = (rnd(seed) - 0.5) * 70 * d;
  return <div style={{ position: "absolute", left: x - 70 + (rnd(seed + 3) - 0.5) * 60 * d, top: y + 10 + 150 * d * d, transform: `rotate(${rot}deg) scale(${interpolate(d, [0, 0.15], [0.3, 1], clamp)})`, opacity: interpolate(d, [0, 0.1, 1.0, 1.4], [0, 1, 1, 0], clamp) }}>
    <span style={{ display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 30, padding: "4px 14px", borderRadius: 10, boxShadow: "0 6px 12px rgba(0,0,0,0.15)", whiteSpace: "nowrap" }}>−100万</span>
  </div>;
};

// ── 世界とカメラ（切り替え＝ブレ＋ズームの沈み込み＋スピード線）──
const XO = 0, XA = 1080, XB = 2160, XG = 3240, XC = 4320;
const CUTS: [string, number][] = [["a1", XA], ["b1", XB], ["b9", XG], ["c1", XC]];
const camAt = (t: number) => { let L = XO; for (const [k, x] of CUTS) if (t >= cutT(k)) L = x; return L; };
const World: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const L = camAt(t);
  const fx = cutFx(t);
  const { zk, tx, ty } = camZoom(t);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${fx.sc})`, transformOrigin: "50% 45%", filter: fx.blur > 0.6 ? `blur(${fx.blur}px)` : undefined, opacity: fx.op }}>
        <div style={{ position: "absolute", left: -300, top: -500, width: 1700, height: 2900, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${zk})` }}>
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
            <Intro /><SceneA /><SceneB /><SceneG /><SceneC />
          </div>
        </div>
      </div>
      <Spot />
      <ChapNo />
    </>
  );
};

// ── はじめに ──
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("a1") + 0.5) return null;
  const drop = spr(f, 0.3, 9, 120);
  const split = grow(f, T("o2") + 0.1, 16);
  const cnt = interpolate(f - F(0.4), [0, 32], [0, 2000], { ...clamp, easing: EXPO });
  const halves = t >= T("o2") + 0.1;
  return (
    <div style={{ position: "absolute", left: XO, top: 0, width: 1080, height: 1920 }}>
      <Abs x={0} y={230} style={{ width: 1080, textAlign: "center" }}><Rise at={0.15} text="もしも 退職金が" style={{ ...K, fontSize: 44, color: SUB }} /></Abs>
      {/* 2,000万円のかたまり：落ちてきて、2つに割れて左右へ */}
      {!halves ? <Abs x={270} y={320}><div style={{ transform: `translateY(${(1 - drop) * -500}px) scale(${1 + Math.max(0, 1 - drop) * 0.2}, ${1 - Math.max(0, drop - 1) * 0.3})`, transformOrigin: "50% 100%" }}>
        <Block w={540} h={150} c={GOLD} fs={88} ink={INK} shine={interpolate(t, [1.4, 2.2], [0, 1], clamp)}><Odo value={cnt} fs={88} color={INK} /></Block>
      </div></Abs> : <>
        <Abs x={270 - 140 * split} y={320 + 240 * split}><div style={{ transform: `rotate(${-6 * split}deg)` }}><Block w={270} h={150} c={DEP} fs={50}>{split > 0.6 ? "2,000万円" : ""}</Block></div></Abs>
        <Abs x={540 + 140 * split} y={320 + 240 * split}><div style={{ transform: `rotate(${6 * split}deg)` }}><Block w={270} h={150} c={GOLD} fs={50} ink={INK}>{split > 0.6 ? "2,000万円" : ""}</Block></div></Abs>
        <Burst at={T("o2") + 0.1} x={540} y={395} c={GOLD} n={16} r={140} seed={4} />
      </>}
      <Burst at={0.62} x={540} y={470} c="#C9B88A" n={14} r={160} seed={2} />
      <Abs x={130} y={740}><Person n="rt_man_a" s={310} at={T("o2") + 0.5} label="Aさん" /></Abs>
      <Abs x={640} y={740}><Person n="rt_man_b" s={310} at={T("o2") + 0.7} k={1} label="Bさん" /></Abs>
      {/* 前提カード（＝でそろえる） */}
      <Abs x={110} y={1075} style={{ display: "flex", gap: 22, alignItems: "center", width: 860, justifyContent: "center" }}>
        <FlipIn at={T("o3")}><Card pad="8px 22px"><span style={{ ...K, fontSize: 42, color: INK, whiteSpace: "nowrap" }}>2人とも 65歳</span></Card></FlipIn>
        {t >= T("o4") ? <Pop at={T("o4") + 0.1}><div style={{ width: 54, height: 54, borderRadius: "50%", background: "#7B5CF0", color: "#fff", ...K, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>＝</div></Pop> : null}
        <FlipIn at={T("o4") + 0.5}><Card pad="8px 22px" c={RED}><span style={{ ...K, fontSize: 42, color: RED, whiteSpace: "nowrap" }}>毎年 −100万円</span></Card></FlipIn>
      </Abs>
    </div>
  );
};

// ── Aさん：全部預金 ──
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("a1") - 1.2 || t > T("b1") + 0.5) return null;
  const upto = interpolate(t, [T("a3"), T("a4") + 0.3, T("a5") + 0.3], [65, 75, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const danger = t >= T("a7");
  const v = at20(SA, upto);
  const shake = shakeAt(f, T("a8") + 0.2, 14, 0.6);
  const chips = [67, 69, 71, 73, 75, 77, 79, 81, 83];
  return (
    <div style={{ position: "absolute", left: XA, top: 0, width: 1080, height: 1920, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      <ChapMark k="a1" n="01" c={DEP} /><Abs x={226} y={230}><Sticky at={T("a1") - 0.25} c={DEP} size={44}>Aさん：全部 預金</Sticky></Abs>
      <Abs x={710} y={150}><Person n="rt_man_a" s={290} at={T("a1") + 0.1} out={T("a7")} /></Abs>
      <Abs x={710} y={150}><Person n="rt_man_a_worry" s={290} at={T("a7")} /></Abs>
      <Abs x={110} y={370}><FlipIn at={T("a2")} out={T("a9") - 0.3}><Card pad="8px 20px"><span style={{ ...K, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>預金の利息　<span style={{ color: SUB }}>ほとんどつかない</span></span></Card></FlipIn></Abs>
      {/* 2,000万円が預金に入る（枠が描かれてから中身） */}
      <Abs x={110} y={480}><DrawIn at={T("a1") + 0.5} out={T("a3") - 0.3} w={430} h={130} c={DEP}><Block w={430} h={130} c={DEP} fs={52} shine={interpolate(t, [T("a1") + 1.0, T("a1") + 1.8], [0, 1], clamp)}>預金 2,000万円</Block></DrawIn></Abs>
      {t >= T("a1") + 0.9 && t < T("a3") - 0.3 ? <Abs x={570} y={500}><Pop at={T("a1") + 0.9}><div style={{ ...K, fontSize: 34, color: SUB, whiteSpace: "nowrap" }}>金利 <span style={{ color: DEP, fontSize: 52 }}>0.4%</span></div></Pop></Abs> : null}
      <Axes at={T("a3") - 0.5} />
      <Series id="a" arr={SA} upto={upto} c={danger ? RED : DEP} />
      {/* 残高メーター */}
      {t >= T("a3") && t < T("a6") ? <Abs x={110} y={460}><div style={{ ...K, fontSize: 28, color: SUB }}>{Math.floor(upto)}歳の残高</div><Odo value={v} fs={70} color={DEP} /></Abs> : null}
      {chips.map((a, i) => <FallChip key={a} at={interpolate(a, [65, 75, 85], [T("a3"), T("a4") + 0.3, T("a5") + 0.3])} x={gx(a)} y={gy(at20(SA, a))} seed={i + 1} />)}
      <PtLabel age={75} v={SA[10]} at={T("a4") + 0.3} c={DEP} text="約1,060万円" dy={-110} />
      <PtLabel age={85} v={SA[20]} at={T("a5") + 0.3} c={RED} text="約90万円" dx={-70} dy={-110} />
      {/* 20年の利息：小さなコインが1枚だけ */}
      {t >= T("a6") && t < T("a9") - 0.1 ? <Abs x={110} y={460}><div style={{ display: "flex", alignItems: "center", gap: 16, opacity: fadeIn(f, T("a6")) }}>
        <Pop at={T("a6") + 0.1}><Coin s={70} spin={(f - F(T("a6"))) / 5} /></Pop>
        <div><div style={{ ...K, fontSize: 30, color: SUB }}>20年でついた利息</div><div style={{ ...K, fontSize: 46, color: INK }}>たった <span style={{ color: RED }}>約90万円</span></div></div>
      </div></Abs> : null}
      {/* 底をつく：ひび＋ハンコ */}
      {t >= T("a8") + 0.2 ? <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[[-1, -0.6], [-0.5, -1], [0.2, -1], [0.45, -0.5]].map(([dx, dy], i) => { const g = grow(f, T("a8") + 0.2 + i * 0.03, 6); const x0 = gx(85), y0 = GY0; return <polyline key={i} points={`${x0},${y0} ${x0 + dx * 40 * g},${y0 + dy * 30 * g} ${x0 + dx * 70 * g},${y0 + dy * 75 * g} ${x0 + dx * 120 * g},${y0 + dy * 95 * g}`} fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" />; })}
      </svg> : null}
      <Burst at={T("a8") + 0.2} x={gx(85)} y={GY0} c={RED} n={14} r={120} seed={7} />
      <Abs x={180} y={gy(420)}><Stamp c={RED} at={T("a8") + 0.2} fs={52}>翌年 底をつく</Stamp></Abs>
      {/* あと何年お金が持つのか */}
      {t >= T("a9") ? <Abs x={110} y={420}><FlipIn at={T("a9")}><div style={{ background: "#fff", border: `5px solid ${RED}`, borderRadius: 30, padding: "14px 26px", boxShadow: "0 16px 30px rgba(0,0,0,0.12)", width: 580, boxSizing: "border-box" }}>
        <div style={{ position: "relative", display: "inline-block", ...K, fontSize: 32, color: SUB }}>あと何年 生きられるか
          {t >= T("a10") ? <div style={{ position: "absolute", left: 0, top: "52%", height: 5, width: `${100 * grow(f, T("a10"), 8)}%`, background: RED, borderRadius: 3 }} /> : null}
        </div>
        <div style={{ height: 60 }}>{t >= T("a10") ? <Rise at={T("a10") + 0.2} text="あと何年 お金が持つか" style={{ ...K, fontSize: 46, color: RED }} /> : null}</div>
      </div></FlipIn></Abs> : null}
    </div>
  );
};

const COINS_B = () => [0, 1, 2, 3, 4].map((i) => T("b3") + 0.3 + i * 0.5);
// ── Bさん：仕組みと旅行 ──
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("b1") - 1.2 || t > T("b9") + 0.5) return null;
  const trip = t >= T("b6") - 0.1;
  const boxesOut = trip ? fadeOut(f, T("b6") - 0.1, 8) : 1;
  const bondX = 110 + 390 + 40, boxY = 420;
  const walletX = 300, walletY = 830;
  return (
    <div style={{ position: "absolute", left: XB, top: 0, width: 1080, height: 1920 }}>
      <ChapMark k="b1" n="02" c={GOLDD} /><Abs x={226} y={230}><Sticky at={T("b1") - 0.25} c={GOLDD} size={44}>Bさん：半分を 米国債</Sticky></Abs>
      <Abs x={710} y={150}><Person n="rt_man_b" s={290} at={T("b1") + 0.1} k={1} /></Abs>
      {/* 2,000万円 → 預金1,000万＋米国債1,000万 */}
      <div style={{ opacity: boxesOut }}>
        <Abs x={110} y={boxY}><div style={{ textAlign: "center", width: 390 }}><Pop at={T("b1") + 0.1}><div style={{ ...K, fontSize: 34, color: DEP, marginBottom: 8 }}>預金</div></Pop><DrawIn at={T("b1") + 0.1} w={390} h={150} c={DEP}><Block w={390} h={150} c={DEP} fs={56}>1,000万円</Block></DrawIn></div></Abs>
        {t >= T("b1") + 0.5 ? <Abs x={bondX} y={boxY + (1 - spr(f, T("b1") + 0.5, 10, 120)) * -300}><div style={{ textAlign: "center", width: 390 }}><div style={{ ...K, fontSize: 34, color: GOLDD, marginBottom: 8 }}>米国債</div><Block w={390} h={150} c={GOLD} fs={56} ink={INK} shine={interpolate(t, [T("b2") + 0.4, T("b2") + 1.2], [0, 1], clamp)}>1,000万円</Block></div></Abs> : null}
        <Abs x={bondX + 20} y={boxY + 205}><div style={{ display: "flex", gap: 12 }}>
          <Pop at={T("b2") + 0.6} rot={-20}><span style={{ display: "inline-block", background: GOLDD, color: "#fff", ...K, fontSize: 34, padding: "6px 16px", borderRadius: 12 }}>年5%</span></Pop>
          <Pop at={T("b2") + 0.9} rot={20}><span style={{ display: "inline-block", background: INK, color: "#fff", ...K, fontSize: 34, padding: "6px 16px", borderRadius: 12 }}>20年満期</span></Pop>
        </div></Abs>
        {/* 財布（使うお金） */}
        {t >= T("b3") ? <Abs x={walletX - 120} y={walletY - 60}><Pop at={T("b3")}><div style={{ transform: `scale(${1 + COINS_B().reduce((m, at) => { const d = t - at - 0.55; return d > 0 && d < 0.35 ? Math.max(m, Math.sin((d / 0.35) * Math.PI) * 0.1) : m; }, 0)})`, transformOrigin: "50% 80%" }}><div style={{ width: 240, height: 130, borderRadius: 26, background: "#8B5E3C", border: `5px solid ${INK}`, boxSizing: "border-box", position: "relative", boxShadow: "0 14px 26px rgba(0,0,0,0.18)" }}>
          <div style={{ position: "absolute", right: -5, top: 34, width: 70, height: 58, borderRadius: "16px 0 0 16px", background: "#A9754C", border: `5px solid ${INK}` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: -50, textAlign: "center", ...K, fontSize: 30, color: INK }}>使うお金</div>
        </div></div></Pop></Abs> : null}
        {/* 毎年の利息：コインが3枚、米国債から財布へ */}
        {COINS_B().map((at, i) => <CoinArc key={i} at={at} x0={bondX + 195} y0={boxY + 120} x1={walletX} y1={walletY - 40} h={200} dur={0.55} s={66} label="+50万" seed={i + 10} />)}
        {t >= T("b3") + 0.4 ? <Abs x={bondX + 40} y={walletY - 80}><Pop at={T("b3") + 1.0}><div style={{ ...K, fontSize: 52, color: GOLDD, whiteSpace: "nowrap" }}>毎年 +50万円</div><div style={{ ...K, fontSize: 30, color: SUB }}>× 20年</div></Pop></Abs> : null}
        {/* 使う100万円＝利息50＋預金50 */}
        {t >= T("b4") ? <Abs x={110} y={980}><FlipIn at={T("b4")}>
          <div style={{ ...K, fontSize: 32, color: INK, marginBottom: 10 }}>毎年 使う100万円</div>
          <div style={{ position: "relative", display: "flex", width: 860, height: 110, border: `5px solid ${INK}`, borderRadius: 18, overflow: "hidden", background: "#EEE8DA" }}>
            <div style={{ width: `${50 * grow(f, T("b4") + 0.4, 16)}%`, background: `linear-gradient(160deg, #FFE59A, ${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}>利息 50万</div>
            <div style={{ width: `${50 * grow(f, T("b5"), 16)}%`, background: DEP, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>預金から 50万だけ</div>
          </div>
        </FlipIn></Abs> : null}
      </div>
      {/* 旅行：コインが落ちるたびに思い出が飛び出す */}
      {trip ? ([["rt_onsen", "夫婦で温泉", T("b6"), 0, 0, 340, -5], ["rt_friends_trip", "学生時代の友達と", T("b7"), 480, 80, 300, 4], ["rt_family_trip", "息子夫婦と孫と家族旅行", T("b8"), 190, 420, 360, -2]] as [string, string, number, number, number, number, number][]).map(([n, l, at, x, y, s, r], i) => t >= at - 0.5 ? <React.Fragment key={i}>
        <CoinArc at={at - 0.5} x0={540} y0={120} x1={110 + x + s / 2 + 14} y1={380 + y + s / 2} h={-60} dur={0.5} s={56} seed={20 + i} />
        {t >= at ? <Abs x={110 + x} y={380 + y}><div style={{ transform: `rotate(${r * spr(f, at, 9, 140)}deg) scale(${spr(f, at, 9, 140)})`, transformOrigin: "50% 60%" }}>
          <div style={{ background: "#fff", padding: "14px 14px 8px", boxShadow: "0 18px 34px rgba(0,0,0,0.18)", borderRadius: 10 }}>
            <GenSlot name={n} size={s} />
            <div style={{ ...K, fontSize: 30, color: INK, textAlign: "center", marginTop: 4, whiteSpace: "nowrap" }}>{l}</div>
          </div>
          <div style={{ position: "absolute", left: "50%", top: -14, width: 100, height: 30, marginLeft: -50, background: "rgba(255,229,138,0.85)", transform: "rotate(-4deg)" }} />
        </div></Abs> : null}
      </React.Fragment> : null) : null}
      {trip ? <Abs x={700} y={1100}><Pop at={T("b6") + 0.8}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Coin s={40} spin={f / 6} /><span style={{ ...K, fontSize: 30, color: GOLDD, whiteSpace: "nowrap" }}>半分は 利息から</span></div></Pop></Abs> : null}
    </div>
  );
};

// ── Bさんの20年 ──
const SceneG: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("b9") - 1.2 || t > T("c1") + 0.5) return null;
  const t0 = T("b9") + 0.3, t1 = T("b10") + 0.1;
  const upto = interpolate(t, [t0, t1], [65, 85], ease);
  const sum = interpolate(t, [t0, t1], [0, 1000], ease);
  const mature = t >= T("b11") + 1.0;
  const glow = mature ? 0.5 + Math.sin(f / 5) * 0.5 : 0;
  const family = t >= T("b13") - 0.1;
  const bandTop = gy(1000);
  return (
    <div style={{ position: "absolute", left: XG, top: 0, width: 1080, height: 1920 }}>
      <ChapMark k="b9" n="03" c={GOLDD} /><Abs x={226} y={230}><Sticky at={T("b9") - 0.25} c={GOLDD} size={44}>Bさんの20年</Sticky></Abs>
      <Abs x={560} y={210}><FlipIn at={T("b9")}><Card pad="8px 22px" c={GOLDD}><div style={{ ...K, fontSize: 26, color: SUB }}>受け取った利息の合計</div><Odo value={sum} fs={60} color={GOLDD} /></Card></FlipIn></Abs>
      <Axes at={T("b9") - 0.4} />
      {/* 米国債の帯：20年減らない金の帯 */}
      {upto > 65.01 ? <div style={{ position: "absolute", left: gx(65), top: bandTop, width: gx(upto) - gx(65), height: gy(0) - bandTop, background: `linear-gradient(180deg, rgba(255,233,160,${0.85 + glow * 0.15}), rgba(240,188,62,${0.75 + glow * 0.2}))`, border: `4px solid ${GOLDD}`, boxSizing: "border-box", borderRadius: 8, overflow: "hidden", display: "flex", alignItems: "center", paddingLeft: 30, boxShadow: mature ? `0 0 ${30 + glow * 30}px rgba(240,188,62,0.8)` : undefined }}>
        {upto > 72 ? <span style={{ ...K, fontSize: 38, color: INK, whiteSpace: "nowrap" }}>米国債 1,000万円</span> : null}
        <div style={{ position: "absolute", top: -40, bottom: -40, width: 80, left: `${((t * 0.6) % 1.4) * 100 - 20}%`, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-20deg)" }} />
      </div> : null}
      <Series id="gb" arr={SB} upto={upto} c={DEP} base={1000} />
      {/* 毎年、帯からコインが飛び出して線に入る */}
      {Array.from({ length: 20 }).map((_, i) => { const age = 65.5 + i; const at = interpolate(age, [65, 85], [t0, t1]); return <CoinArc key={i} at={at} x0={gx(age)} y0={bandTop + 40} x1={gx(age + 0.6)} y1={gy(at20(SB, Math.min(85, age + 0.6)) + 1000)} h={110} dur={0.4} s={40} label={i % 4 === 0 ? "+50万" : undefined} seed={40 + i} />; })}
      {/* 満期 */}
      {t >= T("b11") + 1.0 ? <Abs x={gx(85) - 410} y={bandTop + 50}><Stamp c={GOLDD} at={T("b11") + 1.0} fs={42} rot={-3}>満期で 戻ってくる</Stamp></Abs> : null}
      <Burst at={T("b11") + 1.0} x={gx(85) - 20} y={bandTop + 40} c={GOLD} n={18} r={160} seed={9} />
      {/* 為替の注意（大きく） */}
      <Abs x={110} y={360}><FlipIn at={T("b11") + 0.5} out={T("b12") - 0.1}><div style={{ width: 860, background: "#fff", border: `5px solid ${RED}`, borderRadius: 20, padding: "12px 22px", boxSizing: "border-box", boxShadow: "0 16px 30px rgba(0,0,0,0.12)" }}>
        <div style={{ ...K, fontSize: 34, color: RED }}>⚠ 米国債はドルで受け取ります</div>
        <div style={{ ...K, fontSize: 30, color: INK, marginTop: 4 }}>円に戻すと、為替で増えたり減ったりします</div>
      </div></FlipIn></Abs>
      <PtLabel age={85} v={SB[20] + 1000} at={T("b12")} c={GRN} text="約1,040万円" dx={-100} dy={-110} />
      {/* 家族に残せる */}
      {family ? <Abs x={110} y={300} style={{ display: "flex", gap: 30 }}>
        <div style={{ textAlign: "center" }}><Person n="rt_wife_safe" s={230} at={T("b13")} /><Pop at={T("b13") + 0.3}><div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>妻に残せる</div></Pop></div>
        <div style={{ textAlign: "center" }}><Person n="rt_otoshidama" s={230} at={T("b14")} k={2} /><Pop at={T("b14") + 0.3}><div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>孫へのお年玉</div></Pop></div>
      </Abs> : null}
      {family ? <Abs x={640} y={420}><Stamp c={GRN} at={T("b15")} fs={48} rot={4}>余裕がある</Stamp></Abs> : null}
    </div>
  );
};

// ── くらべる・締め ──
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("c1") - 1.2) return null;
  const c0 = T("c1") + 0.3, c1 = T("c2") - 0.2;
  const cu = interpolate(t, [c0, c1], [65, 85], ease);
  const last = t >= T("c3") - 0.15;
  const lastIn = fadeIn(f, T("c3") - 0.15, 8);
  const gap = grow(f, T("c2"), 14);
  return (
    <div style={{ position: "absolute", left: XC, top: 0, width: 1080, height: 1920 }}>
      <div style={{ opacity: last ? 1 - lastIn : 1, transform: `scale(${last ? 1 - lastIn * 0.08 : 1})`, transformOrigin: "50% 50%" }}>
        <ChapMark k="c1" n="04" c={INK} /><Abs x={226} y={230}><Sticky at={T("c1") - 0.25} c={INK} size={44}>2人をくらべると</Sticky></Abs>
        <Abs x={110} y={350}><div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <FlipIn at={T("c1")}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 60, height: 10, borderRadius: 5, background: RED }} /><span style={{ ...K, fontSize: 34, color: RED, whiteSpace: "nowrap" }}>Aさん：預金だけ → 減るばかり</span></div></FlipIn>
          <FlipIn at={T("c1") + 0.25}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 60, height: 10, borderRadius: 5, background: GRN }} /><span style={{ ...K, fontSize: 34, color: GRN, whiteSpace: "nowrap" }}>Bさん：利息を受け取りながら楽しむ</span></div></FlipIn>
        </div></Abs>
        <Axes at={T("c1") - 0.3} />
        <Series id="ca" arr={SA} upto={cu} c={RED} />
        <Series id="cb" arr={SB} upto={cu} c={GRN} base={1000} />
        {[66, 68, 70, 72, 74, 76, 78, 80, 82, 84].map((a, i) => { const at = interpolate(a, [65, 85], [c0, c1]); return <CoinArc key={i} at={at} x0={gx(a) - 30} y0={gy(at20(SB, a) + 1000) - 220} x1={gx(a)} y1={gy(at20(SB, a) + 1000) - 4} h={-20} dur={0.35} s={44} seed={60 + i} />; })}
        {[68, 72, 76, 80].map((a, i) => <FallChip key={a} at={interpolate(a, [65, 85], [c0, c1])} x={gx(a)} y={gy(at20(SA, a))} seed={80 + i} />)}
        {cu >= 84.9 ? <>
          <PtLabel age={85} v={SA[20]} at={T("c2") - 0.3} c={RED} text="約90万円" dx={-120} dy={-100} />
          <PtLabel age={85} v={SB[20] + 1000} at={T("c2") - 0.3} c={GRN} text="約1,040万円" dx={-120} dy={-110} />
        </> : null}
        {t >= T("c2") ? <>
          <div style={{ position: "absolute", left: gx(85) + 26, top: gy(SB[20] + 1000), width: 6, height: (gy(SA[20]) - gy(SB[20] + 1000)) * gap, background: RED, borderRadius: 3 }} />
          <div style={{ position: "absolute", left: gx(85) + 16, top: gy(SB[20] + 1000), width: 26, height: 6, background: RED }} />
          {gap > 0.95 ? <div style={{ position: "absolute", left: gx(85) + 16, top: gy(SA[20]), width: 26, height: 6, background: RED }} /> : null}
          {/* 差の部分が光る */}
          <div style={{ position: "absolute", left: gx(65), top: gy(SB[20] + 1000), width: gx(85) - gx(65), height: (gy(SA[20]) - gy(SB[20] + 1000)), background: `linear-gradient(90deg, transparent, rgba(46,160,100,${0.12 * gap}))`, pointerEvents: "none" }} />
          <Abs x={170} y={gy(720)}><Stamp c={RED} at={T("c2") + 0.4} fs={56} rot={-6}>差 約960万円</Stamp></Abs>
        </> : null}
      </div>
      {last ? <div style={{ opacity: lastIn }}>
        <EndCards />
      </div> : null}
      <FlashEnd />
    </div>
  );
};

// ── 締め：2人のカード（減る／入る）→ 縮んで上へ「置き場所」→ 全面の板で「変わる」 ──
const EndCards: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const e5 = grow(f, T("c5") - 0.15, 16);
  const coinsB = Array.from({ length: 14 }, (_, i) => T("c4") + 0.25 + i * 0.38);
  const chipsA = Array.from({ length: 9 }, (_, i) => T("c3") + 0.35 + i * 0.55);
  const bounce = coinsB.reduce((m, at) => { const d = t - at - 0.45; return d > 0 && d < 0.3 ? Math.max(m, Math.sin((d / 0.3) * Math.PI) * 0.1) : m; }, 0);
  const wallet = (sc = 1) => <div style={{ transform: `scale(${sc})`, transformOrigin: "50% 80%", width: 200, height: 110, borderRadius: 24, background: "#8B5E3C", border: `5px solid ${INK}`, boxSizing: "border-box", position: "relative", boxShadow: "0 12px 22px rgba(0,0,0,0.18)" }}>
    <div style={{ position: "absolute", right: -5, top: 28, width: 60, height: 50, borderRadius: "14px 0 0 14px", background: "#A9754C", border: `5px solid ${INK}` }} />
  </div>;
  return <>
    <div style={{ position: "absolute", left: 110, top: 380, width: 860, height: 640, transformOrigin: "50% 0%", transform: `translateY(${-200 * e5}px) scale(${1 - 0.35 * e5})` }}>
      {/* Aさん：減っていく */}
      <Abs x={0} y={0}><DrawIn at={T("c3")} w={410} h={640} c={RED} r={28}><div style={{ position: "relative", width: 410, height: 640, background: "#fff", border: `6px solid ${RED}`, borderRadius: 28, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.12)" }}>
        <Abs x={85} y={100}><Person n="rt_man_a_worry" s={240} at={T("c3") + 0.15} /></Abs>
        <Abs x={100} y={370}>{wallet(1 - Math.max(0, Math.sin((t - T("c3")) * 9)) * 0.03 * (t > T("c3") ? 1 : 0))}</Abs>
        {chipsA.map((at, i) => <FallChip key={i} at={at} x={205} y={460} seed={100 + i} />)}
        <Abs x={0} y={26} style={{ width: 410, textAlign: "center" }}><span style={{ ...K, fontSize: 50, color: RED, whiteSpace: "nowrap" }}>減っていく お金</span></Abs>
      </div></DrawIn></Abs>
      {/* Bさん：入ってくる */}
      <Abs x={450} y={0}><DrawIn at={T("c4")} w={410} h={640} c={GRN} r={28}><div style={{ position: "relative", width: 410, height: 640, background: "#fff", border: `6px solid ${GRN}`, borderRadius: 28, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.12)" }}>
        <Abs x={85} y={100}><Person n="rt_man_b" s={240} at={T("c4") + 0.15} k={1} /></Abs>
        <Abs x={105} y={370}>{wallet(1 + bounce)}</Abs>
        {coinsB.map((at, i) => <CoinArc key={i} at={at} x0={60 + rnd(i + 3) * 290} y0={-40} x1={205} y1={410} h={-30} dur={0.45} s={50} label={i % 3 === 0 ? "+50万" : undefined} seed={120 + i} />)}
        <Abs x={0} y={26} style={{ width: 410, textAlign: "center" }}><span style={{ ...K, fontSize: 50, color: GRN, whiteSpace: "nowrap" }}>入ってくる お金</span></Abs>
      </div></DrawIn></Abs>
    </div>
    {/* 置き場所のちがい */}
    {t >= T("c5") ? <>
      <Abs x={394 - 150} y={622} style={{ width: 300, textAlign: "center" }}><Pop at={T("c5") + 0.25}><span style={{ display: "inline-block", background: DEP, color: "#fff", ...K, fontSize: 38, padding: "8px 24px", borderRadius: 999, whiteSpace: "nowrap" }}>全部 預金</span></Pop></Abs>
      <Abs x={687 - 160} y={622} style={{ width: 320, textAlign: "center" }}><Pop at={T("c5") + 0.45}><span style={{ display: "inline-block", background: GOLD, color: INK, ...K, fontSize: 38, padding: "8px 24px", borderRadius: 999, whiteSpace: "nowrap" }}>半分を 米国債</span></Pop></Abs>
      <Abs x={0} y={790} style={{ width: 1080, textAlign: "center" }}><Rise at={T("c5") + 0.1} text="お金の置き場所ひとつで" step={0.05} style={{ ...K, fontSize: 70, color: INK }} /></Abs>
    </> : null}
  </>;
};
const FlashEnd: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const at = T("c6") - 0.05;
  if (t < at) return null;
  const w = grow(f, at, 6);
  const z = 1 + Math.max(0, t - at - 0.6) * 0.025;
  return <div style={{ position: "absolute", left: -300, top: -400, width: 1680, height: 2700, background: `radial-gradient(circle at 50% 30%, #3DBE7E, ${GRN} 70%)`, clipPath: `inset(0 ${100 - 100 * w}% 0 0)` }}>
    <div style={{ position: "absolute", left: 300, top: 400 + 470, width: 1080, textAlign: "center", transform: `scale(${z})`, transformOrigin: "50% 40%" }}>
      <div><Rise at={at + 0.15} text="お金の置き場所ひとつで" step={0.03} style={{ ...K, fontSize: 46, color: "rgba(255,255,255,0.85)" }} /></div>
      <div style={{ marginTop: 18 }}><Rise at={at + 0.35} text="老後の暮らし方が" step={0.04} style={{ ...K, fontSize: 84, color: "#fff" }} /></div>
      <div style={{ marginTop: 6 }}><Rise at={at + 0.75} text="変わる" step={0.1} style={{ ...K, fontSize: 230, color: "#FFE27A", textShadow: "0 10px 0 rgba(0,0,0,0.15)" }} /></div>
    </div>
    {Array.from({ length: 14 }).map((_, i) => { const d = ((t - at) * 0.5 + rnd(i)) % 1; return <div key={i} style={{ position: "absolute", left: 300 + 100 + rnd(i + 7) * 880, top: 400 + 1300 - d * 1200, width: 12, height: 12, borderRadius: 6, background: "#FFE27A", opacity: Math.sin(d * Math.PI) * 0.8 }} />; })}
  </div>;
};

// 字幕：1字ずつ光って定着（ばらちゃん）→ 次の行の直前にぼけて消える
const BR2: Record<string, number> = { "あと何年お金が持つのかが気になり始めます": 12, "使う100万円のうち、半分は利息から": 11 };
const splitAt = (plain: string) => {
  if (plain.length <= 17) return -1;
  const P = "はをにでがのてらもや、";
  let best = -1, bd = 99;
  const ci = [...plain].map((c, i) => (c === "、" ? i + 1 : -1)).filter((i) => i > 3 && i < plain.length - 3);
  if (ci.length) return ci.reduce((a, b) => (Math.abs(b - plain.length / 2) < Math.abs(a - plain.length / 2) ? b : a));
  for (let i = 4; i < plain.length - 3; i++) { if (!P.includes(plain[i - 1]) || plain[i] === "、") continue; if (/[0-9,万円%％]/.test(plain[i]) && /[0-9,]/.test(plain[i - 1])) continue; const d = Math.abs(i - plain.length / 2); if (d < bd) { bd = d; best = i; } }
  return best;
};
const TypeCap: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  SUBS.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > END || t >= T("c6") - 0.05) return null;
  const [st, raw] = SUBS[i];
  const nx = i + 1 < SUBS.length ? SUBS[i + 1][0] : END;
  const out = interpolate(t, [nx - 0.16, nx], [0, 1], clamp);
  const chars: { ch: string; m: string }[] = [];
  let m = "";
  for (const ch of raw) { if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m }); }
  const plain = chars.map((c) => c.ch).join("");
  const br = BR2[plain] ?? splitAt(plain.replace(/、/g, "、"));
  const lines = br < 0 ? [chars] : [chars.slice(0, br), chars.slice(br)];
  let idx = 0;
  return <div style={{ position: "absolute", left: 100, right: 100, top: 1336, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const at = st + (idx++) * 0.035;
      const d = t - at;
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: 50, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? 56 : 50, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)`, filter: s < 1 ? `blur(${(1 - s) * 4}px)` : undefined }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u05s", 1.05, 0.15), sf("u02s", T("o2") + 0.1), sf("u02s", T("o2") + 0.5), sf("u02s", T("o2") + 0.7), sf("u02s", T("o3")), sf("u02s", T("o4") + 0.5),
  sf("u03s", cutT("a1") - 0.25, 0.17), sf("u02s", T("a2")), sf("u02s", T("a4") + 0.3), sf("u05s", T("a5") + 0.3, 0.17), sf("u02s", T("a6") + 0.1), sf("u05s", T("a8") + 0.2, 0.19), sf("u02s", T("a10") + 0.2),
  sf("u03s", cutT("b1") - 0.25, 0.17), sf("u02s", T("b1") + 0.5), sf("u02s", T("b2") + 0.6), ...COINS_B().map((at, i) => sf("u10", at + 0.55, i ? 0.1 : 0.13)), sf("u02s", T("b4")), sf("u02s", T("b6")), sf("u02s", T("b7")), sf("u02s", T("b8")),
  sf("u03s", cutT("b9") - 0.25, 0.16), sf("u10", T("b9") + 0.8, 0.1), sf("u10", T("b9") + 1.6, 0.1), sf("u05s", T("b11") + 1.0, 0.16), sf("u02s", T("b12")), sf("u02s", T("b13")), sf("u02s", T("b14")), sf("u10", T("b15"), 0.14),
  sf("u03s", cutT("c1") - 0.25, 0.16), sf("u05s", T("c2") + 0.4, 0.18), sf("u02s", T("c3")), sf("u02s", T("c4")), sf("u04", T("c6"), 0.15),
];
export const RETIRE_V3_FRAMES = F(END + 0.5);
export const RetireV3: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const sway = Math.sin(f / 37) * 6, swayY = Math.cos(f / 47) * 7;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <Audio src={staticFile("retire-narration.wav")} />
      <SfxTrack cues={CUES()} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px)` }}>
        <World />
      </AbsoluteFill>
      {/* 注意書き：最初は大きく、そのあと字幕の上に小さく残す */}
      {t >= T("o4") + 0.6 && t < T("a1") - 0.4 ? <div style={{ position: "absolute", left: 110, top: 1192, width: 860 }}><FlipIn at={T("o4") + 0.6}><div style={{ background: "rgba(255,255,255,0.96)", border: `4px dashed ${SUB}`, borderRadius: 16, padding: "8px 18px", ...K, fontSize: 30, color: INK, lineHeight: 1.3, textAlign: "center" }}>※イメージです。預金金利0.4%・米国債5%で計算。税金・為替は考えていません</div></FlipIn></div> : null}
      {t >= T("a1") && t < T("c6") - 0.05 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...B, fontSize: 30, color: INK, background: "#FFFDF6", borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>※イメージ（預金0.4%・米国債5%・税金と為替は考えない）</div>
      </div> : null}
      {t < T("c6") - 0.05 ? <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: "#FFFDF6", boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} /> : null}
      <TypeCap />
    </AbsoluteFill>
  );
};
