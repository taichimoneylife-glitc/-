import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { Captions } from "./BourakuReel";
import { clamp, OUTE, INK, RED, SUB, BND } from "./components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  遺族年金2028改正「得する人・損する人」— 図解の試作（声なし・秒数は台本の文字数からの見込み）
//  台本：assets/script_izoku_2028.md ／ 設計：assets/izoku_2028_blueprint.md
//  1枚の大きな紙をカメラが横へ旅する（参考⑥）＋いつもの図解。色：得＝緑／損＝赤／空白＝赤い点線
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, KISO = "#5FA8E0", KOSEI = "#F2A35E", ADD = "#F2C14E", GRAY = "#B9B3A6";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const fadeIn = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);

const Sticky: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 26px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: 46, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
    {children}
  </div>
);
const Bar: React.FC<{ w: number; h?: number; c: string; children?: React.ReactNode; dashed?: boolean; hatch?: boolean; o?: number; fs?: number }> = ({ w, h = 64, c, children, dashed, hatch, o = 1, fs = 28 }) => (
  <div style={{ width: Math.max(0, w), height: h, borderRadius: 12, background: dashed ? "transparent" : hatch ? `repeating-linear-gradient(45deg, ${c} 0 10px, rgba(255,255,255,0.7) 10px 20px)` : c, border: dashed ? `5px dashed ${c}` : `4px solid ${INK}`, boxSizing: "border-box", opacity: o, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: dashed ? c : "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>{children}</div>
);

// ── 世界の座標：会話＝0／得する人＝1080／損する人＝2160／時間の線＝3240〜／締め＝5600 ──
const XA = 1080, XB = 2160, XC = 3240, XE = 5600;
// カメラ（画面左上に来る世界の点 L,T と倍率 s）
const CAM: [number, number, number, number][] = [
  [0, 0, 0, 1], [19.6, 0, 0, 1], [20.2, XA, 0, 1], [40.4, XA, 0, 1], [41.0, XB, 0, 1], [50.0, XB, 0, 1], [50.6, XC, 0, 1],
  [102.6, XC, 0, 1], [103.4, XE, 0, 1],
];
const camAt = (f: number) => {
  const t = tt(f);
  let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return { L: a[1] + (b[1] - a[1]) * k, T: a[2] + (b[2] - a[2]) * k, s: a[3] + (b[3] - a[3]) * k };
};

// ── 実写の場面（試作では灰色の枠）＋上にのせる図 ──
const Talk: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cards = [["すでに受給中の人", 8.0], ["60歳以降に死別した人", 10.7], ["2029年3月に40歳以上の女性", 13.7]] as const;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, height: 1040, borderRadius: 30, background: "repeating-linear-gradient(135deg,#E9E4D6 0 30px,#E2DCCB 30px 60px)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 30, boxSizing: "border-box", ...B, fontSize: 30, color: SUB }}>（実写：たいちさん）</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 70, lineHeight: 1.3, color: INK, textShadow: "0 4px 0 #fff, 4px 0 0 #fff, -4px 0 0 #fff, 0 -4px 0 #fff" }}>
        <div style={{ opacity: fadeIn(f, 0.2) }}>2028年4月から</div>
        <div style={{ opacity: fadeIn(f, 1.8) }}>遺族年金が<span style={{ color: RED }}>大きく変わります</span></div>
      </div>
      {t >= 4.1 && t < 8.0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 60 }}>
        <div style={{ transform: `scale(${pop(f, 4.6)})` }}><Sticky c={GRN}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, 5.4)})` }}><Sticky c={RED}>損する人</Sticky></div>
      </div> : null}
      {t >= 8.0 ? <div style={{ position: "absolute", left: 120, top: 540, width: 840 }}>
        <div style={{ ...K, fontSize: 40, color: SUB, marginBottom: 18, opacity: fadeIn(f, 8.0) }}>関係ない人（今のまま）</div>
        {cards.map(([l, at], i) => t >= at ? <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 22, background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, padding: "16px 24px", boxShadow: `5px 7px 0 ${INK}`, ...K, fontSize: 40, color: INK, transform: `translateY(${interpolate(f - F(at), [0, 8], [-80, 0], { ...clamp, easing: OUTE })}px)`, opacity: fadeIn(f, at) }}><span style={{ color: GRN, fontSize: 48 }}>✓</span>{l}</div> : null)}
        {t >= 16.9 ? <div style={{ marginTop: 10, textAlign: "center", transform: `scale(${interpolate(f - F(16.9), [0, 3, 7], [2, 0.9, 1], clamp)}) rotate(-5deg)` }}><span style={{ display: "inline-block", border: `7px solid ${GRN}`, borderRadius: 16, padding: "4px 30px", ...K, fontSize: 60, color: GRN, background: "#F2FAF5" }}>今のまま</span></div> : null}
      </div> : null}
    </div>
  );
};

// ── 得する人 ──
const Gain: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const X = XA;
  const after = grow(f, 28.5);
  const g2 = grow(f, 37.9);
  return (
    <div style={{ position: "absolute", left: X, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 270 }}><Sticky c={GRN}>得する人</Sticky></div>
      {/* ①男性 */}
      {t >= 21.4 ? <div style={{ position: "absolute", left: 60, top: 420, width: 960, height: 400, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, opacity: fadeIn(f, 21.4) }}>
        <div style={{ position: "absolute", left: 20, top: 40 }}><Img n="iz_widower" s={300} /></div>
        <div style={{ position: "absolute", left: 340, top: 30, ...K, fontSize: 44, color: INK }}><span style={{ color: GRN }}>①</span> 男性（妻を亡くした夫）</div>
        <div style={{ position: "absolute", left: 340, top: 110, ...K, fontSize: 28, color: SUB }}>今まで（55歳未満）</div>
        <div style={{ position: "absolute", left: 340, top: 150 }}><Bar w={560} c={GRAY} dashed>0円（もらえない）</Bar></div>
        {t >= 28.5 ? <>
          <div style={{ position: "absolute", left: 340, top: 238, ...K, fontSize: 28, color: GRN, opacity: after }}>2028年から ▼</div>
          <div style={{ position: "absolute", left: 340, top: 278 }}><Bar w={560 * after} c={GRN}>もらえる（5年・約1.3倍）</Bar></div>
        </> : null}
      </div> : null}
      {/* ②20代の妻 */}
      {t >= 32.1 ? <div style={{ position: "absolute", left: 60, top: 850, width: 960, height: 400, background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, opacity: fadeIn(f, 32.1) }}>
        <div style={{ position: "absolute", left: 20, top: 40 }}><Img n="g1_woman_young" s={300} /></div>
        <div style={{ position: "absolute", left: 340, top: 30, ...K, fontSize: 40, color: INK }}><span style={{ color: GRN }}>②</span> 20代・子どもがいない妻</div>
        <div style={{ position: "absolute", left: 340, top: 110, ...K, fontSize: 28, color: SUB }}>今まで</div>
        <div style={{ position: "absolute", left: 340, top: 150, display: "flex", gap: 6, opacity: fadeIn(f, 35.3) }}>{[1, 2, 3, 4, 5].map((y) => <div key={y} style={{ width: 80, height: 64, borderRadius: 10, background: KOSEI, border: `4px solid ${INK}`, ...K, fontSize: 24, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{y}年</div>)}</div>
        {t >= 37.9 ? <>
          <div style={{ position: "absolute", left: 340, top: 238, ...K, fontSize: 28, color: GRN, opacity: g2 }}>2028年から ▼ 金額が約1.3倍</div>
          <div style={{ position: "absolute", left: 340, top: 278, display: "flex", gap: 6 }}>{[1, 2, 3, 4, 5].map((y) => <div key={y} style={{ width: 80 + 24 * g2, height: 64 + 18 * g2, borderRadius: 10, background: GRN, border: `4px solid ${INK}`, ...K, fontSize: 24, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{y}年</div>)}</div>
        </> : null}
      </div> : null}
      {t >= 38.6 ? <div style={{ position: "absolute", left: 60, right: 60, top: 1268, textAlign: "center", ...B, fontSize: 24, color: SUB, opacity: fadeIn(f, 38.6) }}>※年収850万円の制限もなくなります</div> : null}
    </div>
  );
};

// ── 損する人（子どもなし） ──
const Loss: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const X = XB;
  const cut = t >= 47.8;
  const k = f - F(47.8);
  return (
    <div style={{ position: "absolute", left: X, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 270 }}><Sticky c={RED}>損する人</Sticky></div>
      {t >= 42.0 ? <div style={{ position: "absolute", left: 60, top: 420, width: 960, height: 330, background: "#fff", border: `5px solid ${RED}`, borderRadius: 26, boxShadow: `6px 8px 0 ${INK}`, opacity: fadeIn(f, 42.0) }}>
        <div style={{ position: "absolute", left: 20, top: 20 }}><Img n="iz_wife_30s_worry" s={290} /></div>
        <div style={{ position: "absolute", left: 340, top: 60, ...K, fontSize: 40, lineHeight: 1.5, color: INK }}>2029年3月の時点で<br /><span style={{ color: RED }}>40歳未満</span>・<span style={{ color: RED }}>子どもがいない</span><br />女性</div>
      </div> : null}
      {t >= 46.4 ? <div style={{ position: "absolute", left: 60, top: 830, width: 960 }}>
        <div style={{ ...K, fontSize: 30, color: SUB, marginBottom: 8 }}>今まで：遺族厚生年金</div>
        <div style={{ position: "relative", height: 90 }}>
          <div style={{ position: "absolute", left: 0, top: 0 }}><Bar w={260} h={90} c={KOSEI}>5年</Bar></div>
          <div style={{ position: "absolute", left: 264, top: cut ? k * k * 0.9 : 0, transform: `rotate(${cut ? k * 1.2 : 0}deg)`, transformOrigin: "0 0", opacity: cut ? Math.max(0, 1 - k / 26) : 1 }}><Bar w={680 * grow(f, 46.4, 16)} h={90} c={KOSEI}>一生 →</Bar></div>
          {cut ? <div style={{ position: "absolute", left: 264, top: 0 }}><Bar w={680} h={90} c={RED} dashed o={interpolate(k, [10, 20], [0, 1], clamp)}>なくなる</Bar></div> : null}
          {t >= 47.6 ? <svg width={60} height={140} style={{ position: "absolute", left: 232, top: -25, overflow: "visible" }}><line x1={30} y1={0} x2={30} y2={140} stroke={RED} strokeWidth={8} strokeDasharray="14 10" /></svg> : null}
        </div>
        {cut ? <div style={{ marginTop: 26, ...K, fontSize: 48, color: RED, opacity: interpolate(k, [8, 16], [0, 1], clamp) }}>2028年から：原則5年</div> : null}
      </div> : null}
    </div>
  );
};

// ── 時間の線（子育て中の家庭） ──
const A0 = 37, A1 = 65, PX = 30, OX = XC + 190; // 妻の年齢 37〜65
const ax = (age: number) => OX + (age - A0) * PX;
const RowLabel: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <div style={{ position: "absolute", left: XC + 20, top: y + 12, width: 160, textAlign: "right", ...K, fontSize: 26, color: SUB, whiteSpace: "nowrap" }}>{children}</div>;
const Seg: React.FC<{ a: number; b: number; y: number; c: string; at: number; label?: string; dashed?: boolean; hatch?: boolean; o?: number; h?: number; until?: number }> = ({ a, b, y, c, at, label, dashed, hatch, o = 1, h = 60, until = 999 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until) return null;
  const w = (ax(b) - ax(a)) * grow(f, at, 16);
  return <div style={{ position: "absolute", left: ax(a), top: y }}><Bar w={w} h={h} c={c} dashed={dashed} hatch={hatch} o={o} fs={22}>{label}</Bar></div>;
};
const Timeline: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 50.0) return null;
  const kid = t < 53.4 ? "nb_kid_toddler" : "bk_kid_hs";
  const UP = 520, LO = 790;
  const fadeAdd = interpolate(f, [F(61.4), F(63.5)], [1, 0.35], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 7000, height: 1920 }}>
      <div style={{ position: "absolute", left: XC + 60, top: 262 }}><Sticky c={RED}>子育て中の家庭</Sticky></div>
      <div style={{ position: "absolute", left: XC + 520, top: 268, width: 500, ...B, fontSize: 24, lineHeight: 1.4, color: SUB, opacity: fadeIn(f, 50.4) * (1 - interpolate(f, [F(84.6), F(85.1)], [0, 1], clamp)) }}>例：妻37歳・子ども3歳で夫が亡くなった<br />夫の月収 約40万円・金額は額面</div>
      {/* 子ども（上） */}
      <div style={{ position: "absolute", left: ax(t < 53.4 ? 37 : t < 73.4 ? 52 : 56) - 60, top: 340, opacity: fadeIn(f, 50.4) * (1 - interpolate(f, [F(84.6), F(85.1)], [0, 1], clamp)), transition: "none" }}><Img n={t < 73.4 ? kid : "iz_kid_suit"} s={130} /></div>
      
      
      {/* 区切り線 */}
      {[[52, "高校卒業", 53.4], [57, "5年", 56.7], [65, "65歳", 56.7]].map(([a, l, at], i) => t >= (at as number) ? <div key={i} style={{ position: "absolute", left: ax(a as number) - 2, top: 500, width: 4, height: 720, background: `repeating-linear-gradient(${INK} 0 12px, transparent 12px 22px)`, opacity: fadeIn(f, at as number) }}><div style={{ position: "absolute", left: -80, top: -38, width: 164, textAlign: "center", ...K, fontSize: 24, color: INK, background: "#fff", borderRadius: 8 }}>{l}</div></div> : null)}
      {/* 今の制度 */}
      <div style={{ position: "absolute", left: XC + 20, top: UP - 50, ...K, fontSize: 30, color: SUB, opacity: fadeIn(f, 53.4) }}>今の制度</div>
      <RowLabel y={UP}>遺族基礎</RowLabel><RowLabel y={UP + 70}>遺族厚生</RowLabel><RowLabel y={UP + 140}>上乗せ</RowLabel>
      <Seg a={37} b={52} y={UP} c={KISO} at={53.4} label="子どもが高校卒業まで" />
      <Seg a={37} b={65} y={UP + 70} c={KOSEI} at={53.6} label="年約49万円 → 一生" />
      <Seg a={52} b={65} y={UP + 140} c={ADD} at={61.4} label="年約64万円（65歳まで）" />
      {/* 2028年から */}
      <div style={{ position: "absolute", left: XC + 20, top: LO - 50, ...K, fontSize: 30, color: RED, opacity: fadeIn(f, 53.4) }}>2028年から</div>
      <RowLabel y={LO}>遺族基礎</RowLabel><RowLabel y={LO + 70}>遺族厚生</RowLabel><RowLabel y={LO + 140}>上乗せ</RowLabel>
      <Seg a={37} b={52} y={LO} c={KISO} at={53.4} label="同じ" />
      <Seg a={37} b={52} y={LO + 70} c={KOSEI} at={53.6} label="同じ" />
      <Seg a={52} b={57} y={LO + 70} c="#E07B2E" at={56.7} label="5年・約64万" />
      <Seg a={57} b={65} y={LO + 70} c={RED} at={58.2} label="空白" dashed />
      <Seg a={52} b={65} y={LO + 140} c={ADD} at={61.8} label="少しずつ縮小" hatch o={fadeAdd} />
      {t >= 67.4 ? <div style={{ position: "absolute", left: ax(57) - 20, top: LO + 210, width: 300, ...B, fontSize: 22, color: SUB, opacity: fadeIn(f, 67.4) }}>※収入が少なければ継続</div> : null}
      {/* 収入保障保険（【5】） */}
      {t >= 73.4 ? <>
        <div style={{ position: "absolute", left: XC + 20, top: 1020, ...K, fontSize: 30, color: GRN, opacity: fadeIn(f, 73.4) }}>保険・収入</div>
        <RowLabel y={1060}>収入保障</RowLabel>
        <Seg a={37} b={56} y={1060} c="#7FB8A0" at={73.4} label="社会人まで" until={99.1} />
        <Seg a={37} b={65} y={1060} c={GRN} at={99.2} label="65歳まで" />
        <RowLabel y={1130}>働く収入</RowLabel>
        <Seg a={57} b={65} y={1130} c="#8CC9A6" at={92.8} label="働く" h={60} />
      </> : null}
      {/* 年齢の目盛り */}
      <div style={{ position: "absolute", left: ax(37), top: 1215, width: ax(65) - ax(37) + 20, height: 6, background: INK, borderRadius: 3, transformOrigin: "0 0", transform: `scaleX(${grow(f, 50.4, 20)})` }} />
      {[37, 42, 47, 52, 57, 62, 65].map((a) => <div key={a} style={{ position: "absolute", left: ax(a) - 50, width: 100, top: 1228, textAlign: "center", ...K, fontSize: 28, color: INK, opacity: fadeIn(f, 50.6) }}>{a}歳</div>)}
      <div style={{ position: "absolute", left: XC + 20, top: 1230, ...K, fontSize: 24, color: SUB }}>妻の年齢</div>
    </div>
  );
};

// ── 【5】【6】画面の上にのせる人と札（画面の座標） ──
const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 62.5 || t > 103) return null;
  const who = t < 88.6 ? null : t < 92.8 ? "iz_wife_50s_worry" : t < 99.2 ? "iz_wife_work" : "iz_wife_50s_relief";
  return (
    <>
      {t >= 79.9 && t < 85.1 ? <div style={{ position: "absolute", left: 60, top: 1290, right: 60, textAlign: "center", ...K, fontSize: 30, color: INK, opacity: fadeIn(f, 79.9) }}>保険が切れるころ、遺族厚生年金も<span style={{ color: RED }}>5年で区切り</span></div> : null}
      {who ? <div style={{ position: "absolute", left: 520, top: 300 }}><Img n={who} s={190} /></div> : null}
      {t >= 88.6 && t < 92.8 ? <div style={{ position: "absolute", left: 720, top: 330, ...K, fontSize: 34, color: RED }}>国からの保障が<br />ない期間</div> : null}
      {t >= 92.8 && t < 99.2 ? <div style={{ position: "absolute", left: 720, top: 330, ...K, fontSize: 34, color: GRN }}>働いて生活できる<br />ならOK</div> : null}
      {t >= 99.2 ? <div style={{ position: "absolute", left: 720, top: 330, ...K, fontSize: 34, color: GRN }}>収入保障保険を<br />65歳まで考える</div> : null}
    </>
  );
};

// ── 締め ──
const End: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const X = XE;
  return (
    <div style={{ position: "absolute", left: X, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", gap: 40 }}>
        <div style={{ transform: `scale(${pop(f, 103.6)})` }}><Sticky c={GRN}>得する人</Sticky></div>
        <div style={{ transform: `scale(${pop(f, 104.2)})` }}><Sticky c={RED}>損する人</Sticky></div>
      </div>
      {t >= 107.2 ? <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", ...K, fontSize: 42, color: INK, opacity: fadeIn(f, 107.2) }}>自分はどっち？ まず確認</div> : null}
      <div style={{ position: "absolute", left: 60, top: 520, display: "flex", gap: 30 }}>
        {[["残された家族の保障", "子どもが社会人まで", "iz_mom_kid", 113.3, KISO], ["配偶者だけの生活の保障", "65歳まで", "iz_umbrella_wife", 116.7, GRN]].map(([a, b, img, at, c], i) => t >= (at as number) ? (
          <div key={i} style={{ width: 465, height: 640, background: "#fff", border: `6px solid ${c}`, borderRadius: 28, boxShadow: `6px 8px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 30, boxSizing: "border-box", transform: `scale(${pop(f, at as number)})` }}>
            <Img n={img as string} s={320} />
            <div style={{ ...K, fontSize: 36, color: INK, marginTop: 20, textAlign: "center" }}>{a}</div>
            <div style={{ ...K, fontSize: 30, color: c as string, marginTop: 8 }}>{b}</div>
          </div>) : null)}
      </div>
      {t >= 119.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", ...K, fontSize: 46, color: INK, opacity: fadeIn(f, 119.6) }}>この2つに<span style={{ color: RED }}>分けて</span>考える</div> : null}
    </div>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { L, T, s } = camAt(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${s}) translate(${-L}px, ${-T}px)` }}>
      <div style={{ position: "absolute", left: -200, top: -800, width: 7200, height: 3600, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <Talk />
      <Gain />
      <Loss />
      <Timeline />
      <End />
    </div>
  );
};

const SUBS: [number, string][] = [
  [0.2, "2028年4月から"], [1.8, "遺族年金が大きく変わります"], [4.1, "得する人と損する人がいるので"], [6.5, "分けて解説します"],
  [8.0, "すでに遺族年金を受け取っている人"], [10.7, "60歳を過ぎてから配偶者を亡くした人"], [13.7, "2029年3月の時点で40歳以上の女性"], [16.9, "この方たちは、今のままで関係ありません"],
  [20.0, "まず、*得する人*"], [21.4, "1つ目は、男性"], [22.7, "今までは、奥さんを亡くしても"], [25.3, "55歳未満だと遺族年金はもらえませんでした"], [28.5, "これが、年齢に関係なくもらえるようになります"],
  [32.1, "2つ目は、20代で子どもがいない奥さん"], [35.3, "今も5年で終わる仕組みでしたが"], [37.9, "その5年が今の*約1.3倍*に増えます"],
  [40.7, "逆に、!損する人!"], [42.0, "2029年3月の時点で40歳未満で"], [44.4, "子どもがいない女性"], [46.4, "今までは一生もらえていたのが、!原則5年!に"],
  [50.4, "そして、子育て中の家庭も関係あります"], [53.4, "子どもが高校を卒業するまでは今までどおり"], [56.7, "でもそこから5年で区切られて"], [58.9, "65歳まで!空白!ができることも"],
  [61.4, "しかも、子育てが終わった妻への"], [64.0, "年約64万円の上乗せも、少しずつなくなります"], [67.4, "収入が少ない場合は、5年を過ぎても続く仕組みはあります"],
  [71.8, "ここが一番の注意点"], [73.4, "一番下の子が社会人になるまでの期間で"], [76.5, "収入保障保険を組んでいる人も多いと思います"], [79.9, "でも、子どもが高校を卒業したら"], [82.4, "5年で遺族厚生年金は区切られます"],
  [85.1, "となると、その後、配偶者が65歳になるまで"], [88.6, "国からの保障がない!空白期間!が出てくる可能性があります"], [92.8, "この期間、配偶者が働いて生活できるならOK"], [96.3, "でも、それだけでは生活が厳しいなら"], [99.2, "*収入保障保険を65歳まで*考えておくことも大事です"],
  [103.1, "2028年の改正で、得する人と損する人が出てきます"], [107.2, "まずは、自分がどちらに当てはまるのか確認してみてください"], [111.8, "そのうえで保険も"], [113.3, "子どもが社会人になるまでの「家族の保障」と"], [116.7, "その先の「配偶者だけの生活の保障」"], [119.6, "この2つに分けて考えてみてください"],
];
const END = 122.5;
export const IZOKU_FRAMES = F(END + 0.5);
export const IzokuReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <World />
    <Overlay />
    <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.8)" }} />
    <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
  </AbsoluteFill>
);
