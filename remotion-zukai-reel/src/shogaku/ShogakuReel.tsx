import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, tt, EXPO, spr, punch, Burst, TypeCap, Paper, buildTiming } from "../moshi/reelKit";

// ════════════════════════════════════════════════════════════════════
//  奨学金って結局どういうもの？（たいちさんのアフレコ・図解部分）12/26
//  台本・事実確認：assets/shogaku/script.md ／ 設計：assets/shogaku/blueprint.md ／ 画像：public/gen/sg_*
//  型：ツリー固定＋枝ごとに開く。1枚の大きなノートにツリーを描き、カメラが枝へ寄る→全体へ戻るをくり返す。
//      利子ありの枝はそのまま下へ伸びて「金利グラフ→返済総額→固定と見直し→金利が決まる時」とつながる。
//  ※声が届くまでは文字数から仮の時刻（VOICE=null）。届いたら VOICE に各行の始まりを入れる。
// ════════════════════════════════════════════════════════════════════
const LINES: [string, string][] = [
  ["n1", "奨学金は"], ["n2", "返さなくていい*給付型*"], ["n3", "借りて返す*貸与型*に分かれ"], ["n4", "貸与型はさらに、|利子なしと利子ありに分かれます"],
  ["k1", "給付型は主に4つあり…"], ["k2", "JASSOの給付奨学金"], ["k3", "大学独自の奨学金"], ["k4", "自治体の奨学金"], ["k5", "民間財団の奨学金"],
  ["k6", "ちなみにJASSOの給付型は|入学金や授業料の*減免*も受けられる場合があります"],
  ["k7", "JASSOしか知らないと、|ほかに申し込めたのに"], ["k8", "そのまま終わることもあるんで|*要チェック*"],
  ["t1", "次に貸与型"], ["t2", "利子なしの第一種は、|成績と家計の基準があるから"], ["t3", "借りられる人が限られる"],
  ["t4", "利子ありの第二種は、|基準が比較的ゆるい分"], ["t5", "!利息!がかかる"],
  ["r1", "ちなみに、この利子ありの金利"], ["r2", "ここ数年で一気に上がってて"], ["r3", "4年前の3月に借り終わった人は|*0.369％*"], ["r4", "それが今は、上限の!3％!"],
  ["m1", "例えば480万円借りた場合"], ["m2", "金利0.5％と3％では"], ["m3", "返済総額に!約140万円!もの差が出ます"],
  ["f1", "金利の決め方は|*固定*と*見直し*の2つなんだけど"], ["f2", "固定は上限の3%"], ["f3", "見直しも今は2％台で"], ["f4", "このまま金利が上がれば|上限に近づくかもしれません"],
  ["w1", "で、ここが一番の注意点"], ["w2", "この金利、借りるときに|決まるんではなくて"], ["w3", "借り終わるとき、つまり|*卒業するとき*に決まる人が多いです"],
  ["w4", "申し込んだときは低くても"], ["w5", "借り終わったときの金利で|返済が始まります"],
  ["h1", "ちなみに、固定と見直しは|在学中の所定の期限までなら変えられるので"], ["h2", "借り終える前に一度、|借り方や金利を*確認*しておいてください"],
  ["e1", "奨学金を検討している人は"], ["e2", "まずは*給付型*、*利子なし*の貸与型、|最後に*利子あり*"], ["e3", "この順番で考えてみてください"],
];
const VOICE: Record<string, number> | null = null; // ← たいちさんのアフレコが届いたら各行の始まり（秒）を入れる
const VOICE_LEN: number | null = null;
const { T, TEND, SUBS, VOICE_END } = buildTiming(LINES, VOICE, VOICE_LEN, 8.0, 0.3);
export const SG_END = VOICE_END + 0.35;
export const SHOGAKU_FRAMES = Math.ceil(SG_END * 30);

const ORG = "#EF8A3C";
const W = 2160; // 世界（ノート）の幅。画面は 1080 なので、全体を見る時は 0.5 倍
const CY = 790; // 画面の「見せる所」の真ん中（上250〜字幕1360の間）

