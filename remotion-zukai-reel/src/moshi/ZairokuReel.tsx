import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { SfxTrack } from "../components/sfx";
import { TapCard } from "../components/tapCard";
import { ZR_MOUTH } from "../zairokuMouth";
import {
  F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, CREAM, tt, spr, grow, fadeOut, punch, Abs, buildTiming,
  Pop, FlipIn, Rise, Sticky, Shine, Block, Chip, Note, Cross, Count, Paper, TypeCap, Burst, Part,
} from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  在職老齢年金（2026年4月〜65万円）＋在職定時改定 — 図解の部分（たいちさんの声 62.4秒）
//  台本：assets/script_zairoku_2026.md ／ 画像：public/gen/zr_*
//  型（references/kata-catalog.md）：「1つのチャートを最後まで置く」＝給料＋年金の積み上げ棒と65万円の線（株と債券の型）
//   ＋昔の技「たいちキャラの口パク」（気持ちが動く所だけ出る・最後は声に合わせて話す）
//   写真カードは使わず、絵は図の部品として直接置く
// ════════════════════════════════════════════════════════════════════
const BLUE = "#7FB6E8", GRAY = "#C9C1AE", LINEG = "#06C755";

const LINES: [string, string][] = [
  ["z01", "給料と年金を足して、月*65万円*"],
  ["z02", "これを超えると、超えた分の半分、|!厚生年金が止まります!"],
  ["z03", "これを「*在職老齢年金*」と言います"],
  ["z04", "給料には、ボーナスも|月にならして入ります"],
  ["z05", "ちなみにこの65万円、|去年までは51万円"],
  ["z06", "2026年4月から上がりました"],
  ["z07", "例えば、ボーナス込みの給料が46万円、|厚生年金が10万円の方"],
  ["z08", "前のルールなら月2万5,000円、|1年にすると!30万円!減る計算ですが"],
  ["z09", "今は*1円も減りません*"],
  ["z10", "しかも、足すのは厚生年金だけ。|老齢基礎年金は入らないので"],
  ["z11", "基礎年金だけもらっている方は|関係ありません"],
  ["z12", "ちなみに、65歳から70歳になるまで|会社で厚生年金に入って働くと"],
  ["z14", "年金が*毎年増えます*"],
  ["z15", "これを「*在職定時改定*」と言います"],
  ["z16", "働いた分が、毎年10月の|年金額に反映されます"],
  ["z17", "例えば月給20万円で1年働くと、|年金が年1万3,000円増えます"],
  ["z18", "5年働けば年約6万6,000円増えて、|その分は*一生続きます*"],
  ["z19", "ただ、収入によって|税金や保険料も変わるので"],
  ["z20", "手取りまで考えた一番いい働き方は|人それぞれです"],
  ["z21", "ご自身の*最適解*を|知りたい方は"],
  ["z22", "プロフの公式LINEから|お気軽にご相談ください"],
];
// 声（public/zairoku-narration.wav：たいちさんの声・間はもともと詰まっている・音量をそろえた）の各行の始まり
const VOICE: Record<string, number> = {
  z01: 0.0, z02: 2.74, z03: 5.78, z04: 7.86, z05: 10.2, z06: 13.18, z07: 15.16, z08: 19.86, z09: 24.68, z10: 26.0, z11: 29.5,
  z12: 31.84, z14: 36.56, z15: 38.08, z16: 40.08, z17: 42.98, z18: 47.5, z19: 51.44, z20: 54.28, z21: 57.16, z22: 59.5,
};
const { T, SUBS } = buildTiming(LINES, VOICE, 62.3);
const VE = 62.3;
const END = VE + 0.4; // 「ご相談ください」の声で切る（12/19）

