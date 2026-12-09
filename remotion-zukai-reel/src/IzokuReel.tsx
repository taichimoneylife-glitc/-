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
//  遺族年金2028改正「得する人・損する人」v2（作り直し・声なし試作。秒数は台本の文字数からの見込み）
//  台本：assets/script_izoku_2028.md ／ 設計：assets/izoku_2028_blueprint.md
//  1枚の大きな紙をカメラが旅する（参考⑥）＋いつもの図解。色：得＝緑／損＝赤／空白＝赤い点線
//  見せ場：①「0円」に×→緑の帯 ②「一生」をハサミで切る ③空白にカメラが寄る
//         ④前半は今と2028の比較、後半は2028＋保険に組みかえ ⑤足りない分を収入保障が埋める
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, KISO = "#5FA8E0", KOSEI = "#F2A35E", ADD = "#F2C14E", GRAY = "#B9B3A6", INS = "#7FB8A0";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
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
const Bar: React.FC<{ w: number; h?: number; c: string; children?: React.ReactNode; dashed?: boolean; hatch?: boolean; o?: number; fs?: number }> = ({ w, h = 64, c, children, dashed, hatch, o = 1, fs = 28 }) => (
  <div style={{ width: Math.max(0, w), height: h, borderRadius: 12, background: dashed ? "rgba(255,255,255,0.6)" : hatch ? `repeating-linear-gradient(45deg, ${c} 0 10px, rgba(255,255,255,0.75) 10px 20px)` : c, border: dashed ? `5px dashed ${c}` : `4px solid ${INK}`, boxSizing: "border-box", opacity: o, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: dashed ? c : hatch ? INK : "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>{children}</div>
);
const Pill: React.FC<{ c: string; fs?: number; children: React.ReactNode; solid?: boolean }> = ({ c, fs = 44, children, solid = true }) => (
  <span style={{ display: "inline-block", background: solid ? c : "#fff", color: solid ? "#fff" : c, border: solid ? "none" : `6px solid ${c}`, ...K, fontSize: fs, padding: "8px 30px", borderRadius: 18, boxShadow: `5px 7px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</span>
);
// 人物：出ている間ずっと呼吸、喜ぶ時は跳ねる
const Person: React.FC<{ n: string; s: number; at: number; hopAt?: number; k?: number }> = ({ n, s, at, hopAt, k = 0 }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f - F(at), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const hop = hopAt !== undefined && f >= F(hopAt) ? -Math.abs(Math.sin((f - F(hopAt)) / 4)) * 22 * Math.max(0, 1 - (f - F(hopAt)) / 30) : 0;
  return <div style={{ transform: `translateY(${(1 - inP) * 70 + hop + Math.sin(f / 10 + k) * 4}px) scale(${inP * (1 + Math.sin(f / 14 + k) * 0.012)})`, transformOrigin: "50% 100%", opacity: Math.min(1, inP * 1.5) }}><Img n={n} s={s} /></div>;
};

// ── 世界の座標：会話＝0／得する人＝1080／損する人＝2160／時間の線＝3240／締め＝4320 ──
const XA = 1080, XA2 = 2160, XB = 3240, XC = 4320, XE = 5400;
// カメラ（画面左上に来る世界の点 L,T と倍率 s）。空白にだけ寄る
const ZL = XC + 300, ZT = 95, ZS = 1.28;
const CAM: [number, number, number, number][] = [
  [0, 0, 0, 1], [19.6, 0, 0, 1], [20.2, XA, 0, 1], [31.6, XA, 0, 1], [32.2, XA2, 0, 1], [40.2, XA2, 0, 1], [40.8, XB, 0, 1], [50.0, XB, 0, 1], [50.6, XC, 0, 1],
  [56.9, XC, 0, 1], [57.7, ZL, ZT, ZS], [61.0, ZL, ZT, ZS], [61.8, XC, 0, 1],
  [85.3, XC, 0, 1], [86.1, ZL, ZT, ZS], [92.3, ZL, ZT, ZS], [93.0, XC, 0, 1],
  [102.6, XC, 0, 1], [103.3, XE, 0, 1],
];
const camAt = (f: number) => {
  const t = tt(f);
  let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return { L: a[1] + (b[1] - a[1]) * k, T: a[2] + (b[2] - a[2]) * k, s: a[3] + (b[3] - a[3]) * k };
};

// ── 0 実写の場面（試作では灰色の枠）＋上にのせる図 ──
const Talk: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cards = [["すでに受け取っている人", 8.0], ["60歳を過ぎてから死別した人", 10.7], ["2029年3月に40歳以上の女性", 13.7]] as const;
  const head = t < 8.0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, height: 1040, borderRadius: 30, background: "repeating-linear-gradient(135deg,#E9E4D6 0 30px,#E2DCCB 30px 60px)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 30, boxSizing: "border-box", ...B, fontSize: 30, color: SUB }}>（実写：たいちさん）</div>
      {head ? <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", ...K, fontSize: 84, lineHeight: 1.25, color: INK, textShadow: "0 5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff, 0 -5px 0 #fff", opacity: fadeOut(f, 7.7) }}>
        <div style={{ opacity: fadeIn(f, 0.2), transform: `scale(${pop(f, 0.2)})` }}>2028年4月から</div>
        <div style={{ opacity: fadeIn(f, 1.8) }}>遺族年金が</div>
        <div style={{ opacity: fadeIn(f, 2.6), color: RED, transform: `scale(${slam(f, 2.6)})` }}>大きく変わります</div>
      </div> : null}
      {head && t >= 4.1 ? <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 70, opacity: fadeOut(f, 7.7) }}>
        <div style={{ transform: `scale(${pop(f, 4.6)}) rotate(-4deg)` }}><Sticky c={GRN} size={64}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, 5.4)}) rotate(3deg)` }}><Sticky c={RED} size={64}>損する人</Sticky></div>
      </div> : null}
      {t >= 8.0 ? <div style={{ position: "absolute", left: 100, top: 360, width: 880 }}>
        <div style={{ ...K, fontSize: 48, color: INK, marginBottom: 24, ...rise(f, 8.0) }}>関係ない人</div>
        {cards.map(([l, at], i) => t >= at ? <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26, background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "20px 26px", boxShadow: `5px 7px 0 ${INK}`, ...K, fontSize: 44, color: INK, whiteSpace: "nowrap", transform: `translateY(${interpolate(f - F(at), [0, 8], [-90, 0], { ...clamp, easing: OUTE })}px)`, opacity: fadeIn(f, at) }}><span style={{ display: "inline-flex", width: 60, height: 60, borderRadius: 12, border: `5px solid ${GRN}`, alignItems: "center", justifyContent: "center", color: GRN, fontSize: 46 }}>{t >= at + 0.5 ? "✓" : ""}</span>{l}</div> : null)}
        {t >= 16.9 ? <div style={{ marginTop: 30, textAlign: "center", transform: `scale(${slam(f, 16.9)}) rotate(-5deg)` }}><span style={{ display: "inline-block", border: `9px solid ${GRN}`, borderRadius: 18, padding: "6px 40px", ...K, fontSize: 76, color: GRN, background: "rgba(242,250,245,0.95)" }}>今のまま</span></div> : null}
      </div> : null}
    </div>
  );
};