// ── 画像 ──
const Pic: React.FC<{ n: string; w: number; h?: number; style?: React.CSSProperties }> = ({ n, w, h, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: w, height: h ?? "auto", objectFit: "contain", display: "block", ...style }} />
  : <div style={{ width: w, height: h ?? w, border: `3px dashed ${SUB}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: SUB }}>{n}</div>;

// ── 出る・消える ──
const useT = () => tt(useCurrentFrame());
const popK = (t: number, at: number) => (t < at ? 0 : spr(F(t), at, 11, 150));
const vis = (t: number, at: number, out?: number) => (t < at ? 0 : out !== undefined ? interpolate(t, [out - 0.25, out], [1, 0], clamp) : 1);
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; children: React.ReactNode; origin?: string; rot?: number }> = ({ t, at, out, x, y, children, origin = "50% 100%", rot = 0 }) => {
  const k = popK(t, at), o = vis(t, at, out);
  if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${0.35 + 0.65 * k}) rotate(${(1 - k) * rot}deg)`, transformOrigin: origin, opacity: Math.min(1, k * 2) * o }}>{children}</div>;
};
// 線が描かれていく（世界座標の SVG パス）
const Draw: React.FC<{ t: number; at: number; d: string; c: string; w?: number; dur?: number; dash?: string; out?: number; head?: boolean }> = ({ t, at, d, c, w = 12, dur = 0.45, dash, out, head }) => {
  const p = interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: EXPO });
  const o = vis(t, at, out);
  if (p <= 0 || o <= 0) return null;
  const id = `ah${Math.abs(d.length * 7 + Math.round(at * 100))}`;
  return <svg width={W} height={6600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o }}>
    {head ? <defs><marker id={id} markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 Z" fill={c} /></marker></defs> : null}
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
      strokeDasharray={dash ? undefined : "1 1"} strokeDashoffset={dash ? undefined : 1 - p} style={dash ? { strokeDasharray: dash, opacity: p } : undefined}
      markerEnd={head && p > 0.97 ? `url(#${id})` : undefined} />
  </svg>;
};
// 赤ペンの丸（描かれる）
const Ring: React.FC<{ t: number; at: number; x: number; y: number; rx: number; ry: number; c?: string; out?: number }> = ({ t, at, x, y, rx, ry, c = RED, out }) => {
  const p = interpolate(t, [at, at + 0.4], [0, 1], { ...clamp, easing: EXPO }), o = vis(t, at, out);
  if (p <= 0 || o <= 0) return null;
  return <svg width={rx * 2 + 40} height={ry * 2 + 40} style={{ position: "absolute", left: x - rx - 20, top: y - ry - 20, overflow: "visible", opacity: o }}>
    <ellipse cx={rx + 20} cy={ry + 20} rx={rx} ry={ry} fill="none" stroke={c} strokeWidth={10} pathLength={1} strokeDasharray="1.08 1" strokeDashoffset={1.08 - 1.08 * p} transform={`rotate(-8 ${rx + 20} ${ry + 20})`} strokeLinecap="round" />
  </svg>;
};
const chip = (bg: string, fs: number, extra?: React.CSSProperties): React.CSSProperties => ({ display: "inline-block", background: bg, color: "#fff", borderRadius: 18, padding: "6px 24px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 7px 0 rgba(0,0,0,0.13)", ...extra });
const NoteBox: React.FC<{ children: React.ReactNode; w?: number }> = ({ children, w }) => (
  <div style={{ width: w, background: "#fff", border: `4px solid ${INK}`, borderRadius: 18, padding: "10px 22px", fontFamily: FONT, fontWeight: 800, fontSize: 38, color: INK, lineHeight: 1.35, whiteSpace: w ? "normal" : "nowrap", boxShadow: "0 8px 0 rgba(46,44,38,0.12)" }}>{children}</div>
);

// ══ 世界（ノート）の配置 ══
const ROOT = { x: 1080, y: 120 };
const GIFT = { x: 560, y: 610 }, LOAN = { x: 1600, y: 610 };
const LEAF_X = [170, 430, 690, 950], LEAF_Y = 1170;
const LEAVES: [string, string][] = [["sg_jasso", "JASSO"], ["sg_univ", "大学独自"], ["sg_city", "自治体"], ["sg_foundation", "民間財団"]];
const NASHI = { x: 1300, y: 1170 }, ARI = { x: 1880, y: 1170 };
const PX = 1080; // 下へ伸びる場面の真ん中
const P_RATE = 2720, P_BAR = 3660, P_FIX = 4600, P_TL = 5520;

// ══ カメラ（声の切れ目でスッと動く。ゆっくり寄り続ける動きはしない 12/16）══
type Pose = [number, number, number]; // cx, cy, s
const OVER: Pose = [1080, 830, 0.49];
const CAM = (): [number, Pose, number][] => [
  [0, [1080, 300, 1.25], 0.01],
  [T("n2") - 0.15, [1080, 660, 0.66], 0.55],
  [T("n4") - 0.1, OVER, 0.6],
  [T("k1") - 0.15, [600, 1100, 0.85], 0.6],
  [T("k6") - 0.1, [330, 1680, 0.9], 0.6],
  [T("k7") - 0.1, [560, 1600, 0.84], 0.55],
  [T("t1") - 0.1, [1560, 1000, 0.72], 0.6],
  [T("t2") - 0.1, [1280, 1740, 0.86], 0.55],
  [T("t4") - 0.1, [1800, 1700, 0.9], 0.55],
  [T("r1") - 0.15, [PX, P_RATE + 430, 1.0], 0.75],
  [T("m1") - 0.15, [PX, P_BAR + 470, 1.0], 0.65],
  [T("f1") - 0.15, [PX, P_FIX + 430, 1.0], 0.65],
  [T("w1") - 0.15, [PX, P_TL + 430, 1.0], 0.65],
  [T("e1") - 0.15, OVER, 0.9],
];
const camAt = (t: number): Pose => {
  const ks = CAM();
  let p: Pose = ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [at, q, d] = ks[i];
    if (t < at) break;
    const k = EXPO(Math.min(1, (t - at) / d));
    const ls = Math.log(p[2]) + (Math.log(q[2]) - Math.log(p[2])) * k;
    p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, Math.exp(ls)];
  }
  return p;
};

