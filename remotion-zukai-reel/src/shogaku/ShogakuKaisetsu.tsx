import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MINCHO, minchoCss } from "../components/mincho";

// ════════════════════════════════════════════════════════════════════
//  奨学金：実写トーク「ってことで今回は奨学金の基本的な全体像について解説します」（4.63秒）
//  v1：キャップカットの参考（白の明朝・パッと切り替え）
//  v2：トークリールの型から（ふわっと・積み上げ・金・白い箱）
//  v4（1/2）：今回は・解説します＝上から降ってくる、全体像の白い箱＝下から上がる（位置で測り直した値）
//  v3（1/2）：のり先生の出方（references/talk-reel-telop.md「テロップの出方」60fpsで測った値）に合わせる
//   ・前のテロップはパッと消える（消える動きなし）
//   ・ってことで＝B パッと／今回は・解説します＝A ぼかしフェード（約4コマ空白→約3コマでくっきり）
//   ・奨学金の＝F 光って出る（黄の字に強い光→約5コマで光が引く）
//   ・基本的な＝E 下の行が2倍くらいの大きさ・ぼけから縮んで約3コマで定位置（上の行は動かない）
//   ・全体像＝C 白い箱ごとぼけて出て約3コマでくっきり、「について」はAで続く
//  効果音は入れない（1/2 たいちさん）
//  実写 public/private/shogaku-kaisetsu.mp4 は個人素材なので GitHub に入れない
// ════════════════════════════════════════════════════════════════════
const END = 4.63;
// v7（1/2 たいちさん「プロ感がない・字が大きい・解説しますは枠を超える」→ 女性のインスタ（ref3）の見た目に寄せる）
//  ・字＝白の極太ゴシック（M PLUS 1p Black）・字間を少し詰める・影は黒のやわらかいにじみ（くっきりした落ち影にしない）
//  ・大きさ＝1文字100〜130px（前は137〜170）。1行の幅は画面の約6〜7割まで（参考は約400〜700px）
//  ・場所＝胸の上（参考は画面の真ん中あたり y≈920〜1030。顔・口元にかからない高さ）
// 1/2 たいちさん「顔と被ってる」→ 参考（女性）を測った：あご→字の上 約68px（1080幅）＝眉〜あごの長さの約3割。
// たいちさんはあご≈1055・眉〜あご≈245 → 字の上を約1130にする。1行目の位置は動かさず、2行目は下に足す
// 2行の間は字の高さの約3〜4割あける（参考の女性を測定：字76px・間26px）
const TOP = 1130;
const Y = TOP + 62; // 1行のときの字の中心（字の大きさ約120px）
const XS = 0; // 1/2 たいちさん「真ん中に寄ってない」→ 1行は必ず画面の真ん中
const GOTH = "TkGoth";
const gothCss = `@font-face{font-family:${GOTH};src:url(${staticFile("fonts/deco/MPLUS1p-Black.ttf")});}`;
// 1/2：白いセーターの上で字が溶けないよう、字のすぐ周りに濃い黒のにじみを足した（のり先生まとめ①）
// v8（1/2 たいちさん）：キャップカットの設定に合わせる＝字「セリフ太字」＋シャドウ 不透明度90%・ぼかし20
//  セリフ太字＝Noto Serif JP 900 とほぼ同じ形（たいちさんの動画「10%を超えて」と照合 0.85〜0.94）
const SH = "3px 4px 14px rgba(0,0,0,0.9)";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const T = { kimi: 0.66, shogaku: 1.27, kihon: 2.03, zentai: 2.64, kaisetsu: 3.78 };
const F = (t: number) => Math.round(t * 30);