// ── 1 得する人（①と②を1画面ずつ） ──
const Gain: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const after = grow(f, 28.6, 16);
  const g2 = grow(f, 37.9, 14);
  const dim = t >= 28.6 ? 1 - after * 0.55 : 1;
  return (
    <>
      <div style={{ position: "absolute", left: XA, top: 0, width: 1080, height: 1920 }}>
        <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={GRN}>得する人 ①</Sticky></div>
        {t >= 21.4 ? <div style={{ position: "absolute", left: 40, top: 380 }}><Person n="iz_widower" s={420} at={21.4} hopAt={t >= 28.6 ? 28.6 : undefined} /></div> : null}
        {t >= 21.4 ? <div style={{ position: "absolute", left: 500, top: 470, ...rise(f, 21.6) }}>
          <div style={{ ...K, fontSize: 92, color: INK, lineHeight: 1 }}>男性</div>
          <div style={{ ...K, fontSize: 40, color: SUB, marginTop: 16 }}>妻を亡くした夫</div>
        </div> : null}
        {t >= 22.7 ? <div style={{ position: "absolute", left: 60, top: 840, ...K, fontSize: 36, color: SUB, opacity: fadeIn(f, 22.7) }}>今まで：<span style={{ color: INK }}>55歳未満</span>だと</div> : null}
        {t >= 25.3 ? <div style={{ position: "absolute", left: 60, top: 892, opacity: dim, ...rise(f, 25.3) }}><Bar w={960} h={110} c={GRAY} dashed fs={46}>0円（もらえない）</Bar></div> : null}
        {t >= 26.2 ? <div style={{ position: "absolute", left: 470, top: 856, ...K, fontSize: 170, lineHeight: 1, color: RED, transform: `scale(${slam(f, 26.2)})`, opacity: dim }}>×</div> : null}
        {t >= 28.6 ? <>
          <div style={{ position: "absolute", left: 60, top: 1030, ...K, fontSize: 36, color: GRN, opacity: after }}>2028年から ▼</div>
          <div style={{ position: "absolute", left: 60, top: 1080 }}><Bar w={960 * after} h={120} c={GRN} fs={52}>年齢に関係なく もらえる</Bar></div>
        </> : null}
      </div>
      <div style={{ position: "absolute", left: XA2, top: 0, width: 1080, height: 1920 }}>
        <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={GRN}>得する人 ②</Sticky></div>
        {t >= 32.1 ? <div style={{ position: "absolute", left: 60, top: 380 }}><Person n="g1_woman_young" s={420} at={32.2} hopAt={t >= 37.9 ? 37.9 : undefined} k={1} /></div> : null}
        {t >= 32.1 ? <div style={{ position: "absolute", left: 500, top: 450, ...rise(f, 32.3) }}>
          <div style={{ ...K, fontSize: 92, color: INK, lineHeight: 1 }}>20代</div>
          <div style={{ ...K, fontSize: 40, color: SUB, marginTop: 16 }}>子どもがいない妻</div>
        </div> : null}
        {t >= 35.3 ? <div style={{ position: "absolute", left: 60, top: 840, ...K, fontSize: 36, color: SUB, opacity: fadeIn(f, 35.3) }}>今も：<span style={{ color: INK }}>5年</span>で終わる</div> : null}
        <div style={{ position: "absolute", left: 60, top: 892, width: 960, height: 170, display: "flex", alignItems: "flex-end", gap: 15 }}>
          {[1, 2, 3, 4, 5].map((y) => <div key={y} style={{ width: 180, height: 110 + 60 * g2, borderRadius: 14, background: t >= 37.9 ? GRN : KOSEI, border: `5px solid ${INK}`, boxSizing: "border-box", ...K, fontSize: 44, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t >= 35.5 ? pop(f, 35.5 + y * 0.15) : 0})`, transformOrigin: "50% 100%" }}>{y}年</div>)}
        </div>
        {t >= 37.9 ? <div style={{ position: "absolute", left: 60, top: 1086, ...K, fontSize: 44, color: GRN, opacity: g2 }}>2028年から ▲ 金額が約1.3倍</div> : null}
        {t >= 38.4 ? <div style={{ position: "absolute", left: 820, top: 760, transform: `scale(${slam(f, 38.4)}) rotate(8deg)` }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 64, padding: "6px 22px", borderRadius: 18, boxShadow: `5px 7px 0 ${INK}` }}>×1.3</span></div> : null}
        {t >= 38.9 ? <div style={{ position: "absolute", left: 60, right: 60, top: 1180, textAlign: "center", ...K, fontSize: 28, color: SUB, opacity: fadeIn(f, 38.9) }}>※遺族年金の年収850万円の制限もなくなります</div> : null}
      </div>
    </>
  );
};

// ── 2 損する人（子どもなし）：一生をハサミで切る ──
const Loss: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cut = t >= 47.8;
  const k = f - F(47.8);
  const W5 = 250, WL = 700;
  const sc = interpolate(f, [F(47.0), F(47.8)], [0, 1], ease); // ハサミが下りる
  return (
    <div style={{ position: "absolute", left: XB, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={RED}>損する人</Sticky></div>
      {t >= 42.0 ? <div style={{ position: "absolute", left: 50, top: 380, width: 980, height: 360, background: "#fff", border: `6px solid ${RED}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, ...rise(f, 42.0) }}>
        <div style={{ position: "absolute", left: 30, top: 34 }}><Person n="iz_wife_30s_worry" s={300} at={42.2} /></div>
        <div style={{ position: "absolute", left: 360, top: 66, ...K, fontSize: 46, lineHeight: 1.5, color: INK }}>2029年3月の時点で<br /><span style={{ color: RED, opacity: fadeIn(f, 42.6) }}>40歳未満</span><span style={{ opacity: fadeIn(f, 44.4) }}>・</span><span style={{ color: RED, opacity: fadeIn(f, 44.4) }}>子どもがいない</span><br /><span style={{ opacity: fadeIn(f, 44.4) }}>女性</span></div>
      </div> : null}
      {t >= 46.4 ? <div style={{ position: "absolute", left: 50, top: 800, width: 980 }}>
        <div style={{ ...K, fontSize: 34, color: SUB, marginBottom: 12, ...rise(f, 46.4) }}>今まで：遺族厚生年金は<span style={{ color: INK }}>一生</span></div>
        <div style={{ position: "relative", height: 110 }}>
          <div style={{ position: "absolute", left: 0, top: 0 }}><Bar w={W5 * grow(f, 46.4, 8)} h={110} c={KOSEI} fs={40}>5年</Bar></div>
          <div style={{ position: "absolute", left: W5 + 4, top: cut ? k * k * 0.9 : 0, transform: `rotate(${cut ? k * 1.1 : 0}deg)`, transformOrigin: "0 0", opacity: cut ? Math.max(0, 1 - k / 26) : 1 }}><Bar w={WL * grow(f, 46.6, 16)} h={110} c={KOSEI} fs={40}>一生　→→</Bar></div>
          {cut ? <div style={{ position: "absolute", left: W5 + 4, top: 0, opacity: interpolate(k, [10, 20], [0, 1], clamp) }}><Bar w={WL} h={110} c={RED} dashed fs={40}>なくなる</Bar></div> : null}
          {t >= 47.0 ? <svg width={40} height={170} style={{ position: "absolute", left: W5 - 18, top: -30, overflow: "visible" }}><line x1={20} y1={0} x2={20} y2={170 * sc} stroke={RED} strokeWidth={7} strokeDasharray="14 10" /></svg> : null}
          {t >= 47.0 && t < 49.0 ? <div style={{ position: "absolute", left: W5 - 50, top: -90 + 150 * sc, ...K, fontSize: 90, lineHeight: 1, color: INK, transform: `rotate(${90 + Math.sin(f / 2) * 14}deg)`, opacity: fadeOut(f, 48.6) }}>✂</div> : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: W5 + WL, ...K, fontSize: 26, color: SUB, marginTop: 8, opacity: fadeIn(f, 46.6) }}><span>夫が亡くなった時</span><span style={{ marginLeft: -120 }}>5年後</span><span>ずっと</span></div>
        {cut ? <div style={{ marginTop: 30, textAlign: "center", transform: `scale(${slam(f, 48.1)})` }}><Pill c={RED} fs={56}>2028年から 原則5年</Pill></div> : null}
      </div> : null}
      {t >= 49.0 ? <div style={{ position: "absolute", left: 60, right: 60, top: 1200, textAlign: "center", ...K, fontSize: 26, color: SUB, opacity: fadeIn(f, 49.0) }}>※5年で終わる人は、65歳からの自分の年金が増える仕組み（死亡分割）あり</div> : null}
    </div>
  );
};