// ── ツリーの部品 ──
const NodeCard: React.FC<{ t: number; at: number; x: number; y: number; img?: string; iw?: number; label: string; c: string; sub?: string; fs?: number; dim?: number }> = ({ t, at, x, y, img, iw = 280, label, c, sub, fs = 76, dim = 0 }) => (
  <Pop t={t} at={at} x={x} y={y}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", filter: dim ? `grayscale(${dim}) opacity(${1 - dim * 0.55})` : undefined }}>
      {img ? <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.18))" }}><Pic n={img} w={iw} /></div> : null}
      <div style={{ ...chip(c, fs, { marginTop: img ? 8 : 0, padding: "8px 34px", borderRadius: 24 }) }}>{label}</div>
      {sub ? <div style={{ ...K, fontSize: fs * 0.62, color: INK, marginTop: 10, whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  </Pop>
);
const KindCard: React.FC<{ t: number; at: number; x: number; y: number; title: string; kind: string; c: string; interest: boolean; dim?: number }> = ({ t, at, x, y, title, kind, c, interest, dim = 0 }) => (
  <Pop t={t} at={at} x={x} y={y}>
    <div style={{ width: 400, background: "#fff", border: `7px solid ${c}`, borderRadius: 30, padding: "18px 0 20px", textAlign: "center", boxShadow: "0 12px 0 rgba(46,44,38,0.12)", filter: dim ? `grayscale(${dim}) opacity(${1 - dim * 0.55})` : undefined }}>
      <div style={{ ...K, fontSize: 76, color: c, lineHeight: 1.1 }}>{title}</div>
      <div style={{ ...K, fontSize: 44, color: INK, marginTop: 6 }}>{kind}</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 6, marginTop: 12, height: 64 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 54, height: 54, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}`, boxSizing: "border-box" }} />)}
        {interest ? <div style={{ ...K, fontSize: 40, color: RED, marginLeft: 8, transform: `scale(${t > at + 0.5 ? 1 : 0})` }}>＋利息</div> : <div style={{ ...K, fontSize: 40, color: GRN, marginLeft: 8 }}>だけ</div>}
      </div>
    </div>
  </Pop>
);

// ══ ツリー本体（上の段）══
const Tree: React.FC<{ t: number }> = ({ t }) => {
  const e2 = T("e2");
  const leafDim = t > e2 - 0.1 ? interpolate(t, [e2 - 0.1, e2 + 0.3], [0, 0.6], clamp) : 0;
  const leafAt = [T("k2"), T("k3"), T("k4"), T("k5")];
  const sh = (i: number) => (t > T("k8") - 0.2 && t < T("t1") && i > 0 ? 1 + 0.06 * Math.max(0, Math.sin((t - T("k8")) * 9 + i)) : 1);
  return <>
    {/* 根 → 給付・貸与 */}
    <Draw t={t} at={T("n2") - 0.05} d={`M ${ROOT.x} ${ROOT.y + 420} C ${ROOT.x} ${ROOT.y + 470}, ${GIFT.x} ${GIFT.y - 70}, ${GIFT.x} ${GIFT.y - 10}`} c={GRN} w={14} />
    <Draw t={t} at={T("n3") - 0.05} d={`M ${ROOT.x} ${ROOT.y + 420} C ${ROOT.x} ${ROOT.y + 470}, ${LOAN.x} ${LOAN.y - 70}, ${LOAN.x} ${LOAN.y - 10}`} c={GOLDD} w={14} />
    {/* 貸与 → 利子なし・あり */}
    <Draw t={t} at={T("n4") + 0.5} d={`M ${LOAN.x} ${LOAN.y + 430} C ${LOAN.x} ${LOAN.y + 500}, ${NASHI.x} ${NASHI.y - 80}, ${NASHI.x} ${NASHI.y - 10}`} c={GOLDD} w={12} />
    <Draw t={t} at={T("n4") + 1.3} d={`M ${LOAN.x} ${LOAN.y + 430} C ${LOAN.x} ${LOAN.y + 500}, ${ARI.x} ${ARI.y - 80}, ${ARI.x} ${ARI.y - 10}`} c={GOLDD} w={12} />
    {/* 給付 → 4つ（扇のように） */}
    {LEAF_X.map((x, i) => <Draw key={i} t={t} at={T("k1") + 0.25 + i * 0.08} d={`M ${GIFT.x} ${GIFT.y + 455} C ${GIFT.x} ${GIFT.y + 510}, ${x} ${LEAF_Y - 70}, ${x} ${LEAF_Y - 10}`} c={GRN} w={10} />)}

    <Pop t={t} at={T("n1")} x={ROOT.x} y={ROOT.y}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.18))", transform: `rotate(${Math.sin(t * 2.2) * 2}deg)` }}><Pic n="sg_root" w={300} /></div>
        <div style={{ ...chip(INK, 84, { padding: "8px 40px", borderRadius: 26, marginTop: 6 }) }}>奨学金</div>
      </div>
    </Pop>
    <NodeCard t={t} at={T("n2") + 0.3} x={GIFT.x} y={GIFT.y} img="sg_gift" iw={290} label="給付型" c={GRN} sub="返さなくていい" />
    <NodeCard t={t} at={T("n3") + 0.3} x={LOAN.x} y={LOAN.y + 30} img="sg_loan" iw={330} label="貸与型" c={GOLDD} sub="借りて返す" />
    <KindCard t={t} at={T("n4") + 0.85} x={NASHI.x} y={NASHI.y} title="利子なし" kind="第一種" c={GRN} interest={false} dim={t > e2 ? 0 : 0} />
    <KindCard t={t} at={T("n4") + 1.65} x={ARI.x} y={ARI.y} title="利子あり" kind="第二種" c={RED} interest={true} />
    {LEAVES.map(([n, lab], i) => (
      <Pop key={n} t={t} at={leafAt[i]} x={LEAF_X[i]} y={LEAF_Y} rot={i % 2 ? 8 : -8}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", filter: leafDim ? `grayscale(${leafDim}) opacity(${1 - leafDim * 0.5})` : undefined, transform: `scale(${sh(i)})` }}>
          <div style={{ filter: "drop-shadow(0 10px 10px rgba(90,70,20,0.18))" }}><Pic n={n} w={235} /></div>
          <div style={{ ...chip(GRN, 46, { marginTop: 6, padding: "4px 20px" }) }}>{lab}</div>
        </div>
      </Pop>
    ))}
    {/* 給付型が出たら「¥」がふわっと箱から舞う（1回だけ） */}
    {[0, 1, 2].map((i) => { const at = T("n2") + 0.55 + i * 0.12; const p = interpolate(t, [at, at + 0.8], [0, 1], clamp); if (p <= 0 || p >= 1) return null;
      return <div key={i} style={{ position: "absolute", left: GIFT.x - 40 + (i - 1) * 90, top: GIFT.y + 120 - p * 170, opacity: 1 - p, ...K, fontSize: 58, color: GOLDD }}>¥</div>; })}
    {/* 借りて返す：コインが行って戻る（1往復） */}
    {(() => { const at = T("n3") + 0.75; const p = interpolate(t, [at, at + 1.0], [0, 1], clamp); if (p <= 0 || p >= 1) return null;
      const x = LOAN.x - 150 + Math.sin(p * Math.PI) * 300, y = LOAN.y + 300 - Math.sin(p * Math.PI * 2) * 40;
      return <div style={{ position: "absolute", left: x - 30, top: y, width: 60, height: 60, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}`, boxSizing: "border-box" }} />; })()}
  </>;
};

