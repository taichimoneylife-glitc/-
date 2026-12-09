import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { Captions } from "./BourakuReel";
import { clamp, INK, RED, SUB, BND } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  多子世帯の大学無償化 — 図解の試作（声なし・秒数は台本の文字数からの見込み）
//  台本：assets/script_tashi_daigaku.md（たいちさん確定版）／下調べ：references/facts-tashi-daigaku.md
//  1枚の紙をカメラが横へ旅する。色：減免＝緑／給付＝青／外れる＝赤
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, BLUE = "#4A8FD6", GRAY = "#C9C2B2";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const fade = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const Sticky: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 26px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: 44, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />{children}
  </div>
);
const Card: React.FC<{ c?: string; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ c = INK, w, children, style }) => (
  <div style={{ width: w, background: "#fff", border: `5px solid ${c}`, borderRadius: 24, boxShadow: `6px 8px 0 ${INK}`, padding: "16px 22px", boxSizing: "border-box", ...style }}>{children}</div>
);

// 世界の座標：会話＝0／制度＝1080／減免と給付＝2160／きょうだい＝3240／注意＝4320
const XS = [0, 1080, 2160, 3240, 4320];
const CAM: [number, number][] = [[0, 0], [8.8, 0], [9.4, 1080], [24.7, 1080], [25.3, 2160], [49.4, 2160], [50.0, 3240], [87.6, 3240], [88.2, 4320]];
const camX = (f: number) => {
  const t = tt(f); let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return a[1] + (b[1] - a[1]) * k;
};

// ── 0 冒頭（実写の上にテロップ） ──
const Talk: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: XS[0], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, height: 1040, borderRadius: 30, background: "repeating-linear-gradient(135deg,#E9E4D6 0 30px,#E2DCCB 30px 60px)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 30, boxSizing: "border-box", ...B, fontSize: 30, color: SUB }}>（実写：たいちさん）</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", ...K, fontSize: 92, lineHeight: 1.25, color: INK, textShadow: "0 5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff, 0 -5px 0 #fff" }}>
        <div style={{ opacity: fade(f, 0.3) }}>子どもの大学費用</div>
        <div style={{ opacity: fade(f, 1.7) }}>そのまま払うと</div>
        <div style={{ opacity: fade(f, 3.0), color: RED, transform: `scale(${interpolate(f - F(3.0), [0, 3, 7], [1.6, 0.95, 1], clamp)})` }}>大損します</div>
      </div>
      {tt(f) >= 5.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", transform: `scale(${pop(f, 5.6)})` }}><span style={{ display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 52, padding: "8px 30px", borderRadius: 18 }}>数百万円 変わる可能性</span></div> : null}
    </div>
  );
};

