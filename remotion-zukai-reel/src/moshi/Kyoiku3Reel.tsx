import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, CREAM, tt, EXPO, spr, fadeIn, fadeOut, punch, Abs, Pop, Rise, Burst, Note, TypeCap, Paper, Count, buildTiming } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 子どもの教育資金500万円を3人が別々の場所に置いたら（AI音声・全部図解）
//  台本：assets/moshi/script_kyoiku_3nin.md ／ 画像：assets/moshi/kyoiku3_images.md
//  型：3つの「びん（置き場所）」を最後まで並べて置く ＋ 上に子どもの年齢の道（6→18歳）
//   ・お金の量＝びんの中の水位（株＝緑・債券など＝オレンジ・銀行＝青）
//   ・暴落で緑の水位がガクッと下がる ・学費150万円のかたまりが、びんから学費の封筒へ飛ぶ
//   ・まとめは「1つのびんを3つに分ける」＋線でつながる役割の札
//  計算：銀行0.5%・債券など1%・株は仮の値動き（暴落は−42%＝2008年の世界の株）。税金・手数料は考えない
// ════════════════════════════════════════════════════════════════════
const ORG = "#EF8A3C", ORGD = "#C9661C", GRND = "#3F7F2A";
const COL = { A: DEP, B: GRN, C: ORG } as const;
type P = keyof typeof COL;

// ── 台本（字幕）── [キー, 字幕（*緑* !赤! |改行）]
const LINES: [string, string][] = [
  ["o1", "もしも、子どもの教育資金*500万円*を"], ["o2", "3人が別々の場所に置いたら"], ["o3", "子どもは6歳"], ["o4", "大学まで、あと12年"],
  ["p1", "Aさんは、全部銀行に"], ["p2", "減らないのが一番"], ["p3", "Bさんは、全部株に"], ["p4", "増やすなら株"],
  ["p5", "Cさんは、半分を株に"], ["p6", "もう半分は、株とは異なる|値動きや特徴を持つ資産に分けました"],
  ["g1", "子どもが大きくなるにつれて"], ["g2", "BさんもCさんも|資産が*増えて*いきました"], ["g3", "私立でも行かせてあげられる"], ["g4", "そう思っていました"],
  ["c1", "ところが、大学入学の3年前"], ["c2", "株が!暴落!"], ["c3", "大学の4年間で戻るのかは、|誰にも分かりません"],
  ["j1", "そして春、合格発表"], ["j2", "私立大学なら、1年目に納めるお金は|平均で約150万円"], ["j3", "4年間で約480万円とすると"], ["j4", "決して小さな金額ではありません"],
  ["b1", "Bさんは、喜んだその足で"], ["b2", "下がったままの株を!売りました!"], ["b3", "株が戻らなければ"], ["b4", "2年目も、3年目も、|売り続けることになります"],
  ["d1", "一方Cさんは"], ["d2", "株以外に準備していた資産から|学費を払うことにしました"], ["d3", "下がった株を無理に売らず"], ["d4", "戻るのを*待つ*という選択肢があります"],
  ["a1", "Aさんも、暴落の影響を受けずに|学費を払えました"],
  ["i1", "ただ、物価が毎年2％上がると"], ["i2", "12年でお金の価値は!約2割!減ります"], ["i3", "通帳に530万円あっても"], ["i4", "今の約420万円分の|価値しかありません"],
  ["s1", "同じ500万円からスタートした3人"], ["s2", "増やすことも、|減らさないことも大事"], ["s3", "でも、教育資金には|*使う時期*が決まっています"],
  ["s4", "物価の上昇に備えて増やす株"], ["s5", "株とは異なる特徴を持つ|債券などの資産"], ["s6", "そして、すぐに使える現金"],
  ["s7", "増やすことだけでなく"], ["s8", "必要なときに*使えるかどうか*"], ["s9", "どれか一つに偏らず"], ["s10", "使う時期や目的に合わせて|*資産を分けておく*ことが大切です"],
];
// 声（public/kyoiku3-narration.wav：Fish Audio 情熱大陸・drama-3・1.35倍・間を詰めた87.9秒 12/24）の各行の始まり
const VOICE: Record<string, number> = {
  o1: 0.0, o2: 2.58, o3: 4.4, o4: 5.3, p1: 6.64, p2: 8.36, p3: 9.48, p4: 11.16, p5: 12.4, p6: 14.1,
  g1: 17.78, g2: 19.0, g3: 21.5, g4: 22.98, c1: 23.9, c2: 26.12, c3: 27.16,
  j1: 29.64, j2: 31.36, j3: 35.44, j4: 37.9, b1: 39.88, b2: 41.66, b3: 43.22, b4: 44.42,
  d1: 47.28, d2: 48.26, d3: 51.44, d4: 53.08, a1: 54.74, i1: 58.12, i2: 60.3, i3: 62.78, i4: 64.56,
  s1: 67.2, s2: 69.24, s3: 71.22, s4: 73.82, s5: 75.76, s6: 78.48, s7: 80.22, s8: 81.48, s9: 83.28, s10: 84.62,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 87.64);
export const K3_END = VOICE_END + 0.35;
export const KYOIKU3_FRAMES = Math.ceil(K3_END * 30);

const S_MAIN = () => T("p1") - 0.3;
const S_SUM = () => T("s2") - 0.3;

