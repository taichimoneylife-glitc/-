import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame as useRealFrame } from "remotion";
import { A2 } from "./components/kit2";
import { FONT } from "./components/font";
import { B, GenSlot } from "./MileLifePlan";
import { F, K } from "./components/zukaiKit";
import { Captions } from "./BourakuReel";
import { SfxTrack } from "./components/sfx";
import { Ripple, Burst as Rays } from "./components/marke";
import { clamp, OUTE, INK, RED, SUB, BND } from "./components/emphKit";


// ── 声に合わせる：たいちさんのアフレコ（public/tashi-narration.wav・図解部分81秒）を VO 秒から流す ──
// 図の動きは「見込みの秒（旧）」で書いてあるので、旧→実際の秒を区切りごとに直線でつなぐ
const VO = 0; // 冒頭の実写はたいちさんが自分でつなぐので、書き出しは図解（声の頭）から
const VOEND = VO + 90.0, CLOSE = 0.7; // 図解の声の終わり（締めの実写もたいちさんがつなぐ）
const ANCH: [number, number][] = [
  [9.35, VO], [11.0, VO + 2.34], [13.3, VO + 4.0], [16.2, VO + 6.82], [20.7, VO + 11.5], [21.6, VO + 13.3],
  [25.0, VO + 15.22], [27.5, VO + 17.32], [28.7, VO + 18.6], [31.0, VO + 20.08], [33.9, VO + 23.6], [38.6, VO + 27.54], [42.6, VO + 32.12],
  [46.1, VO + 35.2], [46.4, VO + 36.6], [49.0, VO + 38.2], [49.7, VO + 38.48], [52.3, VO + 40.7], [55.4, VO + 43.36], [59.0, VO + 47.0], [63.1, VO + 51.02],
  [67.1, VO + 55.42], [70.7, VO + 60.2], [74.1, VO + 62.52], [77.3, VO + 65.8], [79.8, VO + 67.74], [81.9, VO + 70.1], [84.0, VO + 72.38],
  [85.4, VO + 72.9], [88.4, VO + 73.4], [90.0, VO + 73.6], [90.5, VO + 74.3], 
  [92.3, VO + 75.34], [93.6, VO + 76.48], [94.6, VO + 77.2], [96.1, VO + 79.22], [98.45, VO + 82.9], [101.9, VO + 82.96], [104.3, VO + 88.24], [106.0, VO + 90.7],
];
const lerpMap = (x: number, from: 0 | 1) => {
  const to = 1 - from;
  if (x <= ANCH[0][from]) return ANCH[0][to];
  for (let i = 1; i < ANCH.length; i++) {
    const a = ANCH[i - 1], b = ANCH[i];
    if (x <= b[from]) return a[to] + (b[to] - a[to]) * (x - a[from]) / (b[from] - a[from]);
  }
  return ANCH[ANCH.length - 1][to];
};
const NEW = (oldSec: number) => lerpMap(oldSec, 0); // 旧の秒 → 実際の秒
// 図の部品は旧の秒で動くので、実際のフレームを旧のフレームに変えて渡す
const useCurrentFrame = () => lerpMap(useRealFrame() / 30, 1) * 30;

// ════════════════════════════════════════════════════════════════════
//  多子世帯の大学無償化 v2（作り直し・声なし試作。秒数は台本の文字数からの見込み）
//  台本：assets/script_tashi_daigaku.md ／ 下調べ：references/facts-tashi-daigaku.md
//  1枚の紙をカメラが横へ旅する（参考⑥）＋いつもの図解。色：減免＝緑／給付＝青／外れる＝赤
//  見せ場：①冒頭の請求書3枚に「大損」 ②年収の鍵がこわれて広がる ③学費に「免除」のハンコ
//         ④判定は2年前（呼び寄せカード）⑤お金が集まって約700万円
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, BLUE = "#4A8FD6", GRAY = "#C9C2B2", GOLD = "#E9B949", PAPER = "#FFFDF6";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const slam = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [2.2, 0.9, 1], clamp);
const fade = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rise = (f: number, at: number): React.CSSProperties => ({ opacity: fade(f, at), transform: `translateY(${interpolate(f - F(at), [0, 9], [60, 0], { ...clamp, easing: OUTE })}px)` });

const Sticky: React.FC<{ c: string; children: React.ReactNode; size?: number }> = ({ c, children, size = 44 }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 26px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />{children}
  </div>
);
const Card: React.FC<{ c?: string; w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ c = INK, w, h, children, style }) => (
  <div style={{ width: w, height: h, background: "#fff", border: `5px solid ${c}`, borderRadius: 24, boxShadow: `6px 8px 0 ${INK}`, padding: "16px 22px", boxSizing: "border-box", ...style }}>{children}</div>
);
// 人物：出ている間ずっと呼吸、喜ぶ時は跳ねる
const Person: React.FC<{ n: string; s: number; at: number; hopAt?: number; k?: number }> = ({ n, s, at, hopAt, k = 0 }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f - F(at), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const hop = hopAt !== undefined && f >= F(hopAt) ? -Math.abs(Math.sin((f - F(hopAt)) / 4)) * 22 * Math.max(0, 1 - (f - F(hopAt)) / 30) : 0;
  return <div style={{ transform: `translateY(${(1 - inP) * 80 + hop + Math.sin(f / 10 + k) * 4}px) scale(${inP * (1 + Math.sin(f / 14 + k) * 0.012)})`, transformOrigin: "50% 100%", opacity: Math.min(1, inP * 1.5) }}><Img n={n} s={s} /></div>;
};