// ── チャート（給料＋年金の積み上げ棒）：1万円＝9px、下の線 y=1150 ──
const BASE = 1150, U = 9;
const Y = (v: number) => BASE - v * U;
type Seg = { v: number; c: string; label?: string; at: number; fs?: number; ink?: string };
const Stack: React.FC<{ x: number; w: number; segs: Seg[]; dim?: number }> = ({ x, w, segs, dim = 0 }) => {
  const f = useCurrentFrame();
  let acc = 0;
  return <div style={{ opacity: 1 - dim * 0.7 }}>{segs.map((s, i) => {
    if (tt(f) < s.at) { return null; }
    const g = spr(f, s.at, 13, 140);
    const h = s.v * U * Math.min(1, g);
    const top = BASE - (acc + s.v) * U * 1 - (1 - Math.min(1, g)) * -0;
    acc += s.v * Math.min(1, g);
    return <div key={i} style={{ position: "absolute", left: x, top: BASE - acc * U, width: w, height: h, boxSizing: "border-box", border: `4px solid ${INK}`, borderRadius: 10, background: `linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0) 50%), ${s.c}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", boxShadow: "0 10px 20px rgba(90,70,20,0.14)" }} data-top={top}>
      {s.label && h > 40 ? <span style={{ ...K, fontSize: s.fs ?? 36, color: s.ink ?? INK, whiteSpace: "pre", textAlign: "center", lineHeight: 1.15 }}>{s.label}</span> : null}
      <Shine off={s.at} w={70} period={2.6} op={0.5} />
    </div>;
  })}</div>;
};
// 横の線（65万円など）
const HLine: React.FC<{ v: number; x0: number; x1: number; at: number; c?: string; dash?: boolean; label?: React.ReactNode; lx?: number; lw?: number; align?: "left" | "center" | "right"; pk?: number[] }> = ({ v, x0, x1, at, c = RED, dash, label, lx, lw = 200, align = "center", pk = [] }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const g = grow(f, at, 12);
  const sc = pk.reduce((a, p) => a * punch(f, p, 0.15), 1);
  return <>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={x0} x2={x0 + (x1 - x0) * g} y1={Y(v)} y2={Y(v)} stroke={c} strokeWidth={7} strokeDasharray={dash ? "16 12" : undefined} strokeLinecap="round" /></svg>
    {label ? <div style={{ position: "absolute", left: lx ?? x1 - lw, top: Y(v) - 8, width: lw, textAlign: align, opacity: grow(f, at + 0.2, 6), transform: `translateY(-100%) scale(${sc})`, transformOrigin: "50% 100%" }}>{label}</div> : null}
  </>;
};
const Tag: React.FC<{ c: string; children: React.ReactNode; fs?: number; fg?: string }> = ({ c, children, fs = 34, fg = "#fff" }) => (
  <span style={{ display: "inline-block", background: c, color: fg, ...K, fontSize: fs, borderRadius: 12, padding: "2px 16px", border: `3px solid ${INK}`, whiteSpace: "nowrap" }}>{children}</span>
);
// 上から切り離されて落ちる赤いかけら（止まる年金）
const Fall: React.FC<{ x: number; w: number; v0: number; v1: number; at: number; label?: string }> = ({ x, w, v0, v1, at, label }) => {
  const f = useCurrentFrame();
  const d = tt(f) - at;
  if (d < -0.4) return null;
  const glow = d < 0 ? (d + 0.4) / 0.4 : 1;
  const fall = d > 0.5 ? Easing.in(Easing.quad)(Math.min(1, (d - 0.5) / 0.7)) : 0;
  if (fall >= 1) return null;
  return <div style={{ position: "absolute", left: x, top: Y(v1) + fall * 500, width: w, height: (v1 - v0) * U, boxSizing: "border-box", border: `4px solid ${RED}`, borderRadius: 8, background: `repeating-linear-gradient(-45deg, #F7B8AC 0 12px, ${RED} 12px 24px)`, opacity: glow * (1 - fall), transform: `rotate(${fall * 24}deg) translateX(${d > 0 ? Math.min(1, d / 0.3) * 30 : 0}px)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {label ? <span style={{ ...K, fontSize: 26, color: "#fff", whiteSpace: "nowrap", textShadow: `0 2px 0 ${RED}` }}>{label}</span> : null}
  </div>;
};
const Phase: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < a - 0.05 || (b !== undefined && t > b + 0.45)) return null;
  const inP = interpolate(t, [a, a + 0.4], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outP = b !== undefined ? interpolate(t, [b, b + 0.4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  return <div style={{ position: "absolute", inset: 0, transform: `translateX(${inP * 1080 - outP * 1080}px)`, opacity: 1 - outP * 0.3 }}>{children}</div>;
};

// ════════ 1：65万円の線（A〜D は同じチャートを置き続ける） ════════
const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const z04 = T("z04"), z07 = T("z07"), z10 = T("z10"), z11 = T("z11");
  const one = t < z07 + 0.3; // 1本の棒の時間
  const pay = t < 2.9 ? 50 : t < z04 + 0.05 ? 50 + 10 * grow(f, 2.9, 14) : 50 + 10 * (1 - grow(f, z04 + 0.05, 10));
  const pen = t < 4.3 ? 15 : t < z04 + 0.05 ? 10 : 15;
  const twoA = z07 + 0.2;
  return <Phase a={0} b={T("z12") - 0.1}>
    <Abs x={110} y={180}><Sticky at={0.05} c={INK}>働きながら 年金をもらうと</Sticky></Abs>
    {/* 1本の棒：給料＋厚生年金 */}
    {one ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, z07, 8) }}>
      <Stack x={390} w={300} segs={[{ v: pay, c: BLUE, label: t >= z04 + 2.0 ? "給料\n（ボーナス込み）" : "給料", at: 0.15, fs: 40 }, { v: pen, c: GOLD, label: "厚生年金", at: 0.9, fs: 34 }]} />
      {t >= 3.6 && t < z04 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M375 ${Y(65)} Q355 ${Y(65)} 355 ${Y(67)} L355 ${Y(73)} Q355 ${Y(75)} 375 ${Y(75)}`} fill="none" stroke={RED} strokeWidth={6} pathLength={1} style={{ strokeDasharray: `${grow(f, 3.6, 8)} 1` }} /></svg> : null}
      {t >= 3.7 && t < z04 ? <Abs x={115} y={Y(75) - 6}><Pop at={3.7} origin="100% 50%"><Tag c={RED} fs={30}>超えた分 10万</Tag></Pop></Abs> : null}
      {t < z04 + 0.4 ? <Fall x={390} w={300} v0={70} v1={75} at={4.5} label="半分（5万）が止まる" /> : null}
      {t >= 5.3 && t < z04 ? <Abs x={110} y={Y(62)}><Pop at={5.3} rot={-12}><span style={{ display: "inline-block", border: `6px solid ${RED}`, borderRadius: 16, padding: "4px 18px", ...K, fontSize: 40, color: RED, background: "#FFF6F2", transform: "rotate(-6deg)" }}>年金 停止</span></Pop></Abs> : null}
      {/* ボーナスを12で割って足す */}
      <Abs x={110} y={560}><Part n="zr_bonus_envelope" s={220} at={z04 + 0.65} out={T("z05") + 0.2} from="drop" cap="ボーナス" /></Abs>
      {Array.from({ length: 12 }).map((_, i) => {
        const at = z04 + 1.4 + i * 0.05;
        if (t < at || t > T("z05") + 0.2) return null;
        const p = Easing.inOut(Easing.cubic)(Math.min(1, (t - at) / 0.45));
        const x0 = 220, y0 = 660, x1 = 402 + i * 23, y1 = Y(50) + 8;
        return <div key={i} style={{ position: "absolute", left: x0 + (x1 - x0) * p, top: y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 120, width: 20, height: 34, borderRadius: 4, background: GOLD, border: `3px solid ${GOLDD}` }} />;
      })}
      {t >= z04 + 2.0 && t < T("z05") + 0.3 ? <Abs x={720} y={Y(46)}><Pop at={z04 + 2.0} origin="0% 50%"><Tag c={DEP} fs={30}>÷12</Tag></Pop></Abs> : null}
    </div> : null}
    {/* 65万円の線（Aから最後まで） */}
    {one ? <div style={{ opacity: 1 - grow(f, z07, 8) }}>
      <HLine v={65} x0={150} x1={930} at={1.55} lx={700} lw={260} align="right" label={<Tag c={RED} fs={56}><Count at={1.6} to={65} dur={0.5} />万円</Tag>} pk={[T("z05") + 0.7, T("z06") + 0.5]} />
      <HLine v={51} x0={150} x1={930} at={T("z05") + 2.1} c={SUB} dash lx={110} lw={270} align="left" label={<Tag c={SUB} fs={44}><span style={{ display: "inline-block", lineHeight: 1.1, textAlign: "center" }}><span style={{ fontSize: 30 }}>去年まで</span><br />51万円</span></Tag>} />
      {t >= T("z06") + 0.3 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d={`M860 ${Y(51) - 6} L860 ${Y(51) - 6 - (Y(51) - Y(65) - 20) * grow(f, T("z06") + 0.3, 10)}`} stroke={DEP} strokeWidth={10} strokeLinecap="round" />{grow(f, T("z06") + 0.3, 10) > 0.95 ? <path d={`M842 ${Y(65) + 30} L860 ${Y(65) + 10} L878 ${Y(65) + 30}`} fill="none" stroke={DEP} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}</svg> : null}
      {t >= T("z06") + 0.3 ? <Abs x={700} y={Y(58) - 26}><Pop at={T("z06") + 0.35} origin="100% 50%"><Tag c={DEP} fs={30}>2026年4月〜</Tag></Pop></Abs> : null}
    </div> : null}
    {/* 2本の棒：前のルール／今のルール（例：給料46万＋厚生年金10万） */}
    {t >= twoA ? <>
      {[["前のルール", 170, 51, SUB], ["今のルール", 590, 65, RED]].map(([h, x, lv, c], i) => <React.Fragment key={i}>
        <Abs x={(x as number) - 10} y={400} style={{ width: 280, textAlign: "center" }}><Pop at={twoA + i * 0.25}><Tag c={c as string} fs={34}>{h as string}</Tag></Pop></Abs>
        <Abs x={(x as number) - 15} y={466} style={{ width: 280, textAlign: "center" }}><Pop at={twoA + 0.35 + i * 0.25}><Tag c="#fff" fg={c as string} fs={50}>{`${lv}万円`}</Tag></Pop></Abs>
        <Stack x={x as number} w={250} dim={i === 0 && t >= z11 ? grow(f, z11, 10) : 0} segs={[{ v: 46, c: BLUE, label: "給料 46万", at: z07 + 1.6, fs: 36 }, { v: i === 0 && t >= T("z08") + 1.4 ? 7.5 : 10, c: GOLD, label: "厚生年金 10万", at: z07 + 3.5, fs: 26 }]} />
        <HLine v={lv as number} x0={(x as number) - 20} x1={(x as number) + 280} at={twoA + 0.3 + i * 0.25} c={c as string} dash={i === 0} />
      </React.Fragment>)}
      {/* 前のルール：5万オーバー → 半分の2.5万が止まる */}
      <Fall x={170} w={260} v0={53.5} v1={56} at={T("z08") + 1.4} />
      {/* ★山場：前のルールは「年30万円減る」→ 今は「1円も減らない」を棒の上に大きく（12/19） */}
      {t >= T("z08") + 1.1 ? <Abs x={110} y={975} style={{ width: 370, textAlign: "center" }}><div style={{ opacity: t >= z11 ? 1 - grow(f, z11 - 0.2, 8) : 1 }}><Pop at={T("z08") + 1.1} rot={-6} from={0.3}><span style={{ display: "inline-block", background: "#fff", border: `6px solid ${RED}`, borderRadius: 20, padding: "6px 18px", ...K, fontSize: 60, color: RED, lineHeight: 1.1, whiteSpace: "nowrap", transform: `rotate(-3deg) scale(${punch(f, T("z08") + 3.0, 0.14)})`, boxShadow: "0 12px 24px rgba(90,70,20,0.18)" }}>
        {t < T("z08") + 2.9 ? <>月<Count at={T("z08") + 1.1} to={2.5} dp={1} dur={0.5} />万円</> : <>年<Count at={T("z08") + 3.0} from={2.5} to={30} dur={0.6} />万円</>}<br />減る
      </span></Pop></div></Abs> : null}
      {t >= T("z09") + 0.4 ? <Abs x={560} y={975} style={{ width: 310, textAlign: "center" }}><Pop at={T("z09") + 0.4} rot={12} from={0.2}><span style={{ display: "inline-block", background: "#EAF7EF", border: `7px solid ${GRN}`, borderRadius: 20, padding: "6px 18px", ...K, fontSize: 64, color: GRN, lineHeight: 1.1, whiteSpace: "nowrap", transform: `rotate(-4deg) scale(${punch(f, T("z09") + 0.75, 0.16)})`, boxShadow: "0 12px 24px rgba(90,70,20,0.18)" }}>1円も<br />減らない</span></Pop></Abs> : null}
      <Burst at={T("z09") + 0.4} x={715} y={1045} c={GRN} n={16} r={170} />
      {/* 足すのは厚生年金だけ：老齢基礎年金は足さない */}
      {t >= z10 + 2.1 ? <Abs x={423} y={Y(56) - 10}><Pop at={z10 + 2.1} rot={-8}><div style={{ position: "relative", width: 184, height: 110, borderRadius: 12, border: `4px dashed ${SUB}`, background: "#F1EDE2", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: SUB, textAlign: "center", lineHeight: 1.2 }}>＋老齢<br />基礎年金</div></Pop></Abs> : null}
      <Cross x={515} y={Y(56) + 45} s={120} at={z10 + 2.9} />
      {t >= z10 + 3.1 ? <Abs x={415} y={Y(56) + 110} style={{ width: 200, textAlign: "center" }}><Pop at={z10 + 3.1}><Tag c={RED} fs={30}>足さない</Tag></Pop></Abs> : null}
      {t >= z10 + 1.0 ? <Abs x={590} y={Y(56)} style={{ width: 250, height: 90, pointerEvents: "none" }}><div style={{ position: "absolute", inset: -8, border: `6px solid ${GOLDD}`, borderRadius: 14, opacity: grow(f, z10 + 1.0, 8), transform: `scale(${punch(f, z10 + 1.0, 0.08)})` }} /></Abs> : null}
      {/* 基礎年金だけの人 */}
      <Abs x={110} y={560}><Part n="zr_woman_basic" s={300} at={z11 + 0.2} cap="基礎年金だけ → 関係なし" capC={GRN} /></Abs>
    </> : null}
    {/* 注記（30px・背景つき） */}
    <Abs x={0} y={1190} style={{ width: 1080, textAlign: "center" }}>
      {t >= 1.9 && t < z04 + 1.9 ? <Pop at={1.9} out={z04 + 1.8}><Note>※65万円は2026年度の額（毎年度見直し）</Note></Pop> : null}
      {t >= z04 + 2.0 && t < z07 + 1.4 ? <Pop at={z04 + 2.0} out={z07 + 1.3}><Note>※ボーナスは直近1年分を12で割って足す</Note></Pop> : null}
      {t >= z07 + 1.5 ? <Pop at={z07 + 1.5}><Note>※厚生年金は加給年金を除いた月額</Note></Pop> : null}
    </Abs>
  </Phase>;
};

// ════════ 2：在職定時改定（65〜70歳：毎年10月に年金が増える） ════════
const INC = [0, 1.3, 2.6, 3.9, 5.3, 6.6];
const Kaitei: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const a = T("z12") - 0.1, z14 = T("z14"), z15 = T("z15"), z16 = T("z16"), z17 = T("z17"), z18 = T("z18");
  const BY = 1040, BU = 70;
  return <Phase a={a} b={T("z19") - 0.15}>
    <Abs x={110} y={180}><Sticky at={a + 0.15} c={GRN}>65〜70歳も 厚生年金に入って働くと</Sticky></Abs>
    {t >= z15 + 0.45 ? <Abs x={190} y={300}><FlipIn at={z15 + 0.45}><Block w={700} h={110} c={GRN} fs={58} shine={interpolate(t, [z15 + 0.9, z15 + 1.7], [0, 1], clamp)}>在職定時改定</Block></FlipIn></Abs> : null}
    {/* 年齢の軸と棒（増えた年金・年額） */}
    {t >= a + 0.4 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={120} x2={120 + 840 * grow(f, a + 0.4, 14)} y1={BY} y2={BY} stroke={INK} strokeWidth={6} strokeLinecap="round" /></svg> : null}
    {INC.map((v, i) => {
      const x = 130 + i * 140;
      const at = i === 0 ? a + 0.6 : z14 + 0.3 + (i - 1) * 0.28;
      const h = v * BU * (t >= at ? spr(f, at, 12, 150) : 0);
      const hi = (i === 1 && t >= z17 + 3.5) || (i === 5 && t >= z18 + 1.7);
      return <React.Fragment key={i}>
        {t >= a + 0.5 + i * 0.08 ? <div style={{ position: "absolute", left: x - 10, top: BY + 10, width: 130, textAlign: "center", ...K, fontSize: 30, color: INK, opacity: grow(f, a + 0.5 + i * 0.08, 6) }}>{i === 5 ? "70歳〜" : `${65 + i}歳`}</div> : null}
        {i > 0 && t >= at ? <div style={{ position: "absolute", left: x, top: BY - h, width: 110, height: h, boxSizing: "border-box", border: `4px solid ${INK}`, borderRadius: "12px 12px 0 0", background: `linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0) 50%), ${GOLD}`, overflow: "hidden", transform: hi ? `scale(${punch(f, i === 1 ? z17 + 3.5 : z18 + 1.7, 0.1)})` : undefined, transformOrigin: "50% 100%" }}><Shine off={i * 0.4} w={50} period={2.2} op={0.6} /></div> : null}
        {i > 0 && t >= at + 0.2 ? <div style={{ position: "absolute", left: x - 30, top: BY - v * BU - 44, width: 170, textAlign: "center", ...K, fontSize: hi ? 34 : 28, color: hi ? RED : GOLDD, opacity: grow(f, at + 0.2, 6), whiteSpace: "nowrap" }}>{`+${v}万`}</div> : null}
      </React.Fragment>;
    })}
    {t >= a + 0.9 && t < z18 + 2.6 ? <div style={{ position: "absolute", left: 130, top: BY + 58, width: 810 * grow(f, a + 0.9, 18), height: 62, borderRadius: 14, border: `4px solid ${INK}`, background: `linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0) 50%), #BFE6CB`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - grow(f, z18 + 2.2, 8) }}><span style={{ ...K, fontSize: 32, color: INK, whiteSpace: "nowrap", opacity: grow(f, a + 1.6, 8) }}>会社で 厚生年金に入って働く（5年）</span><Shine off={a + 1.6} w={70} period={2.4} op={0.5} /></div> : null}
    {t >= z14 + 0.3 ? <Abs x={112} y={BY - 92}><Pop at={z14 + 0.3} origin="0% 50%"><Tag c={GOLDD} fs={26}><span style={{ whiteSpace: "pre", display: "inline-block", textAlign: "center", lineHeight: 1.15 }}>{"増える\n年金(年)"}</span></Tag></Pop></Abs> : null}
    {/* 毎年10月に反映 */}
    {/* 出だし：65歳からも会社で働く人（帯だけで寂しかった所） */}
    <Abs x={320} y={540}><Part n="zr_worker_happy" s={420} at={a + 0.7} out={z14 + 0.05} cap="65歳からも 会社で働く" capC={GRN} /></Abs>
    <Abs x={110} y={430}><Part n="zr_calendar_oct" s={210} at={z16 + 1.2} cap="毎年10月に反映" capC={GOLDD} /></Abs>
    {/* 例：月給20万円で1年 */}
    <Abs x={400} y={430}><Part n="zr_salary_slip" s={200} at={z17 + 0.4} cap="月給20万円で1年" capC={DEP} /></Abs>
    {t >= z17 + 3.5 ? <Abs x={250} y={BY - 1.3 * BU - 110}><Pop at={z17 + 3.5} rot={-8}><Tag c={RED} fs={32}>年 約1.3万円 増</Tag></Pop></Abs> : null}
    {t >= z18 + 1.7 ? <Abs x={600} y={BY - 6.6 * BU - 120}><Pop at={z18 + 1.7} rot={8}><Tag c={RED} fs={34}>5年で 年 約6.6万円 増</Tag></Pop></Abs> : null}
    {t >= z18 + 2.7 ? <Abs x={540} y={BY + 66}><Pop at={z18 + 2.7} origin="0% 50%"><span style={{ display: "inline-flex", alignItems: "center", gap: 10, ...K, fontSize: 36, color: GRN, whiteSpace: "nowrap" }}>その分は 一生続く<svg width={120} height={30}><line x1={0} x2={100 * grow(f, z18 + 2.8, 12)} y1={15} y2={15} stroke={GRN} strokeWidth={8} strokeLinecap="round" />{grow(f, z18 + 2.8, 12) > 0.95 ? <path d="M88 3 L106 15 L88 27" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}</svg></span></Pop></Abs> : null}
    {t >= z17 + 1.0 ? <Abs x={0} y={1190} style={{ width: 1080, textAlign: "center" }}><Pop at={z17 + 1.0}><Note>※概算（標準報酬月額20万円の例）</Note></Pop></Abs> : null}
  </Phase>;
};

// ════════ 3：手取りで考えると（税金・保険料）→ 人それぞれ ════════
const Tedori: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const a = T("z19") - 0.15, z20 = T("z20");
  const eq: [string, string, number][] = [["給料", BLUE, 0.3], ["＋", "", 0.45], ["年金", GOLD, 0.6], ["−", "", 1.2], ["税金・保険料", "#F6C9C0", 1.45], ["＝", "", z20 - a], ["手取り", "#BFE6CB", z20 - a + 0.2]];
  return <Phase a={a} b={T("z21") - 0.15}>
    <Abs x={110} y={180}><Sticky at={a + 0.15} c={DEP}>手取りで 考えると</Sticky></Abs>
    <Abs x={0} y={330} style={{ width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 10 }}>
      {eq.map(([w, c, d], i) => t >= a + d ? <Pop key={i} at={a + d}>{c ? <span style={{ display: "inline-block", background: c, border: `4px solid ${INK}`, borderRadius: 14, padding: "6px 16px", ...K, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{w}</span> : <span style={{ ...K, fontSize: 48, color: INK }}>{w}</span>}</Pop> : <span key={i} />)}
    </Abs>
    <Abs x={120} y={520}><Part n="zr_tax_papers" s={330} at={a + 1.5} from="drop" cap="収入で変わる" capC={RED} /></Abs>
    <Abs x={590} y={520}><Part n="zr_wallet_open" s={330} at={z20 + 0.3} cap="手取り" capC={GRN} /></Abs>
    {t >= z20 + 1.3 ? <Abs x={0} y={1010} style={{ width: 1080, textAlign: "center" }}><Rise at={z20 + 1.3} text="一番いい働き方は 人それぞれ" style={{ ...K, fontSize: 52, color: INK }} /></Abs> : null}
  </Phase>;
};

// ════════ 4：相談の案内（プロフ → 公式LINE → リッチメニュー「面談予約」） ════════
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const s1 = T("z21") - 0.1;
  if (t < s1) return null;
  const s2 = T("z22") + 0.45, s3 = T("z22") + 1.5; // プロフ→公式LINE→面談予約（声が終わるまでに）
  return <div style={{ position: "absolute", inset: 0 }}>
    <TapCard at={s1} until={s2 - 0.12} src="cta_common/igprofile.jpg" iw={1179} ih={872} x={90} y={380} w={900} hit={[0.035, 0.915, 0.47, 0.07]} dimAt={s1 + 0.25} tapAt={s1 + 0.6} label={<>プロフの<span style={{ color: RED }}>リンク</span>から</>} labelAt={s1 + 0.35} labelTop={1110} labelLeft={130} />
    <TapCard at={s2} until={s3 - 0.12} src="cta_common/links.jpg" iw={1179} ih={692} x={90} y={420} w={900} hit={[0.03, 0.25, 0.65, 0.16]} dimAt={s2 + 0.15} tapAt={s2 + 0.45} label={<><span style={{ color: LINEG }}>公式LINE</span>を追加</>} labelAt={s2 + 0.25} labelTop={1020} labelLeft={150} />
    <TapCard at={s3} src="cta_common/richmenu.jpg" iw={1179} ih={802} x={90} y={400} w={900} hit={[0.69, 0.355, 0.26, 0.085]} dimAt={s3 + 0.2} tapAt={s3 + 0.55} label={<>リッチメニューの<span style={{ color: RED }}>面談予約</span></>} labelAt={s3 + 0.3} labelTop={1060} labelLeft={110} rot={1} />
    <Abs x={0} y={190} style={{ width: 1080, display: "flex", justifyContent: "center", gap: 14 }}>
      {["プロフ", "公式LINE", "面談予約"].map((w, i) => { const at = [s1, s2, s3][i]; const on = t >= at; return <div key={w} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ display: "inline-block", ...K, fontSize: 34, padding: "4px 18px", borderRadius: 999, border: `4px solid ${INK}`, background: on ? LINEG : "#fff", color: on ? "#fff" : SUB, transform: `scale(${punch(f, at, 0.15)})` }}>{i + 1} {w}</span>
        {i < 2 ? <span style={{ ...K, fontSize: 34, color: INK }}>→</span> : null}
      </div>; })}
    </Abs>
  </div>;
};