// 位置で測り直した出方（1/2）：のり先生は -21→-9→-3→0（上から）／+42→+24→+12→+3→0（下から）と約5コマで減速して止まる
// dir=-1 上から降ってくる、dir=+1 下からスッと上がる。dist は字の高さに合わせた距離(px)
// 出た1コマ目は距離いっぱい・半分見えている → 2次の減速で止まる。上から＝3コマ（-40→-18→-4→0、のり先生 -38→-16→-5→0）、下から＝4コマ（+90→+51→+22→+5→0、のり先生 +77→+44→+22→+5→0）
const easeOut = (x: number) => 1 - Math.pow(1 - x, 2);
const moveIn = (f: number, a: number, dir: -1 | 1, dist: number, delay = 1, dur = 4): React.CSSProperties => {
  const s0 = F(a) + delay;
  if (f < s0) return { opacity: 0 };
  const x = interpolate(f, [s0, s0 + dur], [0, 1], cl);
  const p = interpolate(f, [s0, s0 + 2], [0.5, 1], cl);
  return { opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateY(${dir * dist * (1 - easeOut(x))}px)` };
};
// ★辞典 D1「上から降ってくる」（1/2 のり先生を2か所で実測・2か所とも同じ値＝キャップカットの同じプリセット）
//  ・前のテロップが消えてから空白3コマ → 出た1コマ目から、上104pxから7コマの3次の減速（(1-t)^3）で定位置へ
//    実測（1080幅）：-104 → -67 → -38 → -18 → -7 → -2 → 0
//  ・うすさ：0.35 → 0.65 → 0.87 → 0.97 → 1（ぼけなし・大きさ変化なし）
const D1_OP = [0.35, 0.65, 0.87, 0.97, 1];
const dropD1 = (f: number, a: number): React.CSSProperties => {
  const s0 = F(a) + 1;
  const k = f - s0;
  if (k < 0) return { opacity: 0 };
  const t = Math.min(1, k / 7);
  return { opacity: D1_OP[Math.min(k, 4)], transform: `translateY(${-104 * Math.pow(1 - t, 3)}px)` };
};
// ★辞典 D3「横から入ってくる」（試作 1/2：のり先生「このおかげで」を実測）
//  左から -390 → -170 → -65 → 0（1080幅）の3コマで止まる。動いている間は横だけ強くブレる（速さに比例）
const D3_X = [-390, -170, -65, 0];
const D3_OP = [0.5, 0.8, 0.92, 1];
const D3_BLUR = [70, 35, 14, 0];
const slideD3 = (f: number, a: number): { style: React.CSSProperties; hblur: number } => {
  const k = f - (F(a) + 1);
  if (k < 0) return { style: { opacity: 0 }, hblur: 0 };
  const i = Math.min(k, 3);
  return { style: { opacity: D3_OP[i], transform: `translateX(${D3_X[i]}px)` }, hblur: D3_BLUR[i] };
};
// ★辞典 D4「グワーンと濃くなる」（試作 1/2：のり先生「そう思うかも」を実測）
//  その場で 1.21倍・うすさ0.55 → 1.18倍・0.75 → 1.0倍・1（3コマ）。位置は動かない
const D4_SC = [1.21, 1.18, 1.0];
const D4_OP = [0.55, 0.75, 1];
const growD4 = (f: number, a: number): React.CSSProperties => {
  const k = f - (F(a) + 1);
  if (k < 0) return { opacity: 0 };
  const i = Math.min(k, 2);
  return { opacity: D4_OP[i], transform: `scale(${D4_SC[i]})`, filter: i < 2 ? "blur(1.5px)" : undefined };
};
// ★辞典 D6「光って出る」（試作 1/2：のり先生「勉強の楽しさ」を実測）
//  出た瞬間から字は100%の濃さ。全体がぼけて強く光り、6コマで引く。影は光が消えた4コマ目から出る
//  ぼけ(px,1080幅) 25→20→6→4→2→0（出来上がりのくっきり度をのり先生と照合して調整） ／ 光 1→0.87→0.62→0.26→0→0 ／ 影 0→0→0→0→0.5→1
const D6_BLUR = [25, 20, 6, 4, 2, 0];
const D6_GLOW = [1, 0.87, 0.62, 0.26, 0, 0];
const D6_SHADOW = [0, 0, 0, 0, 0.5, 1];
const glowD6 = (f: number, a: number) => {
  const k = f - (F(a) + 1);
  if (k < 0) return { hide: true, blur: 0, glow: 0, sh: 1 };
  const i = Math.min(k, 5);
  return { hide: false, blur: D6_BLUR[i], glow: D6_GLOW[i], sh: D6_SHADOW[i] };
};
const shadowA = (sa: number) => `3px 4px 14px rgba(0,0,0,${0.9 * sa})`;
const glowShadow = (g: number) => g > 0 ? `0 0 12px rgba(255,248,170,${g}), 0 0 30px rgba(255,236,110,${g}), 0 0 60px rgba(255,220,80,${0.8 * g})` : "";
const joinSh = (...xs: string[]) => xs.filter(Boolean).join(", ") || "none";
// ★辞典 D7「下の行が大きい字から縮んで入る」（試作 1/2：のり先生「知ってもらう しかない」を実測）
//  その行の中心で 2.4倍 → 1.85倍 → 1.12倍 → 1倍（4コマ）、うすさ 0.5→0.8→0.92→1、ぼけ 11→7→4→0px。上の行は動かない
const D7_SC = [2.4, 1.85, 1.12, 1.0];
const D7_OP = [0.5, 0.8, 0.92, 1];
const D7_BLUR = [11, 7, 4, 0];
const shrinkD7 = (f: number, a: number): React.CSSProperties => {
  const k = f - (F(a) + 1);
  if (k < 0) return { opacity: 0 };
  const i = Math.min(k, 3);
  return { opacity: D7_OP[i], transform: `scale(${D7_SC[i]})`, filter: D7_BLUR[i] ? `blur(${D7_BLUR[i]}px)` : undefined };
};
type Anim = "D1" | "D3" | "D4";
const animStyle = (kind: Anim, f: number, a: number): { style: React.CSSProperties; hblur: number } =>
  kind === "D3" ? slideD3(f, a) : kind === "D4" ? { style: growD4(f, a), hblur: 0 } : { style: dropD1(f, a), hblur: 0 };
// 横ブレ用のSVGフィルター（横方向だけぼかす）
const HBlur: React.FC<{ id: string; sd: number }> = ({ id, sd }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={`${sd} 0`} /></filter></svg>
);
// 動かないフェード（「について」用）
const fadeA = (f: number, a: number): React.CSSProperties => {
  const p = interpolate(f, [F(a) + 1, F(a) + 4], [0, 1], cl);
  return { opacity: p, filter: `blur(${(1 - p) * 10}px)` };
};

// ── v5（1/2 たいちさん「ってことで・今回は・解説します にもっとアニメーション／テロップを変えても」）──
// 場面×テロップ表（ref3/SCENE_TELOP.md）の役わりで見た目と出方を変える。値は参考3本を1コマずつ測ったもの（ref3/MATOME.md）
//  ・ってことで＝つなぎ → 手書きペン＋D8 下からポヨン（dy +46 → -3 → -52 → -29 → 0、1コマ目だけ濃さ0.4）
//  ・今回は＝前振り → 少し小さく、D3 横から（横ブレ）
//  ・解説します＝決めぜりふ → 大きく、D17 光ワイプ（明るさ1.66倍の光で3コマ → 左から順にくっきり、約12コマで止まる）
const D8_Y = [46, -3, -52, -29, 0];
const poyonD8 = (f: number, a: number): React.CSSProperties => {
  const k = f - F(a);
  if (k < 0) return { opacity: 0 };
  return { opacity: k === 0 ? 0.4 : 1, transform: `translateY(${D8_Y[Math.min(k, 4)]}px) rotate(-3deg)` };
};
const Wipe17: React.FC<{ f: number; a: number; fs: number; children: string }> = ({ f, a, fs, children }) => {
  const k = f - (F(a) + 1);
  if (k < 0) return null;
  const p = k < 3 ? 0 : 1 - Math.pow(1 - Math.min(1, (k - 3) / 10), 2); // 左から晴れる割合
  const glow: React.CSSProperties = { filter: `brightness(1.66) blur(${k < 3 ? 7 : 5}px)`, textShadow: "0 0 30px rgba(255,255,255,0.9)" };
  return <><Sparks k={k} fs={fs} /><div style={{ position: "absolute", left: 0, width: 1080, top: Y - fs * 0.6, textAlign: "center", fontFamily: MINCHO, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: "#fff", whiteSpace: "nowrap", transform: `scale(${punch(k)})`, transformOrigin: "540px 60%" }}>
    <div style={{ position: "relative", textShadow: SH, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, ...glow, clipPath: `inset(-20% -5% -20% ${p * 100}%)`, opacity: p >= 1 ? 0 : 1 }}>{children}</div>
  </div></>;
};
const PEN = "TkPen";
const penCss = `@font-face{font-family:${PEN};src:url(${staticFile("fonts/deco/KleeOne-SemiBold.ttf")});}`;

// ── v6（1/2 たいちさん）──
//  ・ってことで＝ふつうの白（少し大きめ・ぼけ → 等倍・くっきり、約4コマ）
//  ・今回は＝もっと大きく＋右から勢いよく入って少し行き過ぎて戻る（横ブレつき）
//  ・解説します＝光ワイプのまま＋遊び心：「ドドン」の2打に合わせて2回ドンと跳ねる、2打目で光の線が飛ぶ
const stdIn = (f: number, a: number): React.CSSProperties => {
  const k = f - F(a);
  if (k < 0) return { opacity: 0 };
  const p = Math.min(1, k / 4);
  return { opacity: 0.25 + 0.75 * p, transform: `scale(${1.08 - 0.08 * p})`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined };
};
// v9（1/2 たいちさん「左からシュって勢いよく」）：画面の外（左）から3コマで飛び込み、少し行き過ぎて戻る。動いている間は横に強くブレる
const R_X = [-1150, -420, -95, 24, 8, 0];
const R_BLUR = [95, 65, 24, 4, 0, 0];
const R_OP = [1, 1, 1, 1, 1, 1];
const slideR = (f: number, a: number): { style: React.CSSProperties; hblur: number } => {
  const k = f - (F(a) + 1);
  if (k < 0) return { style: { opacity: 0 }, hblur: 0 };
  const i = Math.min(k, 5);
  return { style: { opacity: R_OP[i], transform: `translateX(${R_X[i]}px)` }, hblur: R_BLUR[i] };
};
export const DODON = [14, 18]; // u22 の2打は0.115秒差（約3.5コマ） // 解説します の出始めから何コマ目に「ドン」「ドン」か（効果音もここに合わせる）
const PUNCH = [1, 1.16, 1.1, 1.03, 1];
const punch = (k: number) => {
  let sc = 1;
  DODON.forEach((d, j) => { const i = k - d; if (i >= 0 && i < PUNCH.length) sc = 1 + (PUNCH[i] - 1) * (j === 1 ? 1.35 : 1); });
  return sc;
};
const Sparks: React.FC<{ k: number; fs: number }> = ({ k, fs }) => {
  const i = k - DODON[1];
  if (i < 0 || i > 9) return null;
  const p = i / 9;
  const rays = [-160, -120, -60, -20, 20, 60, 120, 160, 200, 250, 290, 340];
  return <svg style={{ position: "absolute", left: 0, top: Y - 300, width: 1080, height: 600, overflow: "visible" }}>
    {rays.map((deg, j) => {
      const r = (deg * Math.PI) / 180, w = fs * 2.9, h = fs * 0.95;
      const r0 = 1 + p * 0.35, r1 = r0 + 0.25 * (1 - p);
      const x0 = 540 + Math.cos(r) * w * r0 * 0.5, y0 = 300 + Math.sin(r) * h * r0, x1 = 540 + Math.cos(r) * w * r1 * 0.5, y1 = 300 + Math.sin(r) * h * r1;
      return <line key={j} x1={x0} y1={y0} x2={x1} y2={y1} stroke={j % 3 === 0 ? "#FFE14A" : "#fff"} strokeWidth={10 * (1 - p) + 2} strokeLinecap="round" opacity={1 - p} style={{ filter: "drop-shadow(0 0 6px rgba(0,0,0,0.6))" }} />;
    })}
  </svg>;
};
const GAP = 2; // D1 の前の空白：F(a)-2, F(a)-1, F(a) の3コマ

// C. 白い箱：下から90pxスッと上がる（のり先生「当時歴代最高点」の箱と同じ動き）
const boxC = (f: number, a: number): React.CSSProperties => moveIn(f, a, 1, 90, 0);

// E. 下の行：2倍・ぼけから縮んで3コマで定位置
const zoomE = (f: number, a: number): React.CSSProperties => {
  const p = interpolate(f, [F(a), F(a) + 3], [0, 1], cl);
  return { opacity: 0.4 + 0.6 * p, transform: `scale(${2 - p})`, filter: `blur(${(1 - p) * 9}px)` };
};

// 金の字（2層）。D6 の光・影をうける
const Glow: React.FC<{ f: number; a: number; children: string }> = ({ f, a, children }) => {
  const d = glowD6(f, a);
  return <span style={{ position: "relative", display: "inline-block", opacity: d.hide ? 0 : 1 }}>
    <span style={{ color: "#6B4300", WebkitTextStroke: "6px #6B4300", textShadow: joinSh(glowShadow(d.glow), d.sh > 0 ? shadowA(d.sh) : "") }}>{children}</span>
    <span style={{ position: "absolute", left: 0, top: 0, textShadow: "none", background: "linear-gradient(180deg, #FFF8C2 10%, #FFE14A 50%, #F0B320 90%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{children}</span>
  </span>;
};

const Row: React.FC<{ y: number; fs: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, fs, style, children }) => (
  <div style={{ position: "absolute", left: XS, width: 1080, top: y - fs * 0.6, textAlign: "center", fontFamily: MINCHO, fontWeight: 900, fontSize: fs, lineHeight: 1.2, letterSpacing: "0", color: "#fff", whiteSpace: "nowrap", textShadow: SH, ...style }}>{children}</div>
);

export const SHOGAKU_KAISETSU_FRAMES = Math.round(END * 30);
// telopOnly：テロップだけ（背景透明）。キャップカットで実写に重ねる用（ProRes 4444 の .mov で書き出す）
export const ShogakuKaisetsu: React.FC<{ telopOnly?: boolean; kimiAnim?: Anim; kaisetsuAnim?: Anim }> = ({ telopOnly = false, kimiAnim = "D3", kaisetsuAnim = "D1" }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  let body: React.ReactNode = null;
  if (f < F(T.kimi) - GAP) body = <Row y={Y} fs={120} style={stdIn(f, 0)}>ってことで</Row>; // v6 ふつうの白
  else if (f < F(T.kimi)) body = null; // A の前の空白
  else if (t < T.shogaku) { const m = slideR(f, T.kimi); body = <><HBlur id="hb1" sd={m.hblur} /><Row y={Y} fs={145} style={{ ...m.style, ...(m.hblur ? { filter: "url(#hb1)" } : {}) }}>今回は</Row></>; }
  else if (t < T.zentai) {
    const two = t >= T.kihon;
    body = <>
      <Row y={Y} fs={135} style={(() => { const d = glowD6(f, T.shogaku); return { filter: d.blur ? `blur(${d.blur}px)` : undefined, textShadow: "none" }; })()}><Glow f={f} a={T.shogaku}>奨学金</Glow><span style={{ fontSize: 108, opacity: glowD6(f, T.shogaku).hide ? 0 : 1, textShadow: joinSh(glowShadow(glowD6(f, T.shogaku).glow), glowD6(f, T.shogaku).sh > 0 ? shadowA(glowD6(f, T.shogaku).sh) : "") }}>の</span></Row>
      {two ? <Row y={Y + 145} fs={104} style={shrinkD7(f, T.kihon)}>基本的な</Row> : null}
    </>;
  } else if (f < F(T.kaisetsu) - GAP) {
    body = <Row y={Y} fs={106} style={{ textShadow: "none" }}>
      <span style={{ display: "inline-block", background: "#fff", color: "#111", padding: "0 14px", marginRight: 10, lineHeight: 1.15, boxShadow: "4px 6px 12px rgba(0,0,0,0.5)", ...boxC(f, T.zentai) }}>全体像</span>
      <span style={{ display: "inline-block", textShadow: SH, ...fadeA(f, T.zentai + 2 / 30) }}>について</span>
    </Row>;
  } else if (f < F(T.kaisetsu)) body = null;
  else body = <Row y={Y} fs={142} style={dropD1(f, T.kaisetsu)}>解説します</Row>; // v7 最初の版の出方（D1 上から降ってくる）。光の線はやめた
  return <AbsoluteFill style={{ backgroundColor: telopOnly ? "transparent" : "#000" }}>
    <style>{minchoCss + penCss + gothCss}</style>
    {telopOnly ? null : <OffthreadVideo src={staticFile("private/shogaku-kaisetsu.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
    {body}
  </AbsoluteFill>;
};