// ── 世界：会話＝0／制度＝1080／減免と給付＝2160／きょうだい＝3240／注意＝4320 ──
const XS = [0, 1080, 2160, 3240, 4320];
const CAM: [number, number][] = [[0, 0], [8.7, 0], [9.3, 1080], [24.6, 1080], [25.2, 2160], [49.3, 2160], [49.9, 3240]];
const camX = (f: number) => {
  const t = tt(f); let i = 0; while (i < CAM.length - 1 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return a[1] + (b[1] - a[1]) * k;
};

// ── 学費の請求書（図） ──
const Bill: React.FC<{ who: string; amt: string; rot?: number; w?: number }> = ({ who, amt, rot = 0, w = 300 }) => (
  <div style={{ width: w, background: PAPER, border: `4px solid ${INK}`, borderRadius: 14, boxShadow: `5px 7px 0 ${INK}`, padding: "14px 18px", boxSizing: "border-box", transform: `rotate(${rot}deg)` }}>
    <div style={{ ...K, fontSize: 24, color: SUB }}>学費のお知らせ</div>
    <div style={{ ...K, fontSize: 30, color: INK, marginTop: 4 }}>{who}</div>
    <div style={{ height: 3, background: "#E3DCCB", margin: "8px 0" }} />
    {[0, 1].map((i) => <div key={i} style={{ height: 10, width: `${80 - i * 25}%`, background: "#E8E2D2", borderRadius: 5, marginBottom: 8 }} />)}
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ ...B, fontSize: 20, color: SUB }}>1年目</span><span style={{ ...K, fontSize: 38, color: RED }}>{amt}</span></div>
  </div>
);

// ── 0 冒頭（実写の上に重ねる） ──
const Talk: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const bills: [string, string, number, number][] = [["長男", "96万円", 0.5, -8], ["次男", "96万円", 0.85, 3], ["三男", "96万円", 1.2, -2]];
  return (
    <div style={{ position: "absolute", left: XS[0], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 260, width: 960, height: 1040, borderRadius: 30, background: "repeating-linear-gradient(135deg,#E9E4D6 0 30px,#E2DCCB 30px 60px)", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 30, boxSizing: "border-box", ...B, fontSize: 30, color: SUB }}>（実写：たいちさん）</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 88, lineHeight: 1.22, color: INK, textShadow: "0 5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff, 0 -5px 0 #fff" }}>
        <div style={{ opacity: fade(f, 0.3) }}>子どもの大学費用</div>
        <div style={{ opacity: fade(f, 1.7) }}>そのまま払うと</div>
        <div style={{ opacity: fade(f, 3.0), color: RED, transform: `scale(${slam(f, 3.0)})` }}>大損します</div>
      </div>
      {bills.map(([w, a, at, r], i) => t >= at ? <div key={i} style={{ position: "absolute", left: 120 + i * 270, top: 660 + interpolate(f - F(at), [0, 8], [-500, 0], { ...clamp, easing: Easing.in(Easing.quad) }) + interpolate(f - F(at) - 8, [0, 3, 6], [0, -12, 0], clamp) }}><Bill who={w} amt={a} rot={r} w={290} /></div> : null)}
      {t >= 3.0 ? <div style={{ position: "absolute", left: 300, top: 760, transform: `scale(${slam(f, 3.0)}) rotate(-12deg)`, border: `9px solid ${RED}`, borderRadius: 20, padding: "6px 30px", ...K, fontSize: 96, color: RED, background: "rgba(255,246,242,0.9)" }}>大損</div> : null}
      {t >= 5.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", transform: `scale(${pop(f, 5.6)})` }}><span style={{ display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 54, padding: "10px 34px", borderRadius: 18, boxShadow: `6px 8px 0 ${INK}` }}>数百万円 変わる可能性</span></div> : null}
    </div>
  );
};

// ── 1 制度：対象が広がった（家のアイコン＋年収の鍵） ──
const House: React.FC<{ c: string; kids: boolean; s?: number }> = ({ c, kids, s = 1 }) => (
  <svg width={120 * s} height={110 * s} viewBox="0 0 120 110">
    <path d="M12 52 L60 12 L108 52 V102 H12 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={48} y={68} width={24} height={34} fill="#fff" stroke={INK} strokeWidth={4} />
    {kids ? [30, 60, 90].map((x) => <circle key={x} cx={x} cy={40} r={7} fill="#fff" stroke={INK} strokeWidth={3} />) : null}
  </svg>
);
const HOUSES = Array.from({ length: 24 }).map((_, i) => ({ kids: [1, 4, 6, 9, 11, 14, 16, 19, 22].includes(i), inc: (i * 7) % 12 }));
const Seido: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const unlock = t >= 20.7;
  const fill = t < 16.2 ? 0 : !unlock ? 0.4 * grow(f, 16.6, 20) : 0.4 + 0.6 * grow(f, 21.0, 18);
  return (
    <div style={{ position: "absolute", left: XS[1], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center", transform: `scale(${pop(f, 9.4)})` }}>
        <div style={{ ...K, fontSize: 38, color: SUB }}>2025年度から広がった</div>
        <div style={{ ...K, fontSize: 86, color: INK, marginTop: 2 }}>多子世帯の<span style={{ color: GRN }}>大学無償化</span></div>
      </div>
      {t >= 13.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 462, textAlign: "center", ...rise(f, 13.3) }}><span style={{ display: "inline-block", border: `3px solid ${SUB}`, borderRadius: 999, padding: "6px 26px", ...K, fontSize: 32, color: SUB, background: "#fff" }}>正式名：高等教育の修学支援新制度</span></div> : null}
      <div style={{ position: "absolute", left: 90, top: 548, width: 900, display: "flex", flexWrap: "wrap", gap: "16px 36px" }}>
        {HOUSES.map((h, i) => {
          const on = h.kids && (unlock ? t >= 21.0 + (h.inc / 12) * 0.6 : t >= 16.6 && h.inc < 5);
          const k = on ? interpolate(f - F(unlock && h.inc >= 5 ? 21.0 + (h.inc / 12) * 0.6 : 16.6), [0, 3, 7], [1.25, 0.95, 1], clamp) : 1;
          return <div key={i} style={{ transform: `translateY(${Math.sin(f / 9 + i * 0.55) * 4}px) scale(${(t >= 9.6 + i * 0.03 ? 1 : 0) * k})`, opacity: h.kids || t < 16.2 ? 1 : 0.45 }}><House c={on ? GRN : h.kids ? "#F3EEDF" : "#ECE7DA"} kids={h.kids} s={0.98} /></div>;
        })}
      </div>
      {t >= 16.2 ? <div style={{ position: "absolute", left: 90, top: 1036, ...K, fontSize: 30, color: SUB, opacity: fade(f, 16.2) }}><span style={{ display: "inline-block", width: 18, height: 18, borderRadius: 4, background: GRN, marginRight: 8 }} />子ども3人以上の家庭のうち、対象</div> : null}
      {t >= 11.6 ? <div style={{ position: "absolute", left: 90, top: 1136, width: 900, ...rise(f, 11.6) }}>
        <div style={{ position: "relative", height: 74, background: "#fff", border: `5px solid ${INK}`, borderRadius: 999 }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: GRN, borderRadius: 999 }} />
          {!unlock && t >= 16.6 ? <div style={{ position: "absolute", left: "40%", top: -16, bottom: -16, width: 6, marginLeft: -3, background: RED, borderRadius: 3 }} /> : null}
          {!unlock && t >= 16.6 ? <div style={{ position: "absolute", left: "40%", top: -54, marginLeft: -270, width: 540, textAlign: "center", ...K, fontSize: 30, color: RED }}>2024年度：約600万円まで・1/4</div> : null}
          <div style={{ position: "absolute", left: 0, top: 84, ...K, fontSize: 26, color: SUB }}>年収 低い</div><div style={{ position: "absolute", right: 0, top: 84, ...K, fontSize: 26, color: SUB }}>高い</div>
          {unlock ? <div style={{ position: "absolute", left: 0, right: 0, top: 6, textAlign: "center", ...K, fontSize: 40, color: "#fff", opacity: fade(f, 21.6) }}>2025年度から 年収に関係なく</div> : null}
        </div>
      </div> : null}
      <Ripple at={NEW(20.75)} x={90 + 360} y={1173} c={GRN} />
      {t >= 16.6 && t < 22.0 ? <div style={{ position: "absolute", left: 90 + 360 - 34, top: 1136 - 2 + (unlock ? interpolate(f - F(20.7), [0, 14], [0, 300], { ...clamp, easing: Easing.in(Easing.quad) }) : 0), transform: `rotate(${unlock ? (f - F(20.7)) * 6 : Math.sin(f / 2.5) * (t >= 19.6 ? 9 : 3)}deg) scale(${pop(f, 16.6)})`, opacity: unlock ? interpolate(f - F(20.7), [8, 14], [1, 0], clamp) : 1 }}>
        <svg width={68} height={78} viewBox="0 0 40 46"><path d={unlock ? "M10 20 V13 a10 10 0 0 1 20 0 V6" : "M10 20 V13 a10 10 0 0 1 20 0 V20"} fill="none" stroke={RED} strokeWidth={5} /><rect x={4} y={19} width={32} height={25} rx={5} fill={RED} /></svg>
      </div> : null}
    </div>
  );
};

