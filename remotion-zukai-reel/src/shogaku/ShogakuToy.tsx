import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { K, INK, RED, GRN, GOLD, GOLDD, tt, rnd, buildTiming } from "../moshi/reelKit";
import { LINES, VOICE, VEND, NOTES, CUES } from "./ShogakuTree2";

// ════════════════════════════════════════════════════════════════════
//  奨学金 お試し（12/30）＝ 参考3（3Dおもちゃ風・54秒）の型を全部のせて一から作ったもの。分析 assets/refs/ref3_3dtoy_analysis.md
//  型：①払って画面の外へ ②爆発して粒に ③上から落ちて着地 ④一瞬のブレ ⑤背景の色を同時に変える ⑥同じ物を持ち越す ⑦カメラはずっと少し寄る
//      ＋テロップの四隅カギ枠／カウンター＋積み上がり／NG吹き出しに×→倒れて落ちる／風船がふくらむ→割れる／AをBが上から落ちて入れ替える／チェックが光りながら入る
//  お試しリールなので背景は場面ごとに色を変える（ふつうのリールは黄＋緑）。声・テロップの時間は ShogakuTree2 と同じ。
// ════════════════════════════════════════════════════════════════════

const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const SHOGAKU_TOY_FRAMES = Math.ceil(END * 30);

const L = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const oc = (x: number) => 1 - Math.pow(1 - x, 3);
const ic = (x: number) => x * x * x;
const ob = (x: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const FLOOR = 1190;
const OR = "#F08A3C", Y1 = "#F2B12B", G1 = "#3FB27F", G2 = "#7FCF8F", BL = "#4C8FE0";

// ── 場面（背景の色・出方・消え方）──
type Exit = "sweep" | "burst" | "whip" | "none";
const SC: { a: number; b: number; bg: string; ex: Exit }[] = [
  { a: 0, b: 7.0, bg: "#1C2C55", ex: "sweep" },
  { a: 7.0, b: 14.9, bg: "#1B5A47", ex: "none" },
  { a: 14.9, b: 24.2, bg: "#3B2768", ex: "burst" },
  { a: 24.2, b: 33.1, bg: "#155B63", ex: "whip" },
  { a: 33.1, b: 43.1, bg: "#5E1D28", ex: "none" },
  { a: 43.1, b: 51.0, bg: "#5E3D10", ex: "sweep" },
  { a: 51.0, b: 62.2, bg: "#1A2648", ex: "burst" },
  { a: 62.2, b: 72.6, bg: "#1D5038", ex: "whip" },
  { a: 72.6, b: 80.6, bg: "#30266A", ex: "sweep" },
  { a: 80.6, b: 99, bg: "#5A4210", ex: "none" },
];

const Bg: React.FC<{ t: number }> = ({ t }) => {
  const i = Math.max(0, SC.findIndex((s) => t >= s.a && t < s.b));
  const cur = SC[i], prev = SC[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : L(t, cur.a, cur.a + 0.12);
  const flash = SC.reduce((m, s) => (s.ex === "burst" || s.ex === "whip") ? Math.max(m, 1 - Math.abs(t - s.b) / 0.08) : m, 0);
  const lay = (c: string, o: number) => <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse 90% 60% at 50% 30%, ${c}, ${c} 20%, #0B0D18 120%)` }} />;
  return <>
    {lay(prev.bg, 1)}{lay(cur.bg, k)}
    {/* 舞台の床とスポットライト */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 45% 40% at 50% 8%, rgba(255,255,255,0.13), rgba(255,255,255,0) 70%)" }} />
    <div style={{ position: "absolute", left: -100, right: -100, top: FLOOR - 40, height: 760, background: "linear-gradient(180deg, rgba(10,12,26,0.15), rgba(10,12,26,0.75))" }} />
    <div style={{ position: "absolute", left: 90, width: 900, top: FLOOR - 60, height: 170, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.22), rgba(255,255,255,0.05) 60%, rgba(255,255,255,0) 72%)" }} />
    {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.4 }} /> : null}
  </>;
};

// 場面の箱：⑦ずっと少し寄る／消え方（払う・爆発・ブレ）
const Scene: React.FC<{ t: number; i: number; children: React.ReactNode }> = ({ t, i, children }) => {
  const s = SC[i];
  if (t < s.a - 0.01 || t > s.b + 0.01) return null;
  const e = L(t, s.b - 0.2, s.b);
  const z = 1 + 0.04 * L(t, s.a, s.b);
  let tf = "", fl = "", op = 1;
  if (s.ex === "sweep") { tf = `translateX(${-1300 * ic(e)}px) rotate(${-6 * e}deg)`; fl = e > 0 ? `blur(${e * 10}px)` : ""; }
  if (s.ex === "burst") { tf = `scale(${1 + 0.7 * ic(e)})`; op = 1 - ic(e); fl = e > 0 ? `blur(${e * 6}px)` : ""; }
  if (s.ex === "whip") { tf = `translateY(${-1700 * ic(e)}px)`; fl = e > 0 ? `blur(${e * 14}px)` : ""; }
  const enter = i === 0 ? 1 : oc(L(t, s.a, s.a + 0.15));
  return <AbsoluteFill style={{ transformOrigin: "540px 800px", transform: `${tf} scale(${z})`, filter: fl || undefined, opacity: op * enter }}>{children}</AbsoluteFill>;
};

