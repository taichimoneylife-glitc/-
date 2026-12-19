import React from "react";
import { IZ_MOUTH } from "../izoku2028Mouth";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { SfxTrack } from "../components/sfx";
import { TapCard } from "../components/tapCard";
import { Board, type Panel, type Stop } from "../components/board";
import {
  F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, CREAM, tt, spr, grow, fadeOut, punch, Abs, buildTiming,
  Pop, FlipIn, Rise, Sticky, Shine, March, Photo, Card, Block, Chip, Bubble, Arrow, Note, Cross, Count, Paper, TypeCap, Burst,
} from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  遺族年金 2028年の変更 × 収入保障保険（図解の部分だけ。冒頭の実写はたいちさんがつなぐ）
//  台本：assets/script_izoku_nenkin_2028.md ／ 画像：public/gen/iz_*
//  主役：妻の年齢の帯（35歳→55歳で遺族厚生年金が終わる → 65歳まで「ない期間」）を最後まで置き続ける
// ════════════════════════════════════════════════════════════════════
const LGRN = "#9BD3A8", LINE = "#06C755";

const LINES: [string, string][] = [
  ["i01", "今回は、会社員の旦那さんが亡くなって、|奥さんが残されたケース"],
  ["i02", "変わるのは、奥さんがもらえる|*遺族厚生年金*"],
  ["i03", "今は子どもが高校を卒業したあとも|続きますが"],
  ["i04", "2028年からは、卒業後は|原則!5年間!の有期給付になります"],
  ["i05", "対象は、2029年3月末の時点で|40歳になっていない奥さん"],
  ["i06", "例えば、奥さん35歳で子ども3歳なら"],
  ["i07", "55歳から65歳までの10年、|!遺族年金がない期間!ができます"],
  ["i08", "20歳で産んでいたら、|!22年!の空白期間"],
  ["i08b", "親の年齢にもよりますが"],
  ["i09", "子どもの独立までの収入保障保険だと、|この期間はカバーできません"],
  ["i10", "奥さんが一人で生活していくのが|厳しい場合は"],
  ["i11", "収入保障保険を*65歳まで*にする|という選択肢もあります"],
  ["i12", "今の保険が何歳までの保障か|確認してみてください"],
  ["i13", "この内容と、ほかの遺族年金の変更点を|スライドにまとめました"],
  ["i14", "欲しい方はプロフのリンクから|公式LINEを追加して"],
  ["i15", "ここから受け取ってください"],
];
// 声が届いたら、ここに各行の始まりの秒を入れる（null の間は文字数から見積もり）
// たいちさんの声（public/izoku2028-narration.wav：間はもともと詰まっている・音量をそろえた）の各行の始まり
const VOICE: Record<string, number> | null = {
  i01: 0.0, i02: 3.82, i03: 6.56, i04: 9.44, i05: 13.6, i06: 18.04, i07: 20.62, i08: 24.34, i08b: 26.74, i09: 28.52,
  i10: 32.26, i11: 35.06, i12: 38.86, i13: 42.04, i14: 45.68, i15: 48.56,
};
const VOICE_END: number | null = 49.8;
const { T, TEND, SUBS, VOICE_END: VE } = buildTiming(LINES, VOICE, VOICE_END);
const END = VE + 0.4; // たいちさんは「受け取ってください」の声で切る → 案内は声の中で見せきる（12/19）
// 録画（7.2秒）を締めの終わりまでで流しきる速さ
const SLIDE_RATE = () => Math.max(0.6, Math.min(1, 7.2 / (END - T("i13") - 0.2)));

// 場面の区切り
const P2 = () => T("i03") - 0.2, P3 = () => T("i06") - 0.2, P5 = () => T("i12") - 0.2;
// 場面の入れ物：b を過ぎたら0.3秒で消える
const Phase: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  // 1枚の地図：ページは消さずに地図の上に残す（b は使わない）
  if (t < a - 1.2 && b !== -1) return null;
  return <div style={{ position: "absolute", inset: 0 }}>{children}</div>;
};


// 背景を抜いた絵を、図の部品として直接置く（写真カードは人物の場面だけ・12/19）
const Part: React.FC<{ n: string; s: number; at: number; out?: number; rot?: number; cap?: string; capC?: string; from?: "drop" | "pop" }> = ({ n, s, at, out, rot = 0, cap, capC = INK, from = "pop" }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.3)) return null;
  const p = spr(f, at, 10, 150);
  const o = Math.min(1, p * 2) * (out !== undefined ? fadeOut(f, out, 8) : 1);
  const tr = from === "drop" ? `translateY(${(1 - p) * -90}px) rotate(${rot + (1 - p) * 8}deg)` : `scale(${0.5 + 0.5 * p}) rotate(${rot + (1 - p) * -10}deg)`;
  return <div style={{ width: s, textAlign: "center", opacity: o, transform: tr, transformOrigin: "50% 100%" }}>
    <div style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.22))", display: "flex", justifyContent: "center" }}><GenSlot name={n} size={s} /></div>
    {cap ? <div style={{ display: "inline-block", marginTop: 4, background: "#fff", border: `3px solid ${capC}`, borderRadius: 12, padding: "2px 14px", ...K, fontSize: 30, color: capC, whiteSpace: "nowrap" }}>{cap}</div> : null}
  </div>;
};

