import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, GOLD, GOLDD, CREAM, tt, spr, grow, punch, Burst } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  在職老齢年金：冒頭の実写フック（2.4秒）に、図解の部品でテロップを重ねる（12/20 新しい試み）
//  声：「年金をもらいながら 働くと損するのか」（実写の声そのまま）
//  ・Qカードを画面の真ん中に置く（顔に少しかかってOK：12/20 たいちさん）。色は黄・緑
//  ・左のドアの前に、本編と同じ色の小さな棒（年金→給料が積み上がる→上限の線→はみ出た年金が割れる）
//  実写 public/zairoku-hook.mp4 は個人素材なので GitHub に入れない（.gitignore 済み）
// ════════════════════════════════════════════════════════════════════
const BLUE = "#9AD08C"; // 働く・給料（青はやめて 黄・緑で：12/20 たいちさん）
const QB = "#3E8E3A", QD = "#24622A"; // Qカードの緑・影の濃い緑（インスタの緑の帯の色）
const QMARKS = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='74' height='74'><text x='16' y='60' font-size='62' font-weight='900' font-family='sans-serif' fill='#5BA552'>?</text></svg>`);
// 言葉の始まり（文字起こしの時刻）
const W = { nenkin: 0.0, morai: 0.46, hataraku: 1.08, to: 1.44, son: 1.6, suru: 1.88, ka: 2.08, q: 2.2 };
const END = 2.42;

// 1文字ずつ出る字（弾む）
// shown=true：最初から出しておき、声の時に1文字ずつ跳ねるだけ（12/20 最初の画面で何の話かわかるように）
const bumpAt = (t: number, a: number, d = 0.24) => (t > a && t < a + d ? Math.sin(Math.PI * (t - a) / d) : 0);
const Chars: React.FC<{ text: string; at: number; step: number; fs: number; c?: string; shown?: boolean }> = ({ text, at, step, fs, c = INK, shown }) => {
  const f = useCurrentFrame();
  return <>{[...text].map((ch, i) => {
    const a = at + i * step;
    if (shown) {
      const b = bumpAt(tt(f), a);
      return <span key={i} style={{ display: "inline-block", ...K, fontSize: fs, color: c, transform: `translateY(${-b * 18}px) scale(${1 + b * 0.15})` }}>{ch}</span>;
    }
    const p = tt(f) < a ? 0 : spr(f, a, 8, 200);
    return <span key={i} style={{ display: "inline-block", ...K, fontSize: fs, color: c, opacity: Math.min(1, p * 2.5), transform: `translateY(${(1 - p) * 26}px) scale(${0.6 + 0.4 * Math.min(1, p)})` }}>{ch}</span>;
  })}</>;
};
// 色ブロックの言葉（本編の棒と同じ色）
const Chip: React.FC<{ text: string; at: number; bg: string; fs: number; ink?: string; shown?: boolean }> = ({ text, at, bg, fs, ink = INK, shown }) => {
  const f = useCurrentFrame();
  if (!shown && tt(f) < at) return <span style={{ display: "inline-block", width: 0 }} />;
  const p = shown ? 1 + bumpAt(tt(f), at, 0.28) * 0.3 : spr(f, at, 9, 190);
  return <span style={{ display: "inline-block", margin: "0 6px", padding: "0 16px", borderRadius: 14, border: `5px solid ${INK}`, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${bg}`, ...K, fontSize: fs, color: ink, lineHeight: 1.25, transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -12}deg)`, boxShadow: "0 8px 0 rgba(0,0,0,0.18)" }}>{text}</span>;
};

// ── 動きの時刻 ──
const LAND = 0.26; // カードが上から落ちて着地
const BTN = 1.9; // YES / NO が出る
const WIPE = 2.24;
const KETSU = 2.58; // 「結論」：NO に決まる
const OUT = 2.8; // Qカードとボタンが消える（トーク版だけ）
// 消えるときの動き（フック単体は2.42秒で終わるので影響なし）
const outP = (t: number, at = OUT) => interpolate(t, [at, at + 0.22], [0, 1], { ...clamp, easing: Easing.in(Easing.back(1.6)) }); // ？が大きくなって画面を埋める（本編へつなぐ）
// 画面ごと揺らす量（着地と、損のハンコ）。最初の1秒は音なし＝揺れだけで見せる
const screenShake = (f: number, still = false) => {
  const t = tt(f);
  const k = (a: number, d: number, amp: number) => (t > a && t < a + d ? Math.sin((t - a) * 90) * amp * (1 - (t - a) / d) : 0);
  const L = still ? -9 : LAND;
  return { x: k(L, 0.24, 10) + k(W.son, 0.22, 9), y: k(L, 0.24, 16) * 0.8 + k(W.son, 0.22, 6) };
};

// 着地の土ぼこり
const Dust: React.FC<{ x: number; y: number; dir: number }> = ({ x, y, dir }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < LAND || t > LAND + 0.45) return null;
  const p = (t - LAND) / 0.45;
  return <>{[0, 1, 2, 3].map((i) => {
    const e = Easing.out(Easing.cubic)(p);
    const r = 60 + i * 16;
    return <div key={i} style={{ position: "absolute", left: x + dir * (30 + i * 70) * e - r / 2, top: y - (10 + (i % 2) * 26) * e - r / 2, width: r, height: r, borderRadius: "50%", background: "#FFFBEA", border: `4px solid ${QD}`, opacity: 1 - p, transform: `scale(${0.4 + 0.8 * e})` }} />;
  })}</>;
};

// 損のハンコ＋カードのヒビ
const Stamp: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < W.son) return <span style={{ display: "inline-block", width: 186 }} />;
  const p = interpolate(t, [W.son, W.son + 0.1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const crack = interpolate(t, [W.son + 0.09, W.son + 0.24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cracks = ["M0 0 L-60 -40 L-120 -36 L-190 -80", "M0 0 L70 -50 L110 -110", "M0 0 L80 30 L150 20 L220 60", "M0 0 L-40 60 L-110 80", "M0 0 L20 70 L-10 130"];
  return <span style={{ display: "inline-block", position: "relative", width: 186, height: 150, verticalAlign: "middle", margin: "0 6px" }}>
    {/* ヒビ（ハンコの後ろ） */}
    <svg width={500} height={320} viewBox="-250 -160 500 320" style={{ position: "absolute", left: 93 - 250, top: 75 - 160, overflow: "visible" }}>
      {cracks.map((d, i) => <path key={i} d={d} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} opacity={0.75} />)}
    </svg>
    <span style={{ position: "absolute", left: 4, top: -4, width: 176, height: 176, boxSizing: "border-box", border: `11px solid ${RED}`, outline: `4px solid ${RED}`, outlineOffset: -24, borderRadius: 22, background: "rgba(255,251,234,0.9)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 128, color: RED, lineHeight: 1, opacity: Math.min(1, p * 2.5), transform: `scale(${(2.6 - 1.6 * p) * punch(f, W.son + 0.1, 0.1)}) rotate(${-8 - (1 - p) * 10}deg)` }}>損</span>
  </span>;
};

// YES / NO の2択：光が行ったり来たりして「どっち？」と迷わせる
const Choice: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < BTN) return null;
  const sel = t < BTN + 0.12 ? -1 : t >= KETSU ? 1 : Math.floor((t - BTN - 0.12) / 0.08) % 2; // 0=YES 1=NO（結論でNOに決まる）
  const o = outP(t);
  if (o >= 1) return null;
  const btn = (label: string, c: string, i: number) => {
    const p = spr(f, BTN + i * 0.05, 8, 200);
    const on = sel === i;
    return <div style={{ width: 340, height: 124, borderRadius: 62, background: on ? c : "#FFFBEA", border: `7px solid ${INK}`, boxShadow: on ? `0 0 0 10px ${GOLD}, 0 10px 0 rgba(0,0,0,0.25)` : "0 10px 0 rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: on ? "#fff" : c, transform: `scale(${(0.3 + 0.7 * p) * (on ? (i === 1 && t >= KETSU ? 1.12 * punch(f, KETSU, 0.1) : 1.07) : 1)})`, opacity: Math.min(1, p * 2) }}>{label}</div>;
  };
  return <div style={{ position: "absolute", left: 110, top: 1400, width: 860, display: "flex", justifyContent: "space-between", transform: `translateY(${o * 700}px)`, opacity: 1 - o }}>
    {btn("YES", QB, 0)}{btn("NO", RED, 1)}
  </div>;
};

// 最後：？が大きくなって画面を埋め、本編の背景色へ
const QWipe: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < WIPE) return null;
  const p = interpolate(t, [WIPE, END - 0.02], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cx = 880, cy = 1230;
  return <AbsoluteFill style={{ clipPath: `circle(${30 + p * 2200}px at ${cx}px ${cy}px)`, background: "#FBF6D8" }}>
    <div style={{ position: "absolute", left: cx - 300, top: cy - 300, width: 600, height: 600, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 520, color: QB, lineHeight: 1, transform: `translate(${(540 - cx) * p}px, ${(960 - cy) * p}px) scale(${0.3 + 0.9 * p}) rotate(${(1 - p) * 30}deg)` }}>？</div>
  </AbsoluteFill>;
};

// 答えの欄：シールでふさいでおき、「結論」でベリッとはがす（12/20 冒頭アイデア③）
const AnswerSeal: React.FC<{ revealAt: number; outAt?: number; text: string }> = ({ revealAt, outAt = 99, text }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  const o = outP(t, outAt);
  if (o >= 1) return null;
  const peel = interpolate(t, [revealAt, revealAt + 0.3], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const tease = t < revealAt ? Math.max(0, Math.sin(t * 7)) * 10 : 0; // はがしたくなる、角のめくれ
  const ans = t < revealAt + 0.12 ? 0 : spr(f, revealAt + 0.12, 9, 200);
  return <div style={{ position: "absolute", left: 104, top: 1350, width: 872, height: 150, opacity: 1 - o, transform: `translateY(${o * 500}px)` }}>
    {/* 答え */}
    <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "#FFFBEA", border: `6px solid ${QD}`, boxShadow: `8px 8px 0 ${QD}`, display: "flex", alignItems: "center", padding: "0 22px", gap: 18 }}>
      <div style={{ width: 92, height: 92, flex: "none", borderRadius: "50%", background: QB, border: "5px solid #fff", outline: `3px solid ${QD}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 58, color: "#fff" }}>A</div>
      <div style={{ ...K, fontSize: 56, color: INK, lineHeight: 1.2, whiteSpace: "nowrap", opacity: Math.min(1, ans * 2), transform: `scale(${0.7 + 0.3 * Math.min(1, ans)})`, transformOrigin: "left center" }}>
        {text.split("*").map((seg, j) => <span key={j} style={{ color: j % 2 ? RED : INK }}>{seg}</span>)}
      </div>
    </div>
    {/* シール */}
    {peel < 1 ? <div style={{ position: "absolute", left: -8, top: -8, width: 888, height: 166, borderRadius: 24, background: `repeating-linear-gradient(-45deg, ${GOLD} 0 26px, #F7D774 26px 52px)`, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, color: INK, transformOrigin: "0% 50%", transform: `translate(${peel * 1100}px, ${-peel * 260}px) rotate(${peel * 28}deg)`, boxShadow: "0 10px 18px rgba(0,0,0,0.25)" }}>
      答えは…？
      {/* めくれた角 */}
      <div style={{ position: "absolute", right: -6, bottom: -6, width: 70 + tease, height: 70 + tease, background: `linear-gradient(135deg, transparent 50%, #fff 50%)`, borderTopLeftRadius: 12, boxShadow: "-4px -4px 8px rgba(0,0,0,0.2)" }} />
    </div> : null}
  </div>;
};

