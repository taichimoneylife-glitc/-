import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, CREAM, tt, ease, EXPO, spr, fadeIn, fadeOut, grow, punch, rnd, Abs, Pop, Rise, Burst, CoinArc, Note, Part, TypeCap, Paper, buildTiming } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 退職金2,000万円を3人が別々の場所に置いたら（AI音声・全部図解）
//  設計書：assets/moshi/taishoku3_blueprint.md ／ 台本：assets/moshi/script_taishoku_3nin.md
//  型：1つのチャートを最後まで置く（線を重ねる）＋ 新しい見せ方
//   ・3人の顔が自分の線の先に乗って走る ・上に大きな年齢メーター ・順位の札が入れかわる ・暮らしの場面は下の小窓
//  計算：銀行0.4%・毎年の終わりに100万円使う・米国債5%（Cは利息50万＋銀行50万）・株は仮の値動き。税金・手数料・為替は考えない
// ════════════════════════════════════════════════════════════════════
const ORG = "#EF8A3C", ORGD = "#C9661C", GRND = "#3F7F2A";
const COL = { A: DEP, B: GRN, C: ORG } as const;
type P = keyof typeof COL;

// ── 台本（字幕）── [キー, 字幕（*緑* !赤! |改行）]
const LINES: [string, string][] = [
  ["o1", "もしも、退職金*2,000万円*を"], ["o2", "3人が別々の場所に置いたら"], ["o3", "3人とも65歳"], ["o4", "旅行や暮らしに、毎年100万円使います"],
  ["p1", "Aさんは全部、銀行に"], ["p2", "Bさんは半分を、株の投資信託に"], ["p3", "Cさんは半分を、|年5％・20年満期の米国債に"],
  ["b1", "最初に笑っていたのはBさん"], ["b2", "お金を使っているのに、|退職金はどんどん増えていきます"], ["b3", "証券アプリを開いては、|次はどこに旅行しようかと夫婦で話す毎日"],
  ["a1", "Aさんの通帳は、|旅行のたびに減っていくだけ"],
  ["k1", "株は、長い目で見ると*増えやすい*"], ["k2", "でも、!暴落!がいつ来るかは|誰にもわかりません"],
  ["c1", "ところが、ある年に!暴落!"], ["c2", "Bさんの退職金は|1年で!800万円以上!減って"], ["c3", "Cさんに抜かれます"], ["c4", "ニュースを見るたびに眠れない夜"], ["c5", "旅行の話も、しなくなりました"],
  ["c6", "でも、株は売らずに待てました"], ["c7", "生活費は、銀行の半分から出せたから"], ["c8", "数年後、株は持ち直して"], ["c9", "またCさんを追い抜きます"],
  ["d1", "ただ、銀行のお金が尽きたら"], ["d2", "ここからは株を売って暮らす番"], ["d3", "配当を受け取らない投資信託なら"], ["d4", "増えた分を使うには、売るしかありません"],
  ["d5", "しかも株が安い年ほど"], ["d6", "同じ100万円をつくるのに、|たくさん売ることになります"],
  ["e1", "Cさんは、暴落の年も"], ["e2", "ドルでは毎年同じ額"], ["e3", "約50万円の利息が入るだけ"], ["e4", "使う100万円の半分は利息から"],
  ["e5", "夫婦で温泉に"], ["e6", "孫を連れて家族旅行に"], ["e7", "予定はそのまま"],
  ["f1", "そして85歳"], ["f2", "この計算では、Aさんの残りは!約90万円!"], ["f3", "あと何年生きられるかではなく"], ["f4", "あと何年お金が持つのかが|気になり始めます"],
  ["f5", "Cさんは満期で1,000万円が戻って"], ["f6", "約1,040万円"], ["f7", "Bさんは、その年の株しだい"], ["f8", "*増え続けている*かもしれないし"], ["f9", "!暴落の直後!かもしれない"], ["f10", "いくら残るかは、|最後までわかりません"],
  ["g1", "増やす力が一番大きいのは株"], ["g2", "でも、暴落の年は|暮らしも気持ちも揺れる"], ["g3", "銀行だけだと、物価が上がれば"], ["g4", "買えるものはさらに減っていく"],
  ["g5", "*債券*を組み合わせて、入ってくる利息で|暮らすという置き方もあります"],
  ["h1", "減らして暮らすか"], ["h2", "売って暮らすか"], ["h3", "受け取って暮らすか"], ["h4", "お金の置き場所ひとつで"], ["h5", "*老後の暮らし方*は変わります"],
];
// 声（public/taishoku3-narration.wav：AI音声・間を約0.14秒まで詰めた114秒 12/20）の各行の始まり
const VOICE: Record<string, number> = {
  o1: 0.00, o2: 1.76, o3: 3.54, o4: 4.78, p1: 7.16, p2: 8.72, p3: 10.86, b1: 14.62, b2: 16.20, b3: 19.22, a1: 23.54, k1: 26.30, k2: 28.20, c1: 30.58, c2: 32.10, c3: 35.38, c4: 36.52, c5: 38.22, c6: 39.66, c7: 41.26, c8: 43.42, c9: 44.80, d1: 46.22, d2: 47.84, d3: 49.60, d4: 51.48, d5: 53.34, d6: 54.84, e1: 57.52, e2: 58.96, e3: 60.34, e4: 62.46, e5: 64.56, e6: 65.62, e7: 67.10, f1: 68.16, f2: 69.26, f3: 72.06, f4: 73.78, f5: 76.60, f6: 78.90, f7: 80.22, f8: 81.44, f9: 83.54, f10: 84.84, g1: 86.92, g2: 89.28, g3: 91.52, g4: 93.54, g5: 94.80, h1: 98.20, h2: 99.22, h3: 100.18, h4: 101.28, h5: 102.58,
};
const { T, TEND, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 104.0);
export const T3_END = VOICE_END + 0.35;
export const TAISHOKU3_FRAMES = Math.ceil(T3_END * 30);

