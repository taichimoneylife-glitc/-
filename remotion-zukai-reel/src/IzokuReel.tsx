import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { Captions } from "./BourakuReel";
import { SfxTrack } from "./components/sfx";
import { clamp, OUTE, INK, RED, SUB, BND } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  遺族年金2028改正 v4（確定台本v4：参考台本型・空白期間が軸）— 図解部分のみ（【2】〜【6】）
//  台本：assets/script_izoku_2028.md（確定v4）。冒頭【1】は実写（たいちさんがつなぐ）。
//  1枚の紙をカメラが横へ旅する：関係ない人 → 得する人 → 損する人 → 空白期間 → 締め
//  色：得＝緑／損・空白＝赤／遺族基礎＝青／遺族厚生＝オレンジ／収入保障＝青緑
//  余白：左右80px以内に物を置かない（12/9 サイズ確認ルール・scripts/edge-check.py）
//  秒数：台本の文字数から自動で見込む（声が届いたら LINES の実測に置きかえる）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, KISO = "#5FA8E0", KOSEI = "#F2A35E", INS = "#4FA3A0", GRAY = "#B9B3A6";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const tt = (f: number) => f / 30;

// ── 台本（字幕）と秒数の見込み ── [キー, 字幕, 前の間]
const LINES: [string, string, number?][] = [
  ["n1", "まず、今*40代以上の女性*は対象外です"], ["n2", "すでに遺族年金をもらっている人や"], ["n3", "60歳を過ぎてから配偶者を亡くした人も、*今のまま*です"],
  ["g1", "得するのは、子どもがいない55歳未満の男性", 0.5], ["g2", "今は奥さんを亡くしても遺族厚生年金は!もらえない!んですけど"], ["g3", "2028年からは、*5年間もらえる*ようになります"],
  ["l1", "損するのは、18歳までの子どもがいない若い女性", 0.5], ["l2", "2029年3月の時点で40歳になっていない人は"], ["l3", "一生もらえた遺族厚生年金が、!5年で終わります!"], ["l4", "ただ、金額は今の*約1.3倍*に増えて"], ["l5", "収入が少なければ、5年を過ぎても続きます"],
  ["k1", "そして、注意してほしいのが!子育て中の家庭!", 0.6], ["k2", "子どもが高校を卒業すると"], ["k3", "そこから5年で遺族厚生年金が終わるので"], ["k4", "働いて収入があると、65歳まで"], ["k5", "国からの保障がない!空白期間!ができます"],
  ["k6", "一番下の子が社会人になるまでで"], ["k7", "収入保障保険を組んでいたら"], ["k8", "この空白期間は!カバーできない!ので"], ["k9", "奥さんの収入だけだと生活が厳しい人は"], ["k10", "*収入保障保険を65歳まで*にしておくのも有効です"],
  ["e1", "まずは今日、旦那さんの厚生年金がいくらか", 0.6], ["e2", "*ねんきんネット*で見てみてください"], ["e3", "そのうえで保険の組み方も"], ["e4", "「*子どもの保障*」と「*奥さんの生活の保障*」に"], ["e5", "分けて考えてみてください"],
];
const TM: Record<string, number> = {};
const SUBS: [number, string][] = [];
let END = 0;
{
  let t = 0.2;
  LINES.forEach(([k, s, gap = 0]) => {
    t += gap; TM[k] = t;
    SUBS.push([t, s]);
    t += s.replace(/[!*]/g, "").length / 7.4 + 0.28;
  });
  END = t + 0.8;
}
const T = (k: string) => TM[k];

