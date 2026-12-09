import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { Captions } from "./BourakuReel";
import { SfxTrack } from "./components/sfx";
import { Ripple } from "./components/marke";
import { clamp, OUTE, INK, RED, SUB, BND } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  遺族年金2028改正「得する人・損する人」v3（確定台本v2から一から作り直し・声なし試作）
//  台本：assets/script_izoku_2028.md（確定v2）／ 確認メモ：assets/izoku_2028_blueprint.md
//  実写なし・全部いつもの図解（12/9 たいちさん）。1枚の紙をカメラが横へ旅する。
//  色：得＝緑／損＝赤／空白＝赤い点線／遺族基礎＝青／遺族厚生＝オレンジ／上乗せ＝黄
//  秒数：台本の文字数から自動で見込む（声が届いたら LINES の実測に置きかえる）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, KISO = "#5FA8E0", KOSEI = "#F2A35E", ADD = "#F2C14E", GRAY = "#B9B3A6", INS = "#7FB8A0";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const tt = (f: number) => f / 30;

// ── 台本（字幕）と秒数の見込み ──
const LINES: [string, string, number?][] = [
  ["h1", "2028年4月から"], ["h2", "遺族年金が!大きく変わります!"], ["h3", "得する人と損する人がいるので"], ["h4", "分けて解説します"],
  ["n1", "すでに遺族年金を受け取っている人", 0.5], ["n2", "60歳を過ぎてから配偶者を亡くした人"], ["n3", "2029年3月の時点で40歳以上の女性"], ["n4", "この方たちは、*5年で区切られる話*とは関係ありません"],
  ["g0", "まず、*得する人*", 0.6], ["g1", "1つ目は、子どもがいない男性"], ["g2", "今までは、奥さんを亡くしても"], ["g3", "55歳未満だと遺族厚生年金は!もらえません!でした"], ["g4", "これが、*5年間もらえる*ようになります"],
  ["g5", "2つ目は、20代で子どもがいない奥さん", 0.5], ["g6", "今も5年で終わる仕組みでしたが"], ["g7", "もらえる金額が今の*約1.3倍*に増えます"],
  ["l0", "逆に、!損する人!", 0.6], ["l1", "2029年3月の時点で40歳未満で"], ["l2", "子どもがいない女性"], ["l3", "今までは一生もらえていたのが"], ["l4", "!原則5年!になります"],
  ["k0", "そして、子育て中の家庭も関係あります", 0.6], ["k1", "子どもが高校を卒業するまでは今までどおり"], ["k2", "でもそこから5年で区切られて"], ["k3", "65歳まで!空白!ができることも"],
  ["k4", "しかも、子育てが終わった妻への"], ["k5", "年約64万円の上乗せも"], ["k6", "少しずつなくなりますが"], ["k7", "収入が少ない場合は、5年を過ぎても続く仕組みはあります"],
  ["p0", "!ここが一番の注意点!", 0.7], ["p1", "一番下の子が社会人になるまでの期間で"], ["p2", "収入保障保険を組んでいる人も多いと思います"], ["p3", "でも、子どもが高校を卒業したら"], ["p4", "!5年!で遺族厚生年金は区切られます"],
  ["p5", "となると、その後、配偶者が65歳になるまで"], ["p6", "国からの保障がない!空白期間!が"], ["p7", "出てくる可能性があります"], ["p8", "この期間、配偶者が働いて生活できるならOK"], ["p9", "でも、それだけでは生活が厳しいなら"], ["p10", "*収入保障保険を65歳まで*考えておくことも大事です"],
  ["x0", "", 0.3], // 実体験（約8秒・字幕は声が届いてから）
  ["e0", "2028年の改正で、得する人と損する人が出てきます", 8.0], ["e1", "まずは、自分がどちらに当てはまるのか"], ["e2", "確認してみてください"], ["e3", "そのうえで保険も"], ["e4", "子どもが社会人になるまでの「*家族の保障*」と"], ["e5", "その先の「*配偶者だけの生活の保障*」"], ["e6", "この2つに分けて考えてみてください"],
];
const TM: Record<string, number> = {};
const SUBS: [number, string][] = [];
let END = 0;
{
  let t = 0.2;
  LINES.forEach(([k, s, gap = 0]) => {
    t += gap; TM[k] = t;
    if (s) SUBS.push([t, s]);
    const n = s.replace(/[!*]/g, "").length;
    t += n / 7.4 + 0.28;
  });
  END = t + 0.8;
}
const T = (k: string) => TM[k];