// ── 計算（年ごと・65〜85歳） ──
const R = 0.004;
const BRET = [0.14, 0.14, 0.14, 0.14, 0.14, 0.14, -0.42, 0.1, 0.2, 0.08, 0.07, -0.15, 0.1151, -0.0249, 0.1351, 0.0451, 0.1051, -0.0049, 0.1251, 0.0651]; // 株の仮の値動き
const DATA: Record<P, number[]> = { A: [2000], B: [2000], C: [2000] };
{
  let a = 2000, cb = 1000, s = 1000, bb = 1000;
  for (let y = 0; y < 20; y++) {
    a = a * (1 + R) - 100;
    cb = cb * (1 + R) - 50; // 利息50万＋銀行50万
    s *= 1 + BRET[y];
    let b2 = bb * (1 + R); const take = Math.min(b2, 100); b2 -= take; s -= 100 - take; bb = b2;
    DATA.A.push(a); DATA.B.push(s + bb); DATA.C.push(cb + 1000);
  }
}
// 76歳から先のBさん：実際の世界の株の値動き（MSCI ACWI・ドル建て・年ごと）を、いろいろな年から当てはめた「もしも」の線
const REAL: Record<number, number> = { 2001: -16.21, 2002: -19.32, 2003: 33.99, 2004: 15.23, 2005: 10.84, 2006: 20.95, 2007: 11.66, 2008: -42.19, 2009: 34.63, 2010: 12.67, 2011: -7.35, 2012: 16.13, 2013: 22.8, 2014: 4.16, 2015: -2.36, 2016: 7.86, 2017: 23.97, 2018: -9.41, 2019: 26.6 };
const FAN_AGE = 76;
const FAN: number[][] = [2008, 2001, 2005, 2010, 2011].map((st) => { let v = DATA.B[FAN_AGE - 65]; const o = [v]; for (let y = 0; y < 9; y++) { v = v * (1 + REAL[st + y] / 100) - 100; o.push(v); } return o; });
const fanVal = (k: number, age: number) => { const i = Math.max(0, Math.min(8.9999, age - FAN_AGE)); const j = Math.floor(i); const d = FAN[k]; return d[j] + (d[j + 1] - d[j]) * (i - j); };
const FAN_TOP = 4, FAN_BOT = 1; // 上＝増え続ける線（2011年〜）、下＝最後に暴落が来る線（2001年〜：83→84歳で2008年の暴落）
const fanMid = (age: number) => { const v = FAN.map((_, k) => fanVal(k, age)); return (Math.max(...v) + Math.min(...v)) / 2; };
const valRaw = (p: P, age: number) => { const i = Math.max(0, Math.min(19.9999, age - 65)); const k = Math.floor(i); const d = DATA[p]; return d[k] + (d[k + 1] - d[k]) * (i - k); };
const val = (p: P, age: number) => (p === "B" && age > FAN_AGE ? fanMid(age) : valRaw(p, age));

// ── チャートの座標 ──
const CX0 = 205, CX1 = 830, CYB = 930, CYT = 540, VMAX = 2800;
const X = (age: number) => CX0 + ((age - 65) / 20) * (CX1 - CX0);
const Y = (v: number) => CYB - (v / VMAX) * (CYB - CYT);

// ── 時間 → 年齢（声に合わせて進む） ──
const AGEK = (): [number, number][] => [
  [T("b1") - 0.1, 65], [T("c1") - 0.15, 71], [T("c1") + 0.35, 71.05], [T("c2") + 0.3, 72], [T("c8"), 72], [T("c9") + 0.9, 74.3],
  [T("d1"), 74.6], [T("d2") + 0.6, 75.8], [T("d5"), 76.1], [T("d6") + 0.9, 77], [T("e1"), 77], [T("f1") - 0.05, 84], [T("f1") + 0.5, 85],
];
const ageAt = (t: number) => { const k = AGEK(); if (t <= k[0][0]) return 65; for (let i = 1; i < k.length; i++) { if (t <= k[i][0]) { const [t0, a0] = k[i - 1], [t1, a1] = k[i]; return a0 + (a1 - a0) * ((t - t0) / Math.max(0.001, t1 - t0)); } } return 85; };

// 場面の切り替わり
const S_PLACE = () => T("p1") - 0.3;
const S_CHART = () => T("b1") - 0.45;
const S_SUM = () => T("g1") - 0.3;
const S_END = () => T("h1") - 0.3;

const yen = (v: number) => Math.round(v).toLocaleString();

// 顔（画像の上の方＝頭を丸く切り抜く）
const FACE: Record<P, string> = { A: "t3_face_a", B: "t3_face_b", C: "t3_face_c" };
const Face: React.FC<{ p: P; s: number; name?: string }> = ({ p, s, name }) => {
  const n = name ?? FACE[p];
  return <div style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", background: "#fff", border: `${Math.max(4, s * 0.06)}px solid ${COL[p]}`, boxShadow: "0 8px 18px rgba(90,70,20,0.18)", position: "relative", boxSizing: "border-box" }}>
    {GEN_AVAILABLE.has(n)
      ? <Img src={staticFile(`gen/${n}.png`)} style={{ position: "absolute", width: "112%", left: "-6%", top: "2%" }} />
      : <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.5, color: COL[p] }}>{p}</div>}
  </div>;
};
const Tag: React.FC<{ p: P; fs?: number; children: React.ReactNode }> = ({ p, fs = 34, children }) => (
  <div style={{ display: "inline-block", background: COL[p], color: "#fff", borderRadius: 14, padding: "2px 16px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.15)" }}>{children}</div>
);
// 100万円の束（お札は描かない＝帯つきの記号）
const Bundle: React.FC<{ w?: number; c?: string; label?: string }> = ({ w = 120, c = "#F4EBD0", label = "100万" }) => (
  <div style={{ width: w, height: w * 0.5, borderRadius: 10, background: c, border: `4px solid ${INK}`, position: "relative", boxShadow: "0 6px 0 rgba(0,0,0,0.15)", boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: "38%", top: -4, bottom: -4, width: "24%", background: GOLD, borderLeft: `3px solid ${INK}`, borderRight: `3px solid ${INK}` }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: w * 0.22, color: INK, textShadow: "0 0 6px #fff, 0 0 6px #fff" }}>{label}</div>
  </div>
);