// ── 3 時間の線（子育て中の家庭）：前半＝今と2028の比較／後半＝2028＋保険 ──
const A0 = 37, A1 = 65, PX = 30, OX = XC + 200; // 妻の年齢 37〜65
const ax = (age: number) => OX + (age - A0) * PX;
let RH = 62, RG = 75;
const RowLabel: React.FC<{ y: number; o?: number; children: React.ReactNode }> = ({ y, o = 1, children }) => <div style={{ position: "absolute", left: XC + 14, top: y + RH / 2 - 20, width: 172, textAlign: "right", ...K, fontSize: 28, color: SUB, whiteSpace: "nowrap", opacity: o }}>{children}</div>;
const Seg: React.FC<{ a: number; b: number; y: number; c: string; at: number; label?: string; dashed?: boolean; hatch?: boolean; o?: number; h?: number; until?: number; sy?: number }> = ({ a, b, y, c, at, label, dashed, hatch, o = 1, h = RH, until = 999, sy = 1 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until) return null;
  const w = (ax(b) - ax(a)) * grow(f, at, 16);
  return <div style={{ position: "absolute", left: ax(a), top: y, transform: `scaleY(${sy})`, transformOrigin: "50% 100%" }}><Bar w={w} h={h} c={c} dashed={dashed} hatch={hatch} o={o} fs={26}>{label}</Bar></div>;
};
const KIDS: [number, string, string, number][] = [[37, "nb_kid_toddler", "3歳", 50.6], [52, "bk_kid_hs", "高校卒業", 53.4], [56, "iz_kid_suit", "社会人", 73.4]];
const Timeline: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 50.0 || t > 104) return null;
  const ph = interpolate(f, [F(71.8), F(72.8)], [0, 1], ease); // 後半へ組みかえ
  RG = 75 + 20 * ph; RH = 62 + 12 * ph;
  const UP = 515, LO = 805 - 290 * ph;
  const upO = fadeIn(f, 53.4) * (1 - ph);
  const addS = interpolate(f, [F(64.0), F(67.0)], [1, 0.45], ease); // 上乗せが少しずつ縮む
  const gapOn = t >= 58.9;
  const AXY = 1050;
  const zoomK = (camAt(f).s - 1) / (ZS - 1); // 寄っている間は子どもの列を隠す
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 7200, height: 1920 }}>
      <div style={{ position: "absolute", left: XC + 60, top: 262 }}><Sticky c={RED}>子育て中の家庭</Sticky></div>
      {t < 72.4 ? <div style={{ position: "absolute", left: XC + 470, top: 266, width: 560, ...K, fontSize: 26, lineHeight: 1.45, color: SUB, opacity: fadeIn(f, 50.4) * fadeOut(f, 71.8) }}>例：妻37歳・子ども3歳で夫が亡くなった<br />夫の月収 約40万円（金額は額面・概算）</div> : null}
      {t >= 71.8 && t < 80.2 ? <div style={{ position: "absolute", left: XC + 520, top: 262, transform: `scale(${slam(f, 71.8)}) rotate(2deg)`, opacity: fadeOut(f, 79.9) }}><Pill c={RED} fs={48}>ここが一番の注意点</Pill></div> : null}
      {/* 区切り線 */}
      {[[52, "高校卒業", 53.4], [57, "5年", 56.7], [65, "65歳", 56.7]].map(([a, l, at], i) => t >= (at as number) ? <div key={i} style={{ position: "absolute", left: ax(a as number) - 2, top: 470, width: 4, height: AXY - 470, background: `repeating-linear-gradient(${INK} 0 12px, transparent 12px 22px)`, opacity: fadeIn(f, at as number) }}><div style={{ position: "absolute", left: -66, top: -36, width: 132, textAlign: "center", ...K, fontSize: 24, color: "#fff", background: a === 57 ? RED : INK, borderRadius: 8, transform: `scale(${pop(f, at as number)})` }}>{l}</div></div> : null)}
      {/* 空白（57〜65歳）の赤い面 */}
      {gapOn ? <div style={{ position: "absolute", left: ax(57) + 3, top: LO - 14, width: ax(65) - ax(57) - 6, height: RG * 3 + 10, background: "repeating-linear-gradient(-45deg, rgba(232,80,60,0.13) 0 16px, rgba(232,80,60,0.04) 16px 32px)", borderRadius: 14, opacity: fadeIn(f, 58.9) }} /> : null}
      {/* 今の制度 */}
      <div style={{ position: "absolute", left: XC + 20, top: UP - 52, ...K, fontSize: 32, color: SUB, opacity: upO }}>今の制度</div>
      <RowLabel y={UP} o={upO}>遺族基礎</RowLabel><RowLabel y={UP + RG} o={upO}>遺族厚生</RowLabel><RowLabel y={UP + RG * 2} o={upO}>上乗せ</RowLabel>
      <div style={{ opacity: 1 - ph }}>
        <Seg a={37} b={52} y={UP} c={KISO} at={53.4} label="子どもが高校卒業まで" />
        <Seg a={37} b={65} y={UP + RG} c={KOSEI} at={53.6} label="年約49万円 → 一生" />
        <Seg a={52} b={65} y={UP + RG * 2} c={ADD} at={61.4} label="年約64万円（65歳まで）" />
      </div>
      {/* 2028年から */}
      <div style={{ position: "absolute", left: XC + 20, top: LO - 52, ...K, fontSize: 32, color: RED, opacity: fadeIn(f, 53.4) }}>2028年から</div>
      <RowLabel y={LO} o={fadeIn(f, 53.4)}>遺族基礎</RowLabel><RowLabel y={LO + RG} o={fadeIn(f, 53.4)}>遺族厚生</RowLabel><RowLabel y={LO + RG * 2} o={fadeIn(f, 53.4)}>上乗せ</RowLabel>
      <Seg a={37} b={52} y={LO} c={KISO} at={53.4} label="同じ" />
      <Seg a={37} b={52} y={LO + RG} c={KOSEI} at={53.6} label="同じ" />
      <Seg a={52} b={57} y={LO + RG} c="#E07B2E" at={56.7} label="5年 約64万" />
      <Seg a={57} b={65} y={LO + RG} c={RED} at={58.2} label="空白" dashed />
      <Seg a={52} b={65} y={LO + RG * 2} c={ADD} at={61.8} label="少しずつ縮小 ↓" hatch o={addS} />
      {gapOn && t < 61.8 ? <div style={{ position: "absolute", left: ax(61) - 120, top: LO + RG - 92, width: 240, textAlign: "center", transform: `scale(${slam(f, 58.9)}) rotate(-6deg)` }}><span style={{ display: "inline-block", border: `8px solid ${RED}`, borderRadius: 16, padding: "0 22px", ...K, fontSize: 60, color: RED, background: "rgba(255,246,242,0.95)" }}>空白</span></div> : null}
      {t >= 67.4 ? <div style={{ position: "absolute", left: ax(65) - 600, width: 600, textAlign: "right", top: LO - 46, ...K, fontSize: 24, color: GRN, whiteSpace: "nowrap", opacity: fadeIn(f, 67.4) * (1 - ph) }}>※収入が少なければ5年後も続く仕組みあり</div> : null}
      {/* 後半：保険・収入 */}
      {t >= 73.0 ? <>
        <div style={{ position: "absolute", left: XC + 20, top: LO + RG * 3 + 8, ...K, fontSize: 32, color: GRN, opacity: fadeIn(f, 73.0) }}>保険・収入</div>
        <RowLabel y={LO + RG * 3 + 58} o={fadeIn(f, 73.4)}>収入保障</RowLabel>
        <RowLabel y={LO + RG * 4 + 58} o={fadeIn(f, 92.8)}>働く収入</RowLabel>
      </> : null}
      <Seg a={37} b={56} y={LO + RG * 3 + 58} c={INS} at={73.4} label="下の子が社会人まで" until={99.2} />
      {t >= 79.9 && t < 85.1 ? <Ripple at={79.9} x={ax(56)} y={LO + RG * 3 + 90} c={RED} /> : null}
      {t >= 96.3 && t < 99.4 ? <div style={{ position: "absolute", left: ax(56), top: LO + RG * 3 + 58, transform: `scale(${pop(f, 96.3)})`, transformOrigin: "0 50%" }}><Bar w={ax(65) - ax(56)} h={RH} c={RED} dashed fs={26}>足りない分</Bar></div> : null}
      <Seg a={37} b={65} y={LO + RG * 3 + 58} c={GRN} at={99.2} label="収入保障保険 65歳まで" />
      <Seg a={57} b={65} y={LO + RG * 4 + 58} c="#8CC9A6" at={92.8} label="働く" />
      {t >= 79.9 && t < 85.1 ? <div style={{ position: "absolute", left: XC + 470, top: 250, width: 580, background: "#fff", border: `5px solid ${RED}`, borderRadius: 18, padding: "8px 18px", boxShadow: `4px 6px 0 ${INK}`, ...K, fontSize: 34, lineHeight: 1.3, color: INK, ...rise(f, 79.9) }}>保険が切れるころ<br />遺族厚生年金も<span style={{ color: RED }}>5年で区切り</span></div> : null}
      {/* 年齢の目盛り */}
      <div style={{ position: "absolute", left: ax(37), top: AXY, width: ax(65) - ax(37) + 20, height: 6, background: INK, borderRadius: 3, transformOrigin: "0 0", transform: `scaleX(${grow(f, 50.4, 20)})` }} />
      {[37, 42, 47, 52, 57, 62, 65].map((a) => <div key={a} style={{ position: "absolute", left: ax(a) - 50, width: 100, top: AXY + 12, textAlign: "center", ...K, fontSize: 30, color: INK, opacity: fadeIn(f, 50.6) }}>{a}歳</div>)}
      <div style={{ position: "absolute", left: XC + 20, top: AXY + 16, ...K, fontSize: 26, color: SUB, opacity: fadeIn(f, 50.6) }}>妻の年齢</div>
      {/* 子どもの成長（目盛りの下） */}
      {KIDS.map(([a, n, l, at], i) => t >= at ? <div key={i} style={{ opacity: 1 - zoomK, position: "absolute", left: ax(a) - 70 + (i === 2 ? 50 : i === 1 ? -25 : 0), top: AXY + 54, width: 140, textAlign: "center" }}>
        <Person n={n} s={124} at={at} k={i} />
        <div style={{ ...K, fontSize: 24, color: INK, marginTop: -4, whiteSpace: "nowrap", opacity: fadeIn(f, at) }}>{l}</div>
      </div> : null)}
    </div>
  );
};