// 画像（横長もそのまま入る）
const Pic: React.FC<{ n: string; w: number; h: number }> = ({ n, w, h }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: w, height: h, objectFit: "contain", display: "block" }} />
  : <div style={{ width: w, height: h, border: `3px dashed ${SUB}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: SUB }}>{n}</div>;
const Face: React.FC<{ p: P; s: number }> = ({ p, s }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", background: "#fff", border: `${Math.max(4, s * 0.07)}px solid ${COL[p]}`, boxShadow: "0 8px 16px rgba(90,70,20,0.18)", boxSizing: "border-box" }}>
    <Pic n={`ed_face_${p.toLowerCase()}`} w={s - 2 * Math.max(4, s * 0.07)} h={s - 2 * Math.max(4, s * 0.07)} />
  </div>
);
const chip = (bg: string, fs: number, extra?: React.CSSProperties): React.CSSProperties => ({ display: "inline-block", background: bg, color: "#fff", borderRadius: 14, padding: "4px 18px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.14)", ...extra });

// ── 子どもの年齢（声に合わせて進む）──
const AGEK = (): [number, number][] => [[T("g1") - 0.1, 6], [T("c1") - 0.1, 15], [T("c3") + 0.3, 15], [T("j1") - 0.05, 18]];
const ageAt = (t: number) => { const k = AGEK(); if (t <= k[0][0]) return 6; for (let i = 1; i < k.length; i++) { if (t <= k[i][0]) { const [t0, a0] = k[i - 1], [t1, a1] = k[i]; return a0 + (a1 - a0) * ((t - t0) / Math.max(0.001, t1 - t0)); } } return 18; };

// ── お金の量（万円）──
const BASE15 = Math.pow(1.05, 9) * (1 + 0.035 * Math.sin(9 * 2.3));
const stockMul = (a: number, t: number) => {
  if (a <= 15) return Math.pow(1.05, a - 6) * (1 + 0.035 * Math.sin((a - 6) * 2.3));
  const k = interpolate(t, [T("c2") + 0.1, T("c2") + 0.6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return BASE15 * (1 - 0.42 * k) * (1 + 0.01 * (a - 15));
};
type Layer = { v: number; c: string; lab?: string };
const PAY = 150;
const payK = (t: number, at: number) => interpolate(t, [at, at + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
const PAY_AT = () => ({ B: T("b2") + 0.35, C: T("d2") + 0.9, A: T("a1") + 0.7 });
const layersAt = (p: P, t: number): Layer[] => {
  const a = ageAt(t);
  // 最初のびんに入る
  const fillAt = { A: T("p1") + 0.2, B: T("p3") + 0.2, C: T("p5") + 0.2 }[p];
  const fill = interpolate(t, [fillAt, fillAt + 0.7], [0, 1], { ...clamp, easing: EXPO });
  const back = interpolate(t, [T("s1") + 0.1, T("s1") + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }); // 500万円に巻き戻す
  const lerp = (v: number, v0: number) => (v * (1 - back) + v0 * back) * fill;
  const pk = payK(t, PAY_AT()[p]) * PAY;
  if (p === "A") return [{ v: lerp(500 * Math.pow(1.005, a - 6) - pk, 500), c: DEP, lab: "銀行" }];
  if (p === "B") return [{ v: lerp(500 * stockMul(a, t) - pk, 500), c: GRN, lab: "株" }];
  // C：下が債券など、上が株
  const cFill2 = interpolate(t, [T("p6") + 0.3, T("p6") + 1.0], [0, 1], { ...clamp, easing: EXPO });
  return [
    { v: lerp(250 * Math.pow(1.01, a - 6) - pk, 250) * cFill2, c: ORG, lab: "債券など" },
    { v: lerp(250 * stockMul(a, t), 250), c: GRN, lab: "株" },
  ];
};

// ── 配置 ──
const JX: Record<P, number> = { A: 230, B: 540, C: 850 };
const JW = 226, JBOT = 948, JTOP = 574, SC = 368 / 800; // 800万円＝368px
const TL0 = 150, TL1 = 930, TLY = 318;
const AX = (a: number) => TL0 + ((a - 6) / 12) * (TL1 - TL0);

// びん（ガラスの入れ物）
const Jar: React.FC<{ p: P; layers: Layer[]; dim: number; label?: React.ReactNode; f: number; at: number; t: number }> = ({ p, layers, dim, label, f, at, t }) => {
  if (t < at) return null;
  const s = spr(f, at, 12, 160);
  let acc = 0;
  const H = JBOT - JTOP;
  const total = layers.reduce((x, l) => x + Math.max(0, l.v), 0);
  const ph = f * 0.12;
  return <div style={{ position: "absolute", left: JX[p] - JW / 2, top: JTOP, width: JW, height: H, opacity: Math.min(1, s * 2) * (1 - dim * 0.62), transform: `scale(${0.8 + 0.2 * s})`, transformOrigin: "50% 100%" }}>
    {/* 口 */}
    <div style={{ position: "absolute", left: 18, right: 18, top: -18, height: 22, borderRadius: 10, background: "#fff", border: `5px solid ${INK}`, boxSizing: "border-box" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "30px 30px 44px 44px", background: "rgba(255,255,255,0.62)", border: `6px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 16px 30px rgba(90,70,20,0.16)" }}>
      {layers.map((l, i) => {
        const h = Math.max(0, l.v) * SC;
        const b = acc; acc += h;
        const top = i === layers.length - 1;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, bottom: b, height: h, background: `linear-gradient(90deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 40%, rgba(0,0,0,0.06)), ${l.c}` }}>
          {top && h > 4 ? <svg width={JW} height={16} style={{ position: "absolute", left: -6, top: -9 }}><path d={`M0 8 ${Array.from({ length: 9 }).map((_, k) => `Q ${k * 28 + 14} ${8 + Math.sin(ph + k) * 5} ${(k + 1) * 28} 8`).join(" ")} L ${JW} 16 L 0 16 Z`} fill={l.c} /></svg> : null}
          {l.lab && h > 44 ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: h > 70 ? 34 : 28, color: "#fff", textShadow: "0 2px 0 rgba(0,0,0,0.15)" }}>{l.lab}</div> : null}
        </div>;
      })}
      {/* ガラスのつや */}
      <div style={{ position: "absolute", left: 20, top: 24, width: 18, bottom: 40, borderRadius: 10, background: "rgba(255,255,255,0.7)" }} />
    </div>
    {label ? <div style={{ position: "absolute", left: -40, right: -40, bottom: Math.min(H - 30, total * SC + 16), textAlign: "center" }}>{label}</div> : null}
  </div>;
};