// ══ 給付型の中（減免・JASSOしか知らない）══
const GiftDetail: React.FC<{ t: number }> = ({ t }) => {
  const out = T("t2");
  const cut = T("k6") + 0.9;
  return <>
    <Draw t={t} at={T("k6") + 0.1} d={`M ${LEAF_X[0]} ${LEAF_Y + 300} L ${LEAF_X[0]} ${LEAF_Y + 380}`} c={GRN} w={8} out={T("k7")} />
    <Pop t={t} at={T("k6") + 0.25} out={T("k7")} x={330} y={1560}>
      <div style={{ position: "relative", filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.18))", transform: `scale(${punch(F(t), cut, 0.1)})` }}><Pic n="sg_tuition_cut" w={400} /></div>
    </Pop>
    <Pop t={t} at={cut} out={T("k7")} x={330} y={1880}><div style={chip(GRN, 46)}>入学金・授業料が減る</div></Pop>
    <Pop t={t} at={cut + 0.5} out={T("k7")} x={330} y={1990}><NoteBox w={700}>※国の「修学支援新制度」。世帯の収入・学業などの条件があります</NoteBox></Pop>
    {/* JASSOしか知らない */}
    <Pop t={t} at={T("k7") + 0.1} out={out} x={560} y={1560}><div style={{ filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.18))" }}><Pic n="sg_student_one" w={430} /></div></Pop>
    <Ring t={t} at={T("k7") + 0.3} x={LEAF_X[0]} y={LEAF_Y + 140} rx={150} ry={175} c={GRN} out={T("k8")} />
    {[1, 2, 3].map((i) => <Ring key={i} t={t} at={T("k8") - 0.1 + (i - 1) * 0.16} x={LEAF_X[i]} y={LEAF_Y + 140} rx={140} ry={170} out={T("t1") + 0.2} />)}
    <Pop t={t} at={T("k8") + 0.55} out={T("t1") + 0.2} x={830} y={1640} rot={-10}>
      <div style={{ background: "#FFE36E", padding: "16px 28px", ...K, fontSize: 60, color: INK, transform: "rotate(-5deg)", boxShadow: "0 10px 14px rgba(90,70,20,0.2)" }}>要チェック！</div>
    </Pop>
  </>;
};