// ── 小物 ──
const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const slam = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [2.2, 0.9, 1], clamp);
const fadeIn = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const fadeOut = (f: number, at: number) => interpolate(f - F(at), [0, 6], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rise = (f: number, at: number): React.CSSProperties => ({ opacity: fadeIn(f, at), transform: `translateY(${interpolate(f - F(at), [0, 9], [60, 0], { ...clamp, easing: OUTE })}px)` });
const Sticky: React.FC<{ c: string; children: React.ReactNode; size?: number }> = ({ c, children, size = 46 }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 26px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
    {children}
  </div>
);
const Bar: React.FC<{ w: number; h?: number; c: string; children?: React.ReactNode; dashed?: boolean; o?: number; fs?: number; ink?: string }> = ({ w, h = 70, c, children, dashed, o = 1, fs = 28, ink }) => (
  <div style={{ width: Math.max(0, w), height: h, borderRadius: 12, background: dashed ? "rgba(255,255,255,0.65)" : c, border: dashed ? `5px dashed ${c}` : `4px solid ${INK}`, boxSizing: "border-box", opacity: o, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink ?? (dashed ? c : "#fff"), whiteSpace: "nowrap", overflow: "hidden" }}>{children}</div>
);
const Pill: React.FC<{ c: string; fs?: number; children: React.ReactNode; solid?: boolean }> = ({ c, fs = 44, children, solid = true }) => (
  <span style={{ display: "inline-block", background: solid ? c : "#fff", color: solid ? "#fff" : c, border: solid ? "none" : `6px solid ${c}`, ...K, fontSize: fs, padding: "8px 28px", borderRadius: 18, boxShadow: `5px 7px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</span>
);
const Person: React.FC<{ n: string; s: number; at: number; hopAt?: number; k?: number }> = ({ n, s, at, hopAt, k = 0 }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f - F(at), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const hop = hopAt !== undefined && f >= F(hopAt) ? -Math.abs(Math.sin((f - F(hopAt)) / 4)) * 22 * Math.max(0, 1 - (f - F(hopAt)) / 30) : 0;
  return <div style={{ transform: `translateY(${(1 - inP) * 70 + hop + Math.sin(f / 10 + k) * 4}px) scale(${inP * (1 + Math.sin(f / 14 + k) * 0.012)})`, transformOrigin: "50% 100%", opacity: Math.min(1, inP * 1.5) }}><Img n={n} s={s} /></div>;
};
const LiveBox: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 30, background: "repeating-linear-gradient(135deg,#E9E4D6 0 30px,#E2DCCB 30px 60px)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 26, boxSizing: "border-box", ...B, fontSize: 28, color: SUB }}>（実写：たいちさん）</div>
);
const Note: React.FC<{ x: number; y: number; w?: number; at: number; until?: number; c?: string; fs?: number; children: React.ReactNode; center?: boolean }> = ({ x, y, w = 960, at, until = 9999, c = SUB, fs = 26, children, center }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: center ? "center" : "left", ...K, fontSize: fs, color: c, lineHeight: 1.4, opacity: fadeIn(f, at) * (until < 9999 ? fadeOut(f, until - 0.2) : 1) }}>{children}</div>;
};

// ── 世界の座標：実写①②＝0／得①＝1080／得②＝2160／損＝3240／子育て＝4320／注意点（実写＋年表）＝5400／締め（実写）＝6480 ──
const X0 = 0, XG1 = 1080, XG2 = 2160, XL = 3240, XT = 4320, XF = 5400, XE = 6480;
const ZS = 1.22;
const camKeys = (): [number, number, number, number][] => {
  const mv = (at: number, x: number, d = 0.6): [number, number, number, number][] => [[at - d, -1, 0, 0], [at, x, 0, 1]];
  void mv;
  return [
    [0, X0, 0, 1], [T("g0") - 0.7, X0, 0, 1], [T("g0") - 0.1, XG1, 0, 1], [T("g5") - 0.7, XG1, 0, 1], [T("g5") - 0.1, XG2, 0, 1],
    [T("l0") - 0.7, XG2, 0, 1], [T("l0") - 0.1, XL, 0, 1], [T("k0") - 0.7, XL, 0, 1], [T("k0") - 0.1, XT, 0, 1],
    [T("k2"), XT, 0, 1], [T("k2") + 0.8, XT + 330, 270, ZS], [T("k4") - 0.4, XT + 330, 270, ZS], [T("k4") + 0.4, XT, 0, 1],
    [T("p0") - 0.6, XT, 0, 1], [T("p0"), XF, 0, 1],
    [T("p5"), XF, 0, 1], [T("p5") + 0.8, XF + 330, 444, ZS], [T("p8") - 0.3, XF + 330, 444, ZS], [T("p8") + 0.5, XF, 0, 1],
    [T("e0") - 0.6, XF, 0, 1], [T("e0"), XE, 0, 1],
  ];
};
let CAM: [number, number, number, number][] = [];
const camAt = (f: number) => {
  if (!CAM.length) CAM = camKeys();
  const t = tt(f);
  let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return { L: a[1] + (b[1] - a[1]) * k, T: a[2] + (b[2] - a[2]) * k, s: a[3] + (b[3] - a[3]) * k };
};

// ── 【1】【2】実写：フック・関係ない人 ──
const Talk: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const head = t < T("n1");
  const cards = [["すでに受け取っている人", T("n1")], ["60歳を過ぎてから死別した人", T("n2")], ["2029年3月に40歳以上の女性", T("n3")]] as const;
  return (
    <div style={{ position: "absolute", left: X0, top: 0, width: 1080, height: 1920 }}>
      {head ? <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 84, lineHeight: 1.25, color: INK, textShadow: "0 5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff, 0 -5px 0 #fff", opacity: fadeOut(f, T("n1") - 0.25) }}>
        <div style={{ opacity: fadeIn(f, T("h1")), transform: `scale(${pop(f, T("h1"))})` }}>2028年4月から</div>
        <div style={{ opacity: fadeIn(f, T("h2")) }}>遺族年金が</div>
        <div style={{ opacity: fadeIn(f, T("h2") + 0.8), color: RED, transform: `scale(${slam(f, T("h2") + 0.8)})` }}>大きく変わります</div>
      </div> : null}
      {head && t >= T("h3") ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 70, opacity: fadeOut(f, T("n1") - 0.25) }}>
        <div style={{ transform: `scale(${pop(f, T("h3") + 0.3)}) rotate(-4deg)` }}><Sticky c={GRN} size={64}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, T("h3") + 1.1)}) rotate(3deg)` }}><Sticky c={RED} size={64}>損する人</Sticky></div>
      </div> : null}
      {head && t >= T("h3") ? <div style={{ position: "absolute", left: 0, right: 0, top: 890, display: "flex", justifyContent: "center", gap: 150, opacity: fadeOut(f, T("n1") - 0.25) }}>
        <Person n="iz_widower" s={280} at={T("h3") + 0.4} />
        <Person n="iz_wife_30s_worry" s={280} at={T("h3") + 1.2} k={1} />
      </div> : null}
      {!head ? <div style={{ position: "absolute", left: 90, top: 340, width: 900 }}>
        <div style={{ ...K, fontSize: 48, color: INK, marginBottom: 24, ...rise(f, T("n1")) }}>関係ない人</div>
        {cards.map(([l, at], i) => t >= at ? <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26, background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "20px 26px", boxShadow: `5px 7px 0 ${INK}`, ...K, fontSize: 44, color: INK, whiteSpace: "nowrap", transform: `translateY(${interpolate(f - F(at), [0, 8], [-90, 0], { ...clamp, easing: OUTE })}px)`, opacity: fadeIn(f, at) }}><span style={{ display: "inline-flex", width: 60, height: 60, borderRadius: 12, border: `5px solid ${GRN}`, alignItems: "center", justifyContent: "center", color: GRN, fontSize: 46 }}>{t >= at + 0.5 ? "✓" : ""}</span>{l}</div> : null)}
        {t >= T("n4") ? <div style={{ position: "absolute", left: 560, top: 640 }}><Person n="nb_elderly_couple" s={330} at={T("n4") + 0.3} /></div> : null}
        {t >= T("n4") ? <div style={{ marginTop: 34, width: 480, textAlign: "center", transform: `scale(${slam(f, T("n4") + 0.9)}) rotate(-4deg)` }}><span style={{ display: "inline-block", border: `9px solid ${GRN}`, borderRadius: 18, padding: "8px 34px", ...K, fontSize: 52, lineHeight: 1.25, color: GRN, background: "rgba(242,250,245,0.96)" }}>5年の区切りは<br />関係なし</span></div> : null}
      </div> : null}
    </div>
  );
};