// 扉（冒頭で閉じて、最後に開ける）
const Door: React.FC<{ cx: number; y: number; w: number; h: number; c: string; open: number; plate?: React.ReactNode; p?: P; q?: number; glow?: number; children?: React.ReactNode }> = ({ cx, y, w, h, c, open, plate, p, q = 0, glow = 0, children }) => (
  <div style={{ position: "absolute", left: cx - w / 2, top: y, width: w, height: h }}>
    {/* 奥（中身） */}
    <div style={{ position: "absolute", inset: 0, borderRadius: "22px 22px 8px 8px", background: glow > 0 ? `radial-gradient(ellipse at 85% 50%, rgba(255,246,190,${glow}) 0%, rgba(255,206,80,${glow}) 40%, #6b5634 85%)` : "#FFF8E6", border: `6px solid ${INK}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{children}</div>
    {/* 扉の板（左のちょうつがいで開く） */}
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `perspective(900px) rotateY(${-open * 105}deg)`, borderRadius: "22px 22px 8px 8px", background: c, border: `6px solid ${INK}`, boxSizing: "border-box", boxShadow: "0 12px 0 rgba(0,0,0,0.15)", backfaceVisibility: "hidden" }}>
      <div style={{ position: "absolute", left: "12%", right: "12%", top: "9%", height: "36%", borderRadius: 14, border: "5px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", left: "12%", right: "12%", bottom: "8%", height: "36%", borderRadius: 14, border: "5px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", right: "10%", top: "50%", width: w * 0.1, height: w * 0.1, borderRadius: "50%", background: GOLD, border: `4px solid ${INK}` }} />
      {plate ? <div style={{ position: "absolute", left: 0, right: 0, top: "22%", textAlign: "center" }}><span style={{ display: "inline-block", background: "#fff", color: INK, border: `4px solid ${INK}`, borderRadius: 12, padding: "2px 12px", ...K, fontSize: Math.round(w * 0.13), whiteSpace: "nowrap" }}>{plate}</span></div> : null}
      {q > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: "48%", textAlign: "center", ...K, fontSize: w * 0.42, color: "#fff", textShadow: `0 6px 0 rgba(0,0,0,0.25)`, transform: `scale(${q})` }}>？</div> : null}
    </div>
    {p ? <div style={{ position: "absolute", left: w / 2 - 40, top: -52 }}><Face p={p} s={80} /></div> : null}
  </div>
);
const DOORX: Record<P, number> = { A: 215, B: 540, C: 865 };
const PLACE_NAME: Record<P, string> = { A: "銀行", B: "株＋銀行", C: "債券＋銀行" };

// ════════ 1) 表紙（0秒から）：2,000万円が3つの扉に入って、扉が閉まる ════════
const Cover: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t > S_PLACE() + 0.05) return null;
  const out = interpolate(t, [S_PLACE() - 0.35, S_PLACE()], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const big = punch(f, 0.35, 0.1);
  const dIn = (k: number) => (t < T("o2") + k * 0.12 ? 0 : spr(f, T("o2") + k * 0.12, 11, 170));
  const oa = T("o2") + 0.55, ca = T("o3") - 0.3;
  const open = interpolate(t, [oa, oa + 0.3, ca, ca + 0.16], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const slam = t > ca + 0.16 && t < ca + 0.5 ? Math.sin((t - ca - 0.16) * 60) * 6 * (1 - (t - ca - 0.16) / 0.34) : 0;
  const qa = T("o4") + 0.9;
  const qs = t < qa ? 0 : spr(f, qa, 10, 180);
  // 札束の山（6束）→ 2束ずつ扉へ
  const pile = [[-130, 0], [0, 0], [130, 0], [-65, -62], [65, -62], [0, -124]];
  const fly = (k: number) => interpolate(t, [T("o2") + 0.75 + (k % 3) * 0.08, T("o2") + 1.25 + (k % 3) * 0.08], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-out * 120}px)` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", ...K, fontSize: 58, color: INK }}>もしも 退職金</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 318, textAlign: "center", ...K, fontSize: 136, color: GOLDD, transform: `scale(${big})`, textShadow: "0 8px 0 rgba(200,146,26,0.18)" }}>2,000<span style={{ fontSize: 84 }}>万円</span></div>
    {/* 扉 */}
    {(["A", "B", "C"] as P[]).map((p, k) => {
      const s0 = dIn(k);
      return <div key={p} style={{ position: "absolute", inset: 0, opacity: Math.min(1, s0 * 2), transform: `translate(${slam}px, ${(1 - s0) * 30}px)` }}>
        <Door cx={DOORX[p]} y={655} w={240} h={320} c={COL[p]} open={open} p={p} plate={PLACE_NAME[p]} q={qs}>
          <div style={{ ...K, fontSize: 30, color: SUB }}>{p}さん</div>
        </Door>
      </div>;
    })}
    {/* 札束：山 → 扉の中へ */}
    {t < T("o2") + 1.5 ? pile.map(([dx, dy], k) => {
      const g = fly(k); const d = (["A", "B", "C"] as P[])[k % 3];
      const x0 = 540 + dx - 65, y0 = 610 + dy, x1 = DOORX[d] - 65, y1 = 800;
      const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g - Math.sin(g * Math.PI) * 120;
      return <Abs key={k} x={x} y={y} style={{ opacity: 1 - Math.max(0, g - 0.8) / 0.2, transform: `scale(${1 - g * 0.45}) rotate(${g * (k % 2 ? 25 : -25)}deg)` }}><Bundle w={130} /></Abs>;
    }) : null}
    {/* 3人とも65歳 → 85歳で開けると…？ */}
    <Abs x={0} y={500} style={{ width: 1080, display: "flex", justifyContent: "center" }}><Pop at={T("o3")} out={qa - 0.1} rot={-6}><div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 999, padding: "6px 30px", ...K, fontSize: 56, color: INK }}>3人とも<span style={{ color: RED, fontSize: 68 }}>65</span>歳</div></Pop></Abs>
    <Abs x={0} y={500} style={{ width: 1080, display: "flex", justifyContent: "center" }}><Pop at={qa} rot={4}><div style={{ background: INK, color: "#fff", borderRadius: 20, padding: "8px 30px", ...K, fontSize: 52, whiteSpace: "nowrap" }}><span style={{ color: GOLD }}>85歳</span>で開けると…？</div></Pop></Abs>
    {/* 毎年100万円：束が出ていく（字幕の下） */}
    {t >= T("o4") ? [0, 1, 2].map((i) => {
      const d = t - (T("o4") + 0.9 + i * 0.35);
      if (d < 0) return null;
      const p = Math.min(1, d / 0.7);
      return <Abs key={i} x={260 + p * (220 + i * 70)} y={1250 - Math.sin(p * Math.PI) * 90 + p * 40} style={{ opacity: 1 - Math.max(0, p - 0.7) / 0.3, transform: `rotate(${p * (20 + i * 10)}deg)` }}><Bundle w={130} /></Abs>;
    }) : null}
    <Abs x={420} y={1360}><Pop at={T("o4") + 0.6} rot={6}><div style={{ background: RED, color: "#fff", borderRadius: 18, padding: "6px 22px", ...K, fontSize: 46, whiteSpace: "nowrap" }}>毎年 −100万円</div></Pop></Abs>
  </div>;
};