// ── たいちキャラ：気持ちが動く所だけ右下にひょこっと出る／手取りの所は声に合わせて口パクで話す ──
const APPEAR: [number, number, string][] = [
  [T("z09") + 0.3, T("z10") + 0.8, "taichi_thumbs_up"], [T("z11") + 0.3, T("z12") - 0.3, "taichi_ok_circle"],
  [T("z15") + 0.2, T("z16") + 0.3, "taichi_idea"], [T("z19") + 0.1, T("z21") - 0.3, "__talk"],
];
const Chara: React.FC = () => {
  const f = useCurrentFrame();
  const a = APPEAR.find(([s0, e]) => f >= F(s0) - 2 && f < F(e) + 8);
  if (!a) return null;
  const [s0, e, name] = a;
  const inP = interpolate(f, [F(s0) - 2, F(s0) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const outP = interpolate(f, [F(e), F(e) + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  let img = name;
  if (name === "__talk") {
    const lv = ZR_MOUTH.charCodeAt(Math.min(ZR_MOUTH.length - 1, f)) - 48;
    const blink = f % 84 >= 80 && lv === 0;
    img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  }
  const sq = interpolate(f - F(s0), [6, 10, 14], [1, 0.94, 1], clamp);
  const S = 200;
  return <div style={{ position: "absolute", left: 795 + (1 - inP) * 380 + outP * 380, top: 1122, width: S, height: S, transform: `scaleY(${sq}) scaleX(${2 - sq})`, transformOrigin: "50% 100%" }}><GenSlot name={img} size={S} /></div>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", 1.55), sf("u04", 4.5, 0.1), sf("u02s", 5.3), sf("u05s", T("z03") + 0.5, 0.12), sf("u02s", T("z04") + 0.65), sf("u10", T("z04") + 1.5, 0.08),
  sf("u02s", T("z05") + 2.1), sf("u05s", T("z06") + 0.3, 0.12), sf("u03s", T("z07") + 0.2, 0.12), sf("u02s", T("z07") + 1.6), sf("u02s", T("z07") + 3.5),
  sf("u04", T("z08") + 1.4, 0.1), sf("u02s", T("z08") + 3.0), sf("u05s", T("z09") + 0.4, 0.13), sf("u02s", T("z10") + 2.1), sf("u04", T("z10") + 2.9, 0.1), sf("u02s", T("z11") + 0.2),
  sf("u03s", T("z12") - 0.1, 0.12), ...[0, 1, 2, 3, 4].map((i) => sf("u02s", T("z14") + 0.3 + i * 0.28, 0.1)), sf("u05s", T("z15") + 0.45, 0.12), sf("u02s", T("z16") + 1.2), sf("u02s", T("z17") + 0.4), sf("u02s", T("z17") + 3.5), sf("u05s", T("z18") + 1.7, 0.12),
  sf("u03s", T("z19") - 0.15, 0.12), sf("u02s", T("z19") + 1.35), sf("u02s", T("z20") + 0.3), sf("u03s", T("z21") - 0.1, 0.12),
  // 追加（12/20「効果音少し増やそう・最後とか ぽっと」）
  sf("u02s", T("z12") + 0.6, 0.1), sf("u02s", T("z11") + 0.3, 0.09), sf("u02s", T("z19") + 0.1, 0.09),
  sf("u02s", T("z19") - 0.15 + 0.3, 0.09), sf("u02s", T("z19") - 0.15 + 0.6, 0.09), sf("u02s", T("z19") - 0.15 + 1.45, 0.09), sf("u05s", T("z20") + 0.2, 0.1), sf("u02s", T("z20") + 1.3, 0.1),
  // 締め：画面が出るたび・押すたびに「ぽっ」、最後の面談予約だけ少し強く
  sf("u02s", T("z21") - 0.1 + 0.6, 0.12), sf("u02s", T("z21") - 0.1 + 0.35, 0.09),
  sf("u03s", T("z22") + 0.45, 0.11), sf("u02s", T("z22") + 0.9, 0.12),
  sf("u03s", T("z22") + 1.5, 0.11), sf("u05s", T("z22") + 2.05, 0.13),
];

export const ZAIROKU_FRAMES = F(END + 0.3);
export const ZairokuReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("zairoku-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <Paper bg={A2.bg} />
    <Chart /><Kaitei /><Tedori /><Cta />
    <Chara />
    <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={END} />
  </AbsoluteFill>
);