// ── 【3】得する人①：子どもがいない男性 ──
const Gain1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("g0") - 1 || t > T("g5") + 1) return null;
  const ax = (a: number) => 200 + (a - 20) * 20.5; // 20〜60歳
  const after = grow(f, T("g4"), 16);
  const dim = t >= T("g4") ? 1 - after * 0.5 : 1;
  return (
    <div style={{ position: "absolute", left: XG1, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={GRN}>得する人 ①</Sticky></div>
      {t >= T("g1") ? <div style={{ position: "absolute", left: 40, top: 360 }}><Person n="iz_widower" s={390} at={T("g1")} hopAt={t >= T("g4") ? T("g4") : undefined} /></div> : null}
      {t >= T("g1") ? <div style={{ position: "absolute", left: 470, top: 410, ...rise(f, T("g1") + 0.2) }}>
        <div style={{ ...K, fontSize: 58, color: INK }}>子どもがいない</div>
        <div style={{ ...K, fontSize: 104, color: INK, lineHeight: 1.05 }}>男性</div>
        <div style={{ display: "inline-block", marginTop: 16, border: `4px solid ${SUB}`, borderRadius: 999, padding: "4px 20px", ...K, fontSize: 28, color: SUB, background: "#fff" }}>妻が会社員・公務員の場合</div>
      </div> : null}
      {t >= T("g2") ? <div style={{ position: "absolute", left: 60, top: 790, ...K, fontSize: 32, color: SUB, opacity: fadeIn(f, T("g2")) }}>妻を亡くしたときの、夫の年齢</div> : null}
      {/* 今まで */}
      {t >= T("g2") ? <div style={{ position: "absolute", left: 40, top: 860, width: 150, textAlign: "right", ...K, fontSize: 32, color: SUB, opacity: fadeIn(f, T("g2")) }}>今まで</div> : null}
      {t >= T("g3") ? <div style={{ position: "absolute", left: ax(20), top: 836, opacity: dim }}><Bar w={(ax(55) - ax(20)) * grow(f, T("g3"), 12) - 4} h={96} c={GRAY} dashed fs={38}>0円（もらえない）</Bar></div> : null}
      {t >= T("g3") ? <div style={{ position: "absolute", left: ax(55), top: 836, opacity: dim * fadeIn(f, T("g3") + 0.4) }}><Bar w={ax(60) - ax(55)} h={96} c="#9C958A" fs={22}>60歳〜</Bar></div> : null}
      {t >= T("g3") + 0.6 ? <div style={{ position: "absolute", left: ax(37) - 70, top: 790, ...K, fontSize: 160, lineHeight: 1, color: RED, transform: `scale(${slam(f, T("g3") + 0.6)})`, opacity: dim }}>×</div> : null}
      {/* 2028年から */}
      {t >= T("g4") ? <div style={{ position: "absolute", left: 40, top: 990, width: 150, textAlign: "right", ...K, fontSize: 30, color: GRN, lineHeight: 1.15, opacity: after }}>2028年<br />から</div> : null}
      {t >= T("g4") ? <div style={{ position: "absolute", left: ax(20), top: 970 }}><Bar w={(ax(60) - ax(20)) * after} h={110} c={GRN} fs={44}>5年間もらえる（約1.3倍）</Bar></div> : null}
      {/* 年齢の目盛り */}
      {t >= T("g2") ? <>
        <div style={{ position: "absolute", left: ax(20), top: 1100, width: ax(60) - ax(20), height: 5, background: INK, borderRadius: 3, opacity: fadeIn(f, T("g2")) }} />
        {[20, 30, 40, 50, 55, 60].map((a) => <div key={a} style={{ position: "absolute", left: ax(a) - 40, width: 80, top: 1110, textAlign: "center", ...K, fontSize: a === 55 ? 30 : 26, color: a === 55 ? RED : INK, opacity: fadeIn(f, T("g2")) }}>{a}歳</div>)}
      </> : null}
      <Note x={60} y={1170} at={T("g4") + 1.2} fs={26}>※55〜59歳は、今は60歳から一生 → 改正後は原則5年（得とは限らない）</Note>
    </div>
  );
};

// ── 【3】得する人②：20代・子どもがいない妻 ──
const Gain2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("g5") - 1 || t > T("l0") + 1) return null;
  const g = grow(f, T("g7") + 0.6, 16);
  return (
    <div style={{ position: "absolute", left: XG2, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={GRN}>得する人 ②</Sticky></div>
      {t >= T("g5") ? <div style={{ position: "absolute", left: 50, top: 360 }}><Person n="iz_wife_20s" s={390} at={T("g5")} hopAt={t >= T("g7") ? T("g7") + 0.6 : undefined} k={1} /></div> : null}
      {t >= T("g5") ? <div style={{ position: "absolute", left: 480, top: 410, ...rise(f, T("g5") + 0.2) }}>
        <div style={{ ...K, fontSize: 58, color: INK }}>子どもがいない</div>
        <div style={{ ...K, fontSize: 104, color: INK, lineHeight: 1.05 }}>20代の妻</div>
        <div style={{ display: "inline-block", marginTop: 16, border: `4px solid ${SUB}`, borderRadius: 999, padding: "4px 20px", ...K, fontSize: 28, color: SUB, background: "#fff" }}>夫が会社員・公務員の場合</div>
      </div> : null}
      {/* 今：5年 */}
      {t >= T("g6") ? <div style={{ position: "absolute", left: 40, top: 850, width: 130, textAlign: "right", ...K, fontSize: 32, color: SUB, opacity: fadeIn(f, T("g6")) }}>今</div> : null}
      <div style={{ position: "absolute", left: 190, top: 800, display: "flex", alignItems: "flex-end", gap: 12, height: 130 }}>
        {[1, 2, 3, 4, 5].map((y) => <div key={y} style={{ width: 160, height: 96, borderRadius: 12, background: KOSEI, border: `4px solid ${INK}`, boxSizing: "border-box", ...K, fontSize: 36, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t >= T("g6") ? pop(f, T("g6") + y * 0.15) : 0})`, transformOrigin: "50% 100%" }}>{y}年</div>)}
      </div>
      {/* 2028年から：期間は同じ・高さ（金額）が1.3倍 */}
      {t >= T("g7") ? <div style={{ position: "absolute", left: 40, top: 1010, width: 130, textAlign: "right", ...K, fontSize: 28, color: GRN, lineHeight: 1.15, opacity: fadeIn(f, T("g7")) }}>2028年<br />から</div> : null}
      <div style={{ position: "absolute", left: 190, top: 950, display: "flex", alignItems: "flex-end", gap: 12, height: 140 }}>
        {[1, 2, 3, 4, 5].map((y) => <div key={y} style={{ width: 160, height: 96 + 34 * g, borderRadius: 12, background: GRN, border: `4px solid ${INK}`, boxSizing: "border-box", ...K, fontSize: 36, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t >= T("g7") ? pop(f, T("g7") + y * 0.12) : 0})`, transformOrigin: "50% 100%" }}>{y}年</div>)}
      </div>
      {t >= T("g7") + 0.6 ? <div style={{ position: "absolute", left: 190, top: 1105, display: "flex", gap: 26, alignItems: "baseline", opacity: fadeIn(f, T("g7") + 0.6) }}><span style={{ ...K, fontSize: 32, color: SUB }}>期間は5年のまま</span><span style={{ ...K, fontSize: 46, color: GRN }}>金額が約1.3倍</span></div> : null}
      {t >= T("g7") + 0.9 ? <div style={{ position: "absolute", left: 850, top: 720, transform: `scale(${slam(f, T("g7") + 0.9)}) rotate(8deg)` }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 60, padding: "4px 20px", borderRadius: 18, boxShadow: `5px 7px 0 ${INK}` }}>×1.3</span></div> : null}
      <Note x={60} y={1190} at={T("g7") + 1.6} fs={26} center>※5年の有期給付は、年収850万円の制限もなくなります</Note>
    </div>
  );
};