// ════════ 1) 表紙（0秒から） ════════
const Cover: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t > S_MAIN() + 0.05) return null;
  const out = interpolate(t, [S_MAIN() - 0.35, S_MAIN()], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const big = punch(f, 0.3, 0.1);
  // 6→18歳の道（大学まで あと12年）
  const fillP = interpolate(t, [T("o4") + 0.1, T("o4") + 1.0], [0, 1], { ...clamp, easing: EXPO });
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${1 - out * 0.06})` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", ...K, fontSize: 58, color: INK }}>もしも 子どもの<span style={{ color: GOLDD }}>教育資金</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 322, textAlign: "center", ...K, fontSize: 150, color: GOLDD, transform: `scale(${big})`, textShadow: "0 8px 0 rgba(200,146,26,0.18)" }}>500<span style={{ fontSize: 90 }}>万円</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 512, textAlign: "center" }}><Rise at={T("o2")} text="3人が 別々の場所に 置いたら" style={{ ...K, fontSize: 54, color: INK }} /></div>
    <Abs x={130} y={590}><div style={{ filter: "drop-shadow(0 16px 14px rgba(90,70,20,0.2))" }}><Pic n="ed_cover" w={820} h={404} /></div></Abs>
    {/* 子どもは6歳／大学まで あと12年 */}
    <Abs x={100} y={1180}><Pop at={T("o3")} rot={-6}><div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 999, padding: "4px 26px", ...K, fontSize: 48, color: INK }}>子どもは<span style={{ color: RED, fontSize: 62 }}>6</span>歳</div></Pop></Abs>
    {t > T("o4") - 0.1 ? <div style={{ position: "absolute", left: 100, top: 1300, width: 740, opacity: fadeIn(f, T("o4") - 0.1) }}>
      <div style={{ position: "relative", height: 150 }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 58, height: 16, borderRadius: 8, background: "rgba(46,44,38,0.15)" }} />
        <div style={{ position: "absolute", left: 20, width: 700 * fillP, top: 58, height: 16, borderRadius: 8, background: GOLD }} />
        {Array.from({ length: 13 }).map((_, i) => { const on = fillP * 12 >= i - 0.01; return <div key={i} style={{ position: "absolute", left: 20 + (700 / 12) * i - 9, top: 57, width: 18, height: 18, borderRadius: "50%", background: on ? GOLDD : "#fff", border: `3px solid ${INK}`, boxSizing: "border-box" }} />; })}
        <div style={{ position: "absolute", left: 0, top: 88, ...K, fontSize: 34, color: INK }}>6歳</div>
        <div style={{ position: "absolute", right: 0, top: 88, ...K, fontSize: 34, color: INK }}>18歳 大学</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", opacity: fadeIn(f, T("o4") + 0.6) }}><span style={chip(RED, 40)}>あと12年</span></div>
      </div>
    </div> : null}
  </div>;
};

// ════════ 2) 本編：年齢の道＋3つのびん ════════
const Main: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_MAIN() || t > S_SUM() + 0.6) return null;
  const inP = interpolate(t, [S_MAIN(), S_MAIN() + 0.45], [0, 1], { ...clamp, easing: EXPO });
  const out = interpolate(t, [S_SUM(), S_SUM() + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const a = ageAt(t);
  // 誰の話かで、ほかのびんをうすく
  const focus = (who: P, a0: number, b0: number) => interpolate(t, [a0 - 0.2, a0 + 0.2, b0 - 0.2, b0], [0, 1, 1, 0], clamp);
  const fb = focus("B", T("b1"), T("d1")), fc = focus("C", T("d1"), T("a1")), fa = Math.max(focus("A", T("a1"), T("s1")));
  const dim: Record<P, number> = { A: Math.max(fb, fc), B: Math.max(fc, fa), C: Math.max(fb, fa) };
  const cr = T("c2") + 0.1;
  const shake = t > cr && t < cr + 0.45 ? Math.sin((t - cr) * 70) * 12 * (1 - (t - cr) / 0.45) : 0;
  const showNum = (p: P) => (t < T("g1") || (p === "A" && t < T("b1")) || t > T("s1") + 0.6);
  const lab = (p: P) => {
    if (!showNum(p)) return null;
    const v = layersAt(p, t).reduce((x, l) => x + l.v, 0);
    const shown = t > T("s1") ? 500 : p === "A" && t > T("g1") ? Math.round(v / 10) * 10 : 500;
    return <span style={{ display: "inline-block", background: "#fff", border: `4px solid ${COL[p]}`, borderRadius: 14, padding: "0 12px", ...K, fontSize: 34, color: COL[p] === DEP ? "#2F78B8" : COL[p] === GRN ? GRND : ORGD, whiteSpace: "nowrap" }}>{p === "A" && t > T("g1") + 0.5 && t < T("s1") ? "約" : ""}{shown}万円</span>;
  };
  const pa = PAY_AT();
  return <div style={{ position: "absolute", inset: 0, opacity: (1 - out) * Math.min(1, inP * 2), transform: `translate(${shake}px, ${(1 - inP) * 60}px)` }}>
    {/* 年齢の道 */}
    <svg width={1080} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={TL0} x2={TL1} y1={TLY} y2={TLY} stroke="rgba(46,44,38,0.18)" strokeWidth={16} strokeLinecap="round" />
      <line x1={TL0} x2={AX(a)} y1={TLY} y2={TLY} stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
      {Array.from({ length: 13 }).map((_, i) => <circle key={i} cx={AX(6 + i)} cy={TLY} r={[6, 12, 15, 18].includes(6 + i) ? 12 : 7} fill={a >= 6 + i - 0.01 ? GOLDD : "#fff"} stroke={INK} strokeWidth={3} />)}
    </svg>
    {[[6, "6歳"], [12, "中1"], [15, "高1"], [18, "大学"]].map(([v, s]) => <div key={v} style={{ position: "absolute", left: AX(v as number) - 60, width: 120, top: TLY + 18, textAlign: "center", ...K, fontSize: 28, color: (v as number) === 18 ? RED : SUB }}>{s}</div>)}
    {/* 暴落の年の旗 */}
    {t > T("c1") ? <Abs x={AX(15) - 64} y={TLY - 62}><Pop at={T("c1") + 0.4} rot={-8}><span style={chip(RED, 28)}>入学の3年前</span></Pop></Abs> : null}
    {/* 子どもの今の年齢 */}
    <div style={{ position: "absolute", left: AX(a) - 42, top: TLY - 42, width: 84, height: 84, borderRadius: "50%", background: INK, border: "5px solid #fff", boxShadow: "0 6px 14px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", ...K, color: GOLD, fontSize: 40, transform: `scale(${punch(f, T("j1") - 0.05, 0.25)})` }}>{Math.floor(a + 1e-6)}<span style={{ fontSize: 22, color: "#fff", marginTop: 12 }}>歳</span></div>
    {/* 先が見えない：16〜18歳に霧と「？」 */}
    {t > T("c3") - 0.1 && t < T("j1") ? (() => {
      const o = interpolate(t, [T("c3") - 0.1, T("c3") + 0.2, T("j1") - 0.3, T("j1")], [0, 1, 1, 0], clamp);
      return <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <div style={{ position: "absolute", left: AX(15.5), width: AX(18.3) - AX(15.5), top: TLY - 60, height: 120, borderRadius: 40, background: "rgba(255,255,255,0.75)", filter: "blur(6px)" }} />
        {[16, 17, 18].map((y, i) => <div key={y} style={{ position: "absolute", left: AX(y) - 28, top: TLY - 30 + Math.sin(t * 6 + i * 2) * 6, width: 56, height: 56, borderRadius: "50%", background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 36, transform: `scale(${t < T("c3") + 0.2 + i * 0.15 ? 0 : spr(f, T("c3") + 0.2 + i * 0.15, 9, 200)})` }}>？</div>)}
      </div>;
    })() : null}
    {/* 注記 */}
    {(() => {
      const kc = interpolate(t, [T("c2") - 0.1, T("c2") + 0.15, T("j1") - 0.2, T("j1")], [0, 1, 1, 0], clamp);
      const kj = interpolate(t, [T("j2") - 0.1, T("j2") + 0.15, T("b1") - 0.2, T("b1")], [0, 1, 1, 0], clamp);
      const ki = interpolate(t, [T("i1") - 0.1, T("i1") + 0.15, T("s1") - 0.2, T("s1")], [0, 1, 1, 0], clamp);
      const k0 = Math.max(0, 1 - kc - kj - ki);
      const at = (k: number, node: React.ReactNode) => k > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 384, textAlign: "center", opacity: k }}>{node}</div> : null;
      return <>
        {at(k0, <Note>※株の値動きは1つの例。債券などは年1%、<br />銀行は年0.5%。税金・手数料は考えない計算です</Note>)}
        {at(kc, <Note c={RED}>※暴落はリーマンショック級を想定<br />（2008年、世界の株は1年で約−42%）</Note>)}
        {at(kj, <Note>※文部科学省「私立大学等の令和7年度<br />入学者に係る学生納付金等調査」の平均</Note>)}
        {at(ki, <Note>※物価が毎年2%上がった場合の計算<br />（12年で 1÷1.02¹² ≒ 0.79）</Note>)}
      </>;
    })()}
    {/* 3つのびん */}
    {(["A", "B", "C"] as P[]).map((p) => <Jar key={p} p={p} layers={layersAt(p, t)} dim={dim[p]} label={lab(p)} f={f} t={t} at={{ A: T("p1"), B: T("p3"), C: T("p5") }[p]} />)}
    {/* 顔と名前（びんの上） */}
    {(["A", "B", "C"] as P[]).map((p) => {
      const at = { A: T("p1"), B: T("p3"), C: T("p5") }[p];
      if (t < at) return null;
      const s = spr(f, at, 10, 170);
      return <div key={p} style={{ position: "absolute", left: JX[p] - 40, top: 482, opacity: Math.min(1, s * 2) * (1 - dim[p] * 0.62), transform: `scale(${s})` }}>
        <Face p={p} s={80} />
        <div style={{ position: "absolute", left: 66, top: 22, ...chip(COL[p], 28, { padding: "0 12px" }) }}>{p}さん</div>
      </div>;
    })}
    {/* 暴落：緑の水位が下がる */}
    {t > cr - 0.05 && t < T("c3") + 0.5 ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(232,85,59,0) 45%, rgba(232,85,59,0.25) 100%)", opacity: interpolate(t, [cr, cr + 0.2, T("c3"), T("c3") + 0.4], [0, 1, 1, 0], clamp) }} /> : null}
    <Burst at={cr} x={JX.B} y={JBOT - 360} c={RED} n={16} r={150} />
    <Burst at={cr + 0.08} x={JX.C} y={JBOT - 300} c={RED} n={12} r={120} seed={4} />
    {(["B", "C"] as P[]).map((p) => <Abs key={p} x={JX[p] - 70} y={JBOT - (p === "B" ? 330 : 270)}><Pop at={cr + 0.45} out={T("j1") - 0.1} rot={8}><div style={{ ...K, fontSize: 64, color: RED, whiteSpace: "nowrap", textShadow: "0 5px 0 #fff, 3px 0 0 #fff, -3px 0 0 #fff" }}>↓暴落</div></Pop></Abs>)}
    {/* Aさんは暴落の影響なし */}
    <Abs x={JX.A - 96} y={JBOT - 120}><Pop at={cr + 0.7} out={T("j1") - 0.1} rot={-6}><span style={chip("#2F78B8", 30, { border: "4px solid #fff" })}>銀行は そのまま</span></Pop></Abs>
    {/* 学費のかたまりが、びんから封筒へ飛ぶ */}
    {(["B", "C", "A"] as P[]).map((p) => {
      const at = pa[p];
      const d = t - at;
      if (d < 0 || d > 1.3) return null;
      const ls = layersAt(p, at - 0.05);
      const lay = p === "C" ? ls[0] : ls[ls.length - 1];
      const y0 = JBOT - (p === "C" ? lay.v * SC : ls.reduce((x, l) => x + l.v, 0) * SC) + 20;
      const pr = Math.min(1, d / 0.75);
      const e = Easing.inOut(Easing.quad)(pr);
      const x1 = 690, y1 = 1265;
      const x = JX[p] + (x1 - JX[p]) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * 160;
      return <div key={p} style={{ position: "absolute", left: x - 80, top: y - 34, width: 160, height: 68, borderRadius: 14, background: lay.c, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 34, color: "#fff", transform: `rotate(${e * 14}deg) scale(${1 - Math.max(0, pr - 0.85) * 3})`, opacity: d > 0.95 ? 0 : 1, boxShadow: "0 10px 18px rgba(0,0,0,0.18)" }}>150万</div>;
    })}
    {/* Bさん：2年目・3年目も売るかたまり（点線） */}
    {t > T("b4") - 0.1 && t < T("d1") ? (() => {
      const top = JBOT - layersAt("B", t)[0].v * SC;
      return [0, 1].map((i) => {
        const at = T("b4") + 0.2 + i * 0.55;
        if (t < at) return null;
        const s = spr(f, at, 10, 190);
        const h = 114 * SC;
        return <div key={i} style={{ position: "absolute", left: JX.B - JW / 2 + 10, width: JW - 20, top: top + 6 + i * h, height: h - 6, border: `5px dashed ${RED}`, borderRadius: 10, background: "rgba(232,85,59,0.18)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: "#fff", textShadow: `0 0 6px ${RED}`, opacity: Math.min(1, s * 2) * fadeOut(f, T("d1") - 0.25), transform: `scale(${0.7 + 0.3 * s})` }}>{i + 2}年目</div>;
      });
    })() : null}
    {/* Cさん：株は売らずに待つ */}
    <Abs x={JX.C - 92} y={JBOT - 210}><Pop at={T("d3") + 0.3} out={T("a1") - 0.1} rot={-8}><span style={chip(GRND, 32)}>株は 売らない</span></Pop></Abs>
    <Abs x={JX.C - 60} y={JBOT - 330}><Pop at={T("d4") + 0.2} out={T("a1") - 0.1} rot={6}><span style={chip(GRN, 34)}>待てる</span></Pop></Abs>
    {/* Aさん：影響なしで払えた */}
    <Abs x={JX.A - 80} y={JBOT - 330}><Pop at={T("a1") + 1.1} out={T("i1") - 0.1} rot={-8}><div style={{ border: `6px solid ${DEP}`, color: DEP, borderRadius: 16, padding: "2px 16px", ...K, fontSize: 38, background: "rgba(255,255,255,0.92)", transform: "rotate(-8deg)", whiteSpace: "nowrap" }}>払えた ✓</div></Pop></Abs>
    {/* 同じ500万円から */}
    <Abs x={0} y={JTOP - 6}><div style={{ width: 1080, textAlign: "center" }}><Pop at={T("s1") + 0.9} out={S_SUM() - 0.05}><span style={chip(INK, 40)}>スタートは同じ<span style={{ color: GOLD }}>500万円</span></span></Pop></div></Abs>
  </div>;
};

// ════════ 下の場面（字幕の下） ════════
type Low = { a: number; b: number; n: string; x?: number; w: number; h: number; cap?: string; c?: string };
const LOWS = (): Low[] => [
  { a: T("p1"), b: T("p3") - 0.05, n: "ed_a_bank", w: 520, h: 300, cap: "減らないのが一番", c: DEP },
  { a: T("p3"), b: T("p5") - 0.05, n: "ed_b_stock", w: 520, h: 300, cap: "増やすなら株", c: GRND },
  { a: T("p5"), b: T("g1") - 0.05, n: "ed_c_split", w: 520, h: 300, cap: "半分ずつ 分けた", c: ORG },
  { a: T("g1"), b: T("g3") - 0.05, n: "ed_grow_bc", w: 520, h: 300, cap: "資産が増えていく", c: GRND },
  { a: T("g3"), b: T("c1") - 0.05, n: "ed_dream", w: 520, h: 300, cap: "私立でも行かせられる", c: GOLDD },
  { a: T("c1"), b: T("j1") - 0.05, n: "ed_b_shock", w: 600, h: 300, cap: "株が暴落", c: RED },
  { a: T("j1"), b: T("j2") - 0.05, n: "ed_pass_board", w: 560, h: 300, cap: "合格発表", c: GOLDD },
  { a: T("b1"), b: T("b3") - 0.05, n: "ed_b_sell", x: 100, w: 380, h: 300, cap: "下がったまま売る", c: RED },
  { a: T("b3"), b: T("d1") - 0.05, n: "ed_b_sell_again", x: 100, w: 380, h: 300, cap: "2年目も3年目も", c: RED },
  { a: T("d1"), b: T("d3") - 0.05, n: "ed_c_pay", x: 100, w: 380, h: 300, cap: "株以外から払う", c: ORG },
  { a: T("d3"), b: T("a1") - 0.05, n: "ed_c_wait", x: 100, w: 380, h: 300, cap: "戻るのを待つ", c: GRND },
  { a: T("a1"), b: T("i1") - 0.05, n: "ed_a_pay", x: 100, w: 380, h: 300, cap: "影響なく払えた", c: DEP },
  { a: T("i1"), b: T("i3") - 0.05, n: "ed_a_price", x: 100, w: 340, h: 300, cap: "物価 毎年+2%", c: RED },
  { a: T("s1"), b: S_SUM(), n: "ed_cover", w: 620, h: 300 },
];
const Lows: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  return <>{LOWS().map((w, i) => {
    if (t < w.a || t > w.b + 0.3) return null;
    const s = spr(f, w.a, 12, 170);
    const o = Math.min(1, s * 2) * fadeOut(f, w.b, 7);
    const x = w.x ?? Math.round(470 - w.w / 2);
    return <div key={i} style={{ position: "absolute", left: x, top: 1196, width: w.w, height: w.h, opacity: o, transform: `scale(${0.85 + 0.15 * s}) rotate(${(1 - s) * (i % 2 ? 5 : -5)}deg)`, transformOrigin: "50% 60%" }}>
      <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.2))" }}><Pic n={w.n} w={w.w} h={w.h} /></div>
      {w.cap ? <div style={{ position: "absolute", left: 0, right: 0, top: -24, textAlign: "center" }}><span style={chip(w.c ?? INK, 34)}>{w.cap}</span></div> : null}
    </div>;
  })}</>;
};

// 下の図（学費の札・計算・封筒・価値が減る）
const LowFigs: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const box = (a: number, b: number, x: number, w: number, children: React.ReactNode, c = INK) => {
    if (t < a || t > b + 0.3) return null;
    const s = spr(f, a, 12, 170);
    return <div style={{ position: "absolute", left: x, top: 1180, width: w, height: 310, opacity: Math.min(1, s * 2) * fadeOut(f, b, 7), transform: `scale(${0.9 + 0.1 * s})` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "#fff", border: `5px solid ${c}`, boxShadow: "0 12px 24px rgba(90,70,20,0.16)", boxSizing: "border-box", padding: 16, position: "relative" }}>{children}</div>
    </div>;
  };
  const pa = PAY_AT();
  return <>
    {/* 1年目 約150万円 */}
    {box(T("j2"), T("j3") - 0.05, 100, 740, <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", gap: 20 }}>
      <Pic n="ed_tuition" w={300} h={154} />
      <div style={{ textAlign: "center" }}>
        <div style={{ ...K, fontSize: 36, color: INK }}>私立大学 1年目</div>
        <div><span style={{ ...K, fontSize: 34, color: INK }}>平均 約</span><Count at={T("j2") + 1.0} to={150} dur={0.8} style={{ fontSize: 96, color: RED }} /><span style={{ ...K, fontSize: 40, color: RED }}>万円</span></div>
      </div>
    </div>, RED)}
    {/* 4年間 約480万円の計算 */}
    {box(T("j3"), T("b1") - 0.05, 100, 740, <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, ...K, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>
        <span style={chip(SUB, 30)}>入学料 24万</span><span>＋</span>
        <span style={chip(GOLDD, 30)}>授業料 97万＋施設費 17万</span><span>×4年</span>
      </div>
      <div style={{ opacity: fadeIn(f, T("j3") + 0.7) }}><span style={{ ...K, fontSize: 40, color: INK }}>4年間で 約</span><Count at={T("j3") + 0.8} to={480} dur={0.9} style={{ fontSize: 104, color: RED }} /><span style={{ ...K, fontSize: 44, color: RED }}>万円</span></div>
      <div style={{ ...K, fontSize: 30, color: SUB, opacity: fadeIn(f, T("j4")) }}>※実験実習料など、ほかの費用は別</div>
    </div>, RED)}
    {/* 学費の封筒（B・C・Aが払う） */}
    {t > T("b1") && t < T("i1") ? (() => {
      const hit = (["B", "C", "A"] as P[]).map((p) => punch(f, pa[p] + 0.75, 0.16)).reduce((x, y) => x * y, 1);
      return <div style={{ position: "absolute", left: 540, top: 1200, width: 300, height: 290, opacity: fadeIn(f, T("b1")) * fadeOut(f, T("i1") - 0.25), transform: `scale(${hit})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center" }}><span style={chip(INK, 32)}>1年目の学費</span></div>
        <div style={{ position: "absolute", left: 30, top: 56, filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.2))" }}><Pic n="t3_obj_envelope" w={240} h={200} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", ...K, fontSize: 40, color: RED }}>約150万円</div>
      </div>;
    })() : null}
    {/* 12年で価値 約2割減 */}
    {box(T("i2"), T("i3") - 0.05, 470, 370, (() => {
      const k = interpolate(t, [T("i2") + 0.4, T("i2") + 1.4], [1, 0.79], { ...clamp, easing: EXPO });
      return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "center", gap: 10 }}>
        <div style={{ ...K, fontSize: 32, color: INK }}>お金の価値（12年後）</div>
        <div style={{ position: "relative", width: 300, height: 120, display: "flex", alignItems: "flex-end", gap: 30, justifyContent: "center" }}>
          <div style={{ width: 100, height: 110, background: DEP, borderRadius: 10, border: `4px solid ${INK}` }} />
          <div style={{ width: 100, height: 110 * k, background: DEP, borderRadius: 10, border: `4px solid ${INK}`, position: "relative" }}>
            <div style={{ position: "absolute", left: -4, right: -4, bottom: "100%", height: 110 * (1 - k), border: `4px dashed ${RED}`, borderBottom: "none", borderRadius: "10px 10px 0 0", background: "rgba(232,85,59,0.12)" }} />
          </div>
        </div>
        <div style={{ ...K, fontSize: 40, color: RED }}>約2割 減る</div>
      </div>;
    })(), RED)}
    {/* 通帳 530万円 → 今の価値 約420万円 */}
    {t > T("i3") - 0.05 && t < T("s1") + 0.3 ? (() => {
      const s = spr(f, T("i3"), 12, 170);
      return <div style={{ position: "absolute", left: 100, top: 1186, width: 740, height: 310, opacity: Math.min(1, s * 2) * fadeOut(f, T("s1")), transform: `scale(${0.9 + 0.1 * s})` }}>
        <div style={{ position: "absolute", left: 20, top: 40, filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.2))" }}><Pic n="ed_obj_shrink" w={700} h={295} /></div>
        <div style={{ position: "absolute", left: 30, width: 330, top: 0, textAlign: "center" }}><span style={chip(DEP, 32)}>通帳の数字</span></div>
        <div style={{ position: "absolute", left: 380, width: 340, top: 0, textAlign: "center", opacity: fadeIn(f, T("i4")) }}><span style={chip(RED, 32)}>今の価値にすると</span></div>
        <div style={{ position: "absolute", left: 30, width: 330, top: 150, textAlign: "center", ...K, fontSize: 64, color: "#2F78B8" }}>530<span style={{ fontSize: 34 }}>万円</span></div>
        <div style={{ position: "absolute", left: 380, width: 340, top: 156, textAlign: "center", opacity: fadeIn(f, T("i4") + 0.2) }}><span style={{ ...K, fontSize: 34, color: RED }}>約</span><Count at={T("i4") + 0.3} from={530} to={420} dur={1.0} style={{ fontSize: 64, color: RED }} /><span style={{ ...K, fontSize: 34, color: RED }}>万円</span></div>
      </div>;
    })() : null}
  </>;
};