// ════════ 2) 置き場所 ════════
const COLX: Record<P, number> = { A: 215, B: 540, C: 865 };
const PLACE_BOT = 945, PH = 300; // 2,000万円＝300px（字幕より上・Instagramで隠れない範囲 12/20）
const Place: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_PLACE() || t > S_CHART() + 0.6) return null;
  const inP = interpolate(t, [S_PLACE(), S_PLACE() + 0.4], [0, 1], { ...clamp, easing: EXPO });
  const out = interpolate(t, [S_CHART(), S_CHART() + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const col = (p: P, at: number, parts: [number, string, string, string?][], icon: string, cap: string) => {
    const s = t < at ? 0 : spr(f, at, 12, 150);
    let acc = 0;
    return <div key={p} style={{ position: "absolute", left: COLX[p] - 150, top: 0, width: 300, height: 1920, opacity: Math.min(1, s * 2 + (t >= at ? 0 : 0.35)) }}>
      <div style={{ position: "absolute", left: 85, top: 322 }}><Face p={p} s={130} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 466, textAlign: "center" }}><Tag p={p} fs={34}>{p}さん</Tag></div>
      {parts.map(([v, c, lab, sub], i) => {
        const h = (v / 2000) * PH;
        const at2 = at + 0.25 + i * 0.45;
        const g = t < at2 ? 0 : Easing.out(Easing.back(1.4))(Math.min(1, (t - at2) / 0.45));
        const top = PLACE_BOT - acc - h; acc += h;
        return <div key={i} style={{ position: "absolute", left: 40, width: 220, top: top + (1 - g) * -260, height: h, opacity: Math.min(1, g * 3), borderRadius: 18, background: c, border: `5px solid ${INK}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 8px 0 rgba(0,0,0,0.15)" }}>
          <div style={{ ...K, fontSize: 34 }}>{lab}</div>
          <div style={{ ...K, fontSize: 38 }}>{v.toLocaleString()}<span style={{ fontSize: 28 }}>万円</span></div>
          {sub ? <div style={{ marginTop: 4, background: "#fff", color: c, borderRadius: 10, padding: "0 10px", ...K, fontSize: 24 }}>{sub}</div> : null}
        </div>;
      })}
      <div style={{ position: "absolute", left: 100, top: 528 }}><Part n={icon} s={100} at={at + 0.5} /></div>
    </div>;
  };
  return <div style={{ position: "absolute", inset: 0, opacity: (1 - out) * Math.min(1, inP * 2), transform: `translateY(${(1 - inP) * 80}px) scale(${1 - out * 0.15})`, transformOrigin: "50% 40%" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", ...K, fontSize: 50, color: INK }}>2,000万円の<span style={{ color: GOLDD }}>置き場所</span></div>
    {col("A", T("p1"), [[2000, DEP, "銀行"]], "t3_obj_bank", "全部 銀行")}
    {col("B", T("p2"), [[1000, DEP, "銀行"], [1000, GRN, "株"]], "t3_obj_phone_up", "半分 株")}
    {col("C", T("p3"), [[1000, DEP, "銀行"], [1000, ORG, "米国債", "年5%・20年満期"]], "t3_obj_bond", "半分 米国債")}
  </div>;
};

// ════════ 3) チャート（65→85歳） ════════
const Chart: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_CHART() || t > S_SUM() + 0.6) return null;
  const inP = interpolate(t, [S_CHART(), S_CHART() + 0.5], [0, 1], { ...clamp, easing: EXPO });
  const out = interpolate(t, [S_SUM(), S_SUM() + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const age = ageAt(t);
  // 暴落：画面の揺れ
  const cr = T("c1") + 0.35;
  const shake = t > cr && t < cr + 0.5 ? Math.sin((t - cr) * 70) * 16 * (1 - (t - cr) / 0.5) : 0;
  // Cさんの場面ではA・Bをうすく
  const cFocus = t > T("e1") - 0.2 && t < T("f1") ? interpolate(t, [T("e1") - 0.2, T("e1") + 0.3], [0, 1], clamp) * interpolate(t, [T("f1") - 0.3, T("f1")], [1, 0], clamp) : 0;
  const op: Record<P, number> = { A: 1 - cFocus * 0.65, B: 1 - cFocus * 0.65, C: 1 };
  const path = (p: P) => {
    const pts: string[] = [];
    const end = p === "B" ? Math.min(age, FAN_AGE) : age;
    for (let a = 65; a <= end + 1e-6; a += 0.05) pts.push(`${X(a).toFixed(1)},${Y(valRaw(p, a)).toFixed(1)}`);
    pts.push(`${X(end).toFixed(1)},${Y(valRaw(p, end)).toFixed(1)}`);
    return "M" + pts.join(" L");
  };
  // 順位
  const order = (["A", "B", "C"] as P[]).slice().sort((x, y) => val(y, age) - val(x, age));
  const rankOf = (p: P) => order.indexOf(p) + 1;
  // 年齢メーター
  const ageInt = Math.floor(age + 1e-6);
  const tick = age - ageInt;
  const meterPunch = punch(f, T("f1") + 0.5, 0.18);
  return <div style={{ position: "absolute", inset: 0, opacity: (1 - out) * Math.min(1, inP * 2), transform: `translate(${shake}px, ${(1 - inP) * 60}px)` }}>
    {/* 年齢メーター */}
    <div style={{ position: "absolute", left: 370, top: 262, width: 340, height: 110, borderRadius: 26, background: INK, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 10px 0 rgba(0,0,0,0.2)", transform: `scale(${meterPunch})` }}>
      <div style={{ ...K, fontSize: 32, color: "#fff", opacity: 0.8 }}>年齢</div>
      <div style={{ position: "relative", width: 130, height: 100, overflow: "hidden" }}>
        {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k - Math.min(1, tick * 4 > 3 ? (tick * 4 - 3) : 0)) * 100, textAlign: "center", ...K, fontSize: 92, lineHeight: "100px", color: GOLD }}>{Math.min(85, ageInt + k)}</div>)}
      </div>
      <div style={{ ...K, fontSize: 36, color: "#fff" }}>歳</div>
    </div>
    {/* 注記 */}
    {(() => {
      // C（債券）の場面だけ、注記を「円高・満期前に売る」の注意に入れ替える（声では読まず図で見せる）
      const ca = T("e2"), cb = T("f1") - 0.1;
      const k = interpolate(t, [ca - 0.25, ca, cb, cb + 0.25], [0, 1, 1, 0], clamp);
      return <>
        {(() => {
          // 暴落の場面だけ、注記を「暴落の大きさの根拠」に入れ替える
          const kc = interpolate(t, [T("c2") - 0.25, T("c2"), T("c5") - 0.2, T("c5") + 0.05], [0, 1, 1, 0], clamp);
          return <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 386, textAlign: "center", opacity: (1 - k) * (1 - kc) }}><Note>※株の値動きは1つの例。銀行の金利は年0.4%<br />税金・手数料と為替の変動は考えない計算です</Note></div>
            {kc > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 386, textAlign: "center", opacity: kc }}><Note c={RED}>※暴落はリーマンショック級の想定<br />（2008年、世界の株は1年で約−42%）</Note></div> : null}
          </>;
        })()}
        {k > 0 ? <div style={{ position: "absolute", left: 90, top: 380, width: 900, opacity: k, transform: `scale(${0.92 + 0.08 * k})`, transformOrigin: "50% 0%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", border: `5px solid ${ORG}`, borderRadius: 20, padding: "8px 18px", boxShadow: "0 8px 18px rgba(90,70,20,0.12)" }}>
            <GenSlot name="t3_obj_yen_dollar" size={96} />
            <div style={{ ...K, fontSize: 31, color: INK, lineHeight: 1.4 }}>
              <div>※米ドルなので<span style={{ color: RED }}>円高</span>になると、利息も満期の<br />　お金も<span style={{ color: RED }}>円では減る</span>ことがあります</div>
              <div style={{ opacity: interpolate(t, [ca + 1.2, ca + 1.6], [0, 1], clamp) }}>※満期の前に売ると、<span style={{ color: RED }}>元本を下回る</span>ことも</div>
            </div>
          </div>
        </div> : null}
      </>;
    })()}
    {/* 軸 */}
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}>
      {[0, 500, 1000, 1500, 2000, 2500].map((v) => <line key={v} x1={CX0} x2={CX1} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? INK : "rgba(46,44,38,0.13)"} strokeWidth={v === 0 ? 5 : 3} />)}
      <line x1={CX0} x2={CX0} y1={CYT - 10} y2={CYB} stroke={INK} strokeWidth={5} />
      {/* 年齢の今の位置 */}
      <line x1={X(age)} x2={X(age)} y1={CYT} y2={CYB} stroke={GOLD} strokeWidth={4} strokeDasharray="10 10" opacity={0.8} />
      {(["A", "B", "C"] as P[]).map((p) => <path key={p} d={path(p)} fill="none" stroke={COL[p]} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={op[p]} />)}
      {/* Bさん：76歳から先は「もしも」の線が扇のように広がる（金額は決めない） */}
      {age > FAN_AGE ? (() => {
        const ages: number[] = []; for (let a = FAN_AGE; a <= age + 1e-6; a += 0.1) ages.push(a); ages.push(age);
        const top = ages.map((a) => `${X(a).toFixed(1)},${Y(Math.min(VMAX, Math.max(...FAN.map((_, k) => fanVal(k, a))))).toFixed(1)}`);
        const bot = ages.map((a) => `${X(a).toFixed(1)},${Y(Math.min(...FAN.map((_, k) => fanVal(k, a)))).toFixed(1)}`).reverse();
        const hiT = interpolate(t, [T("f8"), T("f8") + 0.3, T("f9") - 0.1, T("f9")], [0, 1, 1, 0], clamp);
        const hiB = interpolate(t, [T("f9"), T("f9") + 0.3, T("f10") + 0.8, T("f10") + 1.1], [0, 1, 1, 0], clamp);
        return <g opacity={op.B}>
          <path d={"M" + top.join(" L") + " L" + bot.join(" L") + " Z"} fill={GRN} opacity={0.16} />
          {FAN.map((_, k) => {
            const hi = k === FAN_TOP ? hiT : k === FAN_BOT ? hiB : 0;
            const d = "M" + ages.map((a) => `${X(a).toFixed(1)},${Y(Math.min(VMAX, fanVal(k, a))).toFixed(1)}`).join(" L");
            return <path key={k} d={d} fill="none" stroke={k === FAN_BOT && hiB > 0 ? RED : COL.B} strokeWidth={4 + hi * 7} strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + hi * 0.5} />;
          })}
        </g>;
      })() : null}
    </svg>
    {[0, 1000, 2000].map((v) => <div key={v} style={{ position: "absolute", left: 84, width: CX0 - 96, top: Y(v) - 20, textAlign: "right", ...K, fontSize: 27, color: SUB }}>{v === 0 ? "0" : `${v / 1000},000万`}</div>)}
    {[65, 70, 75, 80, 85].map((a) => <div key={a} style={{ position: "absolute", left: X(a) - 50, width: 100, top: CYB + 12, textAlign: "center", ...K, fontSize: 32, color: SUB }}>{a}歳</div>)}
    {/* Aさん：毎年 −100万がはがれて落ちる（序盤） */}
    {Array.from({ length: 6 }).map((_, i) => {
      const a0 = 66 + i;
      const k = AGEK(); let tc = -1;
      for (let j = 1; j < k.length; j++) { const [t0, x0] = k[j - 1], [t1, x1] = k[j]; if (a0 > x0 && a0 <= x1) { tc = t0 + (t1 - t0) * (a0 - x0) / (x1 - x0); break; } }
      const d = t - tc;
      if (tc < 0 || d < 0 || d > 1.1) return null;
      return <Abs key={i} x={X(a0) - 60} y={Y(val("A", a0)) + 20 + d * d * 260} style={{ opacity: 1 - Math.max(0, d - 0.6) / 0.5, transform: `rotate(${d * 40}deg)` }}><div style={{ background: DEP, color: "#fff", borderRadius: 10, padding: "0 10px", ...K, fontSize: 30 }}>−100万</div></Abs>;
    })}
    {/* Cさん：毎年の利息コイン */}
    {Array.from({ length: 20 }).map((_, i) => {
      const a0 = 66 + i;
      const k = AGEK(); let tc = -1;
      for (let j = 1; j < k.length; j++) { const [t0, x0] = k[j - 1], [t1, x1] = k[j]; if (a0 > x0 && a0 <= x1) { tc = t0 + (t1 - t0) * (a0 - x0) / (x1 - x0); break; } }
      // 利息のコインは、Cさんの話（e1〜）になってから出す（それより前は何のコインかわからず、Bさんの線のそばに出て紛らわしい）
      if (tc < 0 || tc < T("e1") - 0.3) return null;
      const big = true;
      return <CoinArc key={i} at={tc - 0.5} x0={X(a0) + 140} y0={CYT - 30} x1={X(a0)} y1={Y(val("C", a0)) - 60} h={120} dur={0.5} s={big ? 54 : 34} label={big ? "+50万" : undefined} seed={i + 3} lc={ORG} />;
    })}
    {/* 暴落 */}
    {t > cr - 0.05 && t < T("c4") ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(232,85,59,0) 40%, rgba(232,85,59,0.28) 100%)", opacity: interpolate(t, [cr, cr + 0.2, T("c4") - 0.4, T("c4")], [0, 1, 1, 0], clamp) }} /> : null}
    
    {/* いつ来る？：「？」が先の年をチカチカ移動 → 暴落の年で止まる */}
    {t > T("k2") - 0.1 && t < cr + 0.1 ? (() => {
      const hop = Math.floor((t - T("k2")) / 0.28);
      const landing = t > T("c1") - 0.05;
      const yrs = [79, 74, 83, 76, 81, 73, 85, 78, 75, 82, 77, 84, 80];
      const a = landing ? 71.5 : yrs[hop % yrs.length];
      const s0 = spr(f, T("k2") - 0.1, 10, 200);
      return <>
        <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0 }}><line x1={X(a)} x2={X(a)} y1={CYT + 40} y2={CYB} stroke={RED} strokeWidth={5} strokeDasharray="12 10" opacity={0.75} /></svg>
        <div style={{ position: "absolute", left: X(a) - 36, top: CYT - 32, width: 72, height: 72, borderRadius: "50%", background: RED, border: `5px solid #fff`, boxShadow: "0 6px 14px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 46, color: "#fff", transform: `scale(${s0})` }}>？</div>
      </>;
    })() : null}
    <Burst at={cr} x={X(71.4)} y={Y(2100)} c={RED} n={16} r={150} />
    <Abs x={X(71.8)} y={Y(2700)}><Pop at={T("c2") + 0.9} out={T("c3") - 0.05} rot={-10}><div style={{ ...K, fontSize: 82, color: RED, whiteSpace: "nowrap", textShadow: "0 6px 0 #fff, 3px 0 0 #fff, -3px 0 0 #fff" }}>−800万円以上</div></Pop></Abs>
    {/* 抜かれる・追い抜く */}
    <Abs x={X(72) + 40} y={Y(1640) - 150}><Pop at={T("c3")} out={T("c5")} rot={8}><div style={{ background: ORG, color: "#fff", borderRadius: 16, padding: "4px 18px", ...K, fontSize: 40, whiteSpace: "nowrap" }}>Cさんが上に</div></Pop></Abs>
    <Abs x={X(74) - 40} y={Y(1800) - 160}><Pop at={T("c9") + 0.6} out={T("d1") + 0.2} rot={-8}><div style={{ background: GRN, color: "#fff", borderRadius: 16, padding: "4px 18px", ...K, fontSize: 40, whiteSpace: "nowrap" }}>また追い抜く</div></Pop></Abs>
    <Burst at={T("c9") + 0.6} x={X(74)} y={Y(1700)} c={GRN} />
    {/* 銀行が尽きる */}
    <Abs x={X(75.7) - 110} y={Y(1850) - 200}><Pop at={T("d1") + 0.45} out={T("d3")} rot={6}><div style={{ background: "#fff", border: `5px solid ${DEP}`, borderRadius: 18, padding: "6px 16px", ...K, fontSize: 36, color: DEP, whiteSpace: "nowrap" }}>Bさんの銀行 <span style={{ color: RED, fontSize: 46 }}>0円</span></div></Pop></Abs>
    {/* 85歳の数字は顔のところで出す */}
    {/* 満期：債券の箱が開いて1,000万円が戻る（線の高さは同じ＝持っていた債券がお金に変わる） */}
    {t > T("f5") - 0.1 ? (() => {
      const o = t < T("f5") + 0.6 ? 0 : spr(f, T("f5") + 0.6, 9, 160);
      const x = X(81.3), y = Y(val("C", 81.3)) + 50;
      return <>
        <Abs x={x - 60} y={y} style={{ opacity: fadeIn(f, T("f5") - 0.1) * fadeOut(f, T("f6") - 0.1) }}>
          <div style={{ width: 140, height: 90, background: ORG, border: `5px solid ${INK}`, borderRadius: 12, position: "relative" }}>
            <div style={{ position: "absolute", left: -8, right: -8, top: -26, height: 30, background: ORG, border: `5px solid ${INK}`, borderRadius: 10, transformOrigin: "0% 100%", transform: `rotate(${-o * 70}deg)` }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: "#fff" }}>債券</div>
          </div>
        </Abs>
        {o > 0.05 && t < T("f6") + 0.2 ? <Abs x={x - 80} y={y - 40 - o * 90} style={{ transform: `scale(${0.5 + 0.5 * o})`, opacity: fadeOut(f, T("f6") - 0.1) }}><Bundle w={170} label="1,000万" /></Abs> : null}
        <Burst at={T("f5") + 0.6} x={x + 10} y={y - 30} c={GOLD} n={14} r={120} />
      </>;
    })() : null}
    {/* 顔（線の先の少し右）＋順位。重なるときは上下にずらす */}
    {(() => {
      const FS = 96, GAP = 104;
      // 銀行(A)と債券(C)の顔は線の位置に置く（2人がぶつかる時だけ上下にずらす）。株(B)が下がって重なっても、AとCの顔は動かさない
      const ac = (["A", "C"] as P[]).map((p) => ({ p, y: Y(val(p, age)), dx: 0 })).sort((a, b) => a.y - b.y);
      if (ac[1].y - ac[0].y < GAP) ac[1].y = ac[0].y + GAP;
      const over = ac[1].y - (CYB - 10); if (over > 0) ac.forEach((q) => (q.y -= over));
      // Bの顔：重なる分だけ右へよける（なめらかに）
      const yB = Math.min(CYB - 10, Y(val("B", age)));
      const ov = Math.max(...ac.map((q) => Math.max(0, GAP - Math.abs(yB - q.y)))) / GAP;
      const ps = [...ac, { p: "B" as P, y: yB, dx: (ov * ov * (3 - 2 * ov)) * (FS + 10) }];
      const fx = X(age) + 62;
      const lab: Record<P, [number, string, string]> = { A: [T("f2") + 1.2, "約90万円", RED], C: [T("f6"), "約1,040万円", ORGD], B: [1e9, "", GRND] };
      return ps.map(({ p, y, dx }) => {
        const rk = rankOf(p);
        const ty = Y(val(p, age));
        const [la, lt, lc] = lab[p];
        return <React.Fragment key={p}>
          <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, opacity: op[p] }}><line x1={X(age)} y1={ty} x2={fx + dx - FS / 2} y2={y} stroke={COL[p]} strokeWidth={4} /><circle cx={X(age)} cy={ty} r={11} fill={COL[p]} stroke="#fff" strokeWidth={4} /></svg>
          <div style={{ position: "absolute", left: fx + dx - FS / 2, top: y - FS / 2, opacity: op[p] }}>
            <Face p={p} s={FS} />
            <div style={{ position: "absolute", left: -16, top: -16, width: 50, height: 50, borderRadius: "50%", background: rk === 1 && !(p !== "A" && age > FAN_AGE + 0.3) ? GOLD : "#fff", border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: INK }}>{p !== "A" && age > FAN_AGE + 0.3 ? "？" : `${rk}位`}</div>
          </div>
          {t >= la && t < S_SUM() ? <div style={{ position: "absolute", right: 1080 - (X(age) - 26), top: y - 46, opacity: interpolate(t, [T("f8") - 0.1, T("f8") + 0.2], [1, 0], clamp) }}><Pop at={la} origin="100% 50%"><div style={{ background: "#fff", border: `5px solid ${lc}`, borderRadius: 18, padding: "0 16px", ...K, fontSize: 56, color: lc, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.12)" }}>{lt}</div></Pop></div> : null}
        </React.Fragment>;
      });
    })()}
  </div>;
};

// ════════ 暮らしの小窓（下・字幕の下） ════════
type Win = { a: number; b: number; n: string; x: number; cap?: string; c?: string };
const WINS = (): Win[] => [
  { a: T("b3") - 0.2, b: T("a1") - 0.1, n: "t3_b_couple_app", x: 100, cap: "Bさん", c: GRN },
  { a: T("a1"), b: T("c1") - 0.1, n: "t3_a_passbook", x: 480, cap: "Aさん", c: DEP },
  { a: T("c4"), b: T("c5"), n: "t3_b_sleepless", x: 100, cap: "眠れない夜", c: RED },
  { a: T("c5"), b: T("c7"), n: "t3_b_couple_quiet", x: 480, cap: "旅行の話もしない", c: GRN },
  { a: T("c8"), b: T("d2"), n: "t3_b_relief", x: 100, cap: "持ち直した", c: GRN },
  { a: T("d2"), b: T("d3"), n: "t3_b_sell", x: 480, cap: "売って暮らす番", c: GRN },
  { a: T("e1"), b: T("e3"), n: "t3_c_calm", x: 100, cap: "暴落の年も", c: ORG },
  { a: T("e3"), b: T("e5"), n: "t3_c_interest", x: 480, cap: "利息 約50万円", c: ORG },
  { a: T("e5"), b: T("e6"), n: "rt_onsen", x: 100, cap: "夫婦で温泉", c: ORG },
  { a: T("e6"), b: T("f1") - 0.05, n: "rt_family_trip", x: 480, cap: "孫と家族旅行", c: ORG },
  { a: T("f2"), b: T("f5"), n: "t3_a_85_worry", x: 100, cap: "85歳のAさん", c: DEP },
  { a: T("f5"), b: T("f8"), n: "t3_c_85_maturity", x: 480, cap: "満期で戻る", c: ORG },
  { a: T("f8"), b: S_SUM(), n: "t3_three_85", x: 290, cap: "85歳の3人", c: INK },
];
const Windows: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  return <>{WINS().map((w, i) => {
    if (t < w.a || t > w.b + 0.3) return null;
    const s = spr(f, w.a, 12, 160);
    const o = Math.min(1, s * 2) * fadeOut(f, w.b, 7);
    return <div key={i} style={{ position: "absolute", left: w.x, top: 1196, width: 340, height: 288, opacity: o, transform: `scale(${0.88 + 0.12 * s}) rotate(${(i % 2 ? 2 : -2) * s}deg)` }}>
      <div style={{ width: 340, height: 288, borderRadius: 26, background: "#fff", border: `5px solid ${w.c ?? INK}`, boxShadow: "0 12px 24px rgba(90,70,20,0.16)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><GenSlot name={w.n} size={250} /></div>
      {w.cap ? <div style={{ position: "absolute", left: 0, right: 0, top: -26, textAlign: "center" }}><span style={{ background: w.c ?? INK, color: "#fff", borderRadius: 12, padding: "2px 16px", ...K, fontSize: 36, whiteSpace: "nowrap" }}>{w.cap}</span></div> : null}
    </div>;
  })}</>;
};
// 小窓の横に出す図（安い年ほどたくさん売る／利息＋銀行／円高）
const SideFigs: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const box = (a: number, b: number, x: number, w: number, children: React.ReactNode) => {
    if (t < a || t > b + 0.3) return null;
    const s = spr(f, a, 12, 160);
    return <div style={{ position: "absolute", left: x, top: 1196, width: w, height: 288, opacity: Math.min(1, s * 2) * fadeOut(f, b, 7), transform: `scale(${0.9 + 0.1 * s})` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 12px 24px rgba(90,70,20,0.16)", boxSizing: "border-box", padding: 18 }}>{children}</div>
    </div>;
  };
  const blocks = (n: number, at: number) => <div style={{ display: "flex", flexWrap: "wrap", gap: 8, width: 170, justifyContent: "center" }}>{Array.from({ length: n }).map((_, i) => {
    const s = t < at + i * 0.12 ? 0 : spr(f, at + i * 0.12, 10, 200);
    return <div key={i} style={{ width: 46, height: 46, borderRadius: 8, background: GRN, border: `4px solid ${INK}`, transform: `scale(${s})` }} />;
  })}</div>;
  return <>
    {/* 配当を受け取らない投資信託なら */}
    {box(T("d3"), T("d5") - 0.1, 100, 730, <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", gap: 26 }}>
      <div style={{ ...K, fontSize: 40, color: INK, lineHeight: 1.35, textAlign: "center" }}>配当を受け取らない<br />投資信託なら<br /><span style={{ color: GRND, fontSize: 48 }}>増えた分は 売って使う</span></div>
    </div>)}
    {/* 安い年ほどたくさん売る */}
    {box(T("d5"), T("e1") - 0.1, 100, 730, <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "space-around" }}>
      <div style={{ textAlign: "center" }}><div style={{ ...K, fontSize: 36, color: ORG }}>株が高い年</div>{blocks(2, T("d5") + 0.3)}<div style={{ ...K, fontSize: 32, color: INK, marginTop: 6 }}>＝100万円</div></div>
      <div style={{ ...K, fontSize: 60, color: SUB }}>→</div>
      <div style={{ textAlign: "center" }}><div style={{ ...K, fontSize: 36, color: RED }}>株が安い年</div>{blocks(5, T("d6") + 0.2)}<div style={{ ...K, fontSize: 32, color: INK, marginTop: 6 }}>＝100万円</div></div>
    </div>)}
    {/* 使う100万円＝利息50万＋銀行50万（左の小窓の場所） */}
    {box(T("e4"), T("e5") - 0.05, 90, 380, <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Bundle w={110} /><span style={{ ...K, fontSize: 36 }}>使う分</span></div>
      <div style={{ ...K, fontSize: 40 }}>＝</div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ ...K, fontSize: 30, color: "#fff", background: GOLDD, borderRadius: 12, padding: "2px 8px", whiteSpace: "nowrap" }}>利息50万</span><span style={{ ...K, fontSize: 30 }}>＋</span><span style={{ ...K, fontSize: 30, color: "#fff", background: DEP, borderRadius: 12, padding: "2px 8px", whiteSpace: "nowrap" }}>銀行50万</span></div>
    </div>)}
    {/* 予定はそのまま */}
    <Abs x={430} y={1300}><Pop at={T("e7")} out={T("f1") - 0.05} rot={-14}><div style={{ border: `6px solid ${RED}`, color: RED, borderRadius: 16, padding: "4px 18px", ...K, fontSize: 46, background: "rgba(255,255,255,0.9)", transform: "rotate(-10deg)" }}>予定はそのまま</div></Pop></Abs>
    {/* 砂時計 */}
    <Abs x={520} y={1196}><Part n="t3_obj_hourglass" s={220} at={T("f3")} out={T("f5")} cap="あと何年 持つ？" capC={RED} /></Abs>
  </>;
};