// 妻の年齢 → 横の位置（20歳〜70歳）
const AX = (age: number) => 130 + (age - 20) * 16.4;
type Seg = { a0: number; a1: number; c: string; at: number; label?: string; fs?: number; hatch?: boolean; ink?: string };
const Bar: React.FC<{ y: number; segs: Seg[]; h?: number }> = ({ y, segs, h = 100 }) => {
  const f = useCurrentFrame();
  return <>{segs.map((s, i) => {
    if (tt(f) < s.at) return null;
    const g = grow(f, s.at, 12);
    const x0 = AX(s.a0), w = (AX(s.a1) - x0) * g;
    return <div key={i} style={{ position: "absolute", left: x0, top: y, width: w, height: h, boxSizing: "border-box", border: `4px solid ${s.hatch ? RED : INK}`, borderRadius: 14, overflow: "hidden",
      background: s.hatch ? `repeating-linear-gradient(-45deg, #FDE3DD 0 14px, #F7B8AC 14px 28px)` : `linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0) 50%), ${s.c}`,
      display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(90,70,20,0.14)" }}>
      {s.label && g > 0.85 ? <span style={{ ...K, fontSize: s.fs ?? 32, color: s.ink ?? (s.hatch ? RED : INK), whiteSpace: "nowrap", opacity: grow(f, s.at + 0.3, 6) }}>{s.label}</span> : null}
      {!s.hatch ? <Shine off={s.at * 2} w={60} period={2.4} op={0.6} /> : null}
    </div>;
  })}</>;
};
const Tick: React.FC<{ age: number; y: number; at: number; label?: string; c?: string }> = ({ age, y, at, label, c = INK }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const s = spr(f, at, 10, 170);
  return <div style={{ position: "absolute", left: AX(age) - 70, top: y, width: 140, textAlign: "center", opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 14}px)` }}>
    <div style={{ width: 4, height: 22, background: c, margin: "0 auto" }} />
    <div style={{ ...K, fontSize: 30, color: c, lineHeight: 1.1 }}>{label ?? `${age}歳`}</div>
  </div>;
};
// 上から刺さる旗（子どもが高校卒業 など）
const Pin: React.FC<{ x: number; y: number; at: number; c?: string; children: React.ReactNode }> = ({ x, y, at, c = DEP, children }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const s = spr(f, at, 9, 170);
  return <div style={{ position: "absolute", left: x - 160, top: y + (1 - s) * -30, width: 320, textAlign: "center", opacity: Math.min(1, s * 2) }}>
    <span style={{ display: "inline-block", background: c, color: "#fff", ...K, fontSize: 28, borderRadius: 12, padding: "2px 14px", border: `3px solid ${INK}`, whiteSpace: "nowrap" }}>{children}</span>
    <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: `16px solid ${c}` }} />
  </div>;
};
// 下に引くかっこ＋大きい数字
const Brace: React.FC<{ a0: number; a1: number; y: number; at: number; big: React.ReactNode; c?: string }> = ({ a0, a1, y, at, big, c = RED }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const g = grow(f, at, 10);
  const x0 = AX(a0), x1 = AX(a1), m = (x0 + x1) / 2;
  return <>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={`M${x0} ${y} Q${x0} ${y + 22} ${x0 + 20} ${y + 22} L${m - 16} ${y + 22} Q${m} ${y + 22} ${m} ${y + 40} Q${m} ${y + 22} ${m + 16} ${y + 22} L${x1 - 20} ${y + 22} Q${x1} ${y + 22} ${x1} ${y}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${g} 1` }} />
    </svg>
    <div style={{ position: "absolute", left: m - 200, top: y + 44, width: 400, textAlign: "center" }}><Pop at={at + 0.25} from={0.2}>{big}</Pop></div>
  </>;
};

// 割れて落ちる帯（「これまでなら 続く」→ 2028年からは ない）：割れる前に小さく震え、ヒビが入って落ちる
const Break: React.FC<{ a0: number; a1: number; y: number; at: number; tc: number }> = ({ a0, a1, y, at, tc }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > tc + 0.9) return null;
  const g = grow(f, at, 12);
  const x0 = AX(a0), w = AX(a1) - x0;
  const shake = t > tc - 0.3 && t < tc ? Math.sin(f * 2.6) * 5 : 0;
  const d = Math.max(0, t - tc);
  const fall = Easing.in(Easing.quad)(Math.min(1, d / 0.75));
  const crack = interpolate(t, [tc - 0.3, tc], [0, 1], clamp);
  return <div style={{ position: "absolute", left: x0 + shake, top: y + fall * 640, width: w * g, height: 100, transform: `rotate(${fall * 28}deg)`, transformOrigin: "0% 0%", opacity: 1 - Math.max(0, fall - 0.6) / 0.4 }}>
    <div style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: `4px dashed ${INK}`, borderRadius: 14, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), #9FD9B4`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", ...K, fontSize: 26, color: INK, whiteSpace: "pre", textAlign: "center", lineHeight: 1.15 }}>{g > 0.85 ? "これまでなら\n続く" : ""}</div>
    {crack > 0 ? <svg width={w} height={100} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><path d={`M6 -6 L26 30 L12 52 L34 76 L18 108`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${crack} 1` }} /></svg> : null}
  </div>;
};

// たいちキャラ（昔の技）：「22年」で驚く／「確認してみてください」は声に合わせて口パクで話す
const Chara: React.FC = () => {
  const f = useCurrentFrame();
  const APPEAR: [number, number, string, number][] = [
    [T("i08") + 1.0, T("i08b") - 0.4, "taichi_shock", 96],
    [T("i12") + 0.05, T("i13") - 0.3, "__talk", 830],
  ];
  const a = APPEAR.find(([s0, e]) => f >= F(s0) - 2 && f < F(e) + 8);
  if (!a) return null;
  const [s0, e, name, x] = a;
  const side = x < 540 ? -1 : 1;
  const inP = interpolate(f, [F(s0) - 2, F(s0) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const outP = interpolate(f, [F(e), F(e) + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  let img = name;
  if (name === "__talk") {
    const lv = IZ_MOUTH.charCodeAt(Math.min(IZ_MOUTH.length - 1, f)) - 48;
    const blink = f % 84 >= 80 && lv === 0;
    img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  }
  const sq = interpolate(f - F(s0), [6, 10, 14], [1, 0.94, 1], clamp);
  const S = 210;
  return <div style={{ position: "absolute", left: x + side * ((1 - inP) * 380 + outP * 380), top: 1112, width: S, height: S, transform: `scaleY(${sq}) scaleX(${2 - sq})`, transformOrigin: "50% 100%" }}><GenSlot name={img} size={S} /></div>;
};

// ════════ 1：前提（会社員の夫が亡くなった・妻と子が残された）＋変わるのは遺族厚生年金 ════════
const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i01 = T("i01"), i02 = T("i02");
  const gone = t >= i01 + 1.7 ? grow(f, i01 + 1.7, 12) : 0;
  return <Phase a={0} b={P2()}>
    <Abs x={110} y={180}><Sticky at={0.05} c={INK}>会社員の夫が 亡くなったケース</Sticky></Abs>
    <Abs x={110} y={330}><div style={{ filter: `grayscale(${gone * 0.85})`, opacity: 1 - gone * 0.35 }}><Photo n="iz_family" s={390} at={0.1} rot={-3} cap="夫：会社員" /></div></Abs>
    <Arrow at={i01 + 1.9} d="M535 580 C 555 545 565 545 580 580" c={INK} />
    <Abs x={575} y={330}><Photo n="iz_wife_child" s={390} at={i01 + 2.1} rot={3} cap="妻と子どもが 残された" k={2} /></Abs>
    {gone > 0 ? <Abs x={330} y={360}><Pop at={i01 + 1.7}><div style={{ width: 66, height: 66, borderRadius: "50%", background: "#fff", border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 34, color: INK, boxShadow: "0 8px 16px rgba(90,70,20,0.18)" }}>喪</div></Pop></Abs> : null}
    {[["夫：会社員", 0.5], ["妻：35歳", 0.8], ["子ども：3歳", 1.1]].map(([w, at], i) => t >= (at as number) ? <Abs key={i} x={110 + i * 290} y={850}><FlipIn at={at as number}><Chip fs={36} c={i ? PINKD : INK}>{w as string}</Chip></FlipIn></Abs> : null)}
    {/* 遺族年金は2つ：基礎（変わらない）／厚生（ここが変わる） */}
    {t >= i02 ? <Abs x={110} y={950}><FlipIn at={i02 + 0.05}><div style={{ width: 860, height: 108, borderRadius: 18, background: "#EDE7D6", border: `4px solid ${SUB}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px" }}>
      <span style={{ ...K, fontSize: 42, color: SUB }}>遺族基礎年金</span><span style={{ ...K, fontSize: 32, color: SUB }}>今回は 変わらない</span>
    </div></FlipIn></Abs> : null}
    {t >= i02 + 0.6 ? <Abs x={110} y={1080}><div style={{ transform: `scale(${punch(f, i02 + 1.9, 0.08)})` }}><FlipIn at={i02 + 0.6}><div style={{ position: "relative", width: 860, height: 140, borderRadius: 22 }}>
      <Block w={860} h={140} c={GRN} fs={64} shine={interpolate(t, [i02 + 1.1, i02 + 1.9], [0, 1], clamp)}>遺族厚生年金</Block>
      {t >= i02 + 1.9 ? <div style={{ position: "absolute", inset: -12 }}><March c={RED} r={30} w={6} /></div> : null}
    </div></FlipIn></div></Abs> : null}
    {t >= i02 + 1.9 ? <Abs x={700} y={1030}><Pop at={i02 + 1.9} rot={-12}><span style={{ display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 36, borderRadius: 14, padding: "4px 20px", border: `4px solid ${INK}`, transform: "rotate(-4deg)" }}>ここが変わる</span></Pop></Abs> : null}
  </Phase>;
};

// ════════ 2：今 と 2028年から（卒業後 5年で終わる）＋対象 ════════
const GX = 540; // 子どもが高校卒業の位置
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i03 = T("i03"), i04 = T("i04"), i05 = T("i05");
  const row = (y: number, at: number, label: string, c: string) => t >= at ? <Abs x={110} y={y}><Pop at={at} origin="0% 50%"><span style={{ display: "inline-block", background: c, color: "#fff", ...K, fontSize: 34, borderRadius: 12, padding: "2px 18px", border: `3px solid ${INK}` }}>{label}</span></Pop></Abs> : null;
  const seg = (x0: number, x1: number, y: number, at: number, bg: string, label?: string, d = 12) => {
    if (t < at) return null;
    const g = grow(f, at, d);
    return <div style={{ position: "absolute", left: x0, top: y, width: (x1 - x0) * g, height: 100, boxSizing: "border-box", border: `4px solid ${INK}`, borderRadius: 14, overflow: "hidden", background: `linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0) 50%), ${bg}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(90,70,20,0.14)" }}>
      {label && g > 0.85 ? <span style={{ ...K, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>{label}</span> : null}
      <Shine off={at} w={60} period={2.4} op={0.6} />
    </div>;
  };
  const endX = 760;
  return <Phase a={P2()} b={P3()}>
    <Abs x={110} y={180}><Sticky at={P2() + 0.1} c={GRN}>遺族厚生年金は いつまで？</Sticky></Abs>
    {/* 子どもが高校卒業の線 */}
    {t >= i03 + 0.1 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={GX} x2={GX} y1={400} y2={400 + 400 * grow(f, i03 + 0.1, 14)} stroke={DEP} strokeWidth={5} strokeDasharray="14 10" /></svg> : null}
    <Pin x={GX} y={336} at={i03 + 0.2}>子どもが高校卒業</Pin>
    {row(410, i03 + 0.1, "今", INK)}
    {seg(130, GX, 470, i03 + 0.4, GRN, "遺族厚生年金")}
    {seg(GX, 950, 470, i03 + 1.3, GRN, "卒業後も 続く", 16)}
    {t < i04 + 0.3 ? <Abs x={GX - 190} y={790}><Part n="iz_wife_graduation" s={340} at={i03 + 1.0} out={i04 - 0.15} cap="卒業後も 続く" capC={GRN} /></Abs> : null}
    {row(630, i04 + 0.05, "2028年から", RED)}
    {seg(130, GX, 690, i04 + 0.3, GRN, "遺族厚生年金")}
    {seg(GX, endX, 690, i04 + 1.4, LGRN, "5年", 10)}
    {t >= i04 + 1.9 ? <div style={{ position: "absolute", left: endX + 6, top: 690, width: (950 - endX - 6) * grow(f, i04 + 1.9, 8), height: 100, boxSizing: "border-box", border: `4px dashed ${SUB}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 34, color: SUB, overflow: "hidden", whiteSpace: "nowrap" }}>なし</div> : null}
    {t >= i04 + 1.9 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={endX + 3} x2={endX + 3} y1={672} y2={672 + 136 * grow(f, i04 + 1.9, 6)} stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg> : null}
    {/* 補足（厚労省「遺族厚生年金の見直しについて」より）：下の空きを使って、上乗せの大きさと「5年後も続く場合」を具体的に（12/19） */}
    {t >= i04 + 2.0 ? <Abs x={110} y={828} style={{ width: 860 }}><Pop at={i04 + 2.0} origin="0% 50%"><Note>
      ※5年間は 金額が<span style={{ color: GRN }}>約1.3倍</span>に（有期給付加算）<br />
      ※5年後も <span style={{ color: RED }}>続く場合あり</span>（継続給付）<br />
      <span style={{ color: SUB }}>　・</span>障害年金を受けている方<br />
      <span style={{ color: SUB }}>　・</span>単身で 働いた収入が年122万円以下なら全額<br />
      <span style={{ color: SUB }}>　　</span>収入が増えると減額（月20〜30万円超で停止）
    </Note></Pop></Abs> : null}
    {/* 対象 */}
    {t >= i05 ? <Abs x={110} y={1074}><FlipIn at={i05 + 0.05}><div style={{ position: "relative", width: 860, background: "#fff", borderRadius: 24, border: "5px solid transparent", boxSizing: "border-box", padding: "8px 22px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 16px 34px rgba(90,70,20,0.14)" }}>
      <March c={RED} r={24} w={5} />
      <div style={{ position: "relative", width: 150, height: 150, borderRadius: 16, overflow: "hidden", background: "linear-gradient(180deg, #FFF8E8, #F6EBD0)", display: "flex", alignItems: "flex-end", justifyContent: "center", flexShrink: 0 }}><GenSlot name="iz_wife_30s_worry" size={146} /></div>
      <div>
        <span style={{ display: "inline-block", background: RED, color: "#fff", ...K, fontSize: 30, borderRadius: 10, padding: "0 14px" }}>対象</span>
        <div style={{ ...K, fontSize: 38, color: INK, marginTop: 6, whiteSpace: "nowrap" }}>2029年3月末の時点で</div>
        <div style={{ ...K, fontSize: 50, color: RED, lineHeight: 1.1, whiteSpace: "nowrap" }}>40歳未満の 妻</div>
        <div style={{ ...K, fontSize: 30, color: SUB, whiteSpace: "nowrap" }}>40歳以上の方は これまでどおり</div>
      </div>
    </div></FlipIn></Abs> : null}
  </Phase>;
};

// ════════ 3：例　妻35歳・子3歳 → 55〜65歳の10年「ない期間」／20歳で産んだら22年／収入保障保険 ════════
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i06 = T("i06"), i07 = T("i07"), i08 = T("i08");
  const Y1 = 470;
  return <Phase a={P3()}>
    <Abs x={110} y={180}><Sticky at={P3() + 0.1} c={INK}>例：妻35歳・子ども3歳</Sticky></Abs>
    {/* 1本目の帯（最後まで置き続ける） */}
    <Pin x={AX(50)} y={Y1 - 64} at={i06 + 1.2}>子が高校卒業</Pin>
    <Bar y={Y1} segs={[
      { a0: 35, a1: 50, c: GRN, at: i06 + 0.3, label: "遺族厚生年金", fs: 34 },
      { a0: 50, a1: 55, c: LGRN, at: i06 + 1.3, label: "5年", fs: 30 },
      { a0: 55, a1: 65, c: "#fff", at: i07 + 2.25, label: "なし", fs: 36, hatch: true },
      { a0: 65, a1: 70, c: GOLD, at: i07 + 1.6, label: "老齢", fs: 28 },
    ]} />
    <Tick age={35} y={Y1 + 104} at={i06 + 0.3} />
    <Tick age={50} y={Y1 + 104} at={i06 + 1.3} />
    <Tick age={55} y={Y1 + 104} at={i07 + 0.1} c={RED} />
    <Tick age={65} y={Y1 + 104} at={i07 + 0.9} c={RED} />
    <div style={{ position: "absolute", inset: 0 }}>
      <Brace a0={55} a1={65} y={Y1 + 172} at={i07 + 1.2} big={<span style={{ display: "inline-block", ...K, fontSize: 130, color: RED, lineHeight: 1, textShadow: "0 5px 0 #fff", transform: `scale(${punch(f, i07 + 2.25, 0.18)})` }}><Count at={i07 + 1.3} to={10} dur={0.6} />年</span>} />
      {/* ★山場：これまでなら続いていた年金が、55歳の所でバキッと割れて落ちる */}
      <Break a0={55} a1={65} y={Y1} at={i07 + 0.2} tc={i07 + 2.2} />
      <Burst at={i07 + 2.2} x={AX(55)} y={Y1 + 50} c={RED} n={14} r={110} />
      <Abs x={150} y={Y1 + 150}><Part n="iz_wife_child" s={250} at={i06 + 0.6} out={i07 + 1.2} cap="35歳" /></Abs>
      <Abs x={150} y={Y1 + 150}><Part n="iz_wife_55" s={250} at={i07 + 1.5} cap="55歳で 終わる" capC={RED} /></Abs>
      {/* 2本目：20歳で産んでいたら */}
      {t >= i08 ? <Abs x={110} y={950}><Pop at={i08} origin="0% 50%"><span style={{ display: "inline-block", background: PINKISH, color: INK, ...K, fontSize: 32, borderRadius: 12, padding: "2px 18px", border: `3px solid ${INK}` }}>20歳で産んでいたら（妻23歳・子3歳）</span></Pop></Abs> : null}
      <Bar y={1010} h={84} segs={[
        { a0: 23, a1: 38, c: GRN, at: i08 + 0.15, label: "遺族厚生年金", fs: 28 },
        { a0: 38, a1: 43, c: LGRN, at: i08 + 0.5, label: "5年", fs: 26 },
        { a0: 43, a1: 65, c: "#fff", at: i08 + 0.8, label: "なし", fs: 34, hatch: true },
      ]} />
      <Tick age={43} y={1098} at={i08 + 0.8} c={RED} />
      <Tick age={65} y={1098} at={i08 + 1.0} c={RED} />
      {t >= i08 + 1.0 ? <Abs x={AX(54) - 200} y={1146} style={{ width: 400, textAlign: "center" }}><Pop at={i08 + 1.0} from={0.2}><span style={{ display: "inline-block", ...K, fontSize: 128, color: RED, lineHeight: 1, textShadow: "0 6px 0 #fff", transform: `scale(${punch(f, i08 + 1.55, 0.2)})` }}><Count at={i08 + 1.0} from={10} to={22} dur={0.55} />年</span></Pop></Abs> : null}
      <Burst at={i08 + 1.55} x={AX(54)} y={1210} c={RED} n={16} r={150} seed={3} />
    </div>
  </Phase>;
};

// ════════ 4：収入保障保険（子どもの独立まで → 65歳まで）。同じ年齢の帯を上に置いたまま ════════
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i09 = T("i09") + 0.1, i10 = T("i10"), i11 = T("i11"); // ページ送りが終わってから出す
  const Y1 = 470;
  const ext = t >= i11 + 0.3 ? grow(f, i11 + 0.3, 16) : 0;
  const b0 = T("i08b") - 0.25;
  return <Phase a={b0}>
    <Abs x={110} y={180}><Sticky at={b0 + 0.3} c={DEP}>子どもの独立までの 保険だと？</Sticky></Abs>
    <Pin x={AX(50)} y={Y1 - 64} at={b0}>子が高校卒業</Pin>
    <Bar y={Y1} segs={[
      { a0: 35, a1: 50, c: GRN, at: b0, label: "遺族厚生年金", fs: 34 },
      { a0: 50, a1: 55, c: LGRN, at: b0, label: "5年", fs: 30 },
      { a0: 55, a1: 65, c: "#fff", at: b0, label: "なし", fs: 36, hatch: true },
      { a0: 65, a1: 70, c: GOLD, at: b0, label: "老齢", fs: 28 },
    ]} />
    {[35, 50, 55, 65].map((a) => <Tick key={a} age={a} y={Y1 + 104} at={b0} c={a < 55 ? INK : RED} />)}
      <Abs x={110} y={Y1 + 172}><Pop at={i09 + 0.1} origin="0% 50%"><span style={{ display: "inline-block", background: DEP, color: "#fff", ...K, fontSize: 32, borderRadius: 12, padding: "2px 18px", border: `3px solid ${INK}` }}>収入保障保険</span></Pop></Abs>
      <Bar y={Y1 + 232} h={96} segs={[{ a0: 35, a1: 54 + 11 * ext, c: "#A8D0F2", at: i09 + 0.3, label: ext > 0.5 ? "65歳まで 保障" : "子どもの独立まで", fs: 30 }]} />
      {t >= i09 + 1.4 && ext < 1 ? <div style={{ position: "absolute", left: AX(55), top: Y1 + 232, width: AX(65) - AX(55), height: 96, boxSizing: "border-box", border: `5px dashed ${RED}`, borderRadius: 14, opacity: grow(f, i09 + 1.4, 8) * (1 - ext) }} /> : null}
      {ext < 0.3 ? <Cross x={(AX(55) + AX(65)) / 2} y={Y1 + 280} s={70} at={i09 + 1.6} /> : null}
      {t >= i11 + 1.0 ? <Abs x={(AX(55) + AX(65)) / 2 - 40} y={Y1 + 240}><Pop at={i11 + 1.0} rot={-20}><div style={{ width: 80, height: 80, borderRadius: "50%", background: GRN, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 52, color: "#fff" }}>✓</div></Pop></Abs> : null}
      <Burst at={i11 + 1.0} x={(AX(55) + AX(65)) / 2} y={Y1 + 280} c={GRN} />
      {/* 下の写真：傘に穴 → 一人で働く → 傘が直る ／ 保険の紙 */}
      {/* 絵は図の部品：保険の紙（左）／一人で働く妻（中）／穴の空いた傘は「ない期間」の真下 → 65歳までにしたら傘が直る */}
      <Abs x={110} y={850}><Part n="iz_insurance_paper" s={270} at={i09 + 0.6} out={i11 + 0.25} rot={-4} from="drop" /></Abs>
      <Abs x={110} y={850}><Part n="iz_insurance_paper65" s={270} at={i11 + 0.4} rot={-4} from="drop" /></Abs>
      <Abs x={390} y={880}><Part n="iz_wife_work" s={250} at={i10 + 0.05} cap="一人で生活" /></Abs>
      <Abs x={(AX(55) + AX(65)) / 2 - 130} y={830}><Part n="iz_umbrella_gap" s={260} at={i09 + 1.2} out={i11 + 0.25} cap="カバーできない" capC={RED} from="drop" /></Abs>
      <Abs x={(AX(55) + AX(65)) / 2 - 130} y={830}><Part n="iz_umbrella_wife" s={260} at={i11 + 0.5} cap="65歳まで 守る" capC={GRN} /></Abs>
      {t >= i09 + 1.2 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={(AX(55) + AX(65)) / 2} x2={(AX(55) + AX(65)) / 2} y1={Y1 + 330} y2={Y1 + 330 + 30 * grow(f, i09 + 1.2, 8)} stroke={t >= i11 + 0.5 ? GRN : RED} strokeWidth={5} strokeDasharray="8 8" /></svg> : null}
      {t >= i11 + 1.6 ? <Abs x={0} y={1222} style={{ width: 1080, textAlign: "center" }}><Pop at={i11 + 1.6}><Note>※保障を長くすると 保険料は上がります</Note></Pop></Abs> : null}
  </Phase>;
};
const PINKISH = "#FBD3DD", PINKD = "#C2577A";