// ── 後半：画面の上にのせる妻と札（画面の座標） ──
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 88.6 || t > 103) return null;
  const st: [number, number, string, string, string][] = [[88.6, 92.8, "iz_wife_50s_worry", "国からの保障が\nない期間", RED], [92.8, 99.2, "iz_wife_work", "働いて生活\nできるならOK", GRN], [99.2, 103, "iz_wife_50s_relief", "足りない分を\n収入保障保険で", GRN]];
  const cur = st.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const [a, , n, txt, c] = cur;
  return (
    <div style={{ position: "absolute", left: 470, top: 236, width: 560, height: 230, opacity: fadeOut(f, 102.6) }}>
      <div style={{ position: "absolute", right: 0, top: 0, transform: `scale(${interpolate(f - F(a), [0, 3, 7], [1.12, 0.96, 1], clamp)})` }}><Person n={n} s={220} at={a} hopAt={a === 99.2 ? 99.4 : undefined} /></div>
      <div style={{ position: "absolute", left: 0, top: 40, width: 320, background: "#fff", border: `5px solid ${c}`, borderRadius: 20, padding: "10px 16px", boxShadow: `4px 6px 0 ${INK}`, ...K, fontSize: 32, lineHeight: 1.3, color: c, whiteSpace: "pre", transform: `scale(${pop(f, a + 0.1)})`, transformOrigin: "100% 50%" }}>{txt}</div>
    </div>
  );
};

