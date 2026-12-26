import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, CREAM, tt, EXPO, spr, fadeIn, fadeOut, punch, Abs, Pop, Rise, Burst, Note, TypeCap, Paper, Count, buildTiming } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 子どもの教育資金500万円を3人が別々の場所に置いたら（AI音声・全部図解） v2（12/24 台本v2）
//  台本：assets/moshi/script_kyoiku_3nin.md ／ 画像：assets/moshi/kyoiku3_images.md
//  型：退職金3人のように、子どもの年齢（6→22歳）に合わせて3本の線がリアルタイムで伸びるグラフ（たいちさん 12/24）
//   ・A＝銀行（青）、B＝全部株（緑）、C＝半分株＋半分米国債（オレンジ）
//   ・15歳で暴落 → 18歳で学費150万円を払うと線が段になって下がり、かたまりが学費の封筒へ飛ぶ
//   ・まとめは「1つのびんを3つに分ける」＋線でつながる役割の札（v1のまま。たいちさん「まとめは良い」）
//  計算：銀行0.5%・米国債は年5%の複利（為替の変動は考えない）・株は平均年5%の仮の値動き（暴落は−42%＝2008年の世界の株）。税金・手数料は考えない
// ════════════════════════════════════════════════════════════════════
// 下の段（字幕の下の絵・図）：右へ寄せて0.7倍にできる（いまは使わない：図解の場面にたいちさんは出さない 12/25）
const BoardCtx = React.createContext(false);
const LowWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const b = React.useContext(BoardCtx);
  return b ? <div style={{ position: "absolute", inset: 0, transform: "scale(0.7)", transformOrigin: "845px 1180px" }}>{children}</div> : <>{children}</>;
};
const ORG = "#EF8A3C", ORGD = "#C9661C", GRND = "#3F7F2A";
const COL = { A: DEP, B: GRN, C: ORG } as const;
type P = keyof typeof COL;

// ── 台本（字幕）── [キー, 字幕（*緑* !赤! |改行）]
const LINES: [string, string][] = [
  ["o1", "もしも、子どもの教育資金*500万円*を"], ["o2", "3人が別々の場所に置いたら"], ["o3", "子どもは6歳"], ["o4", "大学まで、あと12年"],
  ["p1", "Aさんは全部銀行に"], ["p3", "Bさんは全部株に"], ["p5", "Cさんは半分を株に、|半分は米国債に分けました"],
  ["g1", "子どもが大きくなるにつれて"], ["g2", "BさんもCさんも|資産が*増えて*いき"], ["g3", "私立でも行かせてあげられる"], ["g4", "そう思っていました"],
  ["c1", "ところが、大学入学の3年前"], ["c2", "株が!暴落!"], ["c3", "大学の4年間で戻るのかは、|誰にも分かりません"],
  ["j1", "そして春、合格発表"], ["j2", "私立大学なら、1年目に納めるお金は|平均で約150万円"], ["j3", "4年間で約500万円"],
  ["b1", "Bさんは、喜んだその足で"], ["b2", "下がったままの株を!売りました!"], ["b3", "株が戻らなければ"], ["b4", "2年目も、3年目も、|売り続けることになります"],
  ["d1", "一方Cさんは"], ["d2", "分散投資として保有していた|*米国債*から支払い"], ["d3", "下がった株を無理に売らず"], ["d4", "戻るのを*待つ*という選択肢があります"],
  ["a1", "Aさんも、暴落の影響を受けずに|学費を払えましたが"],
  ["i1", "物価が毎年2％上がると"], ["i2", "12年でお金の価値は!約2割!減ります"], ["i3", "通帳に530万円あっても"], ["i4", "今の約420万円分の|価値しかありません"],
  ["s1", "同じ500万円からスタートした3人"], ["s2", "増やすことも、|減らさないことも大事"], ["s3", "でも、教育資金には|*使う時期*が決まっています"],
  ["s4", "物価の上昇に備えて増やす株"], ["s5", "株とは異なる特徴を持つ|債券などの資産"], ["s6", "そして、すぐに使える現金"],
  ["s7", "増やすことだけでなく"], ["s8", "必要なときに*使えるかどうか*"], ["s9", "どれか一つに偏らず"], ["s10", "使う時期や目的に合わせて|*資産を分けておく*ことが大切です"],
];
// 声（public/kyoiku3-narration.wav：Fish Audio 情熱大陸・drama-3・1.35倍・文章に合わせた間 87.0秒 12/24 v2）の各行の始まり
export const VOICE_V1: Record<string, number> = {
  o1: 0.0, o2: 2.62, o3: 4.64, o4: 5.6, p1: 7.14, p3: 8.58, p5: 10.06, g1: 13.6, g2: 14.96, g3: 17.28, g4: 18.74,
  c1: 20.14, c2: 22.36, c3: 23.52, j1: 26.62, j2: 28.5, j3: 32.74, b1: 34.9, b2: 36.7, b3: 38.4, b4: 39.76,
  d1: 42.7, d2: 43.84, d3: 46.84, d4: 48.48, a1: 50.48, i1: 54.1, i2: 56.02, i3: 58.68, i4: 60.56,
  s1: 63.6, s2: 66.12, s3: 68.48, s4: 71.42, s5: 73.54, s6: 76.38, s7: 78.32, s8: 79.8, s9: 81.96, s10: 83.3,
};
// 12/26 たいちさんの声（たいち クローン v3 × s3-pro・1.1倍・指示タグなし＋AI補正VoiceFixer・文章に合わせた間 78.3秒）public/kyoiku3v2-narration.wav（v12）
// （前の v2 の声の時刻：o2 2.22 / s10 70.16 / 終わり 73.06）
export const VOICE_V2: Record<string, number> = {
  o1: 0, o2: 2.3, o3: 4.16, o4: 5.22, p1: 6.48, p3: 8.02, p5: 9.24, g1: 12.54, g2: 13.96, g3: 16.1, g4: 17.76, c1: 18.74, c2: 20.94, c3: 22.07, j1: 25.03, j2: 26.73, j3: 30.43, b1: 32.37, b2: 33.97, b3: 35.35, b4: 36.51, d1: 39.23, d2: 40.33, d3: 43.19, d4: 44.61, a1: 46.55, i1: 49.59, i2: 51.29, i3: 53.61, i4: 55.53, s1: 58.25, s2: 60.15, s3: 62.31, s4: 64.99, s5: 66.77, s6: 69.49, s7: 71.21, s8: 72.27, s9: 73.99, s10: 75.17,
};
const VOICE = VOICE_V2;
// 冒頭に「警告音1」（u11）を小さく鳴らし、その後に声を始める（12/24 たいちさん「いつもこの音源を冒頭に入れてる」）
const LEAD = 0; // 声は0秒から（12/24 たいちさん「冒頭に声がないと離脱」。警告音は声に重ねる）
const { T, SUBS, VOICE_END } = buildTiming(LINES, Object.fromEntries(Object.entries(VOICE).map(([k, v]) => [k, v + LEAD])), 78.19 + LEAD);
export const K3_END = VOICE_END + 0.35;
export const KYOIKU3_FRAMES = Math.ceil(K3_END * 30);