// ── 1 制度の名前と、広がった流れ ──
const Seido: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cut = t >= 20.7;
  const k = f - F(20.7);
  return (
    <div style={{ position: "absolute", left: XS[1], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center", transform: `scale(${pop(f, 9.4)})` }}>
        <div style={{ ...K, fontSize: 40, color: SUB }}>2025年度から広がった</div>
        <div style={{ ...K, fontSize: 84, color: INK, marginTop: 6 }}>多子世帯の<span style={{ color: GRN }}>大学無償化</span></div>
      </div>
      {t >= 13.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", opacity: fade(f, 13.3) }}><span style={{ display: "inline-block", border: `3px solid ${SUB}`, borderRadius: 999, padding: "6px 24px", ...K, fontSize: 32, color: SUB, background: "#fff" }}>正式名：高等教育の修学支援新制度</span></div> : null}
      {/* 年の流れ */}
      {t >= 16.2 ? <div style={{ position: "absolute", left: 80, top: 640, width: 920 }}>
        <div style={{ display: "flex", gap: 30 }}>
          <Card c={GRAY} w={445} style={{ opacity: fade(f, 16.2), textAlign: "center" }}>
            <div style={{ ...K, fontSize: 40, color: SUB }}>2024年度</div>
            <div style={{ ...K, fontSize: 34, color: INK, marginTop: 10 }}>子ども3人以上</div>
            <div style={{ position: "relative", marginTop: 14, display: "inline-block", ...K, fontSize: 32, color: RED, border: `4px solid ${RED}`, borderRadius: 14, padding: "4px 14px", whiteSpace: "nowrap" }}>年収 約600万円まで
              {cut ? <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: INK, borderRadius: 4, transform: `scaleX(${grow(f, 20.7, 8)})`, transformOrigin: "0 50%" }} /> : null}
            </div>
          </Card>
          {cut ? <Card c={GRN} w={445} style={{ textAlign: "center", transform: `scale(${pop(f, 21.4)})` }}>
            <div style={{ ...K, fontSize: 40, color: GRN }}>2025年度から</div>
            <div style={{ ...K, fontSize: 34, color: INK, marginTop: 10 }}>子ども3人以上</div>
            <div style={{ marginTop: 14, display: "inline-block", ...K, fontSize: 40, color: "#fff", background: GRN, borderRadius: 14, padding: "8px 18px" }}>年収に関係なく</div>
          </Card> : null}
        </div>
        {cut ? <svg width={80} height={60} style={{ position: "absolute", left: 445, top: 140, opacity: interpolate(k, [0, 8], [0, 1], clamp) }}><path d="M5 30 H60 M45 12 L65 30 L45 48" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
      </div> : null}
      {t >= 16.2 ? <div style={{ position: "absolute", left: 340, top: 1000, opacity: fade(f, 16.2) }}><Img n="td_family_3kids" s={400} /></div> : null}
    </div>
  );
};

// ── 2 減免と給付 ──
const TIERS: [string, number, string][] = [["第1区分", 1, "満額"], ["第2区分", 2 / 3, "2/3"], ["第3区分", 1 / 3, "1/3"], ["第4区分", 1 / 4, "1/4"], ["それ以上", 0, "0円"]];
const Split: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  return (
    <div style={{ position: "absolute", left: XS[2], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, textAlign: "center", ...K, fontSize: 48, color: INK, opacity: fade(f, 25.3) }}>支援は<span style={{ color: GRN }}>2つ</span>に分けて考える</div>
      {/* 減免 */}
      {t >= 27.5 ? <Card c={GRN} w={470} style={{ position: "absolute", left: 50, top: 380, height: 860, transform: `scale(${pop(f, 27.5)})`, textAlign: "center" }}>
        <div style={{ ...K, fontSize: 60, color: GRN }}>減免</div>
        <div style={{ ...K, fontSize: 30, color: SUB }}>学費が安くなる</div>
        <div style={{ marginTop: 10 }}><Img n="td_tuition" s={200} /></div>
        {t >= 31.0 ? <div style={{ ...K, fontSize: 34, color: INK, opacity: fade(f, 31.0) }}>授業料・入学金</div> : null}
        {t >= 33.9 ? <div style={{ marginTop: 14, display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 32, borderRadius: 14, padding: "8px 16px", transform: `scale(${pop(f, 33.9)})` }}>3人以上なら<br />年収に関係なし</div> : null}
        {t >= 38.6 ? <div style={{ marginTop: 20, opacity: fade(f, 38.6) }}>
          <div style={{ ...K, fontSize: 26, color: SUB }}>上限（私立大学）</div>
          <div style={{ ...K, fontSize: 40, color: INK }}>授業料 <span style={{ color: GRN, fontSize: 52 }}>年70万</span></div>
          <div style={{ ...K, fontSize: 40, color: INK }}>入学金 <span style={{ color: GRN, fontSize: 52 }}>26万</span></div>
          <div style={{ ...B, fontSize: 22, color: SUB, marginTop: 4 }}>国公立：授業料 年54万・入学金 28万</div>
        </div> : null}
      </Card> : null}
      {/* 給付 */}
      {t >= 42.6 ? <Card c={BLUE} w={470} style={{ position: "absolute", left: 560, top: 380, height: 860, transform: `scale(${pop(f, 42.6)})`, textAlign: "center" }}>
        <div style={{ ...K, fontSize: 60, color: BLUE }}>給付</div>
        <div style={{ ...K, fontSize: 30, color: SUB }}>生活費の奨学金</div>
        <div style={{ marginTop: 10 }}><Img n="td_living" s={200} /></div>
        {t >= 46.1 ? <div style={{ marginTop: 6, display: "inline-block", background: BLUE, color: "#fff", ...K, fontSize: 32, borderRadius: 14, padding: "8px 16px", transform: `scale(${pop(f, 46.1)})` }}>年収で決まる</div> : null}
        {t >= 46.6 ? <div style={{ marginTop: 18, textAlign: "left" }}>
          {TIERS.map(([l, v, s], i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, opacity: fade(f, 46.6 + i * 0.15) }}>
            <div style={{ width: 120, ...K, fontSize: 24, color: SUB, whiteSpace: "nowrap" }}>{l}</div>
            <div style={{ height: 30, width: 200 * v * grow(f, 46.6 + i * 0.15), background: BLUE, borderRadius: 6 }} />
            <div style={{ ...K, fontSize: 26, color: v ? BLUE : SUB }}>{s}</div>
          </div>)}
          <div style={{ ...B, fontSize: 20, color: SUB }}>※年収が上がるほど少なくなる</div>
        </div> : null}
      </Card> : null}
    </div>
  );
};