// ── 2 減免と給付：学費の内訳に、免除のハンコ ──
const TIER: [string, number][] = [["満額", 1], ["2/3", 2 / 3], ["1/3", 1 / 3], ["1/4", 1 / 4], ["0円", 0]];
const Split: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const stamp = t >= 33.9;
  const tierOf = (g: number) => Math.min(4, Math.floor(interpolate(g, [F(46.4), F(49.0)], [0, 1], ease) * 4.999));
  const knob = interpolate(f, [F(46.4), F(49.0)], [0, 1], ease);
  const tierI = tierOf(f);
  let tierF = f; while (tierF > F(46.4) && tierOf(tierF - 1) === tierI) tierF--;
  const RH = 116;
  const row = (label: string, sub: string, amt: string, struck: boolean, at: number, last = false) => (
    <div style={{ position: "relative", height: RH, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 6px", borderBottom: last ? "none" : "3px dashed #E3DCCB", opacity: fade(f, at), transform: `translateX(${interpolate(f - F(at), [0, 8], [40, 0], { ...clamp, easing: OUTE })}px)` }}>
      <div><div style={{ ...K, fontSize: 46, color: INK }}>{label}</div><div style={{ ...B, fontSize: 24, color: SUB }}>{sub}</div></div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ position: "relative", ...K, fontSize: 54, color: struck ? SUB : INK }}>{amt}
          {struck ? <div style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 7, background: RED, transform: `scaleX(${grow(f, 34.2, 8)})`, transformOrigin: "0 50%" }} /> : null}
        </div>
        {struck ? <div style={{ ...K, fontSize: 54, color: GRN, opacity: fade(f, 34.6), transform: `scale(${pop(f, 34.6)})` }}>0円</div> : null}
      </div>
    </div>
  );
  const CT = 376, R0 = CT + 15; // カード上端／1行目の上端
  const out = interpolate(f, [F(42.2), F(42.6)], [1, 0], clamp); // 給付に切り替わるとき、減免の補足は下がる
  const chip = (c: string, head: string, body: string, at: number, x: number) => t >= at ? (
    <div style={{ position: "absolute", left: x, top: 800, width: 465, ...rise(f, at) }}>
      <div style={{ background: c, color: "#fff", ...K, fontSize: 40, padding: "8px 0", textAlign: "center", borderRadius: "18px 18px 0 0", border: `5px solid ${INK}`, borderBottom: "none" }}>{head}</div>
      <div style={{ background: "#fff", ...K, fontSize: 32, color: INK, padding: "14px 0", textAlign: "center", borderRadius: "0 0 18px 18px", border: `5px solid ${INK}`, boxShadow: `5px 7px 0 ${INK}` }}>{body}</div>
    </div>) : null;
  return (
    <div style={{ position: "absolute", left: XS[2], top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={INK}>支援は<span style={{ color: GRN }}>2つ</span></Sticky></div>
      <div style={{ position: "absolute", left: 400, top: 290, ...K, fontSize: 30, color: SUB, opacity: fade(f, 25.3) }}>大学1年目にかかるお金（私立・例）</div>
      <Card c={INK} w={790} style={{ position: "absolute", left: 50, top: CT, padding: "10px 28px", ...rise(f, 25.4) }}>
        {row("入学金", "入学するとき", "26万円", stamp, 25.6)}
        {row("授業料", "1年分", "70万円", stamp, 25.9)}
        <div style={{ height: RH, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 6px", opacity: fade(f, 26.2), transform: `translateX(${interpolate(f - F(26.2), [0, 8], [40, 0], { ...clamp, easing: OUTE })}px)` }}>
          <div><div style={{ ...K, fontSize: 46, color: INK }}>生活費</div><div style={{ ...B, fontSize: 24, color: SUB }}>家賃・食費など</div></div>
          <div style={{ ...K, fontSize: 46, color: INK }}>毎月</div>
        </div>
      </Card>
      {t >= 27.5 ? <div style={{ position: "absolute", left: 858, top: R0, width: 40, height: RH * 2 - 6, boxSizing: "border-box", borderRight: `8px solid ${GRN}`, borderTop: `8px solid ${GRN}`, borderBottom: `8px solid ${GRN}`, borderRadius: "0 24px 24px 0", transform: `scaleY(${grow(f, 27.5, 10)})`, transformOrigin: "50% 0" }} /> : null}
      {t >= 27.5 ? <div style={{ position: "absolute", left: 918, top: R0 + RH - 66, ...K, fontSize: 64, color: GRN, writingMode: "vertical-rl", transform: `scale(${pop(f, 27.8)})` }}>減免</div> : null}
      {t >= 28.4 ? <div style={{ position: "absolute", left: 858, top: R0 + RH * 2 + 6, width: 40, height: RH - 12, boxSizing: "border-box", borderRight: `8px solid ${BLUE}`, borderTop: `8px solid ${BLUE}`, borderBottom: `8px solid ${BLUE}`, borderRadius: "0 24px 24px 0", transform: `scaleY(${grow(f, 28.4, 10)})`, transformOrigin: "50% 0" }} /> : null}
      {t >= 28.4 ? <div style={{ position: "absolute", left: 918, top: R0 + RH * 2 - 8, ...K, fontSize: 64, color: BLUE, writingMode: "vertical-rl", transform: `scale(${pop(f, 28.7)})` }}>給付</div> : null}
      {t >= 31.0 && t < 34.2 ? <div style={{ position: "absolute", left: 44, top: R0 - 8, width: 802, height: RH * 2 + 6, border: `7px solid ${GRN}`, borderRadius: 16, boxShadow: `0 0 ${18 + Math.sin(f / 4) * 8}px ${GRN}`, opacity: fade(f, 31.0) * (0.75 + Math.sin(f / 4) * 0.25) }} /> : null}
      {t >= 42.6 && t < 46.6 ? <div style={{ position: "absolute", left: 44, top: R0 + RH * 2 - 6, width: 802, height: RH + 4, border: `7px solid ${BLUE}`, borderRadius: 16, boxShadow: `0 0 ${18 + Math.sin(f / 4) * 8}px ${BLUE}`, opacity: fade(f, 42.6) * (0.75 + Math.sin(f / 4) * 0.25) }} /> : null}
      {t >= 43.0 && t < 46.4 ? [0, 1, 2].map((j) => { const ph = ((f - F(43.0)) / 22 + j / 3) % 1; return <div key={j} style={{ position: "absolute", left: 300 + j * 140, top: 1000 + ph * 190, width: 46, height: 46, borderRadius: 999, background: "#F2C94C", border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: INK, opacity: Math.sin(ph * Math.PI) }}>¥</div>; }) : null}
      {chip(GRN, "減免", "学校に払うお金が安くなる", 27.8, 50)}
      {chip(BLUE, "給付", "生活費がもらえる", 28.7, 565)}
      {stamp ? <div style={{ position: "absolute", left: 300, top: R0 + RH - 70, transform: `scale(${slam(f, 33.9)}) rotate(-10deg)`, border: `10px solid ${GRN}`, borderRadius: 20, padding: "4px 28px", ...K, fontSize: 88, color: GRN, background: "rgba(242,250,245,0.92)" }}>免除</div> : null}
      <Ripple at={NEW(33.9)} x={440} y={R0 + RH} c={GRN} />
      {t >= 33.9 && out > 0 ? <div style={{ position: "absolute", left: 50, top: 1040, opacity: out, ...rise(f, 34.4) }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 40, padding: "12px 24px", borderRadius: 16, boxShadow: `5px 7px 0 ${INK}` }}>子ども3人以上なら 年収に関係なし</span></div> : null}
      {t >= 38.6 && out > 0 ? <div style={{ position: "absolute", left: 50, top: 1140, width: 700, opacity: out * fade(f, 38.6), background: "#fff", border: `4px solid ${GRN}`, borderRadius: 16, padding: "10px 18px", ...K, fontSize: 28, color: INK, lineHeight: 1.45 }}>上限　私立：授業料 年70万・入学金 26万<br />　　　国公立：授業料 年54万・入学金 28万</div> : null}
      {t >= 42.6 ? <Card c={BLUE} w={700} style={{ position: "absolute", left: 50, top: 1030, padding: "16px 26px", ...rise(f, 42.6) }}>
        <div style={{ ...K, fontSize: 38, color: BLUE }}>給付は年収で決まる</div>
        <div style={{ position: "relative", height: 18, background: "#E3ECF7", borderRadius: 9, marginTop: 26 }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${knob * 100}%`, background: "#BCD4EF", borderRadius: 9 }} />
          <div style={{ position: "absolute", left: `${knob * 100}%`, top: -15, width: 48, height: 48, marginLeft: -24, borderRadius: 999, background: "#fff", border: `7px solid ${BLUE}`, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: 0, top: 30, ...K, fontSize: 24, color: SUB }}>年収 低</div><div style={{ position: "absolute", right: 0, top: 30, ...K, fontSize: 24, color: SUB }}>高</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 50 }}>
          <div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>生活費の給付</div>
          <div style={{ flex: 1, height: 46, background: "#F3F6FB", border: `3px solid #D5E2F2`, borderRadius: 10, overflow: "hidden" }}><div style={{ height: "100%", width: `${TIER[tierI][1] * 100}%`, background: BLUE, transition: "none" }} /></div>
          <div style={{ width: 100, ...K, fontSize: 44, color: tierI === 4 ? RED : BLUE, textAlign: "right", transform: `scale(${tierI === 0 ? 1 : interpolate(f - tierF, [0, 3, 7], [1.25, 0.95, 1], clamp)})` }}>{TIER[tierI][0]}</div>
        </div>
      </Card> : null}
      {t >= 28.0 ? <div style={{ position: "absolute", left: 770, top: 990 }}><Person n="td_son1_happy" s={270} at={28.0} hopAt={33.9} /></div> : null}
    </div>
  );
};

// ── 3 2歳差の3人きょうだい（カメラが年を旅する） ──
const LX = 200;
const TK: [number, number, number][] = [[49.9, 1, 290], [58.9, 1, 290], [62.4, 2.55, 290], [66.6, 4.15, 290], [79.6, 4.15, 290], [81.0, 1, 94], [92.3, 1, 94], [93.4, 3.6, 260]];
const tlView = (f: number) => {
  const t = tt(f); let i = 0; while (i < TK.length - 1 && t > TK[i + 1][0]) i++;
  const a = TK[i], b = TK[Math.min(i + 1, TK.length - 1)];
  const k = b[0] === a[0] ? 1 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return { v: a[1] + (b[1] - a[1]) * k, yw: a[2] + (b[2] - a[2]) * k };
};
type St = [number, number, string, string];
const KIDS: { name: string; stages: St[]; cov: [number, number]; covAt: number; amt: string; imgs: [number, string][] }[] = [
  { name: "長男", stages: [[1, 5, "大学", "#F4EDDC"], [5, 10, "社会人", "#E6E1D6"]], cov: [1, 6.5], covAt: 59.0, amt: "約306万円", imgs: [[0, "td_son1_univ"], [67.1, "td_son1_suit"]] },
  { name: "次男", stages: [[1, 3, "高校", "#EEF3FA"], [3, 7, "大学", "#F4EDDC"], [7, 10, "社会人", "#E6E1D6"]], cov: [3, 6.5], covAt: 63.1, amt: "約271万円", imgs: [[0, "td_son2_hs"], [63.1, "td_son2_univ"]] },
  { name: "三男", stages: [[1, 2, "中学", "#F3EEF7"], [2, 5, "高校", "#EEF3FA"], [5, 9, "大学", "#F4EDDC"]], cov: [5, 6.5], covAt: 77.3, amt: "約131万円", imgs: [[0, "td_son3_jhs"], [60.6, "td_son3_hs"], [67.1, "td_son3_univ"]] },
];
const RY = (i: number) => 520 + i * 215;
const GRADE = ["大学1年", "高校2年", "中学3年"];
const VL = LX, VR = 1050; // 年表の見えている範囲
const Kids: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 49.5) return null;
  const { v, yw } = tlView(f);
  const X = (y: number) => LX + (y - v) * yw;
  const narrow = yw < 150;
  const xNow = X(5);
  const tl = fade(f, 55.4);
  const mv = interpolate(f, [F(55.0), F(55.9)], [0, 1], ease); // 紹介 → 年表の左へ
  // 締め：三男だけ明るく → 申し込みの旗 → 確認パネル
  const dimUp = interpolate(f, [F(92.3), F(92.8)], [1, 0.3], clamp);
  const fin = interpolate(f, [F(101.9), F(102.4)], [1, 0.18], clamp);
  const rowOp = (i: number) => (i < 2 ? dimUp : 1) * fin;
  const flagP = interpolate(f, [F(99.9), F(101.4)], [4.45, 5.7], ease);
  const cov = (k: (typeof KIDS)[number], i: number): [number, number] => {
    const full = (k.cov[1] - k.cov[0]) * grow(f, k.covAt, 26);
    if (i !== 2 || t < 96.6) return [k.cov[0], k.cov[0] + full];
    if (t < 98.5) return [5, 5 + 1.5 * interpolate(f, [F(96.6), F(97.1)], [1, 0], ease)];
    const c0 = Math.max(5, flagP);
    return [c0, c0 + (6.5 - c0) * interpolate(f, [F(98.5), F(99.1)], [0, 1], ease)];
  };
  // 見えている所のまん中に文字を置く
  const lab = (x0: number, x1: number, top: number, h: number, txt: string, size: number, col: string, key: string) => {
    const a0 = Math.max(x0, VL + 4), a1 = Math.min(x1, VR - 4);
    return a1 - a0 > size * txt.length * 0.9 ? <div key={key} style={{ position: "absolute", left: a0, width: a1 - a0, top, height: h, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: size, color: col, whiteSpace: "nowrap" }}>{txt}</div> : null;
  };
  return (
    <div style={{ position: "absolute", left: XS[3], top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 60, top: 262 }}><Sticky c={INK}>2歳差の3人きょうだい</Sticky></div>
      <div style={{ position: "absolute", left: 60, top: 362, ...K, fontSize: 28, color: SUB, opacity: fade(f, 52.3) }}>浪人なし・卒業してすぐ就職・私立大学（上限）で計算</div>
      {/* 紹介：3人を大きく並べる */}
      {t < 55.9 ? [0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 290 + i * 345, top: 760, width: 100, textAlign: "center", ...K, fontSize: 28, color: RED, opacity: fade(f, 52.6 + i * 0.3) * (1 - mv), transform: `scale(${pop(f, 52.6 + i * 0.3)})` }}>2歳差<div style={{ fontSize: 40, marginTop: -8 }}>⇄</div></div>) : null}
      {Array.from({ length: 9 }).map((_, j) => { const y = j + 1; const x = X(y); if (x < LX - 10 || x > 1050) return null; return <div key={y} style={{ position: "absolute", left: x, width: yw, top: 414, textAlign: "center", ...K, fontSize: narrow ? 26 : 30, color: SUB, opacity: tl }}>{narrow ? `${y}` : `${y}年目`}</div>; })}
      <div style={{ position: "absolute", left: LX, right: 30, top: 460, height: 4, background: INK, opacity: tl }} />
      <div style={{ position: "absolute", left: LX, right: 30, top: 470, height: 760, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -LX, top: -470, width: 1080, height: 1920 }}>
          {t >= 55.4 && t < 80.5 ? (() => { const yr = interpolate(t, [55.4, 59.0, 63.1, 67.1, 79.6], [1, 1, 3, 5, 5], ease); return <div style={{ position: "absolute", left: X(yr), top: 474, width: yw, height: 700, background: "linear-gradient(rgba(255,214,107,0.30), rgba(255,214,107,0.12))", borderLeft: `3px dashed ${GOLD}`, borderRight: `3px dashed ${GOLD}`, opacity: fade(f, 55.4) * interpolate(t, [70.9, 71.4, 79.6, 80.5], [1, 0, 0, 0], clamp) }} />; })() : null}
          {KIDS.map((k, i) => t >= 55.4 ? (
            <div key={i} style={{ opacity: fade(f, 55.4 + i * 0.25) * rowOp(i) }}>
              {k.stages.map(([a, b, l, c], j) => <div key={j} style={{ position: "absolute", left: X(a) + 2, top: RY(i), width: (b - a) * yw - 4, height: 80, background: c, border: `3px solid ${GRAY}`, borderRadius: 12 }} />)}
              {k.stages.map(([a, b, l], j) => lab(X(a), X(b), RY(i), 80, l, narrow ? 24 : 36, SUB, `l${j}`))}
              {t >= k.covAt && cov(k, i)[1] - cov(k, i)[0] > 0.02 ? <div style={{ position: "absolute", left: X(cov(k, i)[0]) + 2, top: RY(i) + 92, width: Math.max(0, (cov(k, i)[1] - cov(k, i)[0]) * yw - 4), height: 60, background: (() => { const p = ((f / 45 + i * 0.33) % 1.6) * 100 - 30; return `linear-gradient(100deg, ${GRN} 0%, ${GRN} ${p - 12}%, #6FD9A2 ${p}%, ${GRN} ${p + 12}%, ${GRN} 100%)`; })(), border: `4px solid ${INK}`, borderRadius: 12, boxSizing: "border-box" }} /> : null}
              {t >= k.covAt && !narrow ? lab(X(cov(k, i)[0]), X(cov(k, i)[1]), RY(i) + 92, 60, "対象", 32, "#fff", "c") : null}
            </div>) : null)}
          {t >= 71.4 && t < 79.6 ? <div style={{ position: "absolute", left: X(3) - 4, top: RY(0) - 10, width: X(5) - X(3) + 8, height: 176, border: `7px solid ${GOLD}`, background: "rgba(255,214,107,0.28)", borderRadius: 18, boxShadow: `0 0 ${16 + Math.sin(f / 4) * 8}px ${GOLD}`, opacity: fade(f, 71.4) * interpolate(f, [F(79.2), F(79.6)], [1, 0], clamp) }} /> : null}
          {t >= 71.8 && t < 79.6 ? <div style={{ position: "absolute", left: Math.max(X(3), LX) + 10, top: RY(0) + 172, transform: `scale(${pop(f, 71.8)})`, transformOrigin: "0 50%", opacity: interpolate(f, [F(79.2), F(79.6)], [1, 0], clamp) }}><span style={{ background: GOLD, color: INK, ...K, fontSize: 28, padding: "4px 14px", borderRadius: 10, whiteSpace: "nowrap" }}>判定はこのころ（長男は学生）</span></div> : null}
          {t >= 67.1 ? <div style={{ position: "absolute", left: xNow - 3, top: 480, width: 6, height: 700, background: `repeating-linear-gradient(${RED} 0 14px, transparent 14px 24px)`, opacity: fade(f, 67.1) * dimUp * fin }} /> : null}
          {t >= 82.3 ? <div style={{ position: "absolute", left: X(6.5) - 3, top: 480, width: 6, height: 700, background: `repeating-linear-gradient(${INK} 0 12px, transparent 12px 20px)`, opacity: fade(f, 82.3) * fin, transformOrigin: "50% 0", transform: `scaleY(${grow(f, 82.3, 10)})` }} /> : null}
        </div>
      </div>
      {t >= 82.3 && t < 101.9 ? <div style={{ position: "absolute", left: Math.min(X(6.5) - 200, 650), top: 466, width: 400, textAlign: "center", transform: `scale(${pop(f, 82.3)})` }}><span style={{ background: INK, color: "#fff", ...K, fontSize: 28, padding: "4px 16px", borderRadius: 10, whiteSpace: "nowrap" }}>長男 社会人2年目の秋まで</span></div> : null}
      {t >= 67.1 && t < 81 ? <div style={{ position: "absolute", left: xNow - 120, top: 470, width: 240, textAlign: "center", transform: `scale(${pop(f, 67.1)})` }}><span style={{ background: RED, color: "#fff", ...K, fontSize: 30, padding: "4px 16px", borderRadius: 10 }}>長男が就職</span></div> : null}
      {KIDS.map((k, i) => {
        if (t < 50.2) return null;
        let cur = k.imgs[0][1]; let last = k.imgs[0][0];
        k.imgs.forEach(([a, n]) => { if (t >= a) { cur = n; last = a; } });
        const sw = last > 0 ? interpolate(f - F(last), [0, 3, 7], [1.15, 0.95, 1], clamp) : 1;
        const x = interpolate(mv, [0, 1], [40 + i * 345, 20]), y = interpolate(mv, [0, 1], [640, RY(i) - 30]), sc = interpolate(mv, [0, 1], [1.5, 1]);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 170, textAlign: "center", opacity: t >= 55.9 ? rowOp(i) : 1, transform: `scale(${sc * sw})`, transformOrigin: "0 0" }}>
          <Person n={cur} s={150} at={50.2 + i * 0.3} hopAt={t >= k.covAt ? k.covAt : t >= 52.6 + i * 0.4 && t < 55.4 ? 52.6 + i * 0.4 : undefined} k={i} />
          <div style={{ ...K, fontSize: 30, color: INK, marginTop: -6 }}>{k.name}</div>
          {mv < 1 ? <div style={{ ...K, fontSize: 21, color: SUB, opacity: (1 - mv) * fade(f, 55.4 - 2.9 + i * 0.25) }}>{GRADE[i]}</div> : null}
        </div>;
      })}
      {t >= 70.7 && t < 79.6 ? <div style={{ position: "absolute", left: 210, top: 1150, opacity: interpolate(f, [F(79.2), F(79.6)], [1, 0], clamp), transform: `translateX(${interpolate(f - F(70.7), [0, 10], [-700, 0], { ...clamp, easing: OUTE })}px)` }}>
        <Card c={RED} w={830} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 22px" }}>
          <div style={{ ...K, fontSize: 34, color: RED, whiteSpace: "nowrap", lineHeight: 1.25 }}>判定は<br />1〜2年前</div>
          <div style={{ width: 4, height: 96, background: "#EEE" }} />
          <Img n="td_son1_univ" s={104} />
          <div style={{ ...K, fontSize: 32, color: INK, lineHeight: 1.35 }}>このころの長男は<br /><span style={{ color: GRN }}>まだ学生（扶養）</span>＝3人</div>
        </Card>
      </div> : null}
      <Ripple at={NEW(77.3)} x={X(5.6)} y={RY(2) + 122} c={GRN} />
      {t >= 96.6 && t < 98.6 ? [0, 1, 2, 3, 4, 5].map((j) => { const k2 = Math.max(0, f - F(96.6) - j * 1.5); const cx = X(5) + (X(6.5) - X(5)) * (0.15 + j * 0.14); return <div key={j} style={{ position: "absolute", left: cx - 26 + Math.sin(j * 1.7) * k2 * 1.2, top: RY(2) + 100 + k2 * k2 * 0.3, width: 52, height: 52, borderRadius: 999, background: GOLD, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 26, color: INK, transform: `rotate(${k2 * 9 * (j % 2 ? 1 : -1)}deg)`, opacity: k2 > 0 ? interpolate(k2, [0, 3, 18, 26], [0, 1, 1, 0], clamp) : 0 }}>¥</div>; }) : null}
      {KIDS.map((k, i) => t >= AMT[i] && t < 90.0 ? <div key={i} style={{ position: "absolute", left: Math.min(X(k.cov[1]) + 16, 800), top: RY(i) + 90, transform: `scale(${pop(f, AMT[i])})`, transformOrigin: "0 50%" }}><span style={{ background: "#fff", border: `5px solid ${GRN}`, borderRadius: 14, padding: "4px 14px", ...K, fontSize: 40, color: GRN, whiteSpace: "nowrap" }}>{k.amt}</span></div> : null)}
      {t >= 90.0 && t < 91 ? KIDS.map((k, i) => { const p = interpolate(f - F(90.0) - i * 2, [0, 12], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }); const sx = Math.min(X(k.cov[1]) + 90, 880), sy = RY(i) + 110; return p < 1 ? <div key={i} style={{ position: "absolute", left: sx + (540 - sx) * p - 40, top: sy + (1190 - sy) * p - 30, width: 80, height: 60, borderRadius: 12, background: GOLD, border: `4px solid ${INK}` }} /> : null; }) : null}
      {t >= 90.5 && t < 92.4 ? <Rays at={NEW(90.5)} cx={540} cy={1190} until={NEW(92.3)} /> : null}
      {t >= 90.5 && t < 92.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1140, textAlign: "center", zIndex: 3, opacity: interpolate(f, [F(92.2), F(92.6)], [1, 0], clamp), transform: `scale(${slam(f, 90.5) * (1 + Math.sin(f / 5) * 0.02)})` }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 72, padding: "8px 44px", borderRadius: 22, boxShadow: `6px 8px 0 ${INK}` }}>3人で 約{Math.round(700 * interpolate(f, [F(90.5), F(91.4)], [0, 1], { ...clamp, easing: OUTE }))}万円</span></div> : null}
      {/* 三男：たった1年半 → 申し込まないと0円 */}
      {t >= 93.8 && t < 101.9 ? <div style={{ position: "absolute", left: X(5) - 12, top: RY(2) + 80, width: X(6.5) - X(5) + 20, height: 84, border: `7px solid ${t < 96.1 ? GRN : RED}`, borderRadius: 18, boxSizing: "border-box", transform: `scale(${pop(f, 93.8)})`, opacity: t >= 98.5 ? 0 : 1 }} /> : null}
      {t >= 94.6 && t < 96.6 ? <div style={{ position: "absolute", left: (X(5) + X(6.5)) / 2 - 200, width: 400, top: RY(2) + 178, textAlign: "center", transform: `scale(${slam(f, 94.6)})` }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 54, padding: "6px 30px", borderRadius: 16, boxShadow: `5px 7px 0 ${INK}` }}>1年半 対象</span></div> : null}
      {t >= 96.1 && t < 98.5 ? <div style={{ position: "absolute", left: 200, width: 840, top: RY(2) + 178, textAlign: "center", transform: `scale(${slam(f, 96.1) * (1 + Math.sin(f / 4) * 0.025)}) rotate(${Math.sin(f / 6) * 1.2}deg)` }}><span style={{ display: "inline-block", background: "#fff", border: `6px solid ${RED}`, color: RED, ...K, fontSize: 36, padding: "4px 24px", borderRadius: 16, whiteSpace: "nowrap", lineHeight: 1.2 }}>知らずに申し込まないと<br /><span style={{ fontSize: 58 }}>約130万円 もらい損ね</span></span></div> : null}
      {/* 申し込みの旗：早いほど長い */}
      {false ? <div style={{ position: "absolute", left: X(flagP) - 4, top: RY(2) + 30, transform: `scale(${pop(f, 98.5)})`, transformOrigin: "0 100%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 8, height: 130, background: INK, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 8, top: 0, background: BLUE, color: "#fff", ...K, fontSize: 30, padding: "6px 14px", borderRadius: "0 12px 12px 0", whiteSpace: "nowrap" }}>申し込み</div>
        <div style={{ position: "absolute", left: -110, top: 140, width: 230, textAlign: "center", ...K, fontSize: 28, color: flagP < 5 ? GRN : RED, whiteSpace: "nowrap" }}>{flagP < 5 ? "高3のうちに" : "入学したあと"}</div>
      </div> : null}
      {false ? <div style={{ position: "absolute", left: 210, top: 1150, transform: `scale(${pop(f, 100.6)})`, transformOrigin: "0 50%" }}><span style={{ ...K, fontSize: 42, whiteSpace: "nowrap", color: RED, background: "#fff", padding: "4px 22px", borderRadius: 14, border: `5px solid ${RED}` }}>遅いほど 短くなる</span></div> : null}
      {/* 確認パネル */}
      {t >= 101.9 ? <div style={{ position: "absolute", left: 50, top: 520, width: 980, ...rise(f, 101.9) }}>
        <Card c={INK} w={980} h={600} style={{ position: "relative", padding: "30px 40px" }}>
          <div style={{ ...K, fontSize: 52, color: INK }}>まずは 確認しておくこと</div>
          <div style={{ height: 5, width: 520, background: GOLD, borderRadius: 3, margin: "10px 0 26px" }} />
          {([["うちが対象かどうか", 102.1, 102.78], ["お子さんの年齢", 103.24, 103.51], ["申し込みの時期", 103.69, 104.0]] as [string, number, number][]).map(([l, at, ck], i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18, ...K, fontSize: 50, color: INK, opacity: fade(f, at), transform: `scale(${pop(f, at)})`, transformOrigin: "0 50%" }}><span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 70, height: 70, borderRadius: 14, border: `6px solid ${GRN}`, color: GRN, fontSize: 52 }}>{t >= ck ? "✓" : ""}</span>{l}</div>)}
          {t >= 104.3 ? <div style={{ position: "absolute", left: 40, bottom: 40, transform: `scale(${slam(f, 104.3)}) rotate(-4deg)`, transformOrigin: "0 100%" }}><span style={{ display: "inline-block", background: GRN, color: "#fff", ...K, fontSize: 50, padding: "8px 30px", borderRadius: 16, boxShadow: `5px 7px 0 ${INK}` }}>今のうちに確認</span></div> : null}
        </Card>
        <div style={{ position: "absolute", right: 10, bottom: 20 }}><Person n="td_parents_check" s={290} at={102.6} hopAt={104.3} /></div>
      </div> : null}
    </div>
  );
};
const AMT = [85.4, 86.9, 88.4];