const S_MAIN = () => T("p1") - 0.3;
const S_SUM = () => T("s2") - 0.3;

// 画像（横長もそのまま入る）
const Pic: React.FC<{ n: string; w: number; h: number }> = ({ n, w, h }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: w, height: h, objectFit: "contain", display: "block" }} />
  : <div style={{ width: w, height: h, border: `3px dashed ${SUB}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: SUB }}>{n}</div>;
const Face: React.FC<{ p: P; s: number; mood?: string }> = ({ p, s, mood }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", background: "#fff", border: `${Math.max(4, s * 0.07)}px solid ${COL[p]}`, boxShadow: "0 8px 16px rgba(90,70,20,0.18)", boxSizing: "border-box" }}>
    <Pic n={mood && GEN_AVAILABLE.has(`ed_face_${p.toLowerCase()}_${mood}`) ? `ed_face_${p.toLowerCase()}_${mood}` : `ed_face_${p.toLowerCase()}`} w={s - 2 * Math.max(4, s * 0.07)} h={s - 2 * Math.max(4, s * 0.07)} />
  </div>
);
const chip = (bg: string, fs: number, extra?: React.CSSProperties): React.CSSProperties => ({ display: "inline-block", background: bg, color: "#fff", borderRadius: 14, padding: "4px 18px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.14)", ...extra });

// ── 子どもの年齢（声に合わせて進む）──
const AGEK = (): [number, number][] => [[T("g1") - 0.1, 6], [T("c1") - 0.1, 15], [T("j1") - 0.7, 15], [T("j1") + 0.15, 18]];
const ageAt = (t: number) => { const k = AGEK(); if (t <= k[0][0]) return 6; for (let i = 1; i < k.length; i++) { if (t <= k[i][0]) { const [t0, a0] = k[i - 1], [t1, a1] = k[i]; return a0 + (a1 - a0) * ((t - t0) / Math.max(0.001, t1 - t0)); } } return 18; };

// ── お金の量（万円）──
// 株の仮の値動き（6→15歳）。15歳で−42%（2008年の世界の株）、そのあと18歳まではほぼ戻らない
// 12/24 たいちさん：暴落後は「全部株のB」が「半分米国債のC」よりはっきり下になるように（Bの下がり幅が大きい）
// 12/24 たいちさん：株も米国債も年5%想定。株は上下しながら15歳でちょうど1.05^9（＝約1.55倍）
const PRE = [1, 1.07, 1.12, 1.07, 1.19, 1.26, 1.31, 1.45, 1.42, 1.5513];
const POST = [0.58, 0.609, 0.5846, 0.6022]; // 15・16・17・18歳（暴落後の15歳の値を1.8361×0.58に対して比で持つ）
const lerpArr = (d: number[], i: number) => { const k = Math.max(0, Math.min(d.length - 1.0001, i)); const j = Math.floor(k); return d[j] + (d[j + 1] - d[j]) * (k - j); };
const CR0 = () => T("c2") + 0.1, CRD = () => T("c2") + 0.32; // CR0〜CRD が「ため」、CRDから落ちる
const crashK = (t: number) => interpolate(t, [CRD(), CRD() + 0.22], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
const stockMul = (a: number, t: number) => {
  const ck = 1 - 0.42 * crashK(t);
  if (a <= 15 + 1e-6) { const m = lerpArr(PRE, a - 6); return a > 14.95 ? m * (1 - (1 - ck) * Math.min(1, (a - 14.95) / 0.05)) : m; }
  return PRE[9] * (lerpArr(POST, a - 15) / 0.58) * ck; // 16歳から先は暴落のあとだけ通る
};
const PAY = 150;
const PAY_AT = () => ({ B: T("b2") + 0.35, C: T("d2") + 1.6, A: T("a1") + 2.0 });
const payK = (t: number, at: number) => interpolate(t, [at + 0.55, at + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
const valPre = (p: P, a: number, t: number) => p === "A" ? 500 * Math.pow(1.005, a - 6) : p === "B" ? 500 * stockMul(a, t) : 250 * stockMul(a, t) + 250 * Math.pow(1.05, a - 6);
const paid = (p: P, t: number) => PAY * payK(t, PAY_AT()[p]);
const back = (t: number) => interpolate(t, [T("s1") + 0.1, T("s1") + 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }); // 最後にスタートへ戻る

// 場面ごとの顔の表情（ed_face_b_shock などが届いたら自動で差し替わる）
const moodAt = (p: P, t: number): string | undefined => {
  const after = (k: string, d = 0) => t >= T(k) + d;
  if (t >= T("s1")) return undefined;
  if (p === "B") return after("b2") ? "worry" : after("c2", 0.4) ? "shock" : undefined;
  if (p === "C") return after("c2", 0.4) ? "calm" : undefined;
  return after("i1") ? "worry" : after("a1", 2.0) ? "relief" : undefined;
};

// ── グラフの配置 ──
const CX0 = 200, CX1 = 790, CYB = 930, CYT = 548, VMAX = 850;
const X = (a: number) => CX0 + ((a - 6) / 16) * (CX1 - CX0); // 6→22歳
const Y = (v: number) => CYB - (v / VMAX) * (CYB - CYT);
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

// ════════ 2) 本編：子どもの年齢に合わせて伸びる3本の線 ════════
const Main: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < S_MAIN() || t > S_SUM() + 0.6) return null;
  const inP = interpolate(t, [S_MAIN(), S_MAIN() + 0.45], [0, 1], { ...clamp, easing: EXPO });
  const out = interpolate(t, [S_SUM(), S_SUM() + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bk = back(t);
  const age = 6 + (ageAt(t) - 6) * (1 - bk);
  const pa = PAY_AT();
  // 線が出てくる時刻（置き場所を言った時）
  const born: Record<P, number> = { A: T("p1"), B: T("p3"), C: T("p5") };
  // 誰の話かで、ほかの線をうすく
  const fo = (a0: number, b0: number) => interpolate(t, [a0 - 0.2, a0 + 0.2, b0 - 0.2, b0], [0, 1, 1, 0], clamp);
  const fb = fo(T("b1"), T("d1")), fc = fo(T("d1"), T("a1")), fa = fo(T("a1"), T("s1"));
  const op: Record<P, number> = { A: 1 - Math.max(fb, fc) * 0.68, B: 1 - Math.max(fc, fa) * 0.68, C: 1 - Math.max(fb, fa) * 0.68 };
  const cr = CRD() + 0.22; // 落ちきった瞬間
  const shake = t > cr && t < cr + 0.5 ? Math.sin((t - cr) * 28) * 18 * (1 - (t - cr) / 0.5) : 0;
  const tame = 0; // （ため＝一瞬止まる。震わせるとチカチカするので動かさない）
  const vNow = (p: P) => valPre(p, age, t) - paid(p, t) * (1 - bk);
  const path = (p: P) => {
    const pts: string[] = [];
    for (let a = 6; a <= age + 1e-6; a += 0.05) pts.push(`${X(a).toFixed(1)},${Y(valPre(p, a, t)).toFixed(1)}`);
    pts.push(`${X(age).toFixed(1)},${Y(valPre(p, age, t)).toFixed(1)}`);
    pts.push(`${X(age).toFixed(1)},${Y(vNow(p)).toFixed(1)}`); // 学費を払うと段になって下がる
    return "M" + pts.join(" L");
  };
  return <div style={{ position: "absolute", inset: 0, opacity: (1 - out) * Math.min(1, inP * 2), transform: `translate(${shake + tame}px, ${(1 - inP) * 60}px) scale(${1 - out * 0.55})`, transformOrigin: `${SJX}px 760px` }}>
    {/* 年齢メーター */}
    <div style={{ position: "absolute", left: 330, top: 262, width: 420, height: 104, borderRadius: 26, background: INK, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 10px 0 rgba(0,0,0,0.2)", transform: `scale(${punch(f, T("j1") + 0.15, 0.2)})` }}>
      <div style={{ ...K, fontSize: 32, color: "#fff", opacity: 0.85 }}>子ども</div>
      <div style={{ ...K, fontSize: 84, lineHeight: "100px", color: GOLD, width: 110, textAlign: "center" }}>{Math.floor(age + 1e-6)}</div>
      <div style={{ ...K, fontSize: 36, color: "#fff" }}>歳</div>
      {age > 17.99 && bk < 0.5 ? <div style={{ ...chip(RED, 30, { marginLeft: 6 }) }}>大学</div> : null}
    </div>
    {/* 注記（声では読まない） */}
    {(() => {
      const w = (a: number, b: number) => interpolate(t, [a - 0.15, a + 0.1, b - 0.2, b], [0, 1, 1, 0], clamp);
      const kc = w(T("c2"), T("j1")), kj = w(T("j2"), T("b1")), kd = w(T("d2"), T("a1")), ki = w(T("i1"), T("s1"));
      const k0 = Math.max(0, 1 - kc - kj - kd - ki);
      const at = (k: number, node: React.ReactNode) => k > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 384, textAlign: "center", opacity: k }}>{node}</div> : null;
      return <>
        {at(k0, <Note>※株は平均年5%・米国債は年5%の複利、銀行は年0.5%で計算<br />株の値動きは1つの例。税金・手数料・為替は考えない</Note>)}
        {at(kc, <Note c={RED}>※暴落はリーマンショック級を想定<br />（2008年、世界の株は1年で約−42%）</Note>)}
        {at(kj, <Note>※文部科学省「私立大学等の令和7年度<br />入学者に係る学生納付金等調査」の平均</Note>)}
        {at(kd, <Note c={ORGD}>※米国債はドル建て。円高になると<br />円での金額が減ることもあります</Note>)}
        {at(ki, <Note>※物価が毎年2%上がった場合の計算<br />（12年で 1÷1.02¹² ≒ 0.79）</Note>)}
      </>;
    })()}
    {/* 軸 */}
    <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>
      {/* 大学の4年間（18〜22歳） */}
      <rect x={X(18)} y={CYT - 6} width={X(22) - X(18)} height={CYB - CYT + 6} fill={GOLD} opacity={0.13} />
      {[0, 250, 500, 750].map((v) => <line key={v} x1={CX0} x2={CX1} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? INK : "rgba(46,44,38,0.13)"} strokeWidth={v === 0 ? 5 : 3} />)}
      <line x1={CX0} x2={CX0} y1={CYT - 10} y2={CYB} stroke={INK} strokeWidth={5} />
      <line x1={X(age)} x2={X(age)} y1={CYT} y2={CYB} stroke={GOLD} strokeWidth={4} strokeDasharray="10 10" opacity={0.8} />
      {/* スタートの500万円の線 */}
      <line x1={CX0} x2={CX1} y1={Y(500)} y2={Y(500)} stroke={GOLDD} strokeWidth={3} strokeDasharray="6 10" opacity={0.6} />
      {(["A", "B", "C"] as P[]).map((p) => t < born[p] ? null : <path key={`f${p}`} d={`${path(p)} L ${X(age).toFixed(1)},${CYB} L ${CX0},${CYB} Z`} fill={COL[p]} opacity={0.1 * op[p] * Math.min(1, (t - born[p]) / 0.4)} />)}
      {(["A", "B", "C"] as P[]).map((p) => t < born[p] ? null : <path key={`w${p}`} d={path(p)} fill="none" stroke="#fff" strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" opacity={op[p] * Math.min(1, (t - born[p]) / 0.25)} />)}
      {(["A", "B", "C"] as P[]).map((p) => t < born[p] ? null : <path key={p} d={path(p)} fill="none" stroke={COL[p]} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={op[p] * Math.min(1, (t - born[p]) / 0.25)} />)}
      {/* Bさん：2年目・3年目も売ると、さらに段になって下がる（点線＝このまま戻らなかったら） */}
      {t > T("b4") && t < T("s1") ? (() => {
        const v0 = valPre("B", 18, t) - PAY;
        const k = interpolate(t, [T("b4") + 0.2, T("b4") + 1.4], [0, 1], clamp);
        const pts = [[18, v0], [19, v0], [19, v0 - 117], [20, v0 - 117], [20, v0 - 234], [20.6, v0 - 234]];
        const d = "M" + pts.map(([a, v]) => `${X(a).toFixed(1)},${Y(v).toFixed(1)}`).join(" L");
        return <path d={d} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${k} 1` }} opacity={op.B * fadeOut(f, T("s1") - 0.2)} />;
      })() : null}
    </svg>
    {/* Bさんの点線の段のラベル */}
    {(["2年目", "3年目"] as const).map((s, i) => <Abs key={s} x={X(19 + i) - 30} y={Y(valPre("B", 18, t) - PAY - 117 * (i + 1)) + 12}><Pop at={T("b4") + 0.5 + i * 0.55} out={T("d1") - 0.1}><span style={chip(RED, 26, { padding: "0 10px" })}>{s}</span></Pop></Abs>)}
    {[0, 250, 500, 750].map((v) => <div key={v} style={{ position: "absolute", left: 80, width: CX0 - 92, top: Y(v) - 19, textAlign: "right", ...K, fontSize: 27, color: SUB }}>{v === 0 ? "0" : `${v}万`}</div>)}
    {[[6, "6歳"], [12, "12"], [15, "15"], [18, "18歳"], [22, "22"]].map(([a, s]) => <div key={a} style={{ position: "absolute", left: X(a as number) - 50, width: 100, top: CYB + 10, textAlign: "center", ...K, fontSize: 30, color: (a as number) === 18 ? RED : SUB }}>{s}</div>)}
    <div style={{ position: "absolute", left: X(18), width: X(22) - X(18), top: CYT - 2, textAlign: "center", ...K, fontSize: 26, color: GOLDD }}>大学4年間</div>
    {/* 入学の3年前の旗 */}
    <Abs x={X(15) - 190} y={CYT - 46}><Pop at={T("c1") + 0.5} out={T("c2") + 0.1} rot={-6}><span style={chip(RED, 26, { padding: "0 12px" })}>入学の3年前</span></Pop></Abs>
    {/* 先が見えない：大学の4年間に「？」 */}
    {t > T("c3") - 0.1 && t < T("j1") + 0.2 ? (() => {
      const o = interpolate(t, [T("c3") - 0.1, T("c3") + 0.2, T("j1") - 0.2, T("j1") + 0.2], [0, 1, 1, 0], clamp);
      return <div style={{ position: "absolute", inset: 0, opacity: o }}>
        {[18.6, 19.9, 21.2].map((a, i) => <div key={a} style={{ position: "absolute", left: X(a) - 30, top: Y(480) + Math.sin(t * 6 + i * 2) * 8, width: 60, height: 60, borderRadius: "50%", background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 38, border: "4px solid #fff", transform: `scale(${t < T("c3") + 0.2 + i * 0.15 ? 0 : spr(f, T("c3") + 0.2 + i * 0.15, 9, 200)})` }}>？</div>)}
      </div>;
    })() : null}
    {/* 暴落 */}
    {t > cr - 0.05 && t < T("c3") + 0.5 ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(232,85,59,0) 45%, rgba(232,85,59,0.25) 100%)", opacity: interpolate(t, [cr, cr + 0.2, T("c3"), T("c3") + 0.4], [0, 1, 1, 0], clamp) }} /> : null}
    <Burst at={cr} x={X(15)} y={Y(500 * PRE[9] * 0.58)} c={RED} n={16} r={140} />
    {/* 落ちきった瞬間：白→赤のフラッシュ */}
    {t > cr - 0.03 && t < cr + 0.46 ? <div style={{ position: "absolute", inset: 0, background: RED, opacity: interpolate(t, [cr - 0.02, cr + 0.1, cr + 0.45], [0, 0.16, 0], clamp) }} /> : null}
    {/* 線の先にひび（B・C） */}
    {t > cr && t < cr + 1.2 ? (["B", "C"] as P[]).map((p) => {
      const d = t - cr, x = X(15), y = Y(valPre(p, 15, t));
      const k = Math.min(1, d / 0.12), o = interpolate(d, [0.7, 1.2], [1, 0], clamp);
      const rays = [[-1, -0.6, 70], [-0.9, 0.5, 60], [0.3, -1, 54], [0.8, 0.7, 64], [-0.2, 1, 50], [1, -0.3, 58]];
      return <svg key={p} width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0, opacity: o * op[p] }}>
        {rays.map(([dx, dy, L], i) => { const m = Math.hypot(dx, dy); const ux = dx / m, uy = dy / m; const L2 = L * k * (p === "B" ? 1.25 : 0.8);
          return <polyline key={i} points={`${x},${y} ${x + ux * L2 * 0.45 + uy * 8},${y + uy * L2 * 0.45 - ux * 8} ${x + ux * L2},${y + uy * L2}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />; })}
      </svg>;
    }) : null}
    <Abs x={X(6.4)} y={Y(990)}><Pop at={cr + 0.4} out={T("j1") - 0.1} rot={-8}><div style={{ ...K, fontSize: 54, color: RED, whiteSpace: "nowrap", textShadow: "0 5px 0 #fff, 3px 0 0 #fff, -3px 0 0 #fff" }}>↓株が暴落</div></Pop></Abs>
    <Abs x={X(15) - 240} y={Y(540) + 4}><Pop at={cr + 0.8} out={T("c3") - 0.05} rot={-4}><span style={chip("#2F78B8", 28, { border: "4px solid #fff" })}>銀行は そのまま</span></Pop></Abs>
    {/* 下がり方のちがい：全部株のBは大きく、半分米国債のCは小さく（矢印の長さで見せる。金額は出さない） */}
    {t > T("c3") - 0.1 && t < T("j1") ? (() => {
      const o = interpolate(t, [T("c3") - 0.1, T("c3") + 0.2, T("j1") - 0.6, T("j1") - 0.3], [0, 1, 1, 0], clamp);
      const bA = 500 * PRE[9], bB = bA * 0.58, cA = 250 * PRE[9] + 250 * Math.pow(1.05, 9), cB = 250 * PRE[9] * 0.58 + 250 * Math.pow(1.05, 9);
      const k = interpolate(t, [T("c3"), T("c3") + 0.6], [0, 1], { ...clamp, easing: EXPO });
      const ar = (x: number, v0: number, v1: number, c: string) => <g><line x1={x} x2={x} y1={Y(v0)} y2={Y(v0) + (Y(v1) - Y(v0)) * k - 14} stroke={c} strokeWidth={9} strokeLinecap="round" /><path d={`M ${x - 16} ${Y(v0) + (Y(v1) - Y(v0)) * k - 22} L ${x} ${Y(v0) + (Y(v1) - Y(v0)) * k} L ${x + 16} ${Y(v0) + (Y(v1) - Y(v0)) * k - 22} Z`} fill={c} /></g>;
      return <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0 }}>{ar(X(15) - 34, bA, bB, GRN)}{ar(X(15) - 70, cA, cB, ORG)}</svg>
        <div style={{ position: "absolute", right: 1080 - (X(15) - 50), top: Y(bB) - 6, opacity: fadeIn(f, T("c3") + 0.4) }}><span style={chip(GRND, 28, { padding: "0 12px" })}>Bさん 大きく↓</span></div>
        <div style={{ position: "absolute", right: 1080 - (X(15) - 88), top: Y((cA + cB) / 2) - 22, opacity: fadeIn(f, T("c3") + 0.7) }}><span style={chip(ORGD, 28, { padding: "0 12px" })}>Cさん 小さく↓</span></div>
      </div>;
    })() : null}
    {/* 学費150万円：お金の束が3つ、線の先から封筒へ吸い込まれる（束の帯の色＝どこから払ったか） */}
    {(["B", "C", "A"] as P[]).map((p) => {
      const lab = { B: "株を売る", C: "米国債から", A: "銀行から" }[p];
      const y0 = Y(valPre(p, 18, t)) + 10;
      const x0 = X(18), x1 = 690, y1 = 1290;
      return <React.Fragment key={p}>
        {[0, 1, 2].map((j) => {
          const d = t - pa[p] - j * 0.08;
          if (d < 0 || d > 0.95) return null;
          const pr = Math.min(1, d / 0.8), e = Easing.in(Easing.cubic)(pr);
          const x = x0 + (x1 - x0) * e + (1 - pr) * (j - 1) * 30, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * pr) * 130;
          const sc = (d < 0.12 ? spr(f, Math.round((pa[p] + j * 0.08) * 30) / 30, 9, 220) : 1) * (1 - 0.65 * e);
          return <div key={j} style={{ position: "absolute", left: x - 62, top: y - 30, width: 124, height: 60, borderRadius: 8, background: "#F7EFD7", border: `4px solid ${INK}`, transform: `rotate(${(j - 1) * 10 + e * 30}deg) scale(${sc})`, boxShadow: "0 8px 14px rgba(0,0,0,0.18)" }}>
            <div style={{ position: "absolute", left: 46, top: -4, bottom: -4, width: 26, background: COL[p], borderLeft: `3px solid ${INK}`, borderRight: `3px solid ${INK}` }} />
          </div>;
        })}
        {t > pa[p] && t < pa[p] + 1.0 ? <Abs x={x0 - 300} y={y0 - 70}><div style={{ opacity: interpolate(t - pa[p], [0, 0.1, 0.7, 0.95], [0, 1, 1, 0], clamp) }}><span style={chip(COL[p], 28, { padding: "0 12px" })}>{lab} 150万</span></div></Abs> : null}
        <Burst at={pa[p] + 0.85} x={x1} y={y1 - 10} c={GOLD} n={12} r={110} />
      </React.Fragment>;
    })}
    {/* Cさん：株は売らずに待つ */}
    <Abs x={X(18) - 290} y={Y(valPre("C", 18, t) - PAY) + 34}><Pop at={T("d3") + 0.4} out={T("a1") - 0.1} rot={-6}><span style={chip(GRND, 30)}>株は 売らずに 待てる</span></Pop></Abs>
    {/* Aさん：影響なく払えた */}
    <Abs x={X(18) - 250} y={Y(530 - PAY) + 30}><Pop at={pa.A + 1.0} out={T("i1") - 0.1} rot={-6}><div style={{ border: `5px solid ${DEP}`, color: "#2F78B8", borderRadius: 14, padding: "0 14px", ...K, fontSize: 34, background: "rgba(255,255,255,0.95)", whiteSpace: "nowrap" }}>払えた ✓</div></Pop></Abs>
    {/* 同じ500万円から */}
    <Burst at={T("s1") + 1.0} x={X(6)} y={Y(500)} c={GOLD} n={14} r={110} />
    <Abs x={X(10)} y={Y(500) - 150}><Pop at={T("s1") + 1.0} out={S_SUM() - 0.05} rot={-4}><span style={chip(INK, 38)}>スタートは同じ<span style={{ color: GOLD }}>500万円</span></span></Pop></Abs>
    {/* 線の先の顔（重なるときは上下にずらす） */}
    {(() => {
      const FS = 84, GAP = 92;
      const ps = (["A", "B", "C"] as P[]).filter((p) => t >= born[p]).map((p) => ({ p, ty: Y(vNow(p)), y: Y(vNow(p)) })).sort((a, b) => a.y - b.y);
      for (let it = 0; it < 4; it++) for (let i = 1; i < ps.length; i++) if (ps[i].y - ps[i - 1].y < GAP) { const m = (ps[i].y + ps[i - 1].y) / 2; ps[i - 1].y = m - GAP / 2; ps[i].y = m + GAP / 2; }
      const over = Math.max(0, ...ps.map((q) => q.y - (CYB - 20))); ps.forEach((q) => (q.y -= over));
      const fx = X(age) + 70 + 150 * interpolate(t, [T("b3"), T("b3") + 0.5, T("s1"), T("s1") + 0.6], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) }); // Bさんの点線（2年目・3年目）が見えるよう顔を右へ
      const tag: Record<P, [string, string]> = { A: ["銀行", "#2F78B8"], B: ["株", GRND], C: ["株＋米国債", ORGD] };
      const showTag = t < T("g2");
      return ps.map(({ p, ty, y }) => {
        const s = spr(f, born[p], 10, 170);
        return <React.Fragment key={p}>
          <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 0, opacity: op[p] * Math.min(1, s * 2) }}><line x1={X(age)} y1={ty} x2={fx - FS / 2} y2={y} stroke={COL[p]} strokeWidth={4} /><circle cx={X(age)} cy={ty} r={11} fill={COL[p]} stroke="#fff" strokeWidth={4} /></svg>
          <div style={{ position: "absolute", left: fx - FS / 2, top: y - FS / 2, opacity: op[p] * Math.min(1, s * 2), transform: `scale(${s})` }}>
            <Face p={p} s={FS} mood={moodAt(p, t)} />
            <div style={{ position: "absolute", left: FS - 8, top: FS / 2 - 22, display: "flex", gap: 6, alignItems: "center", opacity: showTag ? 1 : interpolate(t, [T("g2"), T("g2") + 0.3], [1, 0], clamp) }}>
              <span style={chip(COL[p], 26, { padding: "0 10px" })}>{p}さん</span>
            </div>
            {showTag ? <div style={{ position: "absolute", left: FS - 8, top: FS / 2 + 14, opacity: fadeIn(f, born[p] + 0.3) }}><span style={{ display: "inline-block", background: "#fff", border: `4px solid ${COL[p]}`, borderRadius: 12, padding: "0 10px", ...K, fontSize: 26, color: tag[p][1], whiteSpace: "nowrap" }}>{p === "C" ? <>株<span style={{ color: INK }}>半分＋</span>米国債<span style={{ color: INK }}>半分</span></> : `全部 ${tag[p][0]}`}</span></div> : null}
          </div>
        </React.Fragment>;
      });
    })()}
    {/* Aさんの金額（銀行は計算で決まるので金額を出す。株は金額を決めない） */}
    {t > T("j1") + 0.3 && t < T("i1") ? <div style={{ position: "absolute", right: 1080 - (X(18) - 24), top: Y(vNow("A")) - 32, opacity: fadeIn(f, T("j1") + 0.3) * fadeOut(f, T("i1") - 0.2) * op.A }}>
      <span style={{ display: "inline-block", background: "#fff", border: `4px solid ${DEP}`, borderRadius: 14, padding: "0 12px", ...K, fontSize: 34, color: "#2F78B8", whiteSpace: "nowrap" }}>約{Math.round(vNow("A") / 10) * 10}万円</span>
    </div> : null}
  </div>;
};

// ════════ 下の場面（字幕の下） ════════
type Low = { a: number; b: number; n: string; x?: number; w: number; h: number; cap?: string; c?: string };
const LOWS = (): Low[] => [
  { a: T("p1"), b: T("p3") - 0.05, n: "ed_a_bank", w: 520, h: 300, cap: "Aさん 全部銀行", c: DEP },
  { a: T("p3"), b: T("p5") - 0.05, n: "ed_b_stock", w: 520, h: 300, cap: "Bさん 全部株", c: GRND },
  { a: T("p5"), b: T("g1") - 0.05, n: "ed_c_split", w: 520, h: 300, cap: "Cさん 株と米国債に半分ずつ", c: ORG },
  { a: T("g1"), b: T("g3") - 0.05, n: "ed_grow_bc", w: 520, h: 300, cap: "資産が増えていく", c: GRND },
  { a: T("g3"), b: T("c1") - 0.05, n: "ed_dream", w: 520, h: 300, cap: "私立でも行かせられる", c: GOLDD },
  { a: T("c1"), b: T("j1") - 0.05, n: "ed_b_shock", w: 600, h: 300, cap: "株が暴落", c: RED },
  { a: T("j1"), b: T("j2") - 0.05, n: "ed_pass_board", w: 560, h: 300, cap: "合格発表", c: GOLDD },
  { a: T("b1"), b: T("b3") - 0.05, n: "ed_b_sell", x: 100, w: 380, h: 300, cap: "下がったまま売る", c: RED },
  { a: T("b3"), b: T("d1") - 0.05, n: "ed_b_sell_again", x: 100, w: 380, h: 300, cap: "2年目も3年目も", c: RED },
  { a: T("d1"), b: T("d3") - 0.05, n: "ed_c_pay", x: 100, w: 380, h: 300, cap: "米国債から払う", c: ORG },
  { a: T("d3"), b: T("a1") - 0.05, n: "ed_c_wait", x: 100, w: 380, h: 300, cap: "株は戻るのを待つ", c: GRND },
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
    {/* 4年間 約500万円（内訳） */}
    {box(T("j3"), T("b1") - 0.05, 100, 740, <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8 }}>
      <div><span style={{ ...K, fontSize: 40, color: INK }}>4年間で 約</span><Count at={T("j3") + 0.3} to={500} dur={0.9} style={{ fontSize: 104, color: RED }} /><span style={{ ...K, fontSize: 44, color: RED }}>万円</span></div>
      <div style={{ ...K, fontSize: 30, color: INK, lineHeight: 1.45, textAlign: "left", opacity: fadeIn(f, T("j3") + 1.1), background: CREAM, borderRadius: 14, padding: "4px 16px" }}>
        入学料＋授業料・施設費4年分 ＝ 約480万円<br />実験実習料なども入れると ＝ 約530万円
      </div>
    </div>, RED)}
    {/* 学費の封筒（B・C・Aが払う） */}
    {t > T("b1") && t < T("i1") ? (() => {
      const hit = (["B", "C", "A"] as P[]).map((p) => punch(f, pa[p] + 0.85, 0.2)).reduce((x, y) => x * y, 1);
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
    <div style={{ position: "absolute", left: SJX - SJW / 2, top: SJBOT - SJH, width: SJW, height: SJH, opacity: fadeIn(f, S_SUM() + 0.15), transform: `scale(${t < S_SUM() + 0.15 ? 0.3 : 0.3 + 0.7 * spr(f, S_SUM() + 0.15, 10, 170)})`, transformOrigin: "50% 60%" }}>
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
    <LowWrap>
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
    </LowWrap>
  </div>;
};

// ════════ 効果音 ════════
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
export const K3_CUES = () => CUES();
const CUES = () => {
  const pa = PAY_AT();
  // 子どもの年齢が1つ上がるたびに小さく「ピッ」（6→15歳）
  const ticks = Array.from({ length: 9 }).map((_, i) => { const t0 = T("g1") - 0.1, t1 = T("c1") - 0.1; return sf("u06", t0 + ((i + 1) / 9) * (t1 - t0), 0.06); });
  const c = [
    sf("u02s", T("o3")), sf("u03s", T("o4") + 0.6),
    sf("u02s", T("p1") + 0.2), sf("u02s", T("p3") + 0.2), sf("u02s", T("p5") + 0.2),
    ...ticks,
    sf("u03s", CRD(), 0.16), sf("u04", CRD() + 0.22, 0.22), sf("u10s", T("c3") + 0.2, 0.12),
    sf("u05s", T("j1"), 0.16), sf("u02s", T("j2") + 1.0), sf("u02s", T("j3") + 0.3),
    sf("u02s", pa.B, 0.12), sf("u08", pa.B + 0.85, 0.12), sf("u02s", T("b4") + 0.5, 0.12), sf("u02s", T("b4") + 1.05, 0.12),
    sf("u02s", pa.C, 0.12), sf("u08", pa.C + 0.85, 0.12), sf("u05s", T("d3") + 0.4, 0.12),
    sf("u02s", pa.A, 0.12), sf("u08", pa.A + 0.85, 0.12), sf("u02s", pa.A + 1.0, 0.12),
    sf("u10s", T("i2") + 0.4, 0.12), sf("u02s", T("i4") + 0.3, 0.14),
    sf("u05s", T("s1") + 1.0, 0.14), sf("u03", S_SUM(), 0.14), sf("u02s", T("s2")), sf("u02s", T("s3")),
    sf("u02s", T("s4")), sf("u02s", T("s5")), sf("u02s", T("s6")), sf("u03s", T("s8"), 0.14), sf("u05s", T("s9"), 0.14),
  ];
  return [{ file: "user/u11", at: 0, volume: 0.15 }, ...c.filter((x) => x.at >= 30)]; // 冒頭は警告音1だけ（ほかの効果音は最初の1秒は鳴らさない）
};

// board＝たいち型（Kyoiku3Pop4）の背景の上に直接のせる時：声・効果音・紙の背景を出さない（枠なし 12/25）
export const Kyoiku3Reel: React.FC<{ board?: boolean }> = ({ board }) => (
  <AbsoluteFill style={{ backgroundColor: board ? undefined : A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    {board ? null : <Paper bg={A2.bg} />}
    {board ? null : <Sequence from={F(LEAD)}><Audio src={staticFile("kyoiku3v2-narration.wav")} /></Sequence>}
    {board ? null : <SfxTrack cues={CUES()} />}
    <Cover />
    <Main />
    <BoardCtx.Provider value={false}><Summary /></BoardCtx.Provider>
    {/* 字幕の箱は y1000–1146（いいね列・下の帯に入らない） */}
    <div style={{ position: "absolute", left: 90, width: 900, top: 1000, height: 146, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={K3_END} top={1013} />
    <BoardCtx.Provider value={false}><LowWrap><Lows /><LowFigs /></LowWrap></BoardCtx.Provider>
  </AbsoluteFill>
);
