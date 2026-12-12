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
//  退職金2,000万円「置き場所で変わる」— 全部図解・AI音声（台本：assets/script_taishoku_beikokusai.md）
//  1枚の紙をカメラが横へ旅する：はじめに → Aさん（全部預金）→ Bさん（半分米国債）→ Bのグラフ → くらべる
//  計算：預金0.4%・米国債5%・税金と為替は考えないイメージ（注意書きを大きく出す）
//  色：預金＝青／米国債・利息＝金／減る・底＝赤／Bの余裕＝緑
//  余白：左右80px以内に物を置かない（scripts/edge-check.py）
//  秒数：台本の文字数から見込む（AI音声が届いたら LINES を実測に置きかえる）
// ════════════════════════════════════════════════════════════════════
const GRN = BND, DEP = "#5FA8E0", GOLD = "#E9B53F", GOLDD = "#C8921A", GRAY = "#B9B3A6";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const tt = (f: number) => f / 30;

// ── 台本（字幕）── [キー, 字幕, 前の間]
const LINES: [string, string, number?][] = [
  ["o1", "もしも退職金*2,000万円*を"], ["o2", "2人が別々の場所に置いたら"],
  ["o3", "2人とも65歳", 0.2], ["o4", "旅行や暮らしに毎年100万円使います"],
  ["a1", "Aさんは2,000万円を全部、銀行の預金に", 0.4], ["a2", "預金の利息はほとんどつきません"],
  ["a3", "旅行に行くたびに退職金が減っていきます"],
  ["a4", "75歳で約1,060万円"], ["a5", "85歳で!約90万円!"], ["a6", "20年でついた利息は、たった約90万円"],
  ["a7", "まだ元気なのに、退職金は残りわずか", 0.2], ["a8", "翌年には!底をつきます!"],
  ["a9", "あと何年生きられるかではなく"], ["a10", "!あと何年お金が持つのか!が気になり始めます"],
  ["b1", "Bさんは、半分の1,000万円を", 0.5], ["b2", "年5％の利息がつく、20年満期の*米国債*に"],
  ["b3", "毎年*50万円*の利息が、20年間入ってきます"], ["b4", "使う100万円のうち、半分は利息から"], ["b5", "預金から出すのは、残りの50万円だけ"],
  ["b6", "夫婦で温泉に", 0.2], ["b7", "学生時代の友達と旅行に"], ["b8", "息子夫婦と孫を連れて、家族旅行に"],
  ["b9", "20年で受け取った利息は、合計*1,000万円*", 0.2],
  ["b10", "そして85歳", 0.3], ["b11", "米国債が満期を迎え、1,000万円がそのまま戻ってきます"],
  ["b12", "手元にはまだ*約1,040万円*"], ["b13", "もしものときは、妻にお金を残せる"], ["b14", "孫へのプレゼントやお年玉にも"], ["b15", "お金を使う余裕があります"],
  ["c1", "同じ2,000万円から、同じ2,000万円を使ったのに", 0.4], ["c2", "残ったお金の差は*約960万円*"],
  ["c3", "!減っていくお金!で暮らすか", 0.3], ["c4", "*入ってくるお金*で暮らすか"],
  ["c5", "お金の置き場所ひとつで", 0.3], ["c6", "*老後の暮らし方*が変わります"],
];
const TM: Record<string, number> = {};
const SUBS: [number, string][] = [];
let END = 0;
{
  let t = 0.3;
  LINES.forEach(([k, s, gap = 0]) => {
    t += gap; TM[k] = t;
    SUBS.push([t, s]);
    t += s.replace(/[!*]/g, "").length / 7.6 + 0.25;
  });
  END = t + 1.0;
}
const T = (k: string) => TM[k];

// ── 計算（預金0.4%・国債5%・税金と為替なし）──
const R = 0.004;
const SA: number[] = [2000], SB: number[] = [1000];
for (let y = 1; y <= 20; y++) {
  SA.push(SA[y - 1] * (1 + R) - 100);
  SB.push(SB[y - 1] * (1 + R) - 100 + 50);
}
const lerpArr = (arr: number[], age: number) => {
  const i = Math.max(0, Math.min(19.999, age - 65));
  const a = Math.floor(i);
  return arr[a] + (arr[a + 1] - arr[a]) * (i - a);
};
const man = (v: number) => `${Math.round(v).toLocaleString()}万円`;