// ════════ 5：締め　何歳までの保障？ → スライド → 公式LINE ════════
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i12 = T("i12"), i13 = T("i13"), i14 = T("i14");
  const cards = ["遺族年金の基本", "有期給付のしくみ", "家庭のモデルケース", "その他の改正"];
  const beat = (at: number) => punch(f, at + Math.floor(Math.max(0, t - at) / 1.2) * 1.2, 0.08);
  return <Phase a={P5()} b={T("i13") - 0.1}>
    <Abs x={110} y={180}><Sticky at={P5() + 0.1} c={DEP}>今の保険は 何歳まで？</Sticky></Abs>
    {t < i13 + 0.3 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - grow(f, i13 - 0.1, 8) }}>
      <Abs x={110} y={360}><Part n="iz_wife_insurance" s={440} at={i12 + 0.05} /></Abs>
      <Abs x={600} y={380}><Pop at={i12 + 0.5} rot={10}><Bubble c={DEP} tail="l">何歳までの保障？</Bubble></Pop></Abs>
      {[["子どもの独立まで", i12 + 1.0, SUB], ["65歳まで", i12 + 1.6, GRN]].map(([w, at, c], i) => t >= (at as number) ? <Abs key={i} x={600} y={540 + i * 130}><FlipIn at={at as number}><div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 64, height: 64, borderRadius: 12, border: `5px solid ${INK}`, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 48, color: c as string }}>{t >= (at as number) + 0.4 ? "✓" : ""}</div>
        <span style={{ ...K, fontSize: 40, color: c as string, whiteSpace: "nowrap" }}>{w as string}</span>
      </div></FlipIn></Abs> : null)}
      {t >= i12 + 0.4 ? <Abs x={110} y={960} style={{ width: 860 }}><FlipIn at={i12 + 0.4}><Card c={INK} w={860} pad="12px 22px">
        <div style={{ ...K, fontSize: 30, color: SUB }}>保険証券の ここを見る</div>
        <div style={{ ...K, fontSize: 44, color: INK, whiteSpace: "nowrap" }}>保険期間：<span style={{ color: RED }}>〇〇歳まで</span></div>
      </Card></FlipIn></Abs> : null}
    </div> : null}
  </Phase>;
};