// ── 【4】損する人：一生をハサミで切る ──
const Loss: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("l0") - 1 || t > T("k0") + 1) return null;
  const cutAt = T("l4");
  const cut = t >= cutAt;
  const k = f - F(cutAt);
  const W5 = 250, WL = 700;
  const sc = interpolate(f, [F(cutAt - 0.7), F(cutAt)], [0, 1], ease);
  return (
    <div style={{ position: "absolute", left: XL, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={RED}>損する人</Sticky></div>
      {t >= T("l1") ? <div style={{ position: "absolute", left: 50, top: 380, width: 980, height: 360, background: "#fff", border: `6px solid ${RED}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, ...rise(f, T("l1")) }}>
        <div style={{ position: "absolute", left: 30, top: 34 }}><Person n="iz_wife_30s_worry" s={300} at={T("l1")} /></div>
        <div style={{ position: "absolute", left: 360, top: 56, ...K, fontSize: 46, lineHeight: 1.5, color: INK }}>2029年3月の時点で<br /><span style={{ color: RED }}>40歳未満</span><span style={{ opacity: fadeIn(f, T("l2")) }}>・<span style={{ color: RED }}>子どもがいない</span></span><br /><span style={{ opacity: fadeIn(f, T("l2")) }}>女性</span><span style={{ ...K, fontSize: 28, color: SUB, opacity: fadeIn(f, T("l2")) }}>（夫が会社員・公務員）</span></div>
      </div> : null}
      {t >= T("l3") ? <div style={{ position: "absolute", left: 50, top: 800, width: 980 }}>
        <div style={{ ...K, fontSize: 34, color: SUB, marginBottom: 12, ...rise(f, T("l3")) }}>今まで：遺族厚生年金は<span style={{ color: INK }}>一生</span></div>
        <div style={{ position: "relative", height: 110 }}>
          <div style={{ position: "absolute", left: 0, top: 0 }}><Bar w={W5 * grow(f, T("l3"), 8)} h={110} c={KOSEI} fs={40}>5年</Bar></div>
          <div style={{ position: "absolute", left: W5 + 4, top: cut ? k * k * 0.9 : 0, transform: `rotate(${cut ? k * 1.1 : 0}deg)`, transformOrigin: "0 0", opacity: cut ? Math.max(0, 1 - k / 26) : 1 }}><Bar w={WL * grow(f, T("l3") + 0.2, 16)} h={110} c={KOSEI} fs={40}>一生　→→</Bar></div>
          {cut ? <div style={{ position: "absolute", left: W5 + 4, top: 0, opacity: interpolate(k, [10, 20], [0, 1], clamp) }}><Bar w={WL} h={110} c={RED} dashed fs={40}>なくなる</Bar></div> : null}
          {t >= cutAt - 0.7 ? <svg width={40} height={170} style={{ position: "absolute", left: W5 - 18, top: -30, overflow: "visible" }}><line x1={20} y1={0} x2={20} y2={170 * sc} stroke={RED} strokeWidth={7} strokeDasharray="14 10" /></svg> : null}
          {t >= cutAt - 0.7 && t < cutAt + 1.2 ? <div style={{ position: "absolute", left: W5 - 50, top: -90 + 150 * sc, ...K, fontSize: 90, lineHeight: 1, color: INK, transform: `rotate(${90 + Math.sin(f / 2) * 14}deg)`, opacity: fadeOut(f, cutAt + 0.9) }}>✂</div> : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: W5 + WL, ...K, fontSize: 26, color: SUB, marginTop: 8, opacity: fadeIn(f, T("l3")) }}><span>夫が亡くなった時</span><span style={{ marginLeft: -120 }}>5年後</span><span>ずっと</span></div>
        {cut ? <div style={{ marginTop: 26, textAlign: "center", transform: `scale(${slam(f, cutAt + 0.3)})` }}><Pill c={RED} fs={56}>2028年から 原則5年</Pill></div> : null}
      </div> : null}
      <Note x={60} y={1170} at={cutAt + 1.0} fs={25} center>※30歳未満で死別した場合は、今も5年<br />※5年で終わる人は、65歳からの自分の年金が増える仕組み（死亡分割）あり</Note>
    </div>
  );
};

// ── 年表の部品（妻の年齢 37〜65） ──
const mkAx = (OX: number) => (a: number) => OX + (a - 37) * 30;
const Seg: React.FC<{ ax: (a: number) => number; a: number; b: number; y: number; c: string; at: number; label?: string; dashed?: boolean; h?: number; until?: number; fs?: number; o?: number; ink?: string }> = ({ ax, a, b, y, c, at, label, dashed, h = 74, until = 9999, fs = 28, o = 1, ink }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until) return null;
  return <div style={{ position: "absolute", left: ax(a), top: y }}><Bar w={(ax(b) - ax(a)) * grow(f, at, 16)} h={h} c={c} dashed={dashed} fs={fs} o={o} ink={ink}>{label}</Bar></div>;
};
const RowLabel: React.FC<{ x: number; y: number; h?: number; o?: number; c?: string; children: React.ReactNode }> = ({ x, y, h = 74, o = 1, c = SUB, children }) => <div style={{ position: "absolute", left: x, top: y + h / 2 - 19, width: 170, textAlign: "right", ...K, fontSize: 30, color: c, whiteSpace: "nowrap", opacity: o }}>{children}</div>;
const Divs: React.FC<{ ax: (a: number) => number; top: number; bottom: number; at: [number, number, number] }> = ({ ax, top, bottom, at }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  return <>{([[52, "高校卒業", at[0]], [57, "5年", at[1]], [65, "65歳", at[2]]] as [number, string, number][]).map(([a, l, s], i) => t >= s ? <div key={i} style={{ position: "absolute", left: ax(a) - 2, top, width: 4, height: bottom - top, background: `repeating-linear-gradient(${INK} 0 12px, transparent 12px 22px)`, opacity: fadeIn(f, s) }}><div style={{ position: "absolute", left: -64, top: -38, width: 128, textAlign: "center", ...K, fontSize: 24, color: "#fff", background: a === 57 ? RED : INK, borderRadius: 8, transform: `scale(${pop(f, s)})` }}>{l}</div></div> : null)}</>;
};
const Axis: React.FC<{ ax: (a: number) => number; y: number; at: number; x0: number }> = ({ ax, y, at, x0 }) => {
  const f = useCurrentFrame();
  return <>
    <div style={{ position: "absolute", left: ax(37), top: y, width: ax(65) - ax(37) + 16, height: 6, background: INK, borderRadius: 3, transformOrigin: "0 0", transform: `scaleX(${grow(f, at, 20)})` }} />
    {[37, 42, 47, 52, 57, 62, 65].map((a) => <div key={a} style={{ position: "absolute", left: ax(a) - 50, width: 100, top: y + 12, textAlign: "center", ...K, fontSize: 30, color: INK, opacity: fadeIn(f, at) }}>{a}歳</div>)}
    <div style={{ position: "absolute", left: x0 + 20, top: y + 16, ...K, fontSize: 26, color: SUB, opacity: fadeIn(f, at) }}>妻の年齢</div>
  </>;
};
const Kids: React.FC<{ ax: (a: number) => number; y: number; items: [number, string, string, number][]; o?: number }> = ({ ax, y, items, o = 1 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  return <>{items.map(([a, n, l, at], i) => t >= at ? <div key={i} style={{ position: "absolute", left: ax(a) - 70 + (a === 56 ? 50 : a === 52 ? -25 : 0), top: y, width: 140, textAlign: "center", opacity: o }}>
    <Person n={n} s={118} at={at} k={i} />
    <div style={{ ...K, fontSize: 24, color: INK, marginTop: -4, whiteSpace: "nowrap", opacity: fadeIn(f, at) }}>{l}</div>
  </div> : null)}</>;
};

// ── 【4】子育て中の家庭：今の制度と2028年からを比べる ──
const Family: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k0") - 1 || t > T("p0") + 1) return null;
  const ax = mkAx(XT + 200);
  const UP = 545, LO = 780, H = 74;
  const zoomK = (camAt(f).s - 1) / (ZS - 1);
  const card = t >= T("k4") && t < T("k7") + 0.3; // 上乗せの札
  const addW = interpolate(f, [F(T("k6")), F(T("k6") + 1.6)], [1, 0.42], ease);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 7600, height: 1920 }}>
      <div style={{ position: "absolute", left: XT + 60, top: 262 }}><Sticky c={RED}>子育て中の家庭</Sticky></div>
      {t >= T("k0") ? <div style={{ position: "absolute", left: XT + 460, top: 262, width: 580, ...K, fontSize: 27, lineHeight: 1.4, color: SUB, opacity: fadeIn(f, T("k0") + 0.3) }}>例：妻37歳・子ども3歳で<br />夫（会社員・月収40万円）が亡くなった</div> : null}
      {t >= T("k0") ? <div style={{ position: "absolute", left: XT + 60, top: 372, display: "inline-block", border: `4px solid ${RED}`, borderRadius: 999, padding: "4px 20px", ...K, fontSize: 26, color: RED, background: "#fff", opacity: fadeIn(f, T("k0") + 0.8) }}>※妻が2029年3月時点で40歳未満の場合</div> : null}
      <Divs ax={ax} top={520} bottom={950} at={[T("k1"), T("k2"), T("k2")]} />
      {/* 空白の赤い面 */}
      {t >= T("k3") ? <div style={{ position: "absolute", left: ax(57) + 3, top: LO - 12, width: ax(65) - ax(57) - 6, height: H * 2 + 40, background: "repeating-linear-gradient(-45deg, rgba(232,80,60,0.14) 0 16px, rgba(232,80,60,0.04) 16px 32px)", borderRadius: 14, opacity: fadeIn(f, T("k3")) }} /> : null}
      {/* 今の制度 */}
      <div style={{ position: "absolute", left: XT + 20, top: UP - 52, ...K, fontSize: 32, color: SUB, opacity: fadeIn(f, T("k1")) }}>今の制度</div>
      <RowLabel x={XT + 14} y={UP} o={fadeIn(f, T("k1"))}>遺族基礎</RowLabel><RowLabel x={XT + 14} y={UP + 90} o={fadeIn(f, T("k1"))}>遺族厚生</RowLabel>
      <Seg ax={ax} a={37} b={52} y={UP} c={KISO} at={T("k1")} label="子どもが高校卒業まで" />
      <Seg ax={ax} a={37} b={65} y={UP + 90} c={KOSEI} at={T("k1") + 0.2} label="年約49万円 → 一生" />
      {/* 2028年から */}
      <div style={{ position: "absolute", left: XT + 20, top: LO - 52, ...K, fontSize: 32, color: RED, opacity: fadeIn(f, T("k1")) }}>2028年から</div>
      <RowLabel x={XT + 14} y={LO} o={fadeIn(f, T("k1"))}>遺族基礎</RowLabel><RowLabel x={XT + 14} y={LO + 90} o={fadeIn(f, T("k1"))}>遺族厚生</RowLabel>
      <Seg ax={ax} a={37} b={52} y={LO} c={KISO} at={T("k1") + 0.5} label="同じ" />
      <Seg ax={ax} a={37} b={52} y={LO + 90} c={KOSEI} at={T("k1") + 0.7} label="同じ" />
      <Seg ax={ax} a={52} b={57} y={LO + 90} c="#E07B2E" at={T("k2") + 0.3} label="5年（1.3倍）" fs={24} />
      <Seg ax={ax} a={57} b={65} y={LO + 90} c={RED} at={T("k3")} label="空白" dashed fs={36} />
      <Seg ax={ax} a={52} b={65} y={LO} c={RED} at={T("k3")} label="なし" dashed fs={24} />
      {t >= T("k7") ? <div style={{ position: "absolute", left: ax(57) + 4, top: LO + 94, transform: `scale(${pop(f, T("k7"))})` }}><Bar w={ax(65) - ax(57) - 8} h={H - 8} c={GRN} dashed fs={21}>収入が少なければ継続</Bar></div> : null}
      <Axis ax={ax} y={965} at={T("k0") + 0.3} x0={XT} />
      {/* 子どもの成長／空白の説明／上乗せの札 */}
      {!card ? <Kids ax={ax} y={1018} items={[[37, "nb_kid_toddler", "3歳", T("k0") + 0.4], [52, "iz_kid_hs", "高校卒業", T("k1")]]} o={1 - zoomK} /> : null}
      {t >= T("k3") + 0.2 && t < T("k4") ? <div style={{ position: "absolute", left: ax(57) - 70, top: 1030, width: 380, background: "#fff", border: `6px solid ${RED}`, borderRadius: 16, padding: "10px 12px", boxShadow: `4px 6px 0 ${INK}`, ...K, fontSize: 32, lineHeight: 1.3, color: RED, textAlign: "center", transform: `scale(${slam(f, T("k3") + 0.2)}) rotate(-3deg)` }}>遺族基礎年金も<br />遺族厚生年金もない</div> : null}
      {card ? <div style={{ position: "absolute", left: XT + 60, top: 1010, width: 960, height: 260, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, boxShadow: `6px 8px 0 ${INK}`, padding: "18px 26px", boxSizing: "border-box", opacity: fadeOut(f, T("k7")), transform: `translateX(${interpolate(f - F(T("k4")), [0, 10], [900, 0], { ...clamp, easing: OUTE })}px)` }}>
        <div style={{ ...K, fontSize: 32, color: INK }}>子育て後、40歳以上の妻への上乗せ<span style={{ fontSize: 24, color: SUB }}>（中高齢寡婦加算）</span></div>
        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 640 }}><Bar w={640 * addW} h={86} c={ADD} fs={36} ink={INK}>年約64万円</Bar></div>
          {t >= T("k6") ? <div style={{ ...K, fontSize: 32, color: RED, lineHeight: 1.2, opacity: fadeIn(f, T("k6") + 0.4) }}>25年かけて<br />少しずつ縮小</div> : null}
        </div>
      </div> : null}
    </div>
  );
};

// ── 【5】実写＋年表：ここが一番の注意点 ──
const Focus: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("p0") - 1 || t > T("e0") + 1) return null;
  const ax = mkAx(XF + 200);
  const R1 = 730, R2 = 810, R3 = 935, R4 = 1015, H = 66;
  const zoomK = (camAt(f).s - 1) / (ZS - 1);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 7600, height: 1920 }}>
      <div style={{ position: "absolute", left: XF + 60, top: 262, transform: `scale(${slam(f, T("p0"))})`, transformOrigin: "0 50%" }}><Sticky c={RED} size={54}>ここが一番の注意点</Sticky></div>
      {t >= T("p1") && t < T("p3") ? <div style={{ position: "absolute", left: XF + 60, top: 390, display: "flex", alignItems: "center", gap: 20, ...rise(f, T("p1")), opacity: fadeIn(f, T("p1")) * fadeOut(f, T("p3") - 0.2) }}>
        <Person n="kh_policy_doc" s={220} at={T("p1")} />
        <div style={{ ...K, fontSize: 40, color: INK, lineHeight: 1.35 }}>収入保障保険<br /><span style={{ color: INS, fontSize: 34 }}>下の子が社会人まで</span></div>
      </div> : null}
      {t >= T("p1") && t < T("p6") ? <div style={{ position: "absolute", left: XF + 800, top: 360, textAlign: "center", opacity: fadeOut(f, T("p6") - 0.2) }}><Person n="iz_kid_suit" s={250} at={T("p1") + 0.5} /><div style={{ ...K, fontSize: 30, color: INK }}>社会人</div></div> : null}
      {t >= T("p3") && t < T("p6") ? <div style={{ position: "absolute", left: XF + 60, top: 390, width: 410, background: "#fff", border: `5px solid ${RED}`, borderRadius: 18, padding: "12px 16px", boxShadow: `4px 6px 0 ${INK}`, ...K, fontSize: 34, lineHeight: 1.35, color: INK, ...rise(f, T("p3")) }}>保険が切れるころ<br />遺族厚生年金も<br /><span style={{ color: RED }}>5年で区切り</span></div> : null}
      <Divs ax={ax} top={700} bottom={1090} at={[T("p0") + 0.3, T("p0") + 0.3, T("p0") + 0.3]} />
      {t >= T("p6") ? <div style={{ position: "absolute", left: ax(57) + 3, top: R1 - 10, width: ax(65) - ax(57) - 6, height: R2 + H - R1 + 20, background: "repeating-linear-gradient(-45deg, rgba(232,80,60,0.14) 0 16px, rgba(232,80,60,0.04) 16px 32px)", borderRadius: 14, opacity: fadeIn(f, T("p6")) }} /> : null}
      <div style={{ position: "absolute", left: XF + 20, top: R1 - 46, ...K, fontSize: 30, color: RED, opacity: fadeIn(f, T("p0")) }}>2028年から</div>
      <RowLabel x={XF + 14} y={R1} h={H} o={fadeIn(f, T("p0"))}>遺族基礎</RowLabel><RowLabel x={XF + 14} y={R2} h={H} o={fadeIn(f, T("p0"))}>遺族厚生</RowLabel>
      <Seg ax={ax} a={37} b={52} y={R1} h={H} c={KISO} at={T("p0") + 0.2} label="子どもが高校卒業まで" fs={24} />
      <Seg ax={ax} a={37} b={52} y={R2} h={H} c={KOSEI} at={T("p0") + 0.3} label="年約49万円" fs={24} />
      <Seg ax={ax} a={52} b={57} y={R2} h={H} c="#E07B2E" at={T("p0") + 0.4} label="5年" fs={24} />
      <Seg ax={ax} a={57} b={65} y={R2} h={H} c={RED} at={T("p0") + 0.5} label="空白" dashed fs={24} />
      {t >= T("p6") ? <div style={{ position: "absolute", left: ax(61) - 110, top: R1 - 4, width: 220, textAlign: "center", transform: `scale(${slam(f, T("p6") + 0.4)}) rotate(-5deg)` }}><span style={{ display: "inline-block", border: `6px solid ${RED}`, borderRadius: 14, padding: "0 16px", ...K, fontSize: 40, color: RED, background: "rgba(255,246,242,0.96)" }}>空白期間</span></div> : null}
      {/* 保険・収入 */}
      <div style={{ position: "absolute", left: XF + 20, top: R3 - 46, ...K, fontSize: 30, color: GRN, opacity: fadeIn(f, T("p1")) }}>保険・収入</div>
      <RowLabel x={XF + 14} y={R3} h={H} o={fadeIn(f, T("p1"))}>収入保障</RowLabel>
      <RowLabel x={XF + 14} y={R4} h={H} o={fadeIn(f, T("p8"))}>働く収入</RowLabel>
      <Seg ax={ax} a={37} b={56} y={R3} h={H} c={INS} at={T("p1")} label="下の子が社会人まで" until={T("p10")} fs={24} />
      {t >= T("p3") && t < T("p5") ? <><Ripple at={T("p3") + 0.3} x={ax(56)} y={R3 + H / 2} c={RED} /><Ripple at={T("p4")} x={ax(57)} y={R2 + H / 2} c={RED} /></> : null}
      {t >= T("p9") && t < T("p10") + 0.3 ? <div style={{ position: "absolute", left: ax(56), top: R3, transform: `scale(${pop(f, T("p9") + 0.6)})`, transformOrigin: "0 50%" }}><Bar w={ax(65) - ax(56)} h={H} c={RED} dashed fs={24}>足りない分</Bar></div> : null}
      <Seg ax={ax} a={37} b={65} y={R3} h={H} c={GRN} at={T("p10")} label="収入保障保険 65歳まで" fs={26} />
      <Seg ax={ax} a={57} b={65} y={R4} h={H} c="#8CC9A6" at={T("p8")} label="働く" fs={24} />
      <Axis ax={ax} y={1100} at={T("p0") + 0.2} x0={XF} />
      <Kids ax={ax} y={1150} items={[[37, "nb_kid_toddler", "3歳", T("p0") + 0.4], [52, "iz_kid_hs", "高校卒業", T("p0") + 0.5], [56, "iz_kid_suit", "社会人", T("p1")]]} o={1 - zoomK} />
    </div>
  );
};

// ── 【5】画面の上にのせる妻（画面の座標） ──
const WifeOverlay: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const st: [number, number, string, string, string][] = [[T("p6"), T("p8"), "iz_wife_50s_worry", "国からの保障が\nない期間", RED], [T("p8"), T("p10"), "iz_wife_work", "働いて生活\nできるならOK", GRN], [T("p10"), T("e0") - 0.6, "iz_wife_50s_relief", "足りない分を\n収入保障保険で", GRN]];
  const cur = st.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const [a, b, n, txt, c] = cur;
  const zk = (camAt(f).s - 1) / (ZS - 1); // 寄っている間は下の空いた所へ
  return (
    <div style={{ position: "absolute", left: 620 - 280 * zk, top: 250 + 640 * zk, width: 430, height: 420, opacity: fadeOut(f, b - 0.2) }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 420, background: "#fff", border: `5px solid ${c}`, borderRadius: 20, padding: "8px 14px", boxShadow: `4px 6px 0 ${INK}`, ...K, fontSize: 32, lineHeight: 1.3, color: c, whiteSpace: "pre", boxSizing: "border-box", transform: `scale(${pop(f, a + 0.1)})`, transformOrigin: "50% 100%" }}>{txt}</div>
      <div style={{ position: "absolute", left: 100, top: 110 }}><Person n={n} s={230} at={a} hopAt={n === "iz_wife_50s_relief" ? a + 0.3 : undefined} /></div>
    </div>
  );
};

// ── 【6】実写：締め ──
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("e0") - 1) return null;
  return (
    <div style={{ position: "absolute", left: XE, top: 0, width: 1080, height: 1920 }}>
      {t >= T("e0") && t < T("e3") ? <div style={{ position: "absolute", left: 50, top: 430, width: 980, display: "flex", gap: 30, opacity: fadeOut(f, T("e3") - 0.2) }}>
        {([[GRN, [["iz_widower", "子どもがいない\n男性\n（55歳未満）"], ["iz_wife_20s", "20代・\n子どもがいない\n妻"]]], [RED, [["iz_wife_30s_worry", "40歳未満・\n子どもがいない\n女性"], ["iz_wife_50s_worry", "子育て中の\n家庭（空白）"]]]] as [string, [string, string][]][]).map(([c, items], i) => (
          <div key={i} style={{ width: 475, background: "#fff", border: `6px solid ${c}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, padding: "10px 16px", boxSizing: "border-box", ...rise(f, T("e0") + 0.5 + i * 0.7) }}>
            {items.map(([n, l], j) => <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, height: 290, borderTop: j ? "3px dashed #E3DCCB" : "none" }}>
              <Person n={n} s={200} at={T("e0") + 0.7 + i * 0.7 + j * 0.3} k={i + j} />
              <div style={{ ...K, fontSize: 31, color: INK, lineHeight: 1.3, whiteSpace: "pre" }}>{l}</div>
            </div>)}
          </div>))}
      </div> : null}
      {t < T("e3") ? <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 60, opacity: fadeOut(f, T("e3") - 0.2) }}>
        <div style={{ transform: `scale(${pop(f, T("e0") + 0.5)}) rotate(-4deg)` }}><Sticky c={GRN} size={58}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, T("e0") + 1.2)}) rotate(3deg)` }}><Sticky c={RED} size={58}>損する人</Sticky></div>
      </div> : null}
      {t >= T("e1") && t < T("e3") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", transform: `scale(${slam(f, T("e2"))})`, opacity: fadeOut(f, T("e3") - 0.2) }}><Pill c={INK} fs={50}>自分がどちらか <span style={{ color: "#FFD36B" }}>まず確認</span></Pill></div> : null}
      {t >= T("e3") ? <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `scale(${pop(f, T("e3"))})` }}><span style={{ display: "inline-block", background: "#fff", padding: "6px 26px", borderRadius: 16, ...K, fontSize: 48, color: INK, borderBottom: `8px solid ${ADD}` }}>そのうえで 保険も</span></div> : null}
      <div style={{ position: "absolute", left: 70, top: 720, width: 940, display: "flex", gap: 30 }}>
        {[["家族の保障", "子どもが社会人まで", "iz_mom_kid", T("e4"), KISO], ["配偶者だけの生活の保障", "その先 65歳まで", "iz_umbrella_wife", T("e5"), GRN]].map(([a, b, img, at, c], i) => t >= (at as number) ? (
          <div key={i} style={{ width: 455, height: 540, background: "#fff", border: `7px solid ${c}`, borderRadius: 28, boxShadow: `6px 8px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 18, boxSizing: "border-box", transform: `scale(${pop(f, at as number)})` }}>
            <Person n={img as string} s={320} at={at as number} k={i} />
            <div style={{ ...K, fontSize: i ? 36 : 44, color: INK, marginTop: 10, textAlign: "center", whiteSpace: "nowrap" }}>{a}</div>
            <div style={{ ...K, fontSize: 32, color: c as string, marginTop: 4 }}>{b}</div>
          </div>) : null)}
      </div>
      {t >= T("e5") ? <div style={{ position: "absolute", left: 540 - 34, top: 960, width: 68, height: 68, borderRadius: 999, background: INK, color: "#fff", ...K, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, T("e5") + 0.3)})` }}>→</div> : null}
      {t >= T("e6") ? <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", transform: `scale(${slam(f, T("e6"))})` }}><Pill c={INK} fs={48}>この2つに<span style={{ color: "#FFD36B" }}>分けて</span>考える</Pill></div> : null}
    </div>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { L, T: TT, s } = camAt(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${s}) translate(${-L}px, ${-TT}px)` }}>
      <div style={{ position: "absolute", left: -200, top: -800, width: 7800, height: 3600, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <Talk /><Gain1 /><Gain2 /><Loss /><Family /><Focus /><End />
    </div>
  );
};

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("h2")), sf("u05s", T("h2") + 0.8, 0.17), sf("u02s", T("h3") + 0.3), sf("u02s", T("h3") + 1.1),
  sf("u02s", T("n1") + 0.5), sf("u02s", T("n2") + 0.5), sf("u02s", T("n3") + 0.5), sf("u05s", T("n4") + 0.9, 0.16),
  sf("u03s", T("g0") - 0.4, 0.17), sf("u02s", T("g1")), sf("u05s", T("g3") + 0.6, 0.16), sf("u10", T("g4"), 0.14),
  sf("u03s", T("g5") - 0.4, 0.17), sf("u02s", T("g6") + 0.2), sf("u10", T("g7") + 0.9, 0.14),
  sf("u03s", T("l0") - 0.4, 0.17), sf("u02s", T("l1")), sf("u05s", T("l4"), 0.18), sf("u02s", T("l4") + 0.3),
  sf("u03s", T("k0") - 0.4, 0.17), sf("u02s", T("k1")), sf("u02s", T("k2") + 0.3), sf("u05s", T("k3") + 0.3, 0.17), sf("u02s", T("k4")), sf("u02s", T("k7")),
  sf("u03s", T("p0") - 0.5, 0.16), sf("u05s", T("p0"), 0.16), sf("u02s", T("p1")), sf("u02s", T("p3") + 0.3), sf("u05s", T("p6") + 0.4, 0.16), sf("u02s", T("p8")), sf("u02s", T("p9") + 0.6), sf("u10", T("p10"), 0.14),
  sf("u03s", T("e0") - 0.5, 0.16), sf("u02s", T("e0") + 0.5), sf("u02s", T("e0") + 1.2), sf("u05s", T("e2"), 0.15), sf("u02s", T("e4")), sf("u02s", T("e5")), sf("u04", T("e6"), 0.15),
];
const PUNCH = () => [T("h2") + 0.8, T("g3") + 0.6, T("l4"), T("k3") + 0.3, T("p0"), T("p6") + 0.4, T("e6")];
export const IZOKU_FRAMES = F(END + 0.5);
export const IzokuReel: React.FC = () => {
  const f = useCurrentFrame();
  let s = 1; PUNCH().forEach((a) => { s *= interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, 1.035, 1], clamp); });
  const sway = Math.sin(f / 40) * 5, swayY = Math.cos(f / 53) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <SfxTrack cues={CUES()} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px) scale(${s})`, transformOrigin: "50% 45%" }}>
        <World />
        <WifeOverlay />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", ...B, fontSize: 19, color: SUB }}>※亡くなった人が会社員・公務員（厚生年金）の場合。2028年4月施行予定・出典：厚生労働省。金額は例</div>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.82)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