// ── 4 締め ──
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  return (
    <div style={{ position: "absolute", left: XE, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", justifyContent: "center", gap: 50 }}>
        <div style={{ transform: `scale(${pop(f, 103.6)})` }}><Sticky c={GRN} size={54}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, 104.2)})` }}><Sticky c={RED} size={54}>損する人</Sticky></div>
      </div>
      {t >= 107.2 && t < 111.8 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", transform: `scale(${slam(f, 107.2)})` }}><Pill c={INK} fs={50}>自分がどちらか <span style={{ color: "#FFD36B" }}>まず確認</span></Pill></div> : null}
      {t >= 111.8 ? <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", transform: `scale(${pop(f, 111.8)})` }}><span style={{ ...K, fontSize: 46, color: INK, borderBottom: `8px solid ${ADD}`, paddingBottom: 4 }}>そのうえで 保険も</span></div> : null}
      {t >= 103.4 && t < 113.3 ? <div style={{ position: "absolute", left: 50, top: 420, width: 980, display: "flex", gap: 30, opacity: fadeOut(f, 112.9) }}>
        {([[GRN, "得する人", [["iz_widower", "妻を亡くした夫"], ["g1_woman_young", "20代・子どもなしの妻"]]], [RED, "損する人", [["iz_wife_30s_worry", "40歳未満・子どもなしの女性"], ["iz_wife_50s_worry", "子育て中の家庭（空白）"]]]] as [string, string, [string, string][]][]).map(([c, h, items], i) => (
          <div key={i} style={{ width: 475, background: "#fff", border: `6px solid ${c}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, padding: "18px 18px 10px", boxSizing: "border-box", ...rise(f, 103.6 + i * 0.6) }}>
            <div style={{ ...K, fontSize: 44, color: c, textAlign: "center", marginBottom: 8 }}>{h}</div>
            {items.map(([n, l], j) => <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, height: 230, borderTop: j ? "3px dashed #E3DCCB" : "none" }}>
              <Person n={n} s={170} at={104.0 + i * 0.6 + j * 0.3} k={i + j} />
              <div style={{ ...K, fontSize: 32, color: INK, lineHeight: 1.3 }}>{l}</div>
            </div>)}
          </div>))}
      </div> : null}
      <div style={{ position: "absolute", left: 50, top: 490, width: 980, display: "flex", gap: 30 }}>
        {[["残された家族の保障", "子どもが社会人まで", "iz_mom_kid", 113.3, KISO], ["配偶者だけの生活の保障", "その先 65歳まで", "iz_umbrella_wife", 116.7, GRN]].map(([a, b, img, at, c], i) => t >= (at as number) ? (
          <div key={i} style={{ width: 475, height: 700, background: "#fff", border: `7px solid ${c}`, borderRadius: 28, boxShadow: `6px 8px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 26, boxSizing: "border-box", transform: `scale(${pop(f, at as number)})` }}>
            <Person n={img as string} s={400} at={at as number} k={i} />
            <div style={{ ...K, fontSize: 40, color: INK, marginTop: 14, textAlign: "center", whiteSpace: "nowrap" }}>{a}</div>
            <div style={{ ...K, fontSize: 34, color: c as string, marginTop: 6 }}>{b}</div>
          </div>) : null)}
      </div>
      {t >= 116.7 ? <div style={{ position: "absolute", left: 540 - 34, top: 810, width: 68, height: 68, borderRadius: 999, background: INK, color: "#fff", ...K, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, 117.0)})` }}>→</div> : null}
      {t >= 119.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1222, textAlign: "center", transform: `scale(${slam(f, 119.6)})` }}><Pill c={INK} fs={46}>この2つに<span style={{ color: "#FFD36B" }}>分けて</span>考える</Pill></div> : null}
    </div>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { L, T, s } = camAt(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${s}) translate(${-L}px, ${-T}px)` }}>
      <div style={{ position: "absolute", left: -200, top: -800, width: 7200, height: 3600, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <Talk /><Gain /><Loss /><Timeline /><End />
    </div>
  );
};

const SUBS: [number, string][] = [
  [0.2, "2028年4月から"], [1.8, "遺族年金が!大きく変わります!"], [4.1, "得する人と損する人がいるので"], [6.5, "分けて解説します"],
  [8.0, "すでに遺族年金を受け取っている人"], [10.7, "60歳を過ぎてから配偶者を亡くした人"], [13.7, "2029年3月の時点で40歳以上の女性"], [16.9, "この方たちは、*今のまま*で関係ありません"],
  [20.0, "まず、*得する人*"], [21.4, "1つ目は、男性"], [22.7, "今までは、奥さんを亡くしても"], [25.3, "55歳未満だと遺族年金は!もらえません!でした"], [28.5, "これが、*年齢に関係なく*もらえるようになります"],
  [32.1, "2つ目は、20代で子どもがいない奥さん"], [35.3, "今も5年で終わる仕組みでしたが"], [37.9, "その5年が今の*約1.3倍*に増えます"],
  [40.7, "逆に、!損する人!"], [42.0, "2029年3月の時点で40歳未満で"], [44.4, "子どもがいない女性"], [46.4, "今までは一生もらえていたのが、!原則5年!に"],
  [50.4, "そして、子育て中の家庭も関係あります"], [53.4, "子どもが高校を卒業するまでは今までどおり"], [56.7, "でもそこから5年で区切られて"], [58.9, "65歳まで!空白!ができることも"],
  [61.4, "しかも、子育てが終わった妻への"], [64.0, "年約64万円の上乗せも、少しずつなくなります"], [67.4, "収入が少ない場合は、5年を過ぎても続く仕組みはあります"],
  [71.8, "!ここが一番の注意点!"], [73.4, "一番下の子が社会人になるまでの期間で"], [76.5, "収入保障保険を組んでいる人も多いと思います"], [79.9, "でも、子どもが高校を卒業したら"], [82.4, "!5年!で遺族厚生年金は区切られます"],
  [85.1, "となると、その後、配偶者が65歳になるまで"], [88.6, "国からの保障がない!空白期間!が出てくる可能性があります"], [92.8, "この期間、配偶者が働いて生活できるならOK"], [96.3, "でも、それだけでは生活が厳しいなら"], [99.2, "*収入保障保険を65歳まで*考えておくことも大事です"],
  [103.1, "2028年の改正で、得する人と損する人が出てきます"], [107.2, "まずは、自分がどちらに当てはまるのか確認してみてください"], [111.8, "そのうえで保険も"], [113.3, "子どもが社会人になるまでの「*家族の保障*」と"], [116.7, "その先の「*配偶者だけの生活の保障*」"], [119.6, "この2つに分けて考えてみてください"],
];
const END = 122.5;
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  sf("u02s", 1.8), sf("u05s", 2.6, 0.17), sf("u02s", 4.6), sf("u02s", 5.4),
  sf("u02s", 8.5), sf("u02s", 11.2), sf("u02s", 14.2), sf("u05s", 16.9, 0.17),
  sf("u03s", 20.0, 0.17), sf("u02s", 21.4), sf("u05s", 26.2, 0.16), sf("u10", 28.6, 0.14), sf("u02s", 32.1), sf("u02s", 35.4), sf("u10", 38.4, 0.14),
  sf("u03s", 40.6, 0.17), sf("u02s", 42.0), sf("u02s", 46.4), sf("u05s", 47.8, 0.18), sf("u02s", 48.1),
  sf("u03s", 50.4, 0.17), sf("u02s", 53.4), sf("u02s", 56.7), sf("u05s", 58.9, 0.17), sf("u02s", 61.8), sf("u02s", 67.4),
  sf("u05s", 71.8, 0.17), sf("u02s", 73.4), sf("u02s", 79.9), sf("u03s", 86.0, 0.15), sf("u02s", 88.6), sf("u02s", 92.8), sf("u02s", 96.3), sf("u10", 99.2, 0.14),
  sf("u03s", 103.1, 0.17), sf("u02s", 103.6), sf("u02s", 104.2), sf("u02s", 113.3), sf("u02s", 116.7), sf("u04", 119.6, 0.15),
];
const PUNCH: [number, number][] = [[2.6, 1.04], [26.2, 1.03], [47.8, 1.05], [58.9, 1.03], [71.8, 1.04], [119.6, 1.03]];
export const IZOKU_FRAMES = F(END + 0.5);
export const IzokuReel: React.FC = () => {
  const f = useCurrentFrame();
  let s = 1; PUNCH.forEach(([a, v]) => { s *= interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, v, 1], clamp); });
  const sway = Math.sin(f / 40) * 5, swayY = Math.cos(f / 53) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <SfxTrack cues={CUES} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px) scale(${s})`, transformOrigin: "50% 45%" }}>
        <World />
        <Overlay />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", ...B, fontSize: 20, color: SUB, opacity: tt(f) > 20 ? 1 : 0 }}>※2028年4月施行予定・出典：厚生労働省。金額は例で、実際は亡くなった人の年金記録で決まります</div>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.82)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