// ══ 貸与型の中（第一種・第二種）══
const LoanDetail: React.FC<{ t: number }> = ({ t }) => {
  const out = T("r1") + 0.4;
  return <>
    <Pop t={t} at={T("t2") + 0.6} out={out} x={1150} y={1450}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Pic n="sg_grades" w={230} /><div style={chip(GRN, 44, { marginTop: 4 })}>成績</div></div>
    </Pop>
    <Pop t={t} at={T("t2") + 1.4} out={out} x={1440} y={1450}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Pic n="sg_budget" w={230} /><div style={chip(GRN, 44, { marginTop: 4 })}>家計</div></div>
    </Pop>
    <Pop t={t} at={T("t3") - 0.05} out={out} x={1300} y={1780}><div style={{ filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.18))" }}><Pic n="sg_gate_narrow" w={300} /></div></Pop>
    <Pop t={t} at={T("t3") + 0.5} out={out} x={1300} y={2170}><div style={chip(INK, 46)}>借りられる人が限られる</div></Pop>
    <Pop t={t} at={T("t4") + 0.2} out={out} x={1880} y={1450}><div style={{ filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.18))" }}><Pic n="sg_gate_wide" w={360} /></div></Pop>
    <Pop t={t} at={T("t4") + 0.9} out={out} x={1880} y={1800}><div style={chip(GRN, 44)}>基準は比較的ゆるい</div></Pop>
    <Pop t={t} at={T("t5")} out={out} x={1820} y={1890}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${punch(F(t), T("t5") + 0.25, 0.12)})` }}><Pic n="sg_coin_interest" w={250} /><div style={chip(RED, 54)}>利息がかかる</div></div>
    </Pop>
  </>;
};

// ══ 利子ありの続き（下へ伸びる）══
const fx = (yr: number) => 690 + ((yr - 2022) / 5) * 800; // 2022.0〜2027.0
const fy = (r: number) => P_RATE + 700 - r * 170;
const RATES: [number, number][] = [[2022.17, 0.369], [2023.17, 0.905], [2024.17, 0.94], [2025.17, 1.641], [2026.17, 2.423], [2026.5, 3.0], [2026.85, 3.0]];
const RateChart: React.FC<{ t: number }> = ({ t }) => {
  const r1 = T("r1"), out = T("m1") + 0.3;
  const o = vis(t, r1 + 0.1, out);
  if (o <= 0) return null;
  const upTo = interpolate(t, [T("r2") + 0.1, T("r2") + 1.4], [0, 4], { ...clamp, easing: EXPO }) + interpolate(t, [T("r4") + 0.15, T("r4") + 0.5], [0, 2], clamp);
  const pts = RATES.slice(0, Math.floor(upTo) + 1).map(([x, y]) => [fx(x), fy(y)]);
  const fr = upTo - Math.floor(upTo);
  if (Math.floor(upTo) + 1 < RATES.length && fr > 0) { const a = RATES[Math.floor(upTo)], b = RATES[Math.floor(upTo) + 1]; pts.push([fx(a[0] + (b[0] - a[0]) * fr), fy(a[1] + (b[1] - a[1]) * fr)]); }
  const hit = T("r4") + 0.4;
  const shake = t > hit && t < hit + 0.3 ? Math.sin((t - hit) * 70) * 8 * (1 - (t - hit) / 0.3) : 0;
  const capFlash = t > hit ? 0.5 + 0.5 * Math.max(0, Math.cos((t - hit) * 5)) : 0;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6600, opacity: o, transform: `translateX(${shake}px)` }}>
    <Pop t={t} at={r1 + 0.1} x={PX} y={P_RATE}><div style={chip(RED, 50)}>利子あり（第二種）の金利</div></Pop>
    <svg width={W} height={P_RATE + 900} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {[0, 1, 2, 3].map((r) => <g key={r}><line x1={690} y1={fy(r)} x2={1500} y2={fy(r)} stroke={r ? "rgba(46,44,38,0.12)" : INK} strokeWidth={r ? 3 : 6} />
        <text x={670} y={fy(r) + 14} textAnchor="end" style={{ ...K, fontSize: 38, fill: SUB }}>{r}%</text></g>)}
      {[2022, 2023, 2024, 2025, 2026].map((y) => <text key={y} x={fx(y + 0.17)} y={fy(0) + 54} textAnchor="middle" style={{ ...K, fontSize: 36, fill: SUB }}>{y}</text>)}
      {/* 上限3%の天井 */}
      <line x1={690} y1={fy(3)} x2={1520} y2={fy(3)} stroke={RED} strokeWidth={8 + capFlash * 6} strokeDasharray="26 16" opacity={0.55 + capFlash * 0.45} />
      <text x={1500} y={fy(3) - 22} textAnchor="end" style={{ ...K, fontSize: 44, fill: RED }}>上限 3%</text>
      {pts.length > 1 ? <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={RED} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" /> : null}
      {RATES.slice(0, Math.min(RATES.length, Math.floor(upTo) + 1)).map(([x, y], i) => i < 5 ? <circle key={i} cx={fx(x)} cy={fy(y)} r={13} fill="#fff" stroke={RED} strokeWidth={7} /> : null)}
    </svg>
    {/* 0.369% */}
    <Pop t={t} at={T("r3") + 0.5} x={fx(2022.17) + 60} y={fy(0.369) - 175}>
      <div style={{ ...K, fontSize: 92, color: GRN, WebkitTextStroke: "12px #fff", paintOrder: "stroke fill" }}>0.369%</div>
    </Pop>
    <Ring t={t} at={T("r3") + 0.4} x={fx(2022.17)} y={fy(0.369)} rx={44} ry={44} c={GRN} />
    <Pop t={t} at={T("r3") + 0.9} out={T("r4") + 0.4} x={PX} y={P_RATE + 810}><NoteBox>※2022年3月に借り終わった人（固定方式）</NoteBox></Pop>
    {/* 3% */}
    <Pop t={t} at={hit} x={930} y={fy(3) + 20}>
      <div style={{ ...K, fontSize: 130, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", transform: `scale(${punch(F(t), hit, 0.18)})` }}>3%</div>
    </Pop>
    <Pop t={t} at={hit + 0.3} x={PX} y={P_RATE + 810}><NoteBox>※2026年7〜11月に借り終わった人（固定方式）</NoteBox></Pop>
  </div>;
};
const BarH = (v: number) => v * 0.75;
const Bars: React.FC<{ t: number }> = ({ t }) => {
  const m1 = T("m1"), out = T("f1") + 0.3;
  const o = vis(t, m1, out);
  if (o <= 0) return null;
  const base = P_BAR + 840;
  const g = interpolate(t, [T("m2") + 0.1, T("m2") + 0.9], [0, 1], { ...clamp, easing: EXPO });
  const bar = (x: number, tot: number, lab: string, at: number) => {
    const hp = BarH(480) * g, hi = BarH(tot - 480) * interpolate(t, [at, at + 0.6], [0, 1], { ...clamp, easing: EXPO });
    return <>
      <div style={{ position: "absolute", left: x - 120, top: base - hp, width: 240, height: hp, background: GRN, borderRadius: "0 0 8px 8px" }}>
        {g > 0.9 ? <div style={{ ...K, fontSize: 40, color: "#fff", textAlign: "center", marginTop: 20 }}>借りた<br />480万</div> : null}
      </div>
      <div style={{ position: "absolute", left: x - 120, top: base - hp - hi, width: 240, height: hi, background: "repeating-linear-gradient(45deg, #E8584A 0 18px, #F07A6C 18px 36px)", borderRadius: "10px 10px 0 0" }} />
      <div style={{ position: "absolute", left: x - 160, width: 320, top: base + 16, textAlign: "center", ...K, fontSize: 52, color: INK }}>金利 {lab}</div>
      {t > at + 0.4 ? <div style={{ position: "absolute", left: x - 200, width: 400, top: base - hp - hi - 84, textAlign: "center", ...K, fontSize: 56, color: INK }}>約{tot}万円</div> : null}
    </>;
  };
  const diffAt = T("m3") + 0.35;
  const dp = interpolate(t, [diffAt, diffAt + 0.45], [0, 1], { ...clamp, easing: EXPO });
  const yA = base - BarH(506), yB = base - BarH(646);
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6600, opacity: o }}>
    <Pop t={t} at={m1 + 0.05} x={PX} y={P_BAR}><div style={chip(INK, 50)}>480万円借りた時の 返す総額</div></Pop>
    <Pop t={t} at={m1 + 0.6} x={PX} y={P_BAR + 88}><div style={{ ...K, fontSize: 40, color: SUB }}>月10万円 × 4年 ／ 20年で返す</div></Pop>
    <div style={{ position: "absolute", left: 600, width: 800, top: base, height: 6, background: INK }} />
    {bar(780, 506, "0.5%", T("m2") + 0.5)}
    {bar(1210, 646, "3%", T("m2") + 0.95)}
    {/* 差 */}
    {dp > 0 ? <svg width={W} height={base + 10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={900} y1={yA} x2={900 + 190 * dp} y2={yA} stroke={RED} strokeWidth={6} strokeDasharray="18 12" />
      <path d={`M 1070 ${yA} L 1070 ${yA - (yA - yB) * dp}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg> : null}
    <Pop t={t} at={diffAt + 0.3} x={900} y={yB - 175} rot={-6}>
      <div style={{ ...K, fontSize: 96, color: RED, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", whiteSpace: "nowrap", transform: `scale(${punch(F(t), diffAt + 0.3, 0.16)})` }}>約140万円</div>
    </Pop>
    <Pop t={t} at={diffAt + 1.0} x={PX} y={base + 92}><NoteBox>※卒業後〜返し始めるまでの利息も含む目安</NoteBox></Pop>
  </div>;
};
const Gauge: React.FC<{ t: number; x: number; v: number; at: number; dashTo?: number; dashAt?: number }> = ({ t, x, v, at, dashTo, dashAt = 0 }) => {
  const top = P_FIX + 400, h = 400, base = top + h;
  const p = interpolate(t, [at, at + 0.6], [0, 1], { ...clamp, easing: EXPO });
  const fh = (v / 3.2) * h * p;
  const dp = dashTo ? interpolate(t, [dashAt, dashAt + 0.8], [0, 1], { ...clamp, easing: EXPO }) : 0;
  return <>
    <div style={{ position: "absolute", left: x - 60, top, width: 120, height: h, borderRadius: 18, background: "#fff", border: `5px solid ${INK}`, boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: fh, background: v >= 3 ? RED : ORG }} />
    </div>
    {dp > 0 && dashTo ? <div style={{ position: "absolute", left: x - 54, top: base - (dashTo / 3.2) * h * 1, width: 108, height: ((dashTo - v) / 3.2) * h * dp, transform: `translateY(${((dashTo - v) / 3.2) * h * (1 - dp)}px)`, border: `6px dashed ${RED}`, borderBottom: "none", boxSizing: "border-box", borderRadius: "12px 12px 0 0" }} /> : null}
  </>;
};
const FixReview: React.FC<{ t: number }> = ({ t }) => {
  const f1 = T("f1"), out = T("w1") + 0.3;
  const o = vis(t, f1, out);
  if (o <= 0) return null;
  const capY = P_FIX + 400 + 400 - (3 / 3.2) * 400;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6600, opacity: o }}>
    <Pop t={t} at={f1 + 0.4} x={830} y={P_FIX}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Pic n="sg_lock" w={150} /><div style={chip(INK, 56, { marginTop: 8 })}>固定</div><div style={{ ...K, fontSize: 36, color: SUB, marginTop: 8 }}>最後までずっと同じ</div></div>
    </Pop>
    <Pop t={t} at={f1 + 1.0} x={1330} y={P_FIX}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><Pic n="sg_review" w={160} /><div style={chip(INK, 56, { marginTop: 8 })}>見直し</div><div style={{ ...K, fontSize: 36, color: SUB, marginTop: 8 }}>おおむね5年ごとに変わる</div></div>
    </Pop>
    {t > f1 + 0.4 ? <Gauge t={t} x={830} v={3.0} at={T("f2") + 0.2} /> : null}
    {t > f1 + 1.0 ? <Gauge t={t} x={1330} v={2.174} at={T("f3") + 0.2} dashTo={3.0} dashAt={T("f4") + 0.6} /> : null}
    {t > f1 + 0.4 ? <div style={{ position: "absolute", left: 650, width: 860, top: capY - 4, borderTop: `7px dashed ${RED}` }} /> : null}
    {t > f1 + 0.4 ? <div style={{ position: "absolute", left: 1010, width: 140, top: capY - 52, textAlign: "center", ...K, fontSize: 38, color: RED }}>上限3%</div> : null}
    <Pop t={t} at={T("f2") + 0.7} x={672} y={capY + 30} rot={-12}>
      <div style={{ width: 150, height: 150, borderRadius: "50%", border: `9px solid ${RED}`, color: RED, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, transform: "rotate(-12deg)", background: "rgba(255,255,255,0.85)" }}>3%</div>
    </Pop>
    <Pop t={t} at={T("f3") + 0.7} x={1330} y={P_FIX + 400 + 400 - (2.174 / 3.2) * 400 - 30}><div style={chip(ORG, 50)}>2%台</div></Pop>
    <Pop t={t} at={T("f4") + 1.2} x={1330} y={P_FIX + 830}><div style={{ ...K, fontSize: 44, color: RED, background: "#fff", borderRadius: 14, padding: "4px 14px" }}>上限に近づくかも</div></Pop>
  </div>;
};
const Timeline: React.FC<{ t: number }> = ({ t }) => {
  const w1 = T("w1"), out = T("e1");
  const o = vis(t, w1, out);
  if (o <= 0) return null;
  const ay = P_TL + 450, xa = 740, xb = 1420;
  const lp = interpolate(t, [w1 + 0.1, w1 + 0.7], [0, 1], { ...clamp, easing: EXPO });
  // 「金利が決まる」ピン：申し込み → ✕ → 卒業へ飛ぶ
  const pinA = T("w2") + 0.3, pinFly = T("w3") + 0.6;
  const fp = interpolate(t, [pinFly, pinFly + 0.55], [0, 1], { ...clamp, easing: EXPO });
  const px = xa + (xb - xa) * fp, py = ay - 150 - Math.sin(fp * Math.PI) * 170;
  const landed = t > pinFly + 0.55;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6600, opacity: o }}>
    {/* 帯 */}
    <div style={{ position: "absolute", left: xa, top: ay - 8, width: (xb - xa) * lp, height: 16, background: INK, borderRadius: 8 }} />
    {/* 在学中に変えられる区間（h1） */}
    {(() => { const p = interpolate(t, [T("h1") + 0.4, T("h1") + 1.0], [0, 1], { ...clamp, easing: EXPO }); if (p <= 0) return null;
      return <div style={{ position: "absolute", left: xa + 20, top: ay - 34, width: (xb - xa - 70) * p, height: 68, background: "rgba(255,214,60,0.75)", borderRadius: 20 }} />; })()}
    {[xa, xb].map((x, i) => <div key={i} style={{ position: "absolute", left: x - 22, top: ay - 22, width: 44, height: 44, borderRadius: "50%", background: "#fff", border: `8px solid ${INK}`, boxSizing: "border-box", opacity: lp }} />)}
    <Pop t={t} at={w1 + 0.2} x={xa} y={P_TL + 40}><div style={{ filter: "drop-shadow(0 10px 10px rgba(90,70,20,0.18))" }}><Pic n="sg_apply" w={300} /></div></Pop>
    <Pop t={t} at={w1 + 0.5} x={xb} y={P_TL - 20}><div style={{ filter: "drop-shadow(0 10px 10px rgba(90,70,20,0.18))" }}><Pic n="sg_grad" w={140} /></div></Pop>
    <Pop t={t} at={w1 + 0.3} x={xa} y={ay + 40}><div style={{ ...K, fontSize: 46, color: INK }}>申し込み</div></Pop>
    <Pop t={t} at={w1 + 0.6} x={xb} y={ay + 40}><div style={{ ...K, fontSize: 46, color: INK, textAlign: "center" }}>卒業<br /><span style={{ fontSize: 36, color: SUB }}>（借り終わり）</span></div></Pop>
    <Pop t={t} at={w1 + 0.7} x={(xa + xb) / 2} y={ay + 40}><div style={{ ...K, fontSize: 40, color: SUB }}>在学中 4年</div></Pop>
    {/* ピン */}
    {t > pinA ? <div style={{ position: "absolute", left: px - 120, top: py - 60, width: 240, textAlign: "center", transform: `scale(${popK(t, pinA) * (landed ? punch(F(t), pinFly + 0.55, 0.15) : 1)})` }}>
      <div style={chip(RED, 40, { padding: "6px 16px" })}>金利が決まる</div>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `30px solid ${RED}` }} />
    </div> : null}
    {/* 申し込みの所は✕ */}
    {t > T("w2") + 1.0 && t < pinFly ? <div style={{ position: "absolute", left: xa - 70, top: ay - 280, ...K, fontSize: 150, color: RED, opacity: 0.85 }}>✕</div> : null}
    <Ring t={t} at={pinFly + 0.6} x={xb} y={ay} rx={110} ry={90} />
    {/* w4・w5 */}
    <Pop t={t} at={T("w4") + 0.2} out={T("h2")} x={xa + 130} y={ay + 170}><div style={chip(GRN, 42)}>申し込み時は低くても</div></Pop>
    <Pop t={t} at={T("w5") + 0.3} out={T("h2")} x={1230} y={ay + 160}><Pic n="sg_notice" w={190} /></Pop>
    <Pop t={t} at={T("w5") + 0.9} out={T("h2")} x={PX} y={ay + 390}><div style={chip(RED, 42)}>この時の金利で返済スタート</div></Pop>
    {/* h1・h2 */}
    <Pop t={t} at={T("h1") + 1.0} x={(xa + xb) / 2} y={ay - 150}><div style={{ ...K, fontSize: 40, color: INK, background: "#FFE36E", borderRadius: 14, padding: "6px 16px", whiteSpace: "nowrap" }}>期限までなら 固定⇄見直し 変更OK</div></Pop>
    <Pop t={t} at={T("h2") + 0.2} x={770} y={ay + 170}><Pic n="sg_check" w={300} /></Pop>
    <Pop t={t} at={T("h2") + 0.6} x={1150} y={ay + 250}><div style={chip(GRN, 46)}>借り終わる前に確認</div></Pop>
  </div>;
};