// ════════ 4) まとめ（株・銀行・債券） ════════
const Summary: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_SUM() || t > S_END() + 0.6) return null;
  const out = interpolate(t, [S_END(), S_END() + 0.4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const row = (p: P, y: number, at: number, title: string, body: React.ReactNode, icon: string) => {
    if (t < at) return null;
    const s = spr(f, at, 12, 150);
    return <div style={{ position: "absolute", left: 90, top: y, width: 900, height: 228, opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 80}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#fff", border: `6px solid ${COL[p]}`, boxShadow: "0 12px 26px rgba(90,70,20,0.14)" }} />
      <div style={{ position: "absolute", left: 24, top: 44 }}><Face p={p} s={140} /></div>
      <div style={{ position: "absolute", left: 190, top: 20 }}><Tag p={p} fs={36}>{title}</Tag></div>
      <div style={{ position: "absolute", left: 190, top: 84, width: 500, ...K, fontSize: 42, color: INK, lineHeight: 1.35 }}>{body}</div>
      <div style={{ position: "absolute", right: 18, top: 19 }}><GenSlot name={icon} size={190} /></div>
    </div>;
  };
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
    {row("B", 262, T("g1"), "株", <>増やす力は<span style={{ color: GRND }}>一番大きい</span><br /><span style={{ opacity: fadeIn(f, T("g2")) }}>でも暴落の年は<span style={{ color: RED }}>揺れる</span></span></>, "t3_obj_phone_down")}
    {row("A", 507, T("g3"), "銀行だけ", <>物価が上がれば<br /><span style={{ color: RED }}>買えるものが減る</span></>, "t3_obj_basket")}
    {row("C", 752, T("g5"), "債券を組み合わせる", <>入ってくる<span style={{ color: ORG }}>利息</span>で<br />暮らす置き方も</>, "t3_obj_coins")}
  </div>;
};

// ════════ 5) 締め：冒頭の扉が1つずつ開く → 4つ目「あなたの置き場所」が少しだけ開いて終わる ════════
const Ending: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_END()) return null;
  const inP = interpolate(t, [S_END(), S_END() + 0.4], [0, 1], { ...clamp, easing: EXPO });
  const opn = (at: number) => interpolate(t, [at, at + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
  const door = (p: P, at: number, word: string, img: string) => {
    const o = opn(at);
    const ws = t < at + 0.15 ? 0 : spr(f, at + 0.15, 10, 170);
    return <React.Fragment key={p}>
      <Door cx={DOORX[p]} y={300} w={250} h={330} c={COL[p]} open={o} p={p} plate={PLACE_NAME[p]}>
        <div style={{ opacity: Math.min(1, o * 1.5), transform: `scale(${0.85 + 0.15 * o})` }}><GenSlot name={img} size={220} /></div>
      </Door>
      <div style={{ position: "absolute", left: DOORX[p] - 125, top: 650, width: 250, textAlign: "center", opacity: Math.min(1, ws * 2), transform: `scale(${0.7 + 0.3 * ws})` }}>
        <span style={{ display: "inline-block", background: COL[p], color: "#fff", borderRadius: 18, padding: "6px 18px", ...K, fontSize: 38, lineHeight: 1.2, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.15)" }}>{word}<br />暮らす</span>
      </div>
    </React.Fragment>;
  };
  const y4 = t < T("h4") ? 0 : spr(f, T("h4"), 11, 160);
  const o4 = interpolate(t, [T("h5") + 0.2, T("h5") + 0.9], [0, 0.38], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, inP * 2), transform: `translateY(${(1 - inP) * 60}px)` }}>
    {door("A", T("h1"), "減らして", "t3_a_85_worry")}
    {door("B", T("h2"), "売って", "t3_b_sell")}
    {door("C", T("h3"), "受け取って", "t3_c_interest")}
    {/* 4つ目の扉 */}
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, y4 * 2), transform: `scale(${0.8 + 0.2 * y4})`, transformOrigin: "540px 880px" }}>
      <Door cx={540} y={772} w={230} h={216} c={GOLDD} open={o4} glow={o4 > 0 ? 1 : 0} plate={<span style={{ lineHeight: 1.15, display: "inline-block" }}>あなたの<br />置き場所</span>} />
    </div>
  </div>;
};