// ── 小物 ──
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [0, 1.12, 1], clamp);
const slam = (f: number, at: number) => interpolate(f - F(at), [0, 3, 7], [2.2, 0.9, 1], clamp);
const fadeIn = (f: number, at: number) => interpolate(f - F(at), [0, 6], [0, 1], clamp);
const fadeOut = (f: number, at: number) => interpolate(f - F(at), [0, 6], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const rise = (f: number, at: number): React.CSSProperties => ({ opacity: fadeIn(f, at), transform: `translateY(${interpolate(f - F(at), [0, 9], [50, 0], { ...clamp, easing: OUTE })}px)` });
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
const Sticky: React.FC<{ c: string; children: React.ReactNode; size?: number }> = ({ c, children, size = 50 }) => (
  <div style={{ position: "relative", display: "inline-block", background: "#FFE58A", padding: "12px 28px 8px", transform: "rotate(-3deg)", boxShadow: "3px 6px 12px rgba(90,70,20,0.2)", ...K, fontSize: size, color: c, whiteSpace: "nowrap" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 90, height: 28, marginLeft: -45, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)" }} />
    {children}
  </div>
);
const Stamp: React.FC<{ c: string; at: number; children: React.ReactNode; fs?: number; rot?: number; out?: number }> = ({ c, at, children, fs = 56, rot = -5, out }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.3)) return null;
  return <div style={{ display: "inline-block", transform: `scale(${slam(f, at)}) rotate(${rot}deg)`, opacity: fadeIn(f, at) * (out !== undefined ? fadeOut(f, out) : 1) }}><span style={{ display: "inline-block", border: `9px solid ${c}`, borderRadius: 18, padding: "6px 30px", ...K, fontSize: fs, lineHeight: 1.2, color: c, background: "rgba(255,255,255,0.94)", whiteSpace: "nowrap", textAlign: "center" }}>{children}</span></div>;
};
const Person: React.FC<{ n: string; s: number; at: number; k?: number; out?: number; label?: string }> = ({ n, s, at, k = 0, out, label }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.3)) return null;
  const inP = interpolate(f - F(at), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const o = out !== undefined ? fadeOut(f, out) : 1;
  return <div style={{ opacity: Math.min(1, inP * 1.5) * o, transform: `translateY(${(1 - inP) * 60 + Math.sin(f / 10 + k) * 5}px) scale(${inP * (1 + Math.sin(f / 14 + k) * 0.015)})`, transformOrigin: "50% 100%" }}><GenSlot name={n} size={s} label={label} /></div>;
};
const Show: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until = 9999, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until + 0.3) return null;
  const r = rise(f, at);
  return <div style={{ ...r, opacity: (r.opacity as number) * (until < 9999 ? fadeOut(f, until) : 1) }}>{children}</div>;
};
const Card: React.FC<{ children: React.ReactNode; w?: number; c?: string; pad?: string; bg?: string }> = ({ children, w, c = INK, pad = "16px 24px", bg = "#fff" }) => (
  <div style={{ width: w, background: bg, border: `5px solid ${c}`, borderRadius: 20, padding: pad, boxSizing: "border-box", boxShadow: `5px 7px 0 ${INK}` }}>{children}</div>
);
// 円のコイン（お札は描かない）
const Coin: React.FC<{ s?: number; label?: string }> = ({ s = 70, label = "¥" }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFE9A6, ${GOLD} 60%, ${GOLDD})`, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: INK, boxSizing: "border-box" }}>{label}</div>
);
// 金額のかたまり（積んだ金の延べ板風・お札ではない）
const Block: React.FC<{ w: number; h: number; c: string; children?: React.ReactNode; fs?: number; ink?: string }> = ({ w, h, c, children, fs = 40, ink = "#fff" }) => (
  <div style={{ width: w, height: Math.max(0, h), borderRadius: 14, background: c, border: `4px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: ink, whiteSpace: "nowrap", overflow: "hidden" }}>{children}</div>
);