// ── 3 2歳差の3人きょうだい（横軸＝年） ──
const Y0 = 3240 + 190, YW = 105; // 1年目〜8年目
const yx = (y: number) => Y0 + (y - 1) * YW; // y年目の4月の位置
type St = [number, number, string, string]; // 開始年, 終了年, ラベル, 色
const ROWS: { name: string; img: string; stages: St[]; cov: [number, number]; amt: string; at: number; covAt: number }[] = [
  { name: "長男", img: "td_son1", stages: [[1, 5, "大学", "#F4EDDC"], [5, 9, "社会人", "#E6E1D6"]], cov: [1, 5], amt: "約306万円", at: 55.4, covAt: 59.0 },
  { name: "次男", img: "td_son2", stages: [[1, 3, "高校", "#EEF3FA"], [3, 7, "大学", "#F4EDDC"], [7, 9, "社会人", "#E6E1D6"]], cov: [3, 6.5], amt: "約271万円", at: 55.4, covAt: 63.1 },
  { name: "三男", img: "td_son3", stages: [[1, 3, "中学", "#F3EEF7"], [3, 5, "高校", "#EEF3FA"], [5, 9, "大学", "#F4EDDC"]], cov: [5, 6.5], amt: "約131万円", at: 55.4, covAt: 77.3 },
];
const Kids: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const RY = (i: number) => 520 + i * 230;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 6000, height: 1920 }}>
      <div style={{ position: "absolute", left: XS[3] + 60, top: 262 }}><Sticky c={INK}>2歳差の3人きょうだい</Sticky></div>
      <div style={{ position: "absolute", left: XS[3] + 70, top: 365, ...B, fontSize: 24, color: SUB, opacity: fade(f, 52.3) }}>浪人なし・卒業してすぐ就職・私立大学（上限）で計算</div>
      {/* 年の目盛り */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((y) => <div key={y} style={{ position: "absolute", left: yx(y), width: YW, top: 450, textAlign: "center", ...K, fontSize: 24, color: SUB, opacity: fade(f, 52.3) }}>{y}年目</div>)}
      {ROWS.map((r, i) => {
        if (t < r.at) return null;
        const covW = (r.cov[1] - r.cov[0]) * YW * grow(f, r.covAt, 18);
        return (
          <div key={i} style={{ opacity: fade(f, r.at) }}>
            <div style={{ position: "absolute", left: XS[3] + 30, top: RY(i) - 10 }}><Img n={r.img} s={120} /></div>
            <div style={{ position: "absolute", left: XS[3] + 40, top: RY(i) + 112, width: 120, textAlign: "center", ...K, fontSize: 28, color: INK }}>{r.name}</div>
            {r.stages.map(([a, b, l, c], j) => <div key={j} style={{ position: "absolute", left: yx(a), top: RY(i) + 10, width: (Math.min(b, 9) - a) * YW - 4, height: 70, background: c, border: `3px solid ${GRAY}`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: SUB }}>{l}</div>)}
            {t >= r.covAt ? <div style={{ position: "absolute", left: yx(r.cov[0]), top: RY(i) + 90, width: covW, height: 50, background: GRN, borderRadius: 10, border: `3px solid ${INK}`, ...K, fontSize: 22, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", overflow: "hidden" }}>対象</div> : null}
            {t >= 81.2 + i * 0.5 ? <div style={{ position: "absolute", left: Math.min(yx(r.cov[1]) + 10, XS[3] + 860), top: RY(i) + 145, transform: `scale(${pop(f, 81.2 + i * 0.5)})`, transformOrigin: "0 50%" }}><span style={{ background: "#fff", border: `4px solid ${GRN}`, borderRadius: 12, padding: "2px 12px", ...K, fontSize: 30, color: GRN, whiteSpace: "nowrap" }}>{r.amt}</span></div> : null}
          </div>
        );
      })}
      {/* 長男が社会人になる線と、判定の矢印 */}
      {t >= 67.1 ? <div style={{ position: "absolute", left: yx(5) - 2, top: 490, width: 4, height: 700, background: `repeating-linear-gradient(${RED} 0 12px, transparent 12px 22px)`, opacity: fade(f, 67.1) }}><div style={{ position: "absolute", left: -110, top: -36, width: 224, textAlign: "center", ...K, fontSize: 22, color: RED, background: "#fff", borderRadius: 8 }}>長男が就職</div></div> : null}
      {t >= 70.7 ? <div style={{ position: "absolute", left: yx(3.6), top: RY(0) - 6, width: YW * 1.6, height: 104, border: `6px solid ${RED}`, borderRadius: 999, transform: `scale(${pop(f, 70.7)})` }} /> : null}
      {t >= 70.7 && t < 85.9 ? <div style={{ position: "absolute", left: XS[3] + 60, top: 1200, opacity: fade(f, 70.7) }}><Card c={RED} style={{ padding: "8px 18px" }}><span style={{ ...K, fontSize: 34, color: INK }}>判定は<span style={{ color: RED }}>1〜2年前</span>の扶養 → 長男はまだ学生</span></Card></div> : null}
      {t >= 85.9 ? <div style={{ position: "absolute", left: XS[3], width: 1080, top: 1180, zIndex: 3, textAlign: "center", transform: `scale(${interpolate(f - F(85.9), [0, 3, 7], [2, 0.9, 1], clamp)})` }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 60, padding: "6px 36px", borderRadius: 20, boxShadow: `6px 8px 0 ${INK}` }}>3人で 約700万円</span></div> : null}
    </div>
  );
};