const SUBS: [number, string][] = [
  [VO + 0.0, "それが、2025年度から広がった"], [VO + 2.34, "*多子世帯の大学無償化*"], [VO + 4.0, "正式には、高等教育の修学支援新制度"], [VO + 6.82, "2024年度は、子ども3人以上で年収制限があったんだけど"], [VO + 11.08, "それが2025年度からは*年収に関係なく*対象に"], [VO + 15.22, "ただ、ここで分けて考えたいのが"], [VO + 17.32, "支援には*減免*と*給付*の2つがあること"], [VO + 20.08, "減免は、授業料と入学金が安くなる支援"], [VO + 23.24, "子どもを3人以上扶養していれば、*年収に関係なく*受けられます"], [VO + 27.54, "私立なら、授業料は年70万円、入学金は26万円まで"], [VO + 32.12, "2つ目の給付は、生活費としてもらえる奨学金"], [VO + 35.2, "こちらは今までどおり、!年収!で金額が決まります"], [VO + 38.48, "では、実際にいくら支援されるのか"], [VO + 40.7, "2歳差の3人きょうだいで計算してみます"], [VO + 43.36, "長男が大学に入るとき、次男は高2、三男は中3"], [VO + 47.0, "3人とも扶養しているので、長男は4年間まるごと対象"], [VO + 51.02, "次男が大学に入るときも、長男はまだ大学生なので対象"], [VO + 55.42, "三男が大学に入るとき、長男はもう!社会人1年目!"], [VO + 59.1, "ここがポイントで"], [VO + 60.3, "判定は*1〜2年前の扶養*で見るので"], [VO + 62.52, "長男が学生だったころの3人で数えられて"], [VO + 65.8, "*三男も対象*になることがあります"], [VO + 67.74, "ただし、次男と三男の支援は"], [VO + 70.1, "長男が*社会人2年目の秋*まで"], [VO + 72.38, "私立で計算すると"], [VO + 73.6, "3人で、*約700万円*"], [VO + 75.34, "今回のケースだと、三男も*1年半*支援が受けられました"], [VO + 79.22, "知らずに申し込まなかったら、!約130万円もらい損ねる!ことに"], [VO + 82.96, "だから、まずは自分の家が対象かどうか"], [VO + 85.72, "お子さんの年齢と申し込みの時期"], [VO + 88.24, "*今のうちに確認*しておいてください"],
];
const END = VOEND + CLOSE;
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(NEW(t)), volume });
const CUES = [
  sf("u02s", 13.3), sf("u02s", 16.6), sf("u05s", 20.7, 0.18), sf("u02s", 21.6),
  sf("u03s", 25.2, 0.17), sf("u02s", 27.8), sf("u02s", 28.7), sf("u05s", 33.9, 0.18), sf("u02s", 42.6), sf("u02s", 46.4),
  sf("u03s", 49.9, 0.17), sf("u02s", 55.4), sf("u02s", 59.0), sf("u02s", 63.1), sf("u05s", 67.1, 0.17), sf("u02s", 70.7), sf("u02s", 77.3),
  sf("u02s", 82.3), sf("u04", 90.5, 0.16),
  sf("u03s", 92.4, 0.17), sf("u10", 94.6, 0.14), sf("u05s", 96.1, 0.17), sf("u03s", 101.95, 0.16), sf("u02s", 102.78), sf("u02s", 103.51), sf("u02s", 104.0), sf("u05s", 104.3, 0.16),
];
const PUNCH: [number, number][] = ([[20.7, 1.03], [33.9, 1.04], [67.1, 1.03], [90.5, 1.05], [94.6, 1.03], [96.1, 1.04]] as [number, number][]).map(([a, v]) => [NEW(a), v]);
export const TASHI_FRAMES = F(END + 0.5);
// 場面ごとに、ゆっくり寄っていく（止まって見えないように）
const SCENES: [number, number][] = [[9.35, 24.9], [24.9, 49.6], [49.6, 101.9], [101.9, 107]];
const drift = (ot: number) => { const sc = SCENES.find(([a, b]) => ot >= a && ot < b); if (!sc) return 1; const p = (ot - sc[0]) / (sc[1] - sc[0]); const up = Easing.inOut(Easing.quad)(Math.min(1, p / 0.92)); const down = p > 0.92 ? Easing.inOut(Easing.quad)((p - 0.92) / 0.08) : 0; return 1 + 0.035 * up * (1 - down); };
export const TashiReel: React.FC = () => {
  const f = useRealFrame();
  const fo = useCurrentFrame(); // 旧の秒の世界
  const L = camX(fo);
  let s = 1; PUNCH.forEach(([a, v]) => { s *= interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, v, 1], clamp); });
  const sway = Math.sin(f / 40) * 5, swayY = Math.cos(f / 53) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <SfxTrack cues={CUES} />
      <Sequence from={F(VO)}><Audio src={staticFile("tashi-narration.wav")} /></Sequence>
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px) scale(${s * drift(tt(fo))})`, transformOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
          <div style={{ position: "absolute", left: -200, top: -100, width: 6000, height: 2200, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
          <Talk /><Seido /><Split /><Kids />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1272, display: "flex", justifyContent: "center" }}>
        <div style={{ ...B, fontSize: 30, color: INK, background: "rgba(255,255,255,0.9)", borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>{f < F(8) ? "※子ども3人以上を扶養している家庭／所得制限なし" : f < F(16) ? "※成績・資産・学校などの条件あり" : f < F(35) ? "※上限まで減免（施設費などは対象外）" : f < F(80) ? "※金額は上限で計算した例" : "※出典：文部科学省・日本学生支援機構"}</div>
      </div>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.82)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