// ════════ 効果音 ════════
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const c = [
    sf("u02s", T("o2") + 0.6), sf("u05s", T("o3") - 0.14, 0.14), sf("u02s", T("o3") + 0.1), sf("u03s", T("o4") + 0.6), sf("u10s", T("o4") + 0.9, 0.12),
    sf("u02s", T("p1") + 0.25), sf("u02s", T("p2") + 0.25), sf("u02s", T("p2") + 0.7), sf("u02s", T("p3") + 0.25), sf("u02s", T("p3") + 0.7),
    sf("u05s", S_CHART() + 0.1, 0.12),
    sf("u04", T("c1") + 0.35, 0.2), sf("u10s", T("c2") + 0.9, 0.16), sf("u02s", T("c3"), 0.14),
    sf("u05s", T("c9") + 0.6, 0.14), sf("u03s", T("d1") + 0.3, 0.14),
    sf("u03s", T("e7"), 0.14), sf("u05s", T("f1") + 0.5, 0.16), sf("u04", T("f2") + 1.2, 0.12),
    sf("u05s", T("f5") + 0.6, 0.16), sf("u02s", T("f6"), 0.14), sf("u02s", T("f7") + 0.3, 0.14), sf("u10s", T("f8"), 0.14),
    sf("u02s", T("g1")), sf("u02s", T("g3")), sf("u02s", T("g5")),
    sf("u02s", T("h1")), sf("u02s", T("h2")), sf("u02s", T("h3")), sf("u03s", T("h4")), sf("u05s", T("h5") + 0.2, 0.14),
  ];
  return c.filter((x) => x.at >= 30); // 最初の1秒は鳴らさない
};

export const Taishoku3Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("taishoku3-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <Cover />
    <Place />
    <Chart />
    <Summary />
    <Ending />
    {/* 字幕の箱は y1000–1146：Instagramのいいね列（x>850・y1150–1520）と下のキャプション帯（y>1510）に入らない 12/20 */}
    <div style={{ position: "absolute", left: 90, width: 900, top: 1000, height: 146, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={T3_END} top={1013} />
    <Windows />
    <SideFigs />
  </AbsoluteFill>
);