const Telop: React.FC<{ still?: boolean; qno?: string; tag?: string; outAt?: number }> = ({ still, qno, tag, outAt = OUT }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  // 上から重力で落ちて、着地でつぶれて戻る
  const drop = still ? 0 : interpolate(t, [0, LAND], [-1250, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const sq = still || t < LAND ? 0 : Math.exp(-(t - LAND) * 14) * Math.cos((t - LAND) * 40);
  const cardShake = t > W.son && t < W.son + 0.25 ? Math.sin(f * 3.1) * 8 * (1 - (t - W.son) / 0.25) : 0;
  const badge = still ? 1 + bumpAt(t, 0.05, 0.3) * 0.25 : t < LAND ? 0 : spr(f, LAND, 8, 190);
  // Qカード：緑地に「？」柄・クリームのドット柄カード・上に黄色の「Q」バッジ・濃い緑の影
  const o = outP(t, outAt);
  if (o >= 1) return null;
  return <div style={{ position: "absolute", left: 84, top: 880, width: 912, transformOrigin: "50% 100%", opacity: 1 - o, transform: `translate(${cardShake}px, ${drop - o * 1300}px) scale(${1 + sq * 0.06}, ${1 - sq * 0.12}) rotate(${!still && t < LAND ? -4 + (t / LAND) * 4 : 0}deg)` }}>
    <div style={{ background: `url("data:image/svg+xml,${QMARKS}") 0 0 / 74px 74px, ${QB}`, borderRadius: 34, padding: "52px 30px 40px", boxShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>
    <div style={{ position: "relative", background: `radial-gradient(circle, #F1E6B4 3.2px, transparent 3.8px) 0 0 / 22px 22px, #FFFBEA`, borderRadius: 26, padding: "46px 18px 22px", boxShadow: `12px 12px 0 ${QD}`, textAlign: "center" }}>
      {/* Q バッジ（qno があれば「Q.01」の番号つき＝シリーズ） */}
      <div style={{ position: "absolute", left: "50%", top: -66, width: 0, height: 0 }}>
        <div style={{ position: "absolute", left: qno ? -110 : -62, top: 0, width: qno ? 220 : 124, height: 124, transform: `scale(${badge}) rotate(${(1 - Math.min(1, badge)) * -40}deg)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 62, background: GOLD, border: "7px solid #fff", outline: `4px solid ${QD}`, boxShadow: `4px 6px 0 ${QD}88`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: qno ? 70 : 80, color: QD, lineHeight: 1 }}>{qno ? <>Q<span style={{ fontSize: 48, margin: "0 2px" }}>.</span>{qno}</> : "Q"}</div>
          <div style={{ position: "absolute", left: (qno ? 220 : 124) - 20, top: 70, width: 46, height: 46, borderRadius: "50%", background: GOLD, border: "6px solid #fff", outline: `4px solid ${QD}`, transform: `scale(${still ? 1 : t < LAND + 0.08 ? 0 : spr(f, LAND + 0.08, 8, 200)})` }} />
        </div>
      </div>
      {/* 誰からの質問か（作り話の質問者にしない：本当に来た質問でなければ「よくいただく質問」） */}
      {tag ? <div style={{ position: "absolute", right: 18, top: -40, padding: "4px 20px", borderRadius: 30, background: "#fff", border: `5px solid ${QD}`, ...K, fontSize: 36, color: QD, transform: `rotate(3deg) scale(${1 + bumpAt(t, 0.1, 0.3) * 0.15})` }}>{tag}</div> : null}
      {/* 1行目：［年金］をもらいながら */}
      <div style={{ whiteSpace: "nowrap", lineHeight: 1.2 }}>
        <Chip text="年金" at={W.nenkin + 0.02} bg={GOLD} fs={78} shown={still} />
        <Chars text="をもらいながら" at={W.morai} step={0.07} fs={72} shown={still} />
      </div>
      {/* 2行目：［働く］と 損(ハンコ) するのか？ */}
      <div style={{ whiteSpace: "nowrap", marginTop: 10, lineHeight: 1.05 }}>
        <Chip text="働く" at={W.hataraku} bg={BLUE} fs={78} shown={still} />
        <Chars text="と" at={W.to} step={0.06} fs={72} />
        <Stamp />
        <Chars text="するのか" at={W.suru} step={0.06} fs={72} />
        <span style={{ display: "inline-block", ...K, fontSize: 110, color: RED, lineHeight: 0.95, transform: `scale(${t < W.q ? 0 : spr(f, W.q, 6, 220)}) rotate(${12 - 12 * Math.min(1, spr(f, W.q, 6, 220))}deg) translateY(${t > W.q ? Math.sin((t - W.q) * 16) * 8 : 0}px)` }}>？</span>
      </div>
    </div>
    </div>
  </div>;
};

// カードの下・左：小さな棒（本編のチャートの予告）
const MiniChart: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const X = 96, Wd = 215, BASE = 1800; // カードの下（左）
  const pen = t < 0.1 ? 0 : spr(f, 0.1, 10, 170); // 年金
  const pay = t < W.hataraku ? 0 : spr(f, W.hataraku, 11, 160); // 給料（下から押し上げる）
  const payH = 300 * Math.min(1, pay), penH = 130 * Math.min(1, pen);
  const lineY = BASE - 300 - 60; // 上限の線（年金の途中）
  const crack = t < W.son ? 0 : Math.min(1, (t - W.son) / 0.12);
  const fall = t < W.son + 0.15 ? 0 : Easing.in(Easing.quad)(Math.min(1, (t - W.son - 0.15) / 0.55));
  const appear = Math.min(1, pen * 2);
  return <div style={{ position: "absolute", inset: 0, opacity: appear }}>
    {/* 給料 */}
    {pay > 0 ? <div style={{ position: "absolute", left: X, top: BASE - payH, width: Wd, height: payH, boxSizing: "border-box", border: `5px solid ${INK}`, borderRadius: 14, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${BLUE}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 46, color: INK, overflow: "hidden" }}>{pay > 0.8 ? "給料" : ""}</div> : null}
    {/* 年金（下の半分は残る） */}
    <div style={{ position: "absolute", left: X, top: BASE - payH - penH, width: Wd, height: penH * (t >= W.son ? 60 / 130 : 1), boxSizing: "border-box", border: `5px solid ${INK}`, borderRadius: 14, background: `linear-gradient(160deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 50%), ${GOLD}`, transform: t >= W.son ? `translateY(${penH * 70 / 130}px)` : undefined, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: t >= W.son ? 34 : 44, color: INK, overflow: "hidden" }}>{pen > 0.8 ? "年金" : ""}</div>
    {/* はみ出た年金：割れて落ちる */}
    {t >= W.son && fall < 1 ? <div style={{ position: "absolute", left: X + fall * 40, top: BASE - payH - penH + fall * 420, width: Wd, height: penH * 70 / 130, boxSizing: "border-box", border: `5px solid ${RED}`, borderRadius: 14, background: `repeating-linear-gradient(-45deg, #F7B8AC 0 12px, ${RED} 12px 24px)`, transform: `rotate(${fall * -30 + (crack < 1 ? Math.sin(f * 3) * 3 : 0)}deg)`, opacity: 1 - Math.max(0, fall - 0.6) / 0.4 }} /> : null}
    {/* 上限の線 */}
    {t >= W.to ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={X - 20} x2={X - 20 + (Wd + 60) * grow(f, W.to, 6)} y1={lineY} y2={lineY} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 10" /></svg> : null}
    <Burst at={W.son} x={X + Wd / 2} y={lineY} c={RED} n={12} r={110} />
    {/* 床の線 */}
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={X - 20} x2={X + Wd + 20} y1={BASE + 4} y2={BASE + 4} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.85} /></svg>
  </div>;
};

const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
export const ZAIROKU_HOOK_FRAMES = F(END);
// ════════════════════════════════════════════════════════════════════
//  Qカード 第2版（12/20 たいちさん「デザインもガラッと変えていい。真ん中に質問、の型は変えない」）
//  ・左に緑のタブ（大きな「Q」）＋右にクリームの質問欄。真ん中より少し下に置き、顔は口元まで見せる
//  ・0秒目から「年金をもらいながら 働く」を出す。キーワードは声に合わせて黄色マーカーが引かれる
//  ・「損」は赤ペンの丸で囲む。「？」はカードの後ろから最初からのぞいていて、声で飛び出す
//  ・トーク版は「結論」でカードがくるっと裏返って「A（回答）」になる
// ════════════════════════════════════════════════════════════════════
const MINT = "#BFE3A8";
const CX = 80, CY = 1050, CW = 920, CH = 300, TAB = 170;
// 下からスッと出る字（行の中でマスク）
const Rise2: React.FC<{ text: string; at: number; step?: number; fs: number; c?: string }> = ({ text, at, step = 0.05, fs, c = INK }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  return <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", lineHeight: 1.15 }}>{[...text].map((ch, i) => {
    const a = at + i * step;
    const p = t < a ? 0 : interpolate(t, [a, a + 0.12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return <span key={i} style={{ display: "inline-block", ...K, fontSize: fs, color: c, transform: `translateY(${(1 - p) * 110}%)` }}>{ch}</span>;
  })}</span>;
};
// 声に合わせて左から引かれるマーカー
const Mark: React.FC<{ text: string; at: number; fs: number; col?: string; dur?: number; c?: string }> = ({ text, at, fs, col = GOLD, dur = 0.22, c = INK }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  const w = interpolate(t, [at, at + dur], [0, 100], { ...clamp, easing: Easing.out(Easing.quad) });
  const b = bumpAt(t, at, 0.26);
  return <span style={{ display: "inline-block", ...K, fontSize: fs, color: c, lineHeight: 1.15, padding: "0 4px", backgroundImage: `linear-gradient(${col}, ${col})`, backgroundRepeat: "no-repeat", backgroundPosition: "0 88%", backgroundSize: `${w}% 42%`, transform: `scale(${1 + b * 0.12})` }}>{text}</span>;
};
// 「損」：落ちてきて、赤ペンの丸で囲まれる
const SonCircle: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const p = t < W.son ? 0 : interpolate(t, [W.son, W.son + 0.1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const draw = interpolate(t, [W.son + 0.08, W.son + 0.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return <span style={{ display: "inline-block", position: "relative", margin: "0 12px", verticalAlign: "bottom" }}>
    <span style={{ display: "inline-block", ...K, fontSize: 118, color: RED, lineHeight: 1, opacity: t < W.son ? 0 : 1, transform: `scale(${t < W.son ? 0 : (1.8 - 0.8 * p) * punch(f, W.son + 0.1, 0.12)})` }}>損</span>
    <svg width={190} height={170} viewBox="-95 -85 190 170" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -95, marginTop: -85, overflow: "visible" }}>
      <path d="M 52 -58 C 10 -84 -74 -70 -82 -6 C -88 52 -20 80 38 66 C 86 54 96 -10 66 -46 C 52 -62 30 -70 14 -72" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {draw > 0.95 ? [[-40, -100, -30, -82], [0, -108, 2, -88], [40, -100, 30, -82]].map(([x1, y1, x2, y2], i) => {
        const q = Math.min(1, (t - W.son - 0.3) / 0.08);
        return <line key={i} x1={x1 * 1.25} y1={y1} x2={x1 * 1.25 + (x2 - x1) * 1.25 * q} y2={y1 + (y2 - y1) * q} stroke={RED} strokeWidth={8} strokeLinecap="round" />;
      }) : null}
    </svg>
  </span>;
};
// カードの後ろからのぞく「？」→ 声で飛び出す
const PeekQ: React.FC<{ hideAt?: number }> = ({ hideAt = 99 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > hideAt) return null;
  const jump = t < W.q ? 0 : spr(f, W.q, 7, 230);
  const peekWig = Math.sin(t * 9) * 4; // のぞいている間、小さく動く
  const y = interpolate(jump, [0, 1], [10, -60]);
  return <div style={{ position: "absolute", left: CX + CW - 210, top: CY - 190, width: 200, height: 240, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 250, lineHeight: 1, color: GOLD, WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${y}px) rotate(${(t < W.q ? 10 + peekWig : 14 - 22 * Math.min(1, jump))}deg) scale(${0.85 + 0.25 * jump})` }}>?</div>;
};
// カード本体（Q面／A面）
const QCard2: React.FC<{ flipAt?: number; outAt?: number }> = ({ flipAt = 99, outAt = 99 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  const o = interpolate(t, [outAt, outAt + 0.25], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (o >= 1) return null;
  // くるっと裏返る（上下方向）
  const fl = interpolate(t, [flipAt, flipAt + 0.24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const aSide = fl >= 0.5;
  const rot = aSide ? (1 - fl) * 180 * -1 : fl * 180; // 0→90 で表、-90→0 で裏
  const shine = interpolate(t, [0.0, 0.5], [-30, 130], clamp); // 最初に光がサッと走る
  const shine2 = interpolate(t, [flipAt + 0.2, flipAt + 0.6], [-30, 130], clamp);
  const jolt = t > W.son && t < W.son + 0.2 && !aSide ? Math.sin((t - W.son) * 60) * 6 * (1 - (t - W.son) / 0.2) : 0;
  return <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, perspective: 1400, opacity: 1 - o, transform: `translateY(${o * 260 + jolt}px)` }}>
    <div style={{ position: "absolute", inset: 0, transform: `rotateX(${rot}deg)`, transformOrigin: "50% 50%" }}>
      {/* 影（濃い緑のずらし） */}
      <div style={{ position: "absolute", left: 14, top: 16, width: CW, height: CH, borderRadius: 30, background: QD }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, overflow: "hidden", border: `6px solid ${INK}`, background: "#FFFBEA", display: "flex" }}>
        {/* 左のタブ */}
        <div style={{ width: TAB, flex: "none", background: `repeating-linear-gradient(-45deg, rgba(255,255,255,0.07) 0 14px, transparent 14px 28px), ${aSide ? GOLD : QB}`, borderRight: `6px solid ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...K, fontSize: 170, lineHeight: 0.9, color: aSide ? INK : "#FFFBEA", transform: `scale(${1 + bumpAt(t, 0.04, 0.3) * 0.12 + (aSide ? bumpAt(t, flipAt + 0.24, 0.3) * 0.2 : 0)})`, textShadow: `0 8px 0 ${aSide ? GOLDD : QD}` }}>{aSide ? "A" : "Q"}</div>
          <div style={{ marginTop: 10, padding: "2px 14px", borderRadius: 30, background: "#FFFBEA", ...K, fontSize: 32, color: aSide ? INK : QD }}>{aSide ? "回答" : "質問"}</div>
        </div>
        {/* 右：質問／回答 */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 26px 0 30px", gap: 4 }}>
          {aSide ? <>
            <div style={{ whiteSpace: "nowrap" }}><Rise2 text="働いていても" at={flipAt + 0.14} step={0.03} fs={70} /></div>
            <div style={{ whiteSpace: "nowrap" }}><Mark text="減らない方" at={flipAt + 0.3} fs={84} col="#F7B8AC" c={RED} /><Rise2 text="が多い" at={flipAt + 0.36} step={0.03} fs={70} /></div>
          </> : <>
            <div style={{ whiteSpace: "nowrap" }}><Mark text="年金" at={W.nenkin + 0.03} fs={84} /><span style={{ ...K, fontSize: 70, color: INK }}>をもらいながら</span></div>
            <div style={{ whiteSpace: "nowrap", display: "flex", alignItems: "flex-end" }}>
              <Mark text="働く" at={W.hataraku} fs={84} col={MINT} />
              <Rise2 text="と" at={W.to} fs={70} />
              <SonCircle />
              <Rise2 text="するのか" at={W.suru} step={0.05} fs={70} />
            </div>
          </>}
        </div>
        {/* 光 */}
        <div style={{ position: "absolute", top: -40, bottom: -40, left: `${aSide ? shine2 : shine}%`, width: 70, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.75), rgba(255,255,255,0))", transform: "skewX(-18deg)" }} />
      </div>
    </div>
  </div>;
};

export const ZairokuHook: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
    <OffthreadVideo src={staticFile("zairoku-hook.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <PeekQ />
    <QCard2 />
    {/* 最初の1秒は効果音なし。働く・損・？ */}
    <SfxTrack cues={[sf("u02s", W.hataraku, 0.08), sf("u04", W.son, 0.12), sf("u02s", W.q, 0.1)]} />
  </AbsoluteFill>
);
// ════════════════════════════════════════════════════════════════════
//  トーク版（9.1秒）：Qカードで質問 → 結論でNO → カードが消えて、シンプルなテロップ
//  実写 public/zairoku-talk-hook.mp4（個人素材・GitHubに入れない）
// ════════════════════════════════════════════════════════════════════
const TALK_END = 9.12;
// シンプルなテロップ：白い太字＋黒ふち。*…* は黄色
const SimpleCap: React.FC<{ at: number; until: number; lines: string[] }> = ({ at, until, lines }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t >= until) return null;
  const p = spr(f, at, 9, 200);
  return <div style={{ position: "absolute", left: 90, width: 900, top: 1180, textAlign: "center", transform: `translateY(${(1 - Math.min(1, p)) * 40}px) scale(${0.85 + 0.15 * Math.min(1, p)})`, opacity: Math.min(1, p * 2) }}>
    {lines.map((ln, i) => <div key={i} style={{ ...K, fontSize: 72, lineHeight: 1.3, whiteSpace: "nowrap", color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>
      {ln.split("*").map((seg, j) => <span key={j} style={{ color: j % 2 ? GOLD : "#fff" }}>{seg}</span>)}
    </div>)}
  </div>;
};
// 「結論」の札
const Ketsuron: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < OUT + 0.1 || t >= 6.26) return null;
  const p = spr(f, OUT + 0.1, 8, 210);
  return <div style={{ position: "absolute", left: 540 - 130, top: 1040, width: 260, height: 104, borderRadius: 18, background: QB, border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${QD}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 64, color: "#fff", transform: `scale(${p}) rotate(${(1 - Math.min(1, p)) * -15}deg)` }}>結論</div>;
};
export const ZAIROKU_INTRO_FRAMES = F(TALK_END);
export const ZairokuIntro: React.FC = () => {
  const CARD_OUT = 6.1; // 回答を見せたまま「しかし」の前まで
  return <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
    <OffthreadVideo src={staticFile("zairoku-talk-hook.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <PeekQ hideAt={KETSU} />
    <QCard2 flipAt={KETSU} outAt={CARD_OUT} />
    <SimpleCap at={6.26} until={TALK_END} lines={["しかし", "*知っておいてほしい制度*も", "あるので解説します"]} />
    <SfxTrack cues={[sf("u02s", W.hataraku, 0.08), sf("u04", W.son, 0.12), sf("u02s", W.q, 0.1), sf("u05s", KETSU, 0.12), sf("u02s", 6.26, 0.07)]} />
  </AbsoluteFill>;
};