// ── 部品 ──
const At: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) =>
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...style }}>{children}</div>;

// ③上から落ちて着地（落ちる間はブレ・着地でつぶれて弾む）
const Drop: React.FC<{ t: number; at: number; x: number; y: number; shadow?: boolean; dur?: number; children: React.ReactNode }> = ({ t, at, x, y, shadow = true, dur = 0.3, children }) => {
  if (t < at) return null;
  const p = L(t, at, at + dur), b = L(t, at + dur, at + dur + 0.3);
  const dy = -(1 - p * p) * 1300 - Math.sin(b * Math.PI) * 26 * (1 - b);
  const sq = p < 1 ? 1.08 : 1 - 0.1 * Math.sin(b * Math.PI) * (1 - b);
  return <>
    {shadow ? <div style={{ position: "absolute", left: x - 150, top: FLOOR - 28, width: 300, height: 56, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(10px)", opacity: p, transform: `scale(${0.4 + 0.6 * p})` }} /> : null}
    <div style={{ position: "absolute", left: x, top: y + dy, transform: `translate(-50%,-50%) scale(${2 - sq}, ${sq})`, transformOrigin: "50% 100%", filter: p < 1 ? "blur(4px)" : undefined }}>{children}</div>
  </>;
};
// ポンと出る
const Pop: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, x, y, rot = 0, children }) => {
  if (t < at) return null;
  const p = L(t, at, at + 0.28);
  return <At x={x} y={y} style={{ transform: `translate(-50%,-50%) scale(${Math.max(0, ob(p))}) rotate(${rot}deg)`, opacity: Math.min(1, p * 4) }}>{children}</At>;
};
// 飛んできて止まる（ブレつき）
const Fly: React.FC<{ t: number; at: number; fx: number; fy: number; fr: number; x: number; y: number; dur?: number; children: React.ReactNode }> = ({ t, at, fx, fy, fr, x, y, dur = 0.4, children }) => {
  if (t < at) return null;
  const p = oc(L(t, at, at + dur));
  return <div style={{ position: "absolute", left: fx + (x - fx) * p, top: fy + (y - fy) * p, transform: `translate(-50%,-50%) rotate(${fr * (1 - p)}deg)`, filter: p < 0.85 ? `blur(${(1 - p) * 8}px)` : undefined }}>{children}</div>;
};
// ①倒れて落ちる（NGの物を払う）
const Fall = (t: number, at: number, dir = 1) => {
  const p = L(t, at, at + 0.55);
  return { transform: `translate(${dir * 120 * p}px, ${900 * p * p}px) rotate(${dir * 70 * oc(p)}deg)`, opacity: 1 - L(t, at + 0.4, at + 0.55) };
};

// おもちゃのブロック（つや・厚み・影）
const Block: React.FC<{ w: number; h: number; c: string; fs?: number; children?: React.ReactNode; sub?: string; img?: string; dim?: number }> = ({ w, h, c, fs = 60, children, sub, img, dim = 0 }) =>
  <div style={{ position: "relative", width: w, height: h, filter: dim ? `grayscale(${dim}) brightness(${1 - dim * 0.35})` : undefined }}>
    <div style={{ position: "absolute", inset: 0, top: 16, borderRadius: 30, background: "rgba(0,0,0,0.38)" }} />
    <div style={{ position: "absolute", inset: 0, bottom: 16, borderRadius: 30, background: `linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%), ${c}`, boxShadow: "inset 0 5px 0 rgba(255,255,255,0.45), inset 0 -6px 0 rgba(0,0,0,0.15), 0 22px 34px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
      {img ? <Img src={staticFile(`gen/${img}.png`)} style={{ width: h * 0.62, height: h * 0.62, objectFit: "contain" }} /> : null}
      <div style={{ textAlign: "center" }}>
        <div style={{ ...K, fontSize: fs, color: "#fff", lineHeight: 1.05, textShadow: "0 4px 0 rgba(0,0,0,0.25)" }}>{children}</div>
        {sub ? <div style={{ ...K, fontSize: fs * 0.42, color: "rgba(255,255,255,0.92)", marginTop: 6 }}>{sub}</div> : null}
      </div>
    </div>
    <div style={{ position: "absolute", left: 20, top: 10, width: w * 0.35, height: 12, borderRadius: 8, background: "rgba(255,255,255,0.5)" }} />
  </div>;
// 白いカード（画像＋名前）
const PicCard: React.FC<{ img: string; label: string; s?: number; dim?: number }> = ({ img, label, s = 320, dim = 0 }) =>
  <div style={{ width: s, height: s, borderRadius: 34, background: "linear-gradient(180deg,#FFFFFF,#EFEBE0)", boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.12), 0 24px 40px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", filter: dim ? `grayscale(${dim}) brightness(${1 - dim * 0.3})` : undefined }}>
    <Img src={staticFile(`gen/${img}.png`)} style={{ width: s * 0.66, height: s * 0.6, objectFit: "contain" }} />
    <div style={{ ...K, fontSize: s * 0.13, color: INK, marginTop: 4 }}>{label}</div>
  </div>;
const Chip: React.FC<{ c?: string; fg?: string; fs?: number; children: React.ReactNode }> = ({ c = "#fff", fg = INK, fs = 46, children }) =>
  <div style={{ background: c, color: fg, ...K, fontSize: fs, padding: "10px 28px", borderRadius: 22, whiteSpace: "nowrap", boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.16), 0 14px 24px rgba(0,0,0,0.4)" }}>{children}</div>;
const Stamp: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; fs?: number; children: React.ReactNode }> = ({ t, at, x, y, rot = -8, fs = 96, children }) => {
  if (t < at) return null;
  const p = L(t, at, at + 0.12);
  return <At x={x} y={y} style={{ transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * oc(p)})`, opacity: p }}>
    <div style={{ border: `10px solid ${RED}`, color: RED, ...K, fontSize: fs, padding: "4px 30px", borderRadius: 20, background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap", boxShadow: "0 16px 30px rgba(0,0,0,0.4)" }}>{children}</div>
  </At>;
};
// ②爆発して粒になる
const Burst: React.FC<{ t: number; at: number; x: number; y: number; n?: number; r?: number }> = ({ t, at, x, y, n = 46, r = 520 }) => {
  if (t < at || t > at + 1.2) return null;
  const q = t - at;
  const cs = [GOLD, "#FF6B57", "#7FD3FF", "#fff", G2, "#FF9ED0"];
  return <>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i * 3.3 + at) * Math.PI * 2, sp = (0.35 + rnd(i * 1.7 + at) * 0.65) * r;
    const d = oc(Math.min(1, q / 0.7));
    const px = x + Math.cos(a) * sp * d, py = y + Math.sin(a) * sp * d + 260 * q * q;
    const s = 10 + rnd(i * 5.1) * 18;
    return <div key={i} style={{ position: "absolute", left: px, top: py, width: s, height: s * 0.6, background: cs[i % cs.length], borderRadius: 3, transform: `rotate(${q * 600 * (i % 2 ? 1 : -1) + i * 40}deg)`, opacity: 1 - L(q, 0.7, 1.2) }} />;
  })}</>;
};
// 紙ふぶき（上から）
const Confetti: React.FC<{ t: number; at: number; dur?: number; n?: number }> = ({ t, at, dur = 2.5, n = 60 }) => {
  if (t < at || t > at + dur + 1.5) return null;
  const cs = [GOLD, "#FF6B57", "#7FD3FF", "#fff", G2, "#FF9ED0"];
  return <>{Array.from({ length: n }, (_, i) => {
    const s0 = at + rnd(i * 2.9) * dur, q = t - s0; if (q < 0) return null;
    const x = 60 + rnd(i * 7.3) * 960 + Math.sin(q * 3 + i) * 40, y = -40 + q * (420 + rnd(i) * 300);
    if (y > 1950) return null;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 10, background: cs[i % cs.length], borderRadius: 2, transform: `rotate(${q * 400 + i * 30}deg) scaleX(${Math.cos(q * 6 + i)})` }} />;
  })}</>;
};
// 金の放射線（キメ）
const Rays: React.FC<{ t: number; at: number; out: number; x?: number; y?: number }> = ({ t, at, out, x = 540, y = 700 }) => {
  if (t < at || t > out + 0.3) return null;
  const o = oc(L(t, at, at + 0.2)) * (1 - L(t, out, out + 0.3));
  return <div style={{ position: "absolute", left: x - 1100, top: y - 1100, width: 2200, height: 2200, opacity: o * 0.55, transform: `rotate(${(t - at) * 18}deg)`, background: `repeating-conic-gradient(rgba(255,214,102,0.7) 0deg 9deg, rgba(255,214,102,0) 9deg 22deg)`, WebkitMaskImage: "radial-gradient(circle, #000 10%, transparent 60%)" }} />;
};
const Spark = (t: number, at: number) => 1 + 0.08 * Math.sin(L(t, at, at + 0.3) * Math.PI);

// ════════ 1：奨学金は2つ→貸与型はさらに2つ（紺）════════
const S1: React.FC<{ t: number }> = ({ t }) => {
  const kids = (at: number, x: number, y: number, c: string, txt: string) => {
    if (t < at) return null;
    const p = oc(L(t, at, at + 0.35)), fx = 780, fy = 720;
    const arc = -Math.sin(p * Math.PI) * 160;
    return <div style={{ position: "absolute", left: fx + (x - fx) * p, top: fy + (y - fy) * p + arc, transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * 30}deg)` }}><Block w={250} h={140} c={c} fs={46}>{txt}</Block></div>;
  };
  return <>
    <At x={540} y={400}><div style={{ transform: `scale(${Spark(t, 0.05)})` }}><Block w={420} h={170} c={G1} fs={72} img="sg_root">奨学金</Block></div></At>
    <Drop t={t} at={1.5} x={290} y={720}><Block w={330} h={170} c={GRN} fs={60} sub="返さなくていい">給付型</Block></Drop>
    <Drop t={t} at={2.4} x={780} y={720}><Block w={330} h={170} c={Y1} fs={60} sub="借りて返す">貸与型</Block></Drop>
    <Burst t={t} at={5.3} x={780} y={720} n={30} r={300} />
    {kids(5.4, 610, 1010, G2, "利子なし")}
    {kids(6.05, 860, 1010, OR, "利子あり")}
  </>;
};

// ════════ 2：給付型は4つ（緑）── カードが舞って2×2に並ぶ ════════
const CARDS: [string, string, number, number, number, number, number][] = [
  ["sg_jasso", "JASSO", 8.56, 330, 610, -500, -300], ["sg_univ", "大学独自", 10.3, 750, 610, 1500, -200],
  ["sg_city", "自治体", 11.8, 330, 1000, -500, 1500], ["sg_foundation", "民間財団", 13.06, 750, 1000, 1500, 1400],
];
const S2: React.FC<{ t: number }> = ({ t }) => {
  const go = L(t, 14.55, 14.9); // ⑥JASSOだけ持ち越す：ほかは外へ、JASSOは真ん中へ
  return <>
    <Drop t={t} at={7.05} x={540} y={350} shadow={false}><Chip c={GRN} fg="#fff" fs={56}>給付型は 主に<span style={{ color: GOLD, fontSize: 76 }}> 4つ</span></Chip></Drop>
    {CARDS.map(([img, lb, at, x, y, fx, fy], i) => {
      if (i === 0) {
        const p = oc(go);
        return <Fly key={i} t={t} at={at} fx={fx} fy={fy} fr={-40} x={x + (540 - x) * p} y={y + (540 - y) * p}><div style={{ transform: `scale(${1 + 0.19 * p})` }}><PicCard img={img} label={lb} s={340} /></div></Fly>;
      }
      return <Fly key={i} t={t} at={at} fx={fx} fy={fy} fr={i % 2 ? 40 : -40} x={x} y={y}><div style={{ transform: `translate(${(x - 540) * 3 * ic(go)}px, ${(y - 540) * 3 * ic(go)}px)` }}><PicCard img={img} label={lb} s={340} /></div></Fly>;
    })}
  </>;
};

// ════════ 3：JASSOの給付型・減免／JASSOしか知らないと…要チェック（紫）════════
const S3: React.FC<{ t: number }> = ({ t }) => {
  const shrink = oc(L(t, 19.5, 19.85));
  return <>
    <At x={540 - 0 * shrink} y={540 - 110 * shrink}><div style={{ transform: `scale(${1 - 0.35 * shrink})` }}><PicCard img="sg_jasso" label="JASSO" s={400} /></div></At>
    {t < 19.6 ? <>
      <Drop t={t} at={16.62} x={330} y={960}><Img src={staticFile("gen/sg_tuition_cut.png")} style={{ width: 300, height: 300, objectFit: "contain" }} /></Drop>
      <Pop t={t} at={17.3} x={740} y={880}><Chip fs={44}>入学金・授業料の</Chip></Pop>
      <Pop t={t} at={17.7} x={740} y={980}><Chip c={GOLD} fs={60}>減免も</Chip></Pop>
    </> : null}
    {[["sg_univ", "大学独自", 250], ["sg_city", "自治体", 540], ["sg_foundation", "民間財団", 830]].map(([img, lb, x], i) => {
      const at = 20.85 + i * 0.12;
      if (t < at) return null;
      const dim = L(t, 21.9, 22.3);
      return <div key={i} style={{ position: "absolute", left: 0, top: 0, ...(t > 22.5 ? Fall(t, 22.5 + i * 0.1, i - 1 || 1) : {}) }}>
        <Pop t={t} at={at} x={x as number} y={900}><PicCard img={img as string} label={lb as string} s={250} dim={dim} /></Pop>
      </div>;
    })}
    {t >= 20.9 && t < 22.6 ? <Pop t={t} at={21.0} x={540} y={720}><Chip c="#fff" fs={40}>ほかにも申し込めたのに…</Chip></Pop> : null}
    <Stamp t={t} at={23.42} x={540} y={900} fs={110}>要チェック</Stamp>
  </>;
};

// ════════ 4：貸与型 第一種→第二種（AをBが上から落ちて入れ替える）（青緑）════════
const S4: React.FC<{ t: number }> = ({ t }) => {
  const knock = L(t, 29.95, 30.5);
  return <>
    <Drop t={t} at={24.25} x={540} y={330} shadow={false}><Chip c={Y1} fg="#fff" fs={56}>貸与型</Chip></Drop>
    {/* 台 */}
    <At x={540} y={FLOOR - 40}><div style={{ width: 460, height: 90, borderRadius: "50%", background: "linear-gradient(180deg,#F4EBD8,#BFAF8E)", boxShadow: "inset 0 -14px 0 rgba(0,0,0,0.2), 0 20px 30px rgba(0,0,0,0.5)" }} /></At>
    {knock < 1 ? <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${knock * 900}px, ${-300 * Math.sin(knock * Math.PI) + knock * knock * 600}px) rotate(${knock * 120}deg)`, transformOrigin: "540px 900px", filter: knock > 0 ? "blur(4px)" : undefined }}>
      <Drop t={t} at={25.2} x={540} y={1000}><Block w={380} h={200} c={G2} fs={66} sub="利子なし">第一種</Block></Drop>
    </div> : null}
    {t < 29.9 ? <>
      <Pop t={t} at={26.7} x={270} y={620}><Chip fs={50}>成績</Chip></Pop>
      <Pop t={t} at={27.2} x={810} y={620}><Chip fs={50}>家計</Chip></Pop>
      <Pop t={t} at={26.0} x={540} y={600}><Img src={staticFile("gen/sg_gate_narrow.png")} style={{ width: 280, height: 280, objectFit: "contain" }} /></Pop>
      <Stamp t={t} at={28.8} x={540} y={790} fs={80} rot={-6}>限られる</Stamp>
    </> : null}
    <Drop t={t} at={29.72} x={540} y={1000} dur={0.26}><Block w={380} h={200} c={OR} fs={66} sub="利子あり">第二種</Block></Drop>
    <Rays t={t} at={30.0} out={31.0} y={900} />
    {t >= 30.3 ? <>
      <Pop t={t} at={30.44} x={790} y={640}><Img src={staticFile("gen/sg_gate_wide.png")} style={{ width: 300, height: 300, objectFit: "contain" }} /></Pop>
      <Pop t={t} at={30.9} x={790} y={450}><Chip c="#fff" fs={44}>基準ゆるめ</Chip></Pop>
      <Drop t={t} at={32.3} x={270} y={660} shadow={false}><Img src={staticFile("gen/sg_coin_interest.png")} style={{ width: 260, height: 260, objectFit: "contain" }} /></Drop>
      <Pop t={t} at={32.6} x={270} y={460}><Chip c={RED} fg="#fff" fs={56}>＋利息</Chip></Pop>
    </> : null}
  </>;
};

// ════════ 5：金利が一気に上がる（風船がふくらむ→割れる）（赤）════════
const S5: React.FC<{ t: number }> = ({ t }) => {
  const POP = 42.95;
  const grow = oc(L(t, 37.7, 38.0)) * 0.35 + L(t, 39.0, 41.5) * 0.45 + oc(L(t, 41.5, 41.75)) * 0.2;
  const r = 70 + 245 * grow + Math.sin(t * 9) * 4 * (t > 41.6 ? 1 : 0);
  const v = t < 39.0 ? 0.369 : t < 41.5 ? 0.369 + (2.9 - 0.369) * L(t, 39.0, 41.4) : 3;
  const txt = t < 37.7 ? "?" : t < 41.5 ? `${v.toFixed(t < 39.0 ? 3 : 1)}%` : "3%";
  const cy = 740;
  return <>
    <Drop t={t} at={33.2} x={540} y={330} shadow={false}><Chip c={OR} fg="#fff" fs={52}>第二種の金利</Chip></Drop>
    {t < POP && t >= 34.2 ? <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><path d={`M540 ${cy + r} Q ${540 + Math.sin(t * 2) * 30} ${(cy + r + FLOOR) / 2} 540 ${FLOOR}`} stroke="rgba(255,255,255,0.7)" strokeWidth={4} fill="none" /></svg>
      <At x={540} y={cy}><div style={{ width: r * 2, height: r * 2.1, borderRadius: "50% 50% 48% 48%", background: `radial-gradient(circle at 35% 30%, #FF9C8E, #E8473C 45%, #A51F1C 100%)`, boxShadow: "0 30px 50px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${oc(L(t, 34.2, 34.5))})` }}>
        <div style={{ ...K, fontSize: r * (txt.length > 4 ? 0.42 : 0.72), color: "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.25)" }}>{txt}</div>
      </div></At>
      {t >= 37.7 && t < 39.0 ? <Pop t={t} at={37.75} x={540} y={1060}><Chip fs={40}>4年前に借り終わった人</Chip></Pop> : null}
      {t >= 41.5 ? <Pop t={t} at={41.55} x={540} y={1100}><Chip c={GOLD} fs={56}>今は</Chip></Pop> : null}
    </> : null}
    <Burst t={t} at={POP} x={540} y={cy} n={70} r={700} />
  </>;
};

// ════════ 6：480万円借りた場合（カウンター＋お札が積み上がる）（金）════════
const Brick: React.FC<{ hot?: boolean }> = ({ hot }) =>
  <div style={{ width: 250, height: 40, borderRadius: 10, background: hot ? "linear-gradient(180deg,#FF8A7A,#D9473B)" : "linear-gradient(180deg,#8ED7A4,#4E9A6A)", boxShadow: "inset 0 4px 0 rgba(255,255,255,0.4), 0 6px 0 rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.9)", ...K, fontSize: 20, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>¥</div>
  </div>;
const Stack: React.FC<{ t: number; at: number; n: number; x: number; hot?: number }> = ({ t, at, n, x, hot = 99 }) => <>{Array.from({ length: n }, (_, i) => {
  const s0 = at + i * 0.13; if (t < s0) return null;
  const p = L(t, s0, s0 + 0.18);
  return <div key={i} style={{ position: "absolute", left: x - 125, top: FLOOR - 46 - i * 42 - (1 - p * p) * 500, filter: p < 1 ? "blur(3px)" : undefined }}><Brick hot={i >= hot} /></div>;
})}</>;
const Counter: React.FC<{ t: number; a: number; b: number; to: number; fs: number; c: string; unit: string }> = ({ t, a, b, to, fs, c, unit }) => {
  const v = Math.round(to * oc(L(t, a, b)));
  return <span style={{ ...K, fontSize: fs, color: c, textShadow: "0 6px 0 rgba(0,0,0,0.3)" }}>{v}<span style={{ fontSize: fs * 0.5 }}>{unit}</span></span>;
};
const S6: React.FC<{ t: number }> = ({ t }) => {
  const big = 49.04;
  return <>
    <Drop t={t} at={43.2} x={540} y={330} shadow={false}><Chip c="#fff" fs={52}>例えば<span style={{ color: GRN, fontSize: 66 }}>480万円</span>借りた場合</Chip></Drop>
    <Pop t={t} at={45.8} x={300} y={470}><Chip c={GRN} fg="#fff" fs={46}>金利0.5%</Chip></Pop>
    <Pop t={t} at={46.9} x={780} y={470}><Chip c={RED} fg="#fff" fs={46}>金利3%</Chip></Pop>
    <Stack t={t} at={45.9} n={10} x={300} />
    <Stack t={t} at={46.95} n={13} x={780} hot={10} />
    {t >= 46.0 ? <At x={300} y={FLOOR - 46 - 10 * 42 - 40}><Counter t={t} a={46.0} b={47.3} to={505} fs={56} c="#fff" unit="万円" /></At> : null}
    {t >= 47.0 ? <At x={780} y={FLOOR - 46 - 13 * 42 - 40}><Counter t={t} a={47.0} b={48.7} to={639} fs={56} c="#fff" unit="万円" /></At> : null}
    <Rays t={t} at={big} out={50.7} y={760} />
    {t >= big ? <Pop t={t} at={big} x={540} y={760}><div style={{ background: "rgba(20,14,6,0.86)", borderRadius: 40, padding: "20px 50px", border: `6px solid ${GOLD}`, textAlign: "center", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
      <div style={{ ...K, fontSize: 52, color: "#fff" }}>返済総額の差</div>
      <div style={{ whiteSpace: "nowrap", color: "#fff", ...K, fontSize: 80 }}>約<Counter t={t} a={big} b={big + 0.9} to={130} fs={190} c={t > big + 0.9 ? GOLD : "#FF7A66"} unit="万円" /></div>
    </div></Pop> : null}
    <Confetti t={t} at={big + 0.85} dur={1.0} n={50} />
  </>;
};

// ════════ 7：一番の注意点（NG吹き出し×→倒れる／卒業する時に決まる）（紺）════════
const S7: React.FC<{ t: number }> = ({ t }) => {
  const X = L(t, 54.2, 54.45);
  const move = oc(L(t, 58.5, 58.85));
  return <>
    <Stamp t={t} at={51.1} x={540} y={330} rot={-3} fs={64}>ここが一番の注意点</Stamp>
    {t >= 53.0 && t < 55.5 ? <div style={{ position: "absolute", inset: 0, ...(t > 54.75 ? Fall(t, 54.75, -1) : {}) }}>
      <Pop t={t} at={53.0} x={540} y={680}><div style={{ position: "relative" }}>
        <div style={{ background: "#fff", borderRadius: 40, padding: "24px 44px", ...K, fontSize: 64, color: INK, whiteSpace: "nowrap", boxShadow: "0 20px 40px rgba(0,0,0,0.45)" }}>借りる時に 決まる</div>
        <div style={{ position: "absolute", left: 120, bottom: -30, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: "36px solid #fff" }} />
        {X > 0 ? <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={560} height={130}><path d="M20 20 L540 110 M540 20 L20 110" stroke={RED} strokeWidth={16} strokeLinecap="round" fill="none" pathLength={1} style={{ strokeDasharray: `${X} 1` }} /></svg> : null}
      </div></Pop>
    </div> : null}
    <div style={{ position: "absolute", inset: 0, transform: `translate(${220 * move}px, 0) scale(${1 - 0.22 * move})`, transformOrigin: "540px 1000px" }}>
      <Drop t={t} at={55.45} x={540} y={930}><Img src={staticFile("gen/sg_grad.png")} style={{ width: 380, height: 380, objectFit: "contain" }} /></Drop>
      <Pop t={t} at={56.2} x={540} y={1180}><Chip fs={40}>卒業＝借り終わり</Chip></Pop>
      <Pop t={t} at={57.6} x={540} y={640}><Chip c={GOLD} fs={60}>ここで金利が決まる</Chip></Pop>
    </div>
    <Rays t={t} at={57.6} out={58.5} y={760} />
    <Drop t={t} at={58.62} x={250} y={960}><Img src={staticFile("gen/sg_apply.png")} style={{ width: 300, height: 300, objectFit: "contain" }} /></Drop>
    <Pop t={t} at={58.95} x={250} y={700}><Chip c={GRN} fg="#fff" fs={44}>申込み時は低くても</Chip></Pop>
    <Pop t={t} at={60.4} x={720} y={480}><Chip c={RED} fg="#fff" fs={50}>この金利で返す</Chip></Pop>
  </>;
};

// ════════ 8：固定と見直し（棒が上限に近づく）（緑）════════
const S8: React.FC<{ t: number }> = ({ t }) => {
  const LIM = 780, base = FLOOR - 20, H = base - LIM;
  const barL = H * oc(L(t, 65.4, 66.0));
  const barR = H * (0.7 * oc(L(t, 67.62, 68.2)) + 0.2 * L(t, 69.7, 71.2)) + (t > 69.7 ? Math.sin(t * 8) * 4 : 0);
  const bar = (x: number, h: number, c: string) => <div style={{ position: "absolute", left: x - 90, top: base - h, width: 180, height: h, borderRadius: "24px 24px 10px 10px", background: `linear-gradient(90deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 40%), ${c}`, boxShadow: "0 18px 30px rgba(0,0,0,0.4)" }} />;
  return <>
    <Drop t={t} at={62.35} x={310} y={420}><Block w={330} h={170} c={OR} fs={60} img="sg_lock">固定</Block></Drop>
    <Drop t={t} at={63.8} x={770} y={420}><Block w={330} h={170} c={Y1} fs={56} img="sg_review">見直し</Block></Drop>
    {t >= 65.3 ? <>
      <div style={{ position: "absolute", left: 120, width: 840, top: LIM - 3, height: 0, borderTop: `6px dashed ${t > 69.7 ? "#FF7A66" : "rgba(255,255,255,0.7)"}`, opacity: oc(L(t, 65.3, 65.6)) }} />
      <At x={150} y={LIM - 34}><span style={{ ...K, fontSize: 36, color: "#fff" }}>上限3%</span></At>
    </> : null}
    {bar(310, barL, OR)}{bar(770, Math.max(0, barR), Y1)}
    {t >= 66.0 ? <Pop t={t} at={66.0} x={310} y={LIM + 90}><Chip c="#fff" fs={52}>3%</Chip></Pop> : null}
    {t >= 68.2 ? <Pop t={t} at={68.2} x={770} y={base - barR + 70}><Chip c="#fff" fs={52}>2%台</Chip></Pop> : null}
    {t >= 70.0 ? <Pop t={t} at={70.0} x={770} y={LIM - 80} rot={-5}><Chip c={RED} fg="#fff" fs={46}>近づくかも</Chip></Pop> : null}
  </>;
};

// ════════ 9：在学中なら変えられる（スイッチ・チェックが光って入る）（紫）════════
const S9: React.FC<{ t: number }> = ({ t }) => {
  const sw = t < 75.0 ? 0 : t < 75.8 ? oc(L(t, 75.0, 75.2)) : 1 - oc(L(t, 75.8, 76.0));
  const chk = (at: number) => oc(L(t, at, at + 0.2));
  const sweep = (at: number) => L(t, at, at + 0.35);
  return <>
    <Drop t={t} at={72.8} x={540} y={430} shadow={false}><div style={{ position: "relative", width: 560, height: 150, borderRadius: 80, background: "#fff", boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.12), 0 20px 40px rgba(0,0,0,0.45)" }}>
      <div style={{ position: "absolute", left: 10 + sw * 270, top: 10, width: 270, height: 130, borderRadius: 70, background: sw > 0.5 ? Y1 : OR, transition: "none", boxShadow: "inset 0 5px 0 rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-around", alignItems: "center", ...K, fontSize: 52 }}><span style={{ color: sw < 0.5 ? "#fff" : "#999" }}>固定</span><span style={{ color: sw > 0.5 ? "#fff" : "#999" }}>見直し</span></div>
    </div></Drop>
    <Pop t={t} at={74.9} x={540} y={620}><Chip c={GOLD} fs={50}>在学中の期限までなら変えられる</Chip></Pop>
    <Drop t={t} at={77.2} x={540} y={960}><div style={{ width: 620, borderRadius: 30, background: "linear-gradient(180deg,#FFFDF6,#EEE6D2)", padding: "30px 50px", boxShadow: "0 26px 50px rgba(0,0,0,0.5)" }}>
      <div style={{ ...K, fontSize: 40, color: RED, borderBottom: `4px solid ${RED}`, paddingBottom: 8, marginBottom: 14 }}>借り終える前に確認</div>
      {[["借り方", 77.6], ["金利", 79.0]].map(([w, at], i) => <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 24, padding: "12px 0", overflow: "hidden" }}>
        <div style={{ width: 62, height: 62, borderRadius: 14, border: `6px solid ${INK}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={50} height={50} viewBox="0 0 50 50"><path d="M8 26 L21 38 L43 10" stroke={G1} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" pathLength={1} style={{ strokeDasharray: `${chk(at as number)} 1` }} /></svg>
        </div>
        <div style={{ ...K, fontSize: 64, color: INK }}>{w}</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: -160 + 760 * sweep(at as number), background: "linear-gradient(90deg, rgba(127,255,190,0), rgba(127,255,190,0.65), rgba(127,255,190,0))", opacity: sweep(at as number) < 1 ? 1 : 0 }} />
      </div>)}
    </div></Drop>
    <Burst t={t} at={79.15} x={300} y={1060} n={24} r={260} />
  </>;
};

// ════════ 10：この順番で（階段にブロックが落ちる）（金）════════
const S10: React.FC<{ t: number }> = ({ t }) => {
  const steps: [number, number, number, string, string, string][] = [[82.6, 260, 260, "1", "給付型", GRN], [83.6, 540, 160, "2", "利子なし", G2], [85.0, 820, 60, "3", "利子あり", OR]];
  return <>
    {steps.map(([at, x, h, n, lb, c], i) => <React.Fragment key={i}>
      <div style={{ position: "absolute", left: x - 130, top: FLOOR - h, width: 260, height: h, borderRadius: "16px 16px 0 0", background: "linear-gradient(180deg,#F4EBD8,#BBA984)", boxShadow: "inset 0 8px 0 rgba(255,255,255,0.5), 0 20px 30px rgba(0,0,0,0.45)", opacity: oc(L(t, 80.7 + i * 0.1, 81.0 + i * 0.1)) }} />
      <Drop t={t} at={at} x={x} y={FLOOR - h - 100} shadow={false}><div style={{ position: "relative" }}>
        <Block w={240} h={170} c={c} fs={48}>{lb}</Block>
        <div style={{ position: "absolute", left: -20, top: -34, width: 80, height: 80, borderRadius: "50%", background: GOLD, border: `6px solid ${INK}`, ...K, fontSize: 48, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      </div></Drop>
    </React.Fragment>)}
    <Rays t={t} at={86.06} out={99} y={700} />
    <Pop t={t} at={86.06} x={540} y={470}><Chip c={GRN} fg="#fff" fs={66}>この順番で考える</Chip></Pop>
    <Confetti t={t} at={86.1} dur={2.0} n={60} />
  </>;
};

// ── テロップ：今の大事な言葉に四隅のカギ枠（黄）──
const ToyCap: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  SUBS.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > END) return null;
  const [st, raw] = SUBS[i];
  const nx = i + 1 < SUBS.length ? SUBS[i + 1][0] : END + 1;
  const out = L(t, nx - 0.12, nx);
  type Seg = { s: string; m: string; br?: boolean };
  const segs: Seg[] = []; let m = "", cur = "";
  const push = () => { if (cur) segs.push({ s: cur, m }); cur = ""; };
  for (const ch of raw) {
    if (ch === "*" || ch === "!") { push(); m = m ? "" : ch === "*" ? "g" : "r"; continue; }
    if (ch === "|") { push(); segs.push({ s: "", m: "", br: true }); continue; }
    cur += ch;
  }
  push();
  const lines: Seg[][] = [[]]; segs.forEach((g) => g.br ? lines.push([]) : lines[lines.length - 1].push(g));
  const longest = Math.max(...lines.map((l) => l.reduce((a, g) => a + g.s.length * (g.m ? 1.15 : 1), 0)));
  const fs = Math.min(46, Math.floor(680 / Math.max(1, longest)));
  let idx = 0;
  return <div style={{ position: "absolute", left: 160, width: 760, top: 1340, height: 146, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.3 }}>{ln.map((g, gi) => {
      const start = st + idx * 0.035; idx += g.s.length;
      const d = t - start;
      const chars = [...g.s].map((ch, k) => { const dk = t - (start + k * 0.035); return <span key={k} style={{ opacity: dk < 0 ? 0 : Math.min(1, dk / 0.12) }}>{ch}</span>; });
      if (!g.m) return <span key={gi} style={{ ...K, fontSize: fs, color: INK }}>{chars}</span>;
      const on = oc(L(t, start, start + 0.18));
      const col = g.m === "g" ? GRN : RED;
      const cn = (s: React.CSSProperties) => <span style={{ position: "absolute", width: 14, height: 14, borderColor: GOLDD, borderStyle: "solid", borderWidth: 0, opacity: on, ...s }} />;
      return <span key={gi} style={{ position: "relative", display: "inline-block", ...K, fontSize: fs * 1.12, color: col, padding: "0 8px", margin: "0 2px", background: `rgba(242,177,43,${0.22 * on})`, transform: `scale(${d > 0 ? 1 + 0.08 * Math.sin(L(t, start, start + 0.25) * Math.PI) : 1})` }}>
        {chars}
        {cn({ left: -2, top: -2, borderLeftWidth: 4, borderTopWidth: 4 })}{cn({ right: -2, top: -2, borderRightWidth: 4, borderTopWidth: 4 })}
        {cn({ left: -2, bottom: -2, borderLeftWidth: 4, borderBottomWidth: 4 })}{cn({ right: -2, bottom: -2, borderRightWidth: 4, borderBottomWidth: 4 })}
      </span>;
    })}</div>)}
  </div>;
};
const Note: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a || t > b) return null;
  return <div style={{ position: "absolute", left: 540, transform: "translateX(-50%)", bottom: 1920 - 1328, maxWidth: 760, background: "rgba(255,253,246,0.96)", borderRadius: 12, padding: "4px 14px", ...K, fontSize: 30, color: INK, whiteSpace: "nowrap", opacity: Math.min(1, (t - a) / 0.2) * (1 - L(t, b - 0.15, b)) }}>{children}</div>;
};

export const ShogakuToy: React.FC = () => {
  const t = tt(useCurrentFrame());
  const S = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];
  return <AbsoluteFill style={{ backgroundColor: "#0B0D18", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("shogaku-narration.wav")} />
    <SfxTrack cues={CUES} />
    <Bg t={t} />
    {S.map((C, i) => <Scene key={i} t={t} i={i}><C t={t} /></Scene>)}
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: "rgba(255,253,246,0.97)", borderRadius: 26, boxShadow: "inset 0 -6px 0 rgba(0,0,0,0.1), 0 14px 30px rgba(0,0,0,0.45)" }} />
    <ToyCap t={t} />
  </AbsoluteFill>;
};