// ════════ 3) まとめ：1つのびんを3つに分ける ════════
const SJX = 290, SJW = 280, SJBOT = 960, SJH = 420;
const Summary: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_SUM()) return null;
  const inP = interpolate(t, [S_SUM(), S_SUM() + 0.45], [0, 1], { ...clamp, easing: EXPO });
  // 3つの層（下から 株・債券など・現金）
  const L = [
    { at: T("s4"), c: GRN, lab: "株", role: "増やす", sub: "物価の上昇に備える", icon: "ed_obj_sprout_coin", h: 150 },
    { at: T("s5"), c: ORG, lab: "債券など", role: "備える", sub: "株と違う値動き", icon: "t3_obj_bond", h: 130 },
    { at: T("s6"), c: DEP, lab: "現金", role: "すぐ使える", sub: "学費をすぐ払える", icon: "ed_obj_wallet", h: 110 },
  ];
  const use = interpolate(t, [T("s8"), T("s8") + 0.4], [0, 1], clamp); // 「使えるか」＝債券・現金を光らせる
  let acc = 0;
  const lays = L.map((l) => { const g = t < l.at ? 0 : Easing.out(Easing.back(1.3))(Math.min(1, (t - l.at) / 0.5)); const b = acc; acc += l.h * g; return { ...l, g, b }; });
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inP * 2), transform: `translateY(${(1 - inP) * 60}px)` }}>
    {/* 増やす・減らさない → 使う時期 */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center" }}>
      {t < T("s3") ? <div style={{ display: "flex", gap: 18, alignItems: "center", justifyContent: "center" }}>
        <Pop at={T("s2")}><span style={chip(GRN, 46)}>増やす</span></Pop>
        <Pop at={T("s2") + 0.5}><span style={chip(DEP, 46)}>減らさない</span></Pop>
        <Pop at={T("s2") + 0.9}><span style={{ ...K, fontSize: 46, color: INK }}>どちらも大事</span></Pop>
      </div> : <Pop at={T("s3")}><span style={{ ...K, fontSize: 52, color: INK }}>教育資金は <span style={{ color: RED, borderBottom: `8px solid ${GOLD}` }}>使う時期</span>が決まっている</span></Pop>}
    </div>
    {/* びん */}
    <div style={{ position: "absolute", left: SJX - SJW / 2, top: SJBOT - SJH, width: SJW, height: SJH, opacity: fadeIn(f, S_SUM() + 0.1) }}>
      <div style={{ position: "absolute", left: 22, right: 22, top: -20, height: 24, borderRadius: 10, background: "#fff", border: `5px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "34px 34px 50px 50px", background: "rgba(255,255,255,0.62)", border: `6px solid ${INK}`, boxSizing: "border-box", overflow: "hidden", boxShadow: "0 16px 30px rgba(90,70,20,0.16)" }}>
        {(() => { const gh = Math.max(0, 390 - acc); return gh > 2 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: acc, height: gh * interpolate(t, [S_SUM() + 0.1, S_SUM() + 0.7], [0, 1], { ...clamp, easing: EXPO }), background: `linear-gradient(90deg, rgba(255,255,255,0.2), rgba(255,255,255,0) 40%), ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 44, color: "#7A520A" }}>{gh > 120 ? "500万円" : ""}</div> : null; })()}
        {lays.map((l, i) => l.g > 0 ? <div key={i} style={{ position: "absolute", left: 0, right: 0, bottom: l.b, height: l.h * l.g, background: l.c, borderTop: i ? "4px solid rgba(255,255,255,0.8)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 38, color: "#fff", filter: i > 0 && use > 0 ? `brightness(${1 + 0.12 * use})` : undefined }}>{l.lab}</div> : null)}
        <div style={{ position: "absolute", left: 22, top: 26, width: 20, bottom: 44, borderRadius: 10, background: "rgba(255,255,255,0.7)" }} />
      </div>
    </div>
    {/* 役割の札（線でつながる） */}
    {lays.map((l, i) => {
      if (t < l.at) return null;
      const s = spr(f, l.at + 0.15, 11, 160);
      const yc = SJBOT - l.b - (l.h * l.g) / 2;
      const ry = 470 + (2 - i) * 168;
      const hot = i > 0 ? use : 0;
      return <React.Fragment key={i}>
        <svg width={1080} height={1200} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M ${SJX + SJW / 2 + 6} ${yc} C ${SJX + SJW / 2 + 60} ${yc}, 470 ${ry + 70}, 500 ${ry + 70}`} fill="none" stroke={l.c} strokeWidth={6} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${Math.min(1, s)} 1` }} /><circle cx={SJX + SJW / 2 + 6} cy={yc} r={9} fill={l.c} /></svg>
        <div style={{ position: "absolute", left: 500, top: ry, width: 470, height: 140, borderRadius: 24, background: "#fff", border: `5px solid ${l.c}`, boxShadow: hot > 0 ? `0 0 ${24 * hot}px ${l.c}, 0 10px 20px rgba(90,70,20,0.14)` : "0 10px 20px rgba(90,70,20,0.14)", display: "flex", alignItems: "center", gap: 10, padding: "0 16px", boxSizing: "border-box", opacity: Math.min(1, s * 2), transform: `scale(${(0.8 + 0.2 * s) * (1 + 0.04 * hot)})` }}>
          <Pic n={l.icon} w={110} h={110} />
          <div>
            <div style={{ ...K, fontSize: 44, color: l.c === GRN ? GRND : l.c === ORG ? ORGD : "#2F78B8", whiteSpace: "nowrap" }}>{l.role}</div>
            <div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>{l.sub}</div>
          </div>
        </div>
      </React.Fragment>;
    })}
    {/* 下：増やす・減らさない */}
    {t > T("s2") - 0.1 && t < T("s3") + 0.3 ? (() => {
      const s = spr(f, T("s2"), 12, 170);
      return <div style={{ position: "absolute", left: 100, top: 1190, width: 740, height: 300, opacity: Math.min(1, s * 2) * fadeOut(f, T("s3")), transform: `scale(${0.9 + 0.1 * s})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
        <div style={{ textAlign: "center" }}><Pic n="ed_obj_sprout_coin" w={230} h={170} /><div><span style={chip(GRN, 36)}>増やす</span></div></div>
        <div style={{ textAlign: "center", opacity: fadeIn(f, T("s2") + 0.5), transform: `scale(${t < T("s2") + 0.5 ? 0.6 : spr(f, T("s2") + 0.5, 9, 180)})` }}><Pic n="t3_obj_passbook" w={230} h={170} /><div><span style={chip(DEP, 36)}>減らさない</span></div></div>
      </div>;
    })() : null}
    {/* 下：使う時期（18歳の春から4年間、毎年払う） */}
    {t > T("s3") - 0.1 && t < T("s7") + 0.3 ? (() => {
      const s = spr(f, T("s3"), 12, 170);
      const yrs = ["1年目", "2年目", "3年目", "4年目"];
      return <div style={{ position: "absolute", left: 100, top: 1180, width: 740, height: 310, opacity: Math.min(1, s * 2) * fadeOut(f, T("s7")), transform: `scale(${0.9 + 0.1 * s})` }}>
        <div style={{ position: "absolute", left: 0, top: 40 }}><Pic n="ed_obj_calendar" w={220} h={240} /></div>
        <div style={{ position: "absolute", left: 240, top: 10, ...K, fontSize: 36, color: INK, whiteSpace: "nowrap" }}>18歳の春から <span style={{ color: RED }}>払う時期</span>が来る</div>
        {yrs.map((y, i) => {
          const at = T("s3") + 0.5 + i * 0.3;
          const q = t < at ? 0 : spr(f, at, 9, 190);
          return <div key={y} style={{ position: "absolute", left: 250 + i * 122, top: 90, width: 112, textAlign: "center", opacity: Math.min(1, q * 2), transform: `scale(${0.5 + 0.5 * q})` }}>
            <Pic n="t3_obj_envelope" w={104} h={104} />
            <div style={{ ...K, fontSize: 28, color: INK }}>{y}</div>
          </div>;
        })}
        <div style={{ position: "absolute", left: 250, right: 0, top: 246, height: 12, borderRadius: 6, background: GOLD, transformOrigin: "0% 50%", transform: `scaleX(${interpolate(t, [T("s3") + 0.5, T("s3") + 1.6], [0, 1], clamp)})` }} />
      </div>;
    })() : null}
    {/* 下：使えるか ✓ → 3家族 */}
    {t > T("s7") - 0.1 && t < T("s9") + 0.3 ? (() => {
      const s = spr(f, T("s7"), 12, 170);
      return <div style={{ position: "absolute", left: 100, top: 1190, width: 700, height: 300, opacity: Math.min(1, s * 2) * fadeOut(f, T("s9")), transform: `scale(${0.9 + 0.1 * s})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <div style={{ textAlign: "center" }}><Pic n="ed_obj_sprout_coin" w={180} h={140} /><div><span style={chip(GRN, 34)}>増やす</span></div></div>
        <div style={{ ...K, fontSize: 50, color: SUB }}>＋</div>
        <div style={{ textAlign: "center", opacity: fadeIn(f, T("s8")), transform: `scale(${t < T("s8") ? 0.6 : spr(f, T("s8"), 9, 180)})` }}><Pic n="ed_tuition" w={240} h={140} /><div><span style={chip(RED, 32)}>必要なときに 使える</span></div></div>
      </div>;
    })() : null}
    {t > T("s9") - 0.05 ? (() => {
      const s = spr(f, T("s9"), 12, 160);
      return <div style={{ position: "absolute", left: 120, top: 1170, width: 700, opacity: Math.min(1, s * 2), transform: `scale(${0.88 + 0.12 * s})`, transformOrigin: "50% 80%" }}>
        <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.2))" }}><Pic n="ed_three_18" w={700} h={330} /></div>
      </div>;
    })() : null}
  </div>;
};

// ════════ 効果音 ════════
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const pa = PAY_AT();
  const c = [
    sf("u02s", T("o3")), sf("u03s", T("o4") + 0.6),
    sf("u02s", T("p1") + 0.2), sf("u02s", T("p3") + 0.2), sf("u02s", T("p5") + 0.2), sf("u02s", T("p6") + 0.3),
    sf("u05s", T("g2"), 0.12),
    sf("u04", T("c2") + 0.1, 0.2), sf("u10s", T("c3") + 0.2, 0.12),
    sf("u05s", T("j1"), 0.16), sf("u02s", T("j2") + 1.0), sf("u02s", T("j3") + 0.8),
    sf("u03s", pa.B + 0.75, 0.14), sf("u02s", T("b4") + 0.2, 0.12), sf("u02s", T("b4") + 0.75, 0.12),
    sf("u03s", pa.C + 0.75, 0.14), sf("u05s", T("d4") + 0.2, 0.12),
    sf("u03s", pa.A + 0.75, 0.14), sf("u02s", T("a1") + 1.1, 0.14),
    sf("u10s", T("i2") + 0.4, 0.12), sf("u02s", T("i4") + 0.3, 0.14),
    sf("u05s", T("s1") + 0.9, 0.14), sf("u02s", T("s2")), sf("u02s", T("s3")),
    sf("u02s", T("s4")), sf("u02s", T("s5")), sf("u02s", T("s6")), sf("u03s", T("s8"), 0.14), sf("u05s", T("s9"), 0.14),
  ];
  return c.filter((x) => x.at >= 30); // 最初の1秒は鳴らさない
};

export const Kyoiku3Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("kyoiku3-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <Cover />
    <Main />
    <Summary />
    {/* 字幕の箱は y1000–1146（いいね列・下の帯に入らない） */}
    <div style={{ position: "absolute", left: 90, width: 900, top: 1000, height: 146, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={K3_END} top={1013} />
    <Lows />
    <LowFigs />
  </AbsoluteFill>
);