// ── グラフ（65〜85歳・0〜2,000万円）──
const GX0 = 150, GX1 = 930, GY0 = 1170, GY1 = 650;
const gx = (age: number) => GX0 + ((age - 65) / 20) * (GX1 - GX0);
const gy = (v: number) => GY0 - (v / 2000) * (GY0 - GY1);
const Axes: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const o = fadeIn(f, at);
  return (
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, opacity: o, overflow: "visible" }}>
      {[0, 500, 1000, 1500, 2000].map((v) => <g key={v}><line x1={GX0} x2={GX1} y1={gy(v)} y2={gy(v)} stroke="#D8CFB8" strokeWidth={2} strokeDasharray="8 8" /><text x={GX0 - 14} y={gy(v) + 9} textAnchor="end" fontSize={26} fontWeight={800} fill={SUB} fontFamily={FONT}>{v === 0 ? "0" : `${v}`}</text></g>)}
      <text x={GX0 - 14} y={GY1 - 34} textAnchor="end" fontSize={24} fontWeight={800} fill={SUB} fontFamily={FONT}>万円</text>
      <line x1={GX0} x2={GX1} y1={GY0} y2={GY0} stroke={INK} strokeWidth={4} />
      {[65, 70, 75, 80, 85].map((a) => <text key={a} x={gx(a)} y={GY0 + 44} textAnchor="middle" fontSize={30} fontWeight={900} fill={INK} fontFamily={FONT}>{a}歳</text>)}
    </svg>
  );
};
// 線と面（progressAge まで描く）
const Series: React.FC<{ arr: number[]; upto: number; c: string; base?: number; fill?: string; dim?: number; w?: number }> = ({ arr, upto, c, base = 0, fill, dim = 1, w = 7 }) => {
  if (upto <= 65) return null;
  const pts: [number, number][] = [];
  for (let a = 65; a <= upto + 1e-6; a += 0.25) pts.push([gx(a), gy(lerpArr(arr, Math.min(a, upto)) + base)]);
  pts.push([gx(upto), gy(lerpArr(arr, upto) + base)]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const area = `${d} L${gx(upto)},${gy(base)} L${gx(65)},${gy(base)} Z`;
  return (
    <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, opacity: dim, overflow: "visible" }}>
      {fill ? <path d={area} fill={fill} /> : null}
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={gx(upto)} cy={gy(lerpArr(arr, upto) + base)} r={12} fill="#fff" stroke={c} strokeWidth={6} />
    </svg>
  );
};
const PtLabel: React.FC<{ age: number; v: number; at: number; c: string; text: string; dx?: number; dy?: number }> = ({ age, v, at, c, text, dx = 0, dy = -90 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <div style={{ position: "absolute", left: gx(age) - 130 + dx, top: gy(v) + dy, width: 260, textAlign: "center", transform: `scale(${pop(f, at)})` }}>
    <span style={{ display: "inline-block", background: "#fff", border: `5px solid ${c}`, borderRadius: 14, padding: "4px 14px", ...K, fontSize: 38, color: c, whiteSpace: "nowrap", boxShadow: `4px 5px 0 ${INK}` }}>{text}</span>
  </div>;
};

// ── 世界の座標 ──
const XO = 0, XA = 1080, XB = 2160, XG = 3240, XC = 4320;
const camKeys = (): [number, number][] => [
  [0, XO], [T("a1") - 0.6, XO], [T("a1"), XA], [T("b1") - 0.6, XA], [T("b1"), XB], [T("b9") - 0.6, XB], [T("b9"), XG], [T("c1") - 0.6, XG], [T("c1"), XC],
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

// ── はじめに：2,000万円が2人に分かれる ──
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("a1") + 0.5) return null;
  const split = grow(f, T("o2") + 0.2, 18);
  const pulse = 1 + Math.sin(f / 6) * 0.02;
  return (
    <div style={{ position: "absolute", left: XO, top: 0, width: 1080, height: 1920 }}>
      <Abs x={0} y={230} style={{ width: 1080, textAlign: "center" }}>
        <div style={{ ...K, fontSize: 40, color: SUB, opacity: fadeIn(f, 0.1) }}>もしも 退職金</div>
        <div style={{ display: "inline-block", marginTop: 8, transform: `scale(${pop(f, 0.3) * pulse})` }}>
          <Block w={520} h={130} c={GOLD} fs={84} ink={INK}>2,000万円</Block>
        </div>
      </Abs>
      {/* 分かれる矢印 */}
      {t >= T("o2") ? <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M540,400 C540,470 ${540 - 250 * split},470 ${540 - 250 * split},540`} fill="none" stroke={DEP} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 0" />
        <path d={`M540,400 C540,470 ${540 + 250 * split},470 ${540 + 250 * split},540`} fill="none" stroke={GOLDD} strokeWidth={10} strokeLinecap="round" />
      </svg> : null}
      <Abs x={120} y={560}><Person n="rt_man_a" s={340} at={T("o2") + 0.3} label="Aさん" /></Abs>
      <Abs x={620} y={560}><Person n="rt_man_b" s={340} at={T("o2") + 0.5} k={1} label="Bさん" /></Abs>
      <Abs x={190} y={910}><Show at={T("o2") + 0.4}><div style={{ ...K, fontSize: 46, color: DEP, width: 200, textAlign: "center" }}>Aさん</div></Show></Abs>
      <Abs x={690} y={910}><Show at={T("o2") + 0.6}><div style={{ ...K, fontSize: 46, color: GOLDD, width: 200, textAlign: "center" }}>Bさん</div></Show></Abs>
      {/* 65歳・毎年100万円 */}
      {t >= T("o3") ? <Abs x={0} y={990} style={{ width: 1080, display: "flex", justifyContent: "center", gap: 30 }}>
        <div style={{ transform: `scale(${pop(f, T("o3"))})` }}><Card pad="10px 26px"><span style={{ ...K, fontSize: 46, color: INK }}>2人とも 65歳</span></Card></div>
        {t >= T("o4") ? <div style={{ transform: `scale(${pop(f, T("o4") + 0.6)})` }}><Card pad="10px 26px" c={RED}><span style={{ ...K, fontSize: 46, color: RED }}>毎年 −100万円</span></Card></div> : null}
      </Abs> : null}
      {/* 注意書き（大きく） */}
      <Abs x={110} y={1130}><Show at={T("o4") + 1.2}><div style={{ width: 860, background: "rgba(255,255,255,0.95)", border: `4px dashed ${SUB}`, borderRadius: 16, padding: "10px 20px", boxSizing: "border-box", ...K, fontSize: 30, color: INK, lineHeight: 1.35, textAlign: "center" }}>※イメージです。預金金利0.4%・米国債5%で計算。<br />税金・為替は考えていません</div></Show></Abs>
    </div>
  );
};

// ── Aさん：全部預金 ──
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("a1") - 1 || t > T("b1") + 0.5) return null;
  const upto = interpolate(t, [T("a3"), T("a4") + 0.3, T("a5") + 0.3], [65, 75, 85], ease);
  const danger = t >= T("a7");
  const shake = t >= T("a8") && t < T("a8") + 0.8 ? Math.sin(f * 2.2) * 6 : 0;
  const v = lerpArr(SA, upto);
  return (
    <div style={{ position: "absolute", left: XA, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={230}><div style={{ transform: `scale(${pop(f, T("a1") - 0.45)})` }}><Sticky c={DEP}>Aさん：全部 預金</Sticky></div></Abs>
      <Abs x={700} y={190}><Person n="rt_man_a" s={230} at={T("a1")} out={T("a7")} /></Abs>
      <Abs x={700} y={190}><Person n="rt_man_a_worry" s={230} at={T("a7")} /></Abs>
      <Abs x={110} y={370}><Show at={T("a2")}><Card pad="8px 20px"><span style={{ ...K, fontSize: 34, color: INK }}>預金の利息　<span style={{ color: SUB }}>ほとんどつかない</span></span></Card></Show></Abs>
      <Axes at={T("a3") - 0.4} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${shake}px)` }}>
        <Series arr={SA} upto={upto} c={danger ? RED : DEP} fill={danger ? "rgba(232,72,72,0.14)" : "rgba(95,168,224,0.18)"} />
      </div>
      {/* 今の残高（数字が減っていく） */}
      {t >= T("a3") && t < T("a6") ? <Abs x={110} y={450}><div style={{ ...K, fontSize: 30, color: SUB }}>{Math.round(upto)}歳の残高</div><div style={{ ...K, fontSize: 64, color: DEP, lineHeight: 1.1 }}>{man(v)}</div></Abs> : null}
      {/* 旅行のたびに −100万（コインが落ちる） */}
      {t >= T("a3") && t < T("a5") + 0.5 ? [0, 1, 2, 3, 4, 5].map((i) => {
        const st = T("a3") + i * 0.55;
        if (t < st) return null;
        const p = Math.min(1, (t - st) / 0.9);
        return <div key={i} style={{ position: "absolute", left: gx(65 + i * 3.2) - 20, top: gy(lerpArr(SA, 65 + i * 3.2)) - 10 + p * 120, opacity: 1 - p, ...K, fontSize: 36, color: RED, whiteSpace: "nowrap" }}>−100万</div>;
      }) : null}
      <PtLabel age={75} v={SA[10]} at={T("a4") + 0.3} c={DEP} text="約1,060万円" dy={-100} />
      <PtLabel age={85} v={SA[20]} at={T("a5") + 0.3} c={RED} text="約90万円" dx={-60} dy={-110} />
      {/* 20年の利息 */}
      <Abs x={110} y={460}><Show at={T("a6")} until={T("a9") - 0.2}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><Coin s={60} /><span style={{ ...K, fontSize: 36, color: INK }}>20年の利息　たった <span style={{ color: RED }}>約90万円</span></span></div></Show></Abs>
      {/* 底をつく */}
      <Abs x={180} y={gy(420)}><Stamp c={RED} at={T("a8") + 0.2} fs={50}>翌年 底をつく</Stamp></Abs>
      {/* あと何年お金が持つのか */}
      {t >= T("a9") ? <Abs x={110} y={440}><div style={{ ...rise(f, T("a9")), background: "#fff", border: `5px solid ${RED}`, borderRadius: 30, padding: "14px 26px", boxShadow: `5px 7px 0 ${INK}`, width: 560, boxSizing: "border-box" }}>
        <div style={{ ...K, fontSize: 32, color: SUB, textDecoration: t >= T("a10") ? "line-through" : "none" }}>あと何年 生きられるか</div>
        {t >= T("a10") ? <div style={{ ...K, fontSize: 46, color: RED, transform: `scale(${pop(f, T("a10"))})`, transformOrigin: "left center" }}>あと何年 お金が持つか</div> : null}
      </div></Abs> : null}
    </div>
  );
};