// ── 小物 ──
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const slam = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [2.2, 0.9, 1], clamp);
const fadeIn = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const fadeOut = (f: number, at: number) => interpolate(f - F(at), [0, 6], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rise = (f: number, at: number): React.CSSProperties => ({ opacity: fadeIn(f, at), transform: `translateY(${interpolate(f - F(at), [0, 9], [60, 0], { ...clamp, easing: OUTE })}px)` });
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const Sticky: React.FC<{ c: string; children: React.ReactNode; size?: number }> = ({ c, children, size = 50 }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 28px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
    {children}
  </div>
);
const Bar: React.FC<{ w: number; h?: number; c: string; children?: React.ReactNode; dashed?: boolean; fs?: number; ink?: string }> = ({ w, h = 76, c, children, dashed, fs = 30, ink }) => (
  <div style={{ width: Math.max(0, w), height: h, borderRadius: 12, background: dashed ? "rgba(255,255,255,0.7)" : c, border: dashed ? `5px dashed ${c}` : `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink ?? (dashed ? c : "#fff"), whiteSpace: "nowrap", overflow: "hidden" }}>{children}</div>
);
const Tag: React.FC<{ c: string; children: React.ReactNode; fs?: number }> = ({ c, children, fs = 30 }) => (
  <div style={{ width: 150, height: 76, flex: "0 0 auto", borderRadius: 14, background: c, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: "#fff", whiteSpace: "nowrap" }}>{children}</div>
);
const Stamp: React.FC<{ c: string; at: number; children: React.ReactNode; fs?: number; rot?: number; out?: number }> = ({ c, at, children, fs = 56, rot = -5, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.3)) return null;
  return <div style={{ display: "inline-block", transform: `scale(${slam(f, at)}) rotate(${rot}deg)`, opacity: fadeIn(f, at) * (out !== undefined ? fadeOut(f, out) : 1) }}><span style={{ display: "inline-block", border: `9px solid ${c}`, borderRadius: 18, padding: "6px 30px", ...K, fontSize: fs, lineHeight: 1.2, color: c, background: "rgba(255,255,255,0.94)", whiteSpace: "nowrap", textAlign: "center" }}>{children}</span></div>;
};
const Person: React.FC<{ n: string; s: number; at: number; k?: number; out?: number }> = ({ n, s, at, k = 0, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.3)) return null;
  const inP = interpolate(f - F(at), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const o = out !== undefined ? fadeOut(f, out) : 1;
  return <div style={{ opacity: Math.min(1, inP * 1.5) * o, transform: `translateY(${(1 - inP) * 70 + Math.sin(f / 10 + k) * 5}px) scale(${inP * (1 + Math.sin(f / 14 + k) * 0.015)})`, transformOrigin: "50% 100%" }}><GenSlot name={n} size={s} /></div>;
};
const Show: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until = 9999, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until + 0.3) return null;
  const r = rise(f, at);
  return <div style={{ ...r, opacity: (r.opacity as number) * (until < 9999 ? fadeOut(f, until) : 1) }}>{children}</div>;
};

// ── 世界の座標 ──
const XN = 0, XG = 1080, XL = 2160, XK = 3240, XE = 4320;
const camKeys = (): [number, number][] => [
  [0, XN], [T("g1") - 0.6, XN], [T("g1"), XG], [T("l1") - 0.6, XG], [T("l1"), XL], [T("k1") - 0.6, XL], [T("k1"), XK], [T("e1") - 0.6, XK], [T("e1"), XE],
];
let CAM: [number, number][] = [];
const camAt = (f: number) => {
  if (!CAM.length) CAM = camKeys();
  const t = tt(f);
  let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return a[1] + (b[1] - a[1]) * k;
};

// ── 【2】関係ない人 ──
const Never: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("g1") + 0.5) return null;
  const cards = [["今 40代以上の女性", T("n1") + 0.6], ["すでにもらっている人", T("n2")], ["60歳を過ぎて死別した人", T("n3")]] as const;
  return (
    <div style={{ position: "absolute", left: XN, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={250}><div style={{ transform: `scale(${pop(f, 0.1)})` }}><Sticky c={INK}>関係ない人</Sticky></div></Abs>
      <Abs x={110} y={400}>
        {cards.map(([l, at], i) => t >= at ? <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26, width: 760, background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "18px 26px", boxSizing: "border-box", boxShadow: `5px 7px 0 ${INK}`, ...K, fontSize: 46, color: INK, whiteSpace: "nowrap", transform: `translateY(${interpolate(f - F(at), [0, 8], [-90, 0], { ...clamp, easing: OUTE })}px)`, opacity: fadeIn(f, at) }}>
          <span style={{ display: "inline-flex", flex: "0 0 auto", width: 62, height: 62, borderRadius: 12, border: `5px solid ${GRN}`, alignItems: "center", justifyContent: "center", color: GRN, fontSize: 48 }}>{t >= at + 0.5 ? "✓" : ""}</span>{l}</div> : null)}
      </Abs>
      <Abs x={110} y={900}><Stamp c={GRN} at={T("n3") + 1.6} fs={66}>今のまま</Stamp></Abs>
      <Abs x={560} y={780}><Person n="nb_elderly_couple" s={380} at={T("n2") + 0.4} /></Abs>
    </div>
  );
};

// 比べる2段（今／2028年〜）
const Rows: React.FC<{ y: number; nowAt: number; newAt: number; now: React.ReactNode; next: React.ReactNode }> = ({ y, nowAt, newAt, now, next }) => (
  <>
    <Abs x={100} y={y}><Show at={nowAt}><div style={{ display: "flex", gap: 16, alignItems: "center" }}><Tag c={GRAY}>今</Tag>{now}</div></Show></Abs>
    <Abs x={100} y={y + 130}><Show at={newAt}><div style={{ display: "flex", gap: 16, alignItems: "center" }}><Tag c={INK} fs={26}>2028年〜</Tag>{next}</div></Show></Abs>
  </>
);

// ── 【3】得する人 ──
const Gain: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("g1") - 1 || t > T("l1") + 0.5) return null;
  const g = grow(f, T("g3") + 0.3, 16);
  return (
    <div style={{ position: "absolute", left: XG, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={250}><div style={{ transform: `scale(${pop(f, T("g1") - 0.45)})` }}><Sticky c={GRN}>得する人</Sticky></div></Abs>
      <Abs x={110} y={410} style={{ width: 520 }}><Show at={T("g1") + 0.5}><div style={{ ...K, fontSize: 52, lineHeight: 1.3, color: INK }}>子どもがいない<br /><span style={{ color: GRN }}>55歳未満</span>の男性</div></Show></Abs>
      <Abs x={640} y={330}><Person n="iz_widower" s={330} at={T("g1") + 0.3} /></Abs>
      <Rows y={760} nowAt={T("g2")} newAt={T("g3")}
        now={<Bar w={660} c={GRAY} dashed fs={34} ink={SUB}>もらえない（0円）</Bar>}
        next={<Bar w={60 + 600 * g} c={GRN} fs={36}>{g > 0.6 ? "5年間 もらえる" : ""}</Bar>} />
      <Abs x={540} y={1060}><Stamp c={GRN} at={T("g3") + 1.3}>0円 → 5年</Stamp></Abs>
    </div>
  );
};

// ── 【4】損する人 ──
const Loss: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("l1") - 1 || t > T("k1") + 0.5) return null;
  const cut = grow(f, T("l3") + 0.4, 12);
  const big = grow(f, T("l4") + 0.3, 12);
  const cont = grow(f, T("l5") + 0.4, 16);
  return (
    <div style={{ position: "absolute", left: XL, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={250}><div style={{ transform: `scale(${pop(f, T("l1") - 0.45)})` }}><Sticky c={RED}>損する人</Sticky></div></Abs>
      <Abs x={110} y={410} style={{ width: 560 }}>
        <Show at={T("l1") + 0.5}><div style={{ ...K, fontSize: 52, lineHeight: 1.3, color: INK }}>子どもがいない<br /><span style={{ color: RED }}>40歳未満</span>の女性</div></Show>
        <Show at={T("l2")}><div style={{ ...K, fontSize: 32, color: SUB, marginTop: 10 }}>（2029年3月の時点で）</div></Show>
      </Abs>
      <Abs x={650} y={330}><Person n="iz_wife_30s_worry" s={320} at={T("l1") + 0.3} /></Abs>
      <Rows y={760} nowAt={T("l3")} newAt={T("l3") + 0.4}
        now={<Bar w={660} c={KOSEI} fs={34}>遺族厚生年金　一生 →</Bar>}
        next={<div style={{ position: "relative", width: 660, height: 76 }}>
          <div style={{ position: "absolute", left: 0, bottom: 0 }}><Bar w={660 - 450 * cut} h={76 + 26 * big} c={KOSEI} fs={34}>{cut > 0.6 ? "5年" : "遺族厚生年金"}</Bar></div>
          {cont > 0 ? <div style={{ position: "absolute", left: 226, top: 0, opacity: cont }}><Bar w={434 * cont} c={GRN} dashed fs={26}>{cont > 0.7 ? "収入が少なければ継続" : ""}</Bar></div> : null}
        </div>} />
      <Abs x={360} y={1090}><Stamp c={RED} at={T("l3") + 0.8}>一生 → 5年</Stamp></Abs>
      {t >= T("l4") + 0.3 ? <Abs x={300} y={1000}><div style={{ transform: `scale(${pop(f, T("l4") + 0.5)}) rotate(-6deg)`, background: "#FFE58A", border: `4px solid ${INK}`, borderRadius: 14, padding: "4px 16px", ...K, fontSize: 36, color: INK, boxShadow: `4px 5px 0 ${INK}`, whiteSpace: "nowrap" }}>金額 約1.3倍</div></Abs> : null}
    </div>
  );
};

// ── 【5】空白期間（例：妻35歳・子ども3歳で死別） ──
const Gap: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k1") - 1 || t > T("e1") + 0.5) return null;
  const ax = (a: number) => 120 + (a - 35) * 28.4; // 35〜65歳 → 120〜972
  const w = (a: number, b: number) => ax(b) - ax(a);
  const y1 = 680, y2 = 800, y3 = 1030;
  const g1 = grow(f, T("k2") - 0.3, 16), g2 = grow(f, T("k3") + 0.3, 12), g3 = grow(f, T("k5"), 14), g4 = grow(f, T("k7"), 16), g5 = grow(f, T("k10") + 0.2, 18);
  const ticks: [number, string, number][] = [[35, "妻35歳", T("k1") + 0.6], [50, "高校卒業", T("k2")], [55, "5年", T("k3") + 0.6], [65, "65歳", T("k4") + 0.4]];
  return (
    <div style={{ position: "absolute", left: XK, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={250}><div style={{ transform: `scale(${pop(f, T("k1") - 0.45)})` }}><Sticky c={RED}>子育て中の家庭</Sticky></div></Abs>
      <Abs x={110} y={390}><Show at={T("k1") + 0.6}><div style={{ ...K, fontSize: 32, color: SUB }}>例：妻35歳・子ども3歳で死別</div></Show></Abs>
      <Abs x={720} y={330}><Person n="iz_mom_kid" s={240} at={T("k1") + 0.3} out={T("k4")} /></Abs>
      <Abs x={720} y={330}><Person n="iz_wife_work" s={240} at={T("k4")} /></Abs>
      {t >= T("k1") + 0.6 ? <div style={{ position: "absolute", left: ax(35), top: 640, width: w(35, 65), height: 4, background: INK, opacity: fadeIn(f, T("k1") + 0.6) }} /> : null}
      {ticks.map(([a, l, at], i) => t >= at ? <div key={i} style={{ position: "absolute", left: ax(a) - 2, top: 600, width: 4, height: 560, background: `repeating-linear-gradient(${INK} 0 12px, transparent 12px 22px)`, opacity: 0.8 * fadeIn(f, at) }}>
        <div style={{ position: "absolute", left: a === 35 ? -2 : a === 65 ? -150 : -76, top: -44, width: 150, textAlign: a === 35 ? "left" : a === 65 ? "right" : "center", ...K, fontSize: 28, color: a === 55 ? RED : INK, transform: `scale(${pop(f, at)})`, whiteSpace: "nowrap" }}>{l}</div>
      </div> : null)}
      <Abs x={ax(35)} y={y1}>{t >= T("k2") - 0.3 ? <Bar w={w(35, 50) * g1} h={100} c={KISO} fs={32}>{g1 > 0.7 ? "遺族基礎年金" : ""}</Bar> : null}</Abs>
      <Abs x={ax(35)} y={y2}>{t >= T("k2") - 0.3 ? <Bar w={w(35, 50) * g1} h={100} c={KOSEI} fs={32}>{g1 > 0.7 ? "遺族厚生年金" : ""}</Bar> : null}</Abs>
      <Abs x={ax(50)} y={y2}>{t >= T("k3") + 0.3 ? <Bar w={w(50, 55) * g2} h={100} c={KOSEI} fs={32}>{g2 > 0.7 ? "5年" : ""}</Bar> : null}</Abs>
      {t >= T("k5") ? <Abs x={ax(55)} y={y1}><div style={{ width: w(55, 65) * g3, height: 220, border: `6px dashed ${RED}`, borderRadius: 14, boxSizing: "border-box", background: "rgba(232,72,72,0.08)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {g3 > 0.7 ? <div style={{ ...K, fontSize: 46, color: RED, textAlign: "center", lineHeight: 1.2, transform: `scale(${pop(f, T("k5") + 0.5)})`, whiteSpace: "nowrap" }}>空白期間<br /><span style={{ fontSize: 28 }}>国の保障なし</span></div> : null}
      </div></Abs> : null}
      {t >= T("k6") ? <Abs x={ax(35)} y={y3 - 46}><div style={{ ...K, fontSize: 28, color: INS, opacity: fadeIn(f, T("k6")), whiteSpace: "nowrap" }}>収入保障保険（一番下の子が社会人まで）</div></Abs> : null}
      <Abs x={ax(35)} y={y3}>{t >= T("k7") ? <Bar w={w(35, 54) * g4} h={100} c={INS} fs={34}>{g4 > 0.7 ? "収入保障保険" : ""}</Bar> : null}</Abs>
      <Abs x={ax(54)} y={y3}>{t >= T("k10") + 0.2 ? <Bar w={w(54, 65) * g5} h={100} c={INS} dashed fs={30} ink={INS}>{g5 > 0.7 ? "65歳まで" : ""}</Bar> : null}</Abs>
      <Abs x={ax(65) - 400} y={y3 + 120}><Stamp c={RED} at={T("k8") + 0.2} fs={40} rot={-4} out={T("k10")}>✕ カバーできない</Stamp></Abs>
      <Abs x={ax(35)} y={y3 + 130}><Show at={T("k10")}><div style={{ ...K, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>奥さんの収入だけで厳しいなら、65歳までに →</div></Show></Abs>
    </div>
  );
};

// ── 【6】締め ──
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("e1") - 1) return null;
  const typing = Math.min(1, Math.max(0, (t - T("e2") - 0.4) / 1.0));
  return (
    <div style={{ position: "absolute", left: XE, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={250}><div style={{ transform: `scale(${pop(f, T("e1") - 0.45)})` }}><Sticky c={INK}>まずは今日</Sticky></div></Abs>
      <Abs x={120} y={390}><Show at={T("e1") - 0.2}><div style={{ width: 440, height: 380, borderRadius: 34, border: `7px solid ${INK}`, background: "#fff", boxShadow: `6px 8px 0 ${INK}`, padding: "24px 24px", boxSizing: "border-box" }}>
        <div style={{ ...K, fontSize: 32, color: "#fff", background: KISO, borderRadius: 12, padding: "8px 14px", textAlign: "center", opacity: t >= T("e2") ? 1 : 0.3, transform: `scale(${t >= T("e2") ? pop(f, T("e2")) : 1})` }}>ねんきんネット</div>
        <div style={{ ...K, fontSize: 32, color: INK, marginTop: 24 }}>旦那さんの厚生年金</div>
        <div style={{ marginTop: 18, height: 76, borderRadius: 12, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 16px", ...K, fontSize: 40, color: KOSEI }}>{"？？？".slice(0, Math.round(typing * 3))}<span style={{ fontSize: 28, color: INK, marginLeft: 6 }}>円/年</span></div>
      </div></Show></Abs>
      <Abs x={610} y={400}><Person n="td_parents_check" s={330} at={T("e1") + 0.6} /></Abs>
      <Abs x={110} y={830}><Show at={T("e3")}><div style={{ ...K, fontSize: 36, color: INK }}>保険の組み方は、2つに分ける</div></Show></Abs>
      <Abs x={110} y={900}>
        <Show at={T("e4")}><div style={{ marginBottom: 22 }}><Bar w={860} h={100} c={GRN} fs={42}>子どもの保障<span style={{ fontSize: 28, marginLeft: 14 }}>（社会人まで）</span></Bar></div></Show>
        <Show at={T("e4") + 1.6}><Bar w={860} h={100} c={INS} fs={42}>奥さんの生活の保障<span style={{ fontSize: 28, marginLeft: 14 }}>（65歳まで）</span></Bar></Show>
      </Abs>
    </div>
  );
};

// ── 注記（30px・背景つき・短く） ──
const noteAt = (t: number) =>
  t < T("g1") ? "※2029年3月時点で40歳以上の女性" :
  t < T("l1") ? "※55〜59歳は今、60歳から一生もらえる" :
  t < T("k1") ? "※30歳未満で亡くした場合は今も5年" :
  t < T("k6") ? "※妻が2029年3月時点で40歳未満の場合" :
  t < T("e1") ? "※月収20〜30万円を超えると継続なし" :
  t < T("e3") ? "※遺族厚生年金は、旦那さんの厚生年金のおよそ3/4" :
  "※亡くなった人が会社員・公務員の場合／出典：厚生労働省";

const World: React.FC = () => {
  const f = useCurrentFrame();
  const L = camAt(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
      <div style={{ position: "absolute", left: -200, top: -400, width: 6000, height: 2800, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <Never /><Gain /><Loss /><Gap /><End />
    </div>
  );
};

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("n1") + 0.6), sf("u02s", T("n2")), sf("u02s", T("n3")), sf("u05s", T("n3") + 1.6, 0.16),
  sf("u03s", T("g1") - 0.4, 0.17), sf("u02s", T("g2")), sf("u10", T("g3") + 0.3, 0.14), sf("u05s", T("g3") + 1.3, 0.16),
  sf("u03s", T("l1") - 0.4, 0.17), sf("u02s", T("l3")), sf("u05s", T("l3") + 0.8, 0.17), sf("u02s", T("l4") + 0.5), sf("u10", T("l5") + 0.4, 0.13),
  sf("u03s", T("k1") - 0.4, 0.17), sf("u02s", T("k2")), sf("u02s", T("k3") + 0.6), sf("u05s", T("k5") + 0.5, 0.17), sf("u02s", T("k7")), sf("u05s", T("k8") + 0.2, 0.17), sf("u10", T("k10") + 0.2, 0.14),
  sf("u03s", T("e1") - 0.4, 0.16), sf("u02s", T("e2") + 0.4), sf("u02s", T("e4")), sf("u02s", T("e4") + 1.6), sf("u04", T("e5"), 0.15),
];
const PUNCH = () => [T("n3") + 1.6, T("g3") + 1.3, T("l3") + 0.8, T("k5") + 0.5, T("k8") + 0.2];
export const IZOKU_FRAMES = F(END + 0.5);
export const IzokuReel: React.FC = () => {
  const f = useCurrentFrame();
  let s = 1; PUNCH().forEach((a) => { s *= interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, 1.02, 1], clamp); });
  const sway = Math.sin(f / 40) * 4, swayY = Math.cos(f / 53) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <SfxTrack cues={CUES()} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px) scale(${s})`, transformOrigin: "50% 45%" }}>
        <World />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...B, fontSize: 30, color: INK, background: "rgba(255,255,255,0.92)", borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>{noteAt(tt(f))}</div>
      </div>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.82)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