// ════════ 締めの案内：スライドの画面録画を背景に → プロフ → リッチメニュー → 特典 ════════
// たいちさんの画面（public/cta_common/：消えないようにGitHubに保存してある）
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const i13 = T("i13"), i14 = T("i14");
  const a = i13 - 0.15;
  if (t < a) return null;
  const inP = grow(f, a, 10);
  // i14 を3つに分ける（プロフ → リッチメニュー → 特典）
  const i15 = T("i15");
  const s1 = i14 - 0.1, sL = i14 + 0.95, s2 = i14 + 2.2, s3 = i15 + 0.3; // プロフ→公式LINE→リッチメニュー→特典（声が終わるまでに）
  return <div style={{ position: "absolute", inset: 0 }}>
    {/* 背景：スライドの画面録画（全面）＋紙の色を薄くかける */}
    <div style={{ position: "absolute", inset: 0, opacity: inP, transform: `scale(${1.06 - 0.06 * inP})` }}>
      <Sequence from={F(a)} layout="none"><OffthreadVideo src={staticFile("izoku2028-slides.mp4")} muted playbackRate={SLIDE_RATE()} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, objectFit: "cover" }} /></Sequence>
      <div style={{ position: "absolute", inset: 0, background: `rgba(251,246,216,${t >= s1 ? 0.35 + 0.3 * grow(f, s1, 10) : 0.35})` }} />
    </div>
    {/* i13：スライドにまとめました */}
    {t < s1 + 0.3 ? <div style={{ position: "absolute", inset: 0, opacity: fadeOut(f, s1, 8) }}>
      <Abs x={0} y={220} style={{ width: 1080, textAlign: "center" }}><Pop at={i13 + 0.1} rot={-6}><span style={{ display: "inline-block", background: INK, color: "#fff", ...K, fontSize: 50, borderRadius: 16, padding: "8px 30px", transform: "rotate(-2deg)" }}>スライドに まとめました</span></Pop></Abs>
      {t >= i13 + 0.5 ? <Abs x={124} y={420}><FlipIn at={i13 + 0.5}><div style={{ background: "#fff", padding: 14, borderRadius: 22, boxShadow: "0 24px 50px rgba(40,30,10,0.30)", transform: `rotate(-2deg) scale(${punch(f, i13 + 1.6, 0.05)})` }}><Img src={staticFile("gen/iz_slide_cover.png")} style={{ width: 804, display: "block", borderRadius: 12 }} /></div></FlipIn></Abs> : null}
      {["遺族年金の基本", "有期給付のしくみ", "家庭のモデルケース", "その他の改正"].map((w, i) => t >= i13 + 1.0 + i * 0.3 ? <Abs key={w} x={i % 2 ? 560 : 130} y={920 + Math.floor(i / 2) * 100}><FlipIn at={i13 + 1.0 + i * 0.3}><Chip c={[DEP, GOLDD, RED, GRN][i]} fs={36}><span style={{ opacity: 0.6, marginRight: 8 }}>{`0${i + 1}`}</span>{w}</Chip></FlipIn></Abs> : null)}
    </div> : null}
    {/* 1：プロフのリンク */}
    {/* 1：プロフのリンク → リンク一覧の「公式LINE」 */}
    <TapCard at={s1} until={sL - 0.1} src="cta_common/igprofile.jpg" iw={1179} ih={872} x={90} y={380} w={900} hit={[0.035, 0.915, 0.47, 0.07]} dimAt={s1 + 0.2} tapAt={s1 + 0.55} label={<>プロフの<span style={{ color: RED }}>リンク</span>から</>} labelAt={s1 + 0.3} labelTop={1110} labelLeft={130} />
    <TapCard at={sL} until={s2 - 0.12} src="cta_common/links.jpg" iw={1179} ih={692} x={90} y={420} w={900} hit={[0.03, 0.25, 0.65, 0.16]} dimAt={sL + 0.15} tapAt={sL + 0.45} label={<><span style={{ color: LINE }}>公式LINE</span>を追加</>} labelAt={sL + 0.25} labelTop={1020} labelLeft={150} />
    {/* 2：公式LINEのリッチメニュー「特典はこちら」 */}
    <TapCard at={s2} until={s3 - 0.12} src="cta_common/richmenu.jpg" iw={1179} ih={802} x={90} y={400} w={900} hit={[0.37, 0.83, 0.26, 0.085]} dimAt={s2 + 0.2} tapAt={s2 + 0.5} label={<>リッチメニューの<span style={{ color: RED }}>特典はこちら</span></>} labelAt={s2 + 0.25} labelTop={1090} labelLeft={110} rot={1} />
    {/* 3：特典（No.14 のカード → PDFを読む） */}
    <TapCard at={s3} src="cta_common/tokuten_no14.jpg" iw={989} ih={1140} x={240} y={300} w={600} hit={[0.08, 0.855, 0.28, 0.07]} dimAt={s3 + 0.15} tapAt={s3 + 0.45} label={<>特典 <span style={{ color: RED }}>No.14</span> を受け取る</>} labelAt={s3 + 0.25} labelTop={1060} labelLeft={300} rot={1.5} />
    {/* 手順の番号（上にずっと出す） */}
    {t >= s1 ? <Abs x={0} y={170} style={{ width: 1080, display: "flex", justifyContent: "center", gap: 14 }}>
      {["プロフ", "リッチメニュー", "特典"].map((w, i) => { const on = t >= [s1, s2, s3][i]; return <div key={w} style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ display: "inline-block", ...K, fontSize: 34, padding: "4px 18px", borderRadius: 999, border: `4px solid ${INK}`, background: on ? LINE : "#fff", color: on ? "#fff" : SUB, transform: `scale(${punch(f, [s1, s2, s3][i], 0.15)})` }}>{i + 1} {w}</span>
        {i < 2 ? <span style={{ ...K, fontSize: 34, color: INK }}>→</span> : null}
      </div>; })}
    </Abs> : null}
  </div>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("i01") + 1.7), sf("u02s", T("i01") + 2.1), sf("u02s", T("i02") + 0.6), sf("u05s", T("i02") + 1.9, 0.12),
  sf("u03s", P2(), 0.12), sf("u02s", T("i03") + 1.3), sf("u02s", T("i04") + 1.4), sf("u04", T("i04") + 1.9, 0.1), sf("u02s", T("i05") + 0.05),
  sf("u03s", P3(), 0.12), sf("u02s", T("i06") + 0.3), sf("u04", T("i07") + 2.2, 0.13), sf("u02s", T("i07") + 1.3), sf("u04", T("i08") + 0.8, 0.1), sf("u05s", T("i08") + 1.55, 0.13),
  sf("u03s", T("i08b") - 0.25, 0.12), sf("u02s", T("i09") + 0.4), sf("u04", T("i09") + 1.7, 0.1), sf("u02s", T("i10") + 0.05), sf("u05s", T("i11") + 1.0, 0.12),
  sf("u03s", P5(), 0.12), sf("u02s", T("i12") + 1.0), sf("u02s", T("i12") + 1.6), sf("u03s", T("i13") - 0.15, 0.12), sf("u02s", T("i13") + 0.5), sf("u02s", T("i14")), sf("u02s", T("i14") + 0.95), sf("u02s", T("i14") + 2.2), sf("u05s", T("i15") + 0.3, 0.12),
];