// ── 4 注意：年の差が大きいと ──
const Caution: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  return (
    <div style={{ position: "absolute", left: XS[4], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={RED}>年の差が大きいと</Sticky></div>
      {t >= 88.2 ? <Card c={RED} w={960} style={{ position: "absolute", left: 60, top: 400, opacity: fade(f, 88.2) }}>
        <div style={{ ...K, fontSize: 34, color: INK }}>例：3歳差</div>
        <div style={{ ...K, fontSize: 30, color: INK, marginTop: 12, lineHeight: 1.6 }}>三男が大学に入るとき、長男は<span style={{ color: RED }}>社会人3年目</span><br />すでに扶養から外れて2年以上</div>
        {t >= 92.9 ? <div style={{ marginTop: 12, display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 38, borderRadius: 14, padding: "6px 20px", transform: `scale(${pop(f, 92.9)})` }}>三男は対象外</div> : null}
      </Card> : null}
      {t >= 95.3 ? <div style={{ position: "absolute", left: 60, top: 800, width: 960 }}>
        {["子どもの年齢差", "いつまで3人を扶養しているか"].map((l, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22, background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "18px 24px", boxShadow: `5px 7px 0 ${INK}`, ...K, fontSize: 44, color: INK, transform: `scale(${pop(f, 95.3 + i * 0.6)})` }}><span style={{ color: GRN, fontSize: 52 }}>✓</span>{l}</div>)}
        <div style={{ textAlign: "center", ...K, fontSize: 40, color: INK, marginTop: 10, opacity: fade(f, 99.2) }}>一度、確認しておく</div>
      </div> : null}
    </div>
  );
};

const SUBS: [number, string][] = [
  [0.3, "子どもの大学費用"], [1.7, "そのまま払うと"], [3.0, "!大損します!"], [4.0, "これ知らないだけで"], [5.6, "!数百万円以上!変わる可能性があるので解説します"],
  [9.1, "それが、2025年度から広がった"], [11.0, "*多子世帯の大学無償化*"], [13.3, "正式には、高等教育の修学支援新制度"], [16.2, "2024年度は、子ども3人以上で年収制限があったんだけど"], [20.7, "2025年度からは*年収に関係なく*対象に"],
  [25.0, "ただ、ここで分けて考えたいのが"], [27.5, "支援には*減免*と*給付*の2つがあること"], [31.0, "減免は、授業料と入学金が安くなる支援"], [33.9, "3人以上扶養していれば、*年収に関係なく*受けられます"], [38.6, "私立なら、授業料は年70万円、入学金は26万円まで"],
  [42.6, "2つ目の給付は、生活費としてもらえる奨学金"], [46.1, "こちらは今までどおり、!年収!で金額が決まります"],
  [49.7, "じゃあ、実際にいくら安くなるのか"], [52.3, "2歳差の3人きょうだいで計算してみます"], [55.4, "長男が大学に入るとき、次男は高1、三男は中2"], [59.0, "長男は4年間まるごと対象"], [63.1, "次男が入るときも、長男はまだ大学生なので対象"],
  [67.1, "三男が入るとき、長男はもう!社会人1年目!"], [70.7, "それでも、判定は*1〜2年前の扶養*で見るので"], [74.1, "長男が学生だったころの3人で数えられて"], [77.3, "*三男も対象*になることがあります"],
  [79.8, "私立で計算すると"], [81.2, "長男 約306万円　次男 約271万円　三男 約131万円"], [85.9, "3人で、*約700万円*です"],
  [87.9, "ただ、きょうだいの年の差が大きいと"], [90.7, "上の子が扶養から外れていて"], [92.9, "!対象にならない!こともあるので"], [95.3, "子どもの年齢差と、いつまで3人を扶養しているかは"], [99.2, "一度確認しておいてください"],
];
const END = 101.4;
export const TASHI_FRAMES = F(END + 0.5);
export const TashiReel: React.FC = () => {
  const f = useCurrentFrame();
  const L = camX(f);
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
        <div style={{ position: "absolute", left: -200, top: 0, width: 6000, height: 1920, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
        <Talk /><Seido /><Split /><Kids /><Caution />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", ...B, fontSize: 20, color: SUB, opacity: tt(f) > 9 ? 1 : 0 }}>※出典：文部科学省・日本学生支援機構。成績・資産などの条件あり</div>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.8)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