// ══ 締め：順番の道 ══
const Order: React.FC<{ t: number }> = ({ t }) => {
  const e2 = T("e2");
  const at = [e2 + 0.15, e2 + 1.0, e2 + 2.0];
  const spots: [number, number][] = [[GIFT.x - 230, GIFT.y + 60], [NASHI.x - 230, NASHI.y - 30], [ARI.x - 230, ARI.y - 30]];
  const bounce = (i: number) => (t > T("e3") ? 1 + 0.12 * Math.max(0, Math.sin((t - T("e3")) * 6 - i * 1.2)) : 1);
  return <>
    <Draw t={t} at={at[1] - 0.35} d={`M ${GIFT.x + 160} ${GIFT.y + 420} C ${GIFT.x + 420} ${GIFT.y + 560}, ${NASHI.x - 420} ${NASHI.y - 120}, ${NASHI.x - 210} ${NASHI.y + 60}`} c={GRN} w={22} head />
    <Draw t={t} at={at[2] - 0.35} d={`M ${NASHI.x + 200} ${NASHI.y + 110} L ${ARI.x - 215} ${ARI.y + 110}`} c={GRN} w={22} head />
    {spots.map(([x, y], i) => <Pop key={i} t={t} at={at[i]} x={x} y={y} origin="50% 50%">
      <div style={{ width: 150, height: 150, borderRadius: "50%", background: GRN, color: "#fff", border: "8px solid #fff", boxShadow: "0 10px 0 rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 96, transform: `scale(${bounce(i)})` }}>{i + 1}</div>
    </Pop>)}
  </>;
};

// ══ 一番の注意点：まわりを暗く・ここだけ明るく ══
const Spot: React.FC<{ t: number }> = ({ t }) => {
  const a = interpolate(t, [T("w1") + 0.2, T("w1") + 0.6, TEND("w3"), TEND("w3") + 0.4], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: a * 0.42, background: "radial-gradient(ellipse 470px 470px at 540px 820px, transparent 82%, rgba(30,26,18,1) 100%)", pointerEvents: "none" }} />;
};

const World: React.FC = () => {
  const t = useT();
  const [cx, cy, s] = camAt(t);
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6600, transformOrigin: "0 0", transform: `translate(${540 - cx * s}px, ${CY - cy * s}px) scale(${s})` }}>
    {/* 利子あり → 下へ伸びる背骨 */}
    <Draw t={t} at={T("r1") - 0.2} d={`M ${ARI.x + 205} ${ARI.y + 120} C ${ARI.x + 260} ${ARI.y + 600}, ${ARI.x + 260} ${P_RATE - 260}, ${PX + 300} ${P_RATE - 120}`} c={RED} w={10} dur={0.7} dash="2 26" out={T("e1")} />
    <Draw t={t} at={T("m1") - 0.25} d={`M ${PX} ${P_RATE + 960} L ${PX} ${P_BAR - 40}`} c={RED} w={10} dur={0.5} out={T("e1")} />
    <Draw t={t} at={T("f1") - 0.25} d={`M ${PX} ${P_BAR + 1020} L ${PX} ${P_FIX - 40}`} c={RED} w={10} dur={0.5} out={T("e1")} />
    <Draw t={t} at={T("w1") - 0.25} d={`M ${PX} ${P_FIX + 980} L ${PX} ${P_TL - 60}`} c={RED} w={10} dur={0.5} out={T("e1")} />
    <Tree t={t} />
    <GiftDetail t={t} />
    <LoanDetail t={t} />
    <RateChart t={t} />
    <Bars t={t} />
    <FixReview t={t} />
    <Timeline t={t} />
    <Order t={t} />
  </div>;
};