const PANELS: Panel[] = [{ id: "p1", col: 0, row: 0 }, { id: "p2", col: 1, row: 0 }, { id: "p3", col: 2, row: 0 }, { id: "p4", col: 2, row: 1 }, { id: "p5", col: 1, row: 1 }];
const LINKS: [string, string][] = [["p1", "p2"], ["p2", "p3"], ["p3", "p4"], ["p4", "p5"]];
const PAPER: React.CSSProperties = { background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" };
const STOPS = (): Stop[] => [
  { id: "p1", trans: 0 },
  { id: "p2", trans: T("i03") - 0.6, kind: "kick" },
  { id: "p3", trans: T("i06") - 0.6, kind: "kick" },
  { id: "p4", trans: T("i08b") - 0.25, kind: "kick" },
  { id: "__map", trans: T("i12") - 0.35, scale: 0.27 },
  { id: "p5", trans: T("i12") + 1.15, kind: "kick" },
];
// 下の進み具合（今いる所が赤くなる・字は30px）
const StepBox: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > T("i13") - 0.2) return null;
  const steps = [0.1, T("i05"), T("i06"), T("i08b"), T("i12")];
  const labels = ["変更点", "対象", "例", "保険", "確認"];
  let cur = 0; steps.forEach((s0, i) => { if (t >= s0) cur = i; });
  return <div style={{ position: "absolute", left: 0, top: 1506, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 8, opacity: Math.min(1, t / 0.3) }}>
    {labels.map((l, i) => <React.Fragment key={l}>
      <span style={{ display: "inline-block", ...K, fontSize: 30, padding: "2px 16px", borderRadius: 999, border: `3px solid ${i <= cur ? INK : "#C9C1AE"}`, background: i === cur ? RED : i < cur ? "#F6C9C0" : "#fff", color: i === cur ? "#fff" : i < cur ? INK : "#A89F8A", transform: `scale(${punch(f, steps[i], 0.18)})` }}>{l}</span>
      {i < labels.length - 1 ? <span style={{ width: 18, height: 4, background: i < cur ? RED : "#C9C1AE", borderRadius: 2 }} /> : null}
    </React.Fragment>)}
  </div>;
};
export const IZOKU2028_FRAMES = F(END + 0.3);
export const IzokuReel2028: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("izoku2028-narration.wav")} />
    <SfxTrack cues={CUES()} />
    {/* 1枚の地図：5ページを点線でつなぎ、ページ送りで渡る。「確認」の前に一度、全体を引いて見せる */}
    <Board panels={PANELS} stops={STOPS()} links={LINKS} streaks paper={PAPER}>
      {(id) => id === "p1" ? <Scene1 /> : id === "p2" ? <Scene2 /> : id === "p3" ? <Scene3 /> : id === "p4" ? <Scene4 /> : <Scene5 />}
    </Board>
    <Chara />
    <StepBox />
    <Cta />
    <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={END} />
  </AbsoluteFill>
);