// ── Bさん：仕組み（預金1,000万＋米国債1,000万）と旅行 ──
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("b1") - 1 || t > T("b9") + 0.5) return null;
  const split = grow(f, T("b1") + 0.4, 14);
  const trip = t >= T("b6");
  return (
    <div style={{ position: "absolute", left: XB, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={230}><div style={{ transform: `scale(${pop(f, T("b1") - 0.45)})` }}><Sticky c={GOLDD}>Bさん：半分を 米国債</Sticky></div></Abs>
      <Abs x={720} y={170}><Person n="rt_man_b" s={230} at={T("b1")} k={1} /></Abs>
      {/* 2つの箱 */}
      <Abs x={110} y={400} style={{ display: "flex", gap: 40, alignItems: "flex-end", opacity: trip ? interpolate(t, [T("b6"), T("b6") + 0.4], [1, 0.0], clamp) : 1 }}>
        <div style={{ textAlign: "center", width: 390 }}><Show at={T("b1")}><div style={{ ...K, fontSize: 34, color: DEP, marginBottom: 8 }}>預金</div><Block w={390} h={150} c={DEP} fs={56}>1,000万円</Block></Show></div>
        <div style={{ textAlign: "center", width: 390, transform: `translateY(${(1 - split) * 40}px)`, opacity: split }}>{t >= T("b1") + 0.4 ? <><div style={{ ...K, fontSize: 34, color: GOLDD, marginBottom: 8 }}>米国債</div><Block w={390} h={150} c={GOLD} fs={56} ink={INK}>1,000万円</Block></> : null}</div>
      </Abs>
      {t >= T("b2") && !trip ? <Abs x={560} y={590}><div style={{ display: "flex", gap: 14, transform: `scale(${pop(f, T("b2") + 0.6)})`, transformOrigin: "left top" }}>
        <span style={{ background: GOLDD, color: "#fff", ...K, fontSize: 36, padding: "6px 18px", borderRadius: 12 }}>年5%</span>
        <span style={{ background: INK, color: "#fff", ...K, fontSize: 36, padding: "6px 18px", borderRadius: 12 }}>20年満期</span>
      </div></Abs> : null}
      {/* 毎年+50万の利息 → 使う100万の半分 */}
      {t >= T("b3") && !trip ? <>
        {[0, 1, 2].map((i) => {
          const st = T("b3") + 0.3 + i * 0.6;
          if (t < st) return null;
          const p = Math.min(1, ((t - st) % 1.8) / 1.0);
          return <div key={i} style={{ position: "absolute", left: 640 + i * 70, top: 680 + p * 160, opacity: 1 - p * 0.6 }}><Coin s={66} /></div>;
        })}
        <Abs x={600} y={690}><div style={{ ...K, fontSize: 50, color: GOLDD, transform: `scale(${pop(f, T("b3") + 0.3)})` }}>毎年 +50万円</div></Abs>
      </> : null}
      {t >= T("b4") && !trip ? <Abs x={110} y={900}><div style={rise(f, T("b4"))}>
        <div style={{ ...K, fontSize: 34, color: INK, marginBottom: 10 }}>毎年 使う100万円</div>
        <div style={{ display: "flex", width: 860, height: 110, border: `5px solid ${INK}`, borderRadius: 16, overflow: "hidden" }}>
          <div style={{ width: `${50 * grow(f, T("b4") + 0.3)}%`, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>利息 50万</div>
          <div style={{ flex: 1, background: t >= T("b5") ? DEP : "#EEE8DA", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: t >= T("b5") ? "#fff" : SUB, whiteSpace: "nowrap" }}>{t >= T("b5") ? "預金から 50万だけ" : ""}</div>
        </div>
      </div></Abs> : null}
      {/* 旅行3枚 */}
      {trip ? <Abs x={110} y={380} style={{ width: 860 }}>
        {([["rt_onsen", "夫婦で温泉", T("b6")], ["rt_friends_trip", "学生時代の友達と", T("b7")], ["rt_family_trip", "息子夫婦と孫と家族旅行", T("b8")]] as [string, string, number][]).map(([n, l, at], i) => t >= at ? <div key={i} style={{ position: "absolute", left: [0, 480, 200][i], top: [0, 90, 400][i], transform: `rotate(${[-4, 3, -2][i]}deg) scale(${pop(f, at)})`, background: "#fff", padding: "14px 14px 8px", boxShadow: `5px 7px 0 ${INK}`, border: `4px solid ${INK}`, borderRadius: 10 }}>
          <GenSlot name={n} size={[340, 300, 360][i]} />
          <div style={{ ...K, fontSize: 32, color: INK, textAlign: "center", marginTop: 4, whiteSpace: "nowrap" }}>{l}</div>
          <div style={{ position: "absolute", right: -18, top: -18 }}><Coin s={56} /></div>
        </div> : null)}
      </Abs> : null}
    </div>
  );
};

// ── Bさん：20年のグラフ・満期・残せるお金 ──
const SceneG: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("b9") - 1 || t > T("c1") + 0.5) return null;
  const upto = interpolate(t, [T("b9") + 0.2, T("b10") + 0.2], [65, 85], ease);
  const sum = Math.round(interpolate(t, [T("b9") + 0.2, T("b10") + 0.2], [0, 1000], ease));
  const mature = t >= T("b11") + 1.0;
  const glow = mature ? 0.5 + Math.sin(f / 5) * 0.5 : 0;
  const family = t >= T("b13");
  return (
    <div style={{ position: "absolute", left: XG, top: 0, width: 1080, height: 1920 }}>
      <Abs x={110} y={230}><div style={{ transform: `scale(${pop(f, T("b9") - 0.45)})` }}><Sticky c={GOLDD}>Bさんの20年</Sticky></div></Abs>
      {/* 利息の合計カウンター */}
      <Abs x={560} y={215}><Show at={T("b9")}><Card pad="8px 20px" c={GOLDD}><div style={{ ...K, fontSize: 28, color: SUB }}>受け取った利息の合計</div><div style={{ ...K, fontSize: 56, color: GOLDD, lineHeight: 1.1 }}>{sum.toLocaleString()}万円</div></Card></Show></Abs>
      <Axes at={T("b9") - 0.3} />
      {/* 米国債の帯（1,000万円は満期まで減らない） */}
      {upto > 65 ? <div style={{ position: "absolute", left: gx(65), top: gy(1000), width: gx(upto) - gx(65), height: gy(0) - gy(1000), background: `rgba(233,181,63,${0.55 + glow * 0.3})`, border: `4px solid ${GOLDD}`, boxSizing: "border-box", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "flex-start", paddingLeft: 30, overflow: "hidden" }}>
        {upto > 72 ? <span style={{ ...K, fontSize: 38, color: INK, whiteSpace: "nowrap" }}>米国債 1,000万円</span> : null}
      </div> : null}
      {/* 預金（国債の上に積む） */}
      <Series arr={SB} upto={upto} c={DEP} base={1000} fill="rgba(95,168,224,0.25)" />
      {/* 満期：戻ってくる */}
      {t >= T("b11") ? <Abs x={gx(85) - 400} y={gy(1000) + 50}><Stamp c={GOLDD} at={T("b11") + 1.0} fs={42} rot={-3}>満期で 戻ってくる</Stamp></Abs> : null}
      {/* 為替の注意（大きく） */}
      <Abs x={110} y={360}><Show at={T("b11") + 0.6} until={T("b13") - 0.2}><div style={{ width: 860, background: "#fff", border: `5px solid ${RED}`, borderRadius: 18, padding: "12px 22px", boxSizing: "border-box", boxShadow: `5px 7px 0 ${INK}` }}>
        <div style={{ ...K, fontSize: 34, color: RED }}>⚠ 米国債はドルで受け取ります</div>
        <div style={{ ...K, fontSize: 30, color: INK, marginTop: 4 }}>円に戻すと、為替で増えたり減ったりします</div>
      </div></Show></Abs>
      {/* 手元に約1,040万円 */}
      <PtLabel age={85} v={SB[20] + 1000} at={T("b12")} c={GRN} text="約1,040万円" dx={-90} dy={-100} />
      {/* 家族に残せる */}
      {family ? <Abs x={110} y={300} style={{ display: "flex", gap: 30 }}>
        <div style={{ textAlign: "center" }}><Person n="rt_wife_safe" s={230} at={T("b13")} /><Show at={T("b13") + 0.3}><div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>妻に残せる</div></Show></div>
        <div style={{ textAlign: "center" }}><Person n="rt_otoshidama" s={230} at={T("b14")} k={2} /><Show at={T("b14") + 0.3}><div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>孫へのお年玉</div></Show></div>
      </Abs> : null}
      {family ? <Abs x={630} y={420}><Stamp c={GRN} at={T("b15")} fs={48} rot={4}>余裕がある</Stamp></Abs> : null}
    </div>
  );
};

// ── くらべる・締め ──
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("c1") - 1) return null;
  const cu = interpolate(t, [T("c1") + 0.2, T("c2") - 0.2], [65, 85], ease);
  const last = t >= T("c3");
  return (
    <div style={{ position: "absolute", left: XC, top: 0, width: 1080, height: 1920 }}>
      {!last ? <>
        <Abs x={110} y={230}><div style={{ transform: `scale(${pop(f, T("c1") - 0.45)})` }}><Sticky c={INK}>2人をくらべると</Sticky></div></Abs>
        {/* 凡例 */}
        <Abs x={110} y={350}><Show at={T("c1")}><div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 60, height: 10, borderRadius: 5, background: RED }} /><span style={{ ...K, fontSize: 34, color: RED }}>Aさん：預金だけ → 減るばかり</span></div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 60, height: 10, borderRadius: 5, background: GRN }} /><span style={{ ...K, fontSize: 34, color: GRN }}>Bさん：利息を受け取りながら楽しむ</span></div>
        </div></Show></Abs>
        <Axes at={T("c1") - 0.3} />
        <Series arr={SA} upto={cu} c={RED} fill="rgba(232,72,72,0.10)" />
        <Series arr={SB} upto={cu} c={GRN} base={1000} fill="rgba(46,160,100,0.10)" />
        {/* Bさん：2年ごとに利息のコイン */}
        {[67, 69, 71, 73, 75, 77, 79, 81, 83].map((a, i) => cu >= a ? <div key={i} style={{ position: "absolute", left: gx(a) - 24, top: gy(lerpArr(SB, a) + 1000) - 70 - Math.min(1, (cu - a) * 2) * 10, opacity: Math.max(0.35, 1 - (cu - a) * 0.2), transform: `scale(${Math.min(1, (cu - a) * 3)})` }}><Coin s={46} /></div> : null)}
        {/* Aさん：−100万が落ちていく */}
        {[68, 72, 76, 80].map((a, i) => cu >= a ? <div key={i} style={{ position: "absolute", left: gx(a) - 50, top: gy(lerpArr(SA, a)) + 18 + Math.min(1, (cu - a) / 2) * 50, opacity: Math.max(0, 1 - (cu - a) / 2.5), ...K, fontSize: 30, color: RED, whiteSpace: "nowrap" }}>−100万</div> : null)}
        {cu >= 85 ? <>
          <PtLabel age={85} v={SA[20]} at={T("c2") - 0.4} c={RED} text="約90万円" dx={-110} dy={-90} />
          <PtLabel age={85} v={SB[20] + 1000} at={T("c2") - 0.4} c={GRN} text="約1,040万円" dx={-110} dy={-100} />
        </> : null}
        {/* 差 */}
        {t >= T("c2") ? <>
          <div style={{ position: "absolute", left: gx(85) + 26, top: gy(SB[20] + 1000), width: 6, height: (gy(SA[20]) - gy(SB[20] + 1000)) * grow(f, T("c2"), 12), background: RED }} />
          <div style={{ position: "absolute", left: gx(85) + 16, top: gy(SB[20] + 1000), width: 26, height: 6, background: RED }} />
          {grow(f, T("c2"), 12) > 0.95 ? <div style={{ position: "absolute", left: gx(85) + 16, top: gy(SA[20]), width: 26, height: 6, background: RED }} /> : null}
          <Abs x={170} y={gy(720)}><Stamp c={RED} at={T("c2") + 0.4} fs={54} rot={-6}>差 約960万円</Stamp></Abs>
        </> : null}
      </> : <>
        {/* 減っていくお金 vs 入ってくるお金 */}
        <Abs x={110} y={400} style={{ display: "flex", gap: 40 }}>
          <div style={{ ...rise(f, T("c3")), width: 410, height: 470, background: "#fff", border: `6px solid ${RED}`, borderRadius: 24, boxShadow: `6px 8px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <svg width={200} height={200}><path d="M100,20 L100,150 M50,105 L100,160 L150,105" fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div style={{ ...K, fontSize: 46, color: RED, textAlign: "center", lineHeight: 1.25 }}>減っていく<br />お金で暮らす</div>
          </div>
          {t >= T("c4") ? <div style={{ ...rise(f, T("c4")), width: 410, height: 470, background: "#fff", border: `6px solid ${GRN}`, borderRadius: 24, boxShadow: `6px 8px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, height: 200, alignItems: "center" }}>{[0, 1, 2].map((i) => <div key={i} style={{ transform: `translateY(${Math.sin(f / 7 + i) * 10}px)` }}><Coin s={70} /></div>)}</div>
            <div style={{ ...K, fontSize: 46, color: GRN, textAlign: "center", lineHeight: 1.25 }}>入ってくる<br />お金で暮らす</div>
          </div> : null}
        </Abs>
        <Abs x={0} y={950} style={{ width: 1080, textAlign: "center" }}><Show at={T("c5")}><div style={{ ...K, fontSize: 50, color: INK, lineHeight: 1.4 }}>お金の<span style={{ color: GOLDD }}>置き場所</span>ひとつで<br /><span style={{ fontSize: 66, color: GRN }}>老後の暮らし方</span>が変わる</div></Show></Abs>
      </>}
    </div>
  );
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const L = camAt(f);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-L}px)` }}>
      <div style={{ position: "absolute", left: -200, top: -400, width: 6000, height: 2800, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }} />
      <Intro /><SceneA /><SceneB /><SceneG /><SceneC />
    </div>
  );
};

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u05s", 1.2, 0.15), sf("u02s", T("o2") + 0.3), sf("u02s", T("o2") + 0.5), sf("u02s", T("o3")), sf("u02s", T("o4") + 0.6),
  sf("u03s", T("a1") - 0.4, 0.17), sf("u02s", T("a2")), sf("u02s", T("a4") + 0.3), sf("u05s", T("a5") + 0.3, 0.17), sf("u02s", T("a6")), sf("u05s", T("a8") + 0.2, 0.18), sf("u02s", T("a10")),
  sf("u03s", T("b1") - 0.4, 0.17), sf("u02s", T("b1") + 0.4), sf("u02s", T("b2") + 0.6), sf("u10", T("b3") + 0.3, 0.14), sf("u02s", T("b4") + 0.3), sf("u02s", T("b6")), sf("u02s", T("b7")), sf("u02s", T("b8")),
  sf("u03s", T("b9") - 0.4, 0.16), sf("u05s", T("b11") + 1.0, 0.16), sf("u02s", T("b12")), sf("u02s", T("b13")), sf("u02s", T("b14")), sf("u10", T("b15"), 0.14),
  sf("u03s", T("c1") - 0.4, 0.16), sf("u05s", T("c2") + 0.4, 0.17), sf("u02s", T("c3")), sf("u02s", T("c4")), sf("u04", T("c6"), 0.15),
];
const PUNCH = () => [T("a8") + 0.2, T("b11") + 1.0, T("c2") + 0.4];
export const RETIRE_FRAMES = F(END + 0.5);
export const RetireReel: React.FC = () => {
  const f = useCurrentFrame();
  let s = 1; PUNCH().forEach((a) => { s *= interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, 1.02, 1], clamp); });
  const sway = Math.sin(f / 40) * 4, swayY = Math.cos(f / 53) * 4;
  const t = tt(f);
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <SfxTrack cues={CUES()} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px) scale(${s})`, transformOrigin: "50% 45%" }}>
        <World />
      </AbsoluteFill>
      {t >= T("a1") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...B, fontSize: 30, color: INK, background: "rgba(255,255,255,0.92)", borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>※イメージ（預金0.4%・米国債5%・税金と為替は考えない）</div>
      </div> : null}
      <div style={{ position: "absolute", left: 130, width: 820, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.82)" }} />
      <Captions subs={SUBS} end={END} maxW={760} size={0.74} kcol={{ g: GRN, r: RED }} top={1352} swap />
    </AbsoluteFill>
  );
};