// ══ 効果音（u01〜u11だけ・控えめ）══
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const c = [
    sf("u02s", T("n2") + 0.3), sf("u02s", T("n3") + 0.3), sf("u02s", T("n4") + 0.85, 0.13), sf("u02s", T("n4") + 1.65, 0.13),
    sf("u02s", T("k2"), 0.13), sf("u02s", T("k3"), 0.13), sf("u02s", T("k4"), 0.13), sf("u02s", T("k5"), 0.13),
    sf("u03s", T("k6") + 0.9, 0.14), sf("u05s", T("k8") + 0.55, 0.14),
    sf("u03s", T("t3"), 0.13), sf("u03s", T("t5") + 0.25, 0.14),
    sf("u05s", T("r1") - 0.1, 0.12), sf("u02s", T("r3") + 0.5, 0.13), sf("u04", T("r4") + 0.4, 0.2),
    sf("u02s", T("m2") + 0.5, 0.12), sf("u02s", T("m2") + 0.95, 0.12), sf("u04", T("m3") + 0.65, 0.2),
    sf("u03s", T("f2") + 0.7, 0.14), sf("u02s", T("f3") + 0.7, 0.12),
    sf("u10s", T("w1") + 0.2, 0.1), sf("u04", T("w3") + 1.15, 0.2), sf("u02s", T("w5") + 0.3, 0.12),
    sf("u03s", T("h2") + 0.2, 0.13),
    sf("u05s", T("e1") - 0.1, 0.12), sf("u02s", T("e2") + 0.15), sf("u02s", T("e2") + 1.0), sf("u02s", T("e2") + 2.0), sf("u03s", T("e3"), 0.14),
  ];
  return [{ file: "user/u11", at: 0, volume: 0.15 }, ...c.filter((x) => x.at >= 30)];
};

export const ShogakuReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <SfxTrack cues={CUES()} />
    <World />
    <SpotLayer />
    {/* 字幕の箱 x80–850・y1360–1500（右下のいいね列 x>850・y1150–1520 に入れない） */}
    <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)" }}><TypeCap subs={SUBS} end={SG_END} top={1372} /></div>
  </AbsoluteFill>
);
const SpotLayer: React.FC = () => <Spot t={useT()} />;
