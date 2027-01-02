import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, CREAM, EXPO, spr, rnd, Coin, TypeCap, buildTiming } from "../moshi/reelKit";
import { Pic, Note, DarkVeil } from "../ginko/gkParts";
import { camEase, plen, pAt, pd, elbow, Tip, Defs, P } from "../canvas/penKit";
import { FR_MOUTH } from "./mouth";
import { PenBurst, hanko, PaperTint } from "../kit/taichiFx";
import { FrPic, GiftBox, Envelope, TownHall, Person, Wallet, Phone, FormPaper, Laptop, ItemIcon, Finger } from "./frParts";

// ════════════════════════════════════════════════════════════════════
//  ふるさと納税リール（12/31・たいちクローン v4 の声 79.2秒）設計書 assets/furusato_blueprint.md
//   冒頭：全身たいち＋黄緑の動く柄（教育資金v12・銀行の型）／同じ税金の2人を上下2画面で
//   図解：1本の棒を割る（しくみ）→ 1枚の地図をカメラが渡る（例）→ ツリー（やること3つ→会社員／個人事業主）
//   今の技：ペン先で描く線・枠（参考4の速さ）・ピント送り・3Dハンコ・囲みは1つずつ
//  時刻はすべて声の秒（faster-whisperで実測）。画像 fr_* が届くまでは代わりの絵（frParts）
// ════════════════════════════════════════════════════════════════════
export const LINES: [string, string][] = [
  ["l10", "ふるさと納税は|*上限額以内*であれば"], ["l11", "自己負担*2000円*だけで|返礼品がもらえる仕組みで"], ["l12", "寄附した額から2000円を|引いた分が税金から*控除*されます"],
  ["l13", "例えば|年収*600万円*くらいの会社員なら"], ["l14", "家族構成にもよるけど|上限は*6万〜7万円*くらい"], ["l15", "トイレットペーパー96ロールに|鮭2キロ 牛タン1キロ ホタテ1キロ"],
  ["l16", "全部 *2000円*の負担でもらえて"], ["l17", "その分 食費や日用品の|お金が*浮く*んですよね"], ["l18", "やり方もネットで|買い物をするのとほとんど同じで"],
  ["l19", "やることは*3つ*だけです"], ["l20", "1つ目は|*上限額を調べる*こと"], ["l21", "ふるさと納税のサイトで年収や|家族構成を入力すれば確認できます"],
  ["l22", "2つ目は|*返礼品を選んで寄附*すること"], ["l23", "欲しい返礼品を選んで|支払いをするだけです"], ["l24", "3つ目は|*申請*すること"],
  ["l25", "寄附しただけでは|税金は!控除されません!"], ["l26", "ここが|!一番忘れやすい!ところで"], ["l27", "確定申告が|必要ない会社員なら"],
  ["l28", "*ワンストップ特例*という|申請をするだけ"], ["l29", "個人事業主の人は確定申告で|一緒に手続きすればOKです"],
  ["l30", "僕はお金で損する人を1人でも|減らしたいと思って発信しているので"], ["l31", "次の投稿も見逃さないように|*フォロー*してもらえると嬉しいです"],
];
export const VOICE: Record<string, number> = {
  l10: 19.04, l11: 21.6, l12: 24.56, l13: 27.98, l14: 30.52, l15: 34.24, l16: 38.74, l17: 40.5, l18: 43.12, l19: 45.8, l20: 47.24,
  l21: 49.16, l22: 53.16, l23: 55.8, l24: 58.24, l25: 60.02, l26: 62.02, l27: 64.1, l28: 65.96, l29: 68.46, l30: 72.22, l31: 76.02,
};
const VEND = 78.82;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const FURUSATO_FRAMES = Math.ceil(END * 30);
const TR = 19.0;
const W = 1080;
const YEL = "#FFD43B";
const IO = Easing.inOut(Easing.cubic);
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const ez = (t: number, a: number, b: number, from: number, to: number, e = EXPO) => interpolate(t, [a, b], [from, to], { ...clamp, easing: e });
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const vis = (t: number, at: number, out?: number, fo = 0.25) => (t < at ? 0 : out === undefined ? 1 : interpolate(t, [out - fo, out], [1, 0], clamp));
const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };
const dropY = (t: number, at: number, hgt = 380, d = 0.3) => { const p = (t - at) / d; return p >= 1 ? 0 : p < 0 ? -hgt : -hgt * (1 - p * p); };
const cnt = (t: number, at: number, d: number, a: number, b: number) => Math.round(a + (b - a) * eo((t - at) / d)).toLocaleString();

// ══ 名前帳（TaichiMotionBook）の動き：場面ごとに演出名を1つずつ割り当て ══
const kf = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, clamp);
const TAB: React.CSSProperties = { fontVariantNumeric: "tabular-nums" };
// 数字09 カウントアップ：1−k^コマ で最後じわっと止まる（k=0.935 が基本）
const c935 = (t: number, at: number, v: number, k = 0.935) => { if (t < at) return 0; const r = v * Math.pow(k, (t - at) * 30); return r < 0.5 ? v : v - r; };
const yen = (v: number) => Math.round(v).toLocaleString("ja-JP");
// 演出10 オーバーシュート：1.12 → 0.97 → 1
const over = (t: number, at: number, d = 0.35) => (t < at ? 0 : kf(t, [at, at + d * 0.5, at + d * 0.75, at + d], [0.3, 1.12, 0.97, 1]));
// 数字06 巨大ズームイン：4倍（横長の字は6倍だと画面を越えるため）・ぼかしから5コマで叩きつけ → 0.94 → 1.03 → 1、着地で横ゆれ
const zoomIn = (t: number, at: number) => { const f = (t - at) * 30; if (f < 0) return { s: 0, bl: 0, sh: 0, o: 0 };
  return { s: kf(f, [0, 5, 7, 9], [4, 0.94, 1.03, 1]), bl: kf(f, [0, 5], [8, 0]), sh: kf(f, [5, 6, 7, 8, 9, 10], [0, 7, -6, 4, -2, 0]), o: kf(f, [0, 2], [0, 1]) }; };
const ZoomIn: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => { const z = zoomIn(t, at); if (t < at) return null;
  return <div style={{ transform: `translateX(${z.sh}px) scale(${z.s})`, filter: z.bl > 0.2 ? `blur(${z.bl}px)` : undefined, opacity: z.o }}>{children}</div>; };
// 演出24 インパクトシェイク：着地から 横5〜12px×6コマ・縦±8px×13コマ
const shake = (t: number, at: number, k = 1) => { const f = (t - at) * 30; if (f < 0 || f > 13) return { x: 0, y: 0 };
  return { x: kf(f, [0, 1, 2, 3, 4, 5, 6], [0, 11, -9, 7, -5, 2, 0]) * k, y: kf(f, [0, 2, 6, 13], [0, 8, -5, 0]) * k }; };
// 演出03 バースト（ハンコの押し付け）：Slam の代わり。burst=false は悪い話用（線も光もなし）
const HankoAt: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; burst?: boolean; children: React.ReactNode }> = ({ t, at, out, x, y, rot = 0, burst = true, children }) => {
  if (t < at) return null; const h = hanko(t, at), o = vis(t, at, out);
  return <><div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + h.r}deg) scale(${h.s * h.sx}, ${h.s * h.sy})`, opacity: h.o * o, whiteSpace: "nowrap" }}>{children}</div>
    {burst && o > 0 ? <PenBurst t={t} at={at + 2 / 30} x={x} y={y} r={170} /> : null}</>;
};
// 演出22 ライトスイープ：光の帯が22コマで横切る（ごほうびの瞬間だけ）
const Sweep: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; r?: number }> = ({ t, at, x, y, w, h, r = 30 }) => {
  const q = (t - at) * 30; if (q < 0 || q > 24) return null; const bx = kf(q, [0, 22], [-w * 0.35, w * 1.1]);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, overflow: "hidden", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: -h * 0.3, left: bx, width: h * 0.55, height: h * 1.6, background: "rgba(255,255,255,0.5)", transform: "skewX(-22deg)" }} />
    <div style={{ position: "absolute", top: -h * 0.3, left: bx + h * 0.66, width: h * 0.09, height: h * 1.6, background: "rgba(255,255,255,0.9)", transform: "skewX(-22deg)" }} /></div>;
};
const nodeBox = (x: number, y: number, fs: number, txt: string) => { const bw = Math.round(fs / 9), w = textW(txt, fs) + fs * 1.0 + bw * 2, h = fs * 1.44 + bw * 2; return { x: x - w / 2 + bw, y: y - h / 2 + bw, w: w - bw * 2, h: h - bw * 2, r: fs * 0.45 - bw }; };
// 演出21 フリップ：幅が4コマで0へ → 裏面が8コマで1.015まで開いて1に。閉じる側は暗くなる
const flip = (t: number, at: number) => { const f = (t - at) * 30; if (f < 0) return { sx: 1, back: false, shade: 0 };
  if (f < 4) return { sx: kf(f, [0, 4], [1, 0.03]), back: false, shade: kf(f, [0, 4], [0, 0.4]) };
  return { sx: kf(f, [4, 9, 12, 14], [0.03, 0.92, 1.015, 1]), back: true, shade: kf(f, [4, 10], [0.25, 0]) }; };
// 数字13 スクランブル確定：数字が2コマごとに入れかわり、左から1桁ずつ確定（確定した桁はピンク→全部そろうと色がつく）
const Scramble: React.FC<{ t: number; at: number; s: string; step: number; fs: number; c: string }> = ({ t, at, s, step, fs, c }) => {
  const f2 = Math.floor(t * 15); let k = 0; const done = t >= at + (s.replace(/[^0-9]/g, "").length) * step;
  return <span style={{ ...TAB, whiteSpace: "nowrap" }}>{s.split("").map((ch, i) => { if (!/[0-9]/.test(ch)) return <span key={i}>{ch}</span>;
    const lockAt = at + (k++) * step, L = t >= lockAt, just = L && !done && t < lockAt + step * 1.5;
    return <span key={i} style={{ display: "inline-block", width: fs * 0.62, textAlign: "center", color: done ? c : just ? "#E8789A" : L ? INK : "#B8B2A4" }}>{L ? ch : Math.floor(rnd(f2 * 13 + i) * 10)}</span>; })}</span>;
};
// 演出08 キネティックタイポ／数字01：1文字ずつ2〜3コマずらして下からせり上がる
const Rise: React.FC<{ t: number; at: number; s: string; step?: number; children?: (ch: string, i: number) => React.ReactNode }> = ({ t, at, s, step = 0.08, children }) =>
  <span style={{ display: "inline-flex", overflow: "hidden", paddingTop: 20, paddingBottom: 20 }}>{[...s].map((ch, i) => { const a = at + i * step; const y = kf(t, [a, a + 0.14], [110, 0]); const sc = kf(t, [a + 0.1, a + 0.18, a + 0.26], [1, 1.1, 1]);
    return <span key={i} style={{ display: "inline-block", transform: `translateY(${y}%) scale(${sc})`, opacity: t < a ? 0 : 1 }}>{children ? children(ch, i) : ch}</span>; })}</span>;

// ── 小さな部品 ──
const Pop: React.FC<{ t: number; at: number; out?: number; x: number; y: number; children: React.ReactNode }> = ({ t, at, out, x, y, children }) => {
  const k = popK(t, at), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * k})`, opacity: Math.min(1, k * 2) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const Slam: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = -4, children }) => {
  const o = vis(t, at, out); if (o <= 0) return null;
  const q = t - at, s = interpolate(q, [0, 0.1, 0.17, 0.26], [2.3, 0.92, 1.05, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, opacity: Math.min(1, q / 0.06) * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const Stamp: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 60, children }) => (
  <div style={{ border: `9px solid ${c}`, borderRadius: 18, padding: "4px 26px", background: "rgba(255,255,255,0.9)", ...K, fontSize: fs, color: c, whiteSpace: "nowrap" }}>{children}</div>
);
const Pill: React.FC<{ bg: string; fs?: number; c?: string; children: React.ReactNode }> = ({ bg, fs = 40, c = "#fff", children }) => (
  <div style={{ display: "inline-block", background: bg, color: c, borderRadius: 999, padding: "8px 28px", ...K, fontSize: fs, whiteSpace: "nowrap", border: `4px solid ${INK}`, boxShadow: "0 7px 0 rgba(46,44,38,0.85)" }}>{children}</div>
);
const Out: React.FC<{ fs: number; c?: string; sc?: string; children: React.ReactNode }> = ({ fs, c = "#fff", sc = INK, children }) => (
  <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.17)}px ${sc}`, paintOrder: "stroke fill", lineHeight: 1.08, whiteSpace: "nowrap" }}>{children}</div>
);
const BigNum: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 92, children }) => (
  <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.15)}px #fff`, paintOrder: "stroke fill", lineHeight: 1.05, whiteSpace: "nowrap", filter: "drop-shadow(0 6px 0 rgba(60,40,10,0.18))" }}>{children}</div>
);
const Hatena: React.FC<{ t: number; at: number; out?: number; x: number; y: number; i?: number; fs?: number }> = ({ t, at, out, x, y, i = 0, fs = 110 }) =>
  <Pop t={t} at={at} out={out} x={x} y={y + Math.sin(t * 4 + i * 1.7) * 10}><div style={{ ...K, fontSize: fs, color: "#fff", WebkitTextStroke: `${Math.round(fs * 0.13)}px ${INK}`, paintOrder: "stroke fill", transform: `rotate(${((i % 3) - 1) * 12 + Math.sin(t * 3 + i) * 5}deg)`, lineHeight: 1 }}>？</div></Pop>;
const Sparks: React.FC<{ t: number; at: number; x: number; y: number; c?: string; n?: number; r?: number }> = ({ t, at, x, y, c = GOLD, n = 10, r = 120 }) => {
  const q = t - at; if (q < 0 || q > 0.55) return null;
  const k = ez(t, at, at + 0.5, 0, 1, Easing.out(Easing.cubic));
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3; const r0 = r * 0.35 + k * r * 0.5, r1 = r * 0.55 + k * r; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={9 * (1 - k) + 2} strokeLinecap="round" />; })}
  </svg>;
};
// 物がふわっと出て、少し浮く
const Obj: React.FC<{ t: number; at: number; out?: number; x: number; y: number; fl?: number; children: React.ReactNode }> = ({ t, at, out, x, y, fl = 6, children }) => {
  const k = popK(t, at, 12, 130), o = vis(t, at, out); if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y + Math.sin(t * 2.3 + x * 0.01) * fl, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 2) * o }}>{children}</div>;
};

// ── ペンで描く線・枠（参考4を1コマずつ測った速さ）──
const REFU = [0, 0.07, 0.19, 0.37, 0.6, 0.78, 0.89, 0.96, 0.99, 1];
const refE = (u: number) => { const x = Math.min(1, Math.max(0, u)) * (REFU.length - 1); const i = Math.min(REFU.length - 2, Math.floor(x)); return REFU[i] + (REFU[i + 1] - REFU[i]) * (x - i); };
const penDur = (L: number) => Math.min(0.4, Math.max(0.07, L / 2900));
const box2 = (x: number, y: number, w: number, h: number, r: number): [P[], P[]] => { const cx = x + w / 2; return [elbow([[cx, y], [x + w, y], [x + w, y + h], [cx, y + h]], r), elbow([[cx, y], [x, y], [x, y + h], [cx, y + h]], r)]; };
const parseD = (d: string): P[] => {
  const tk = d.match(/[MHVL]|-?[\d.]+/g) ?? []; const out: P[] = []; let x = 0, y = 0, i = 0;
  while (i < tk.length) { const c = tk[i++]; if (c === "M" || c === "L") { x = +tk[i++]; y = +tk[i++]; } else if (c === "H") x = +tk[i++]; else if (c === "V") y = +tk[i++]; out.push([x, y]); }
  return out;
};
const PenPath: React.FC<{ t: number; at: number; dur: number; pts: P[]; w?: number; c?: string; under?: string; uw?: number; dash?: string; cam?: boolean; tipS?: number }> = ({ t, at, dur, pts, w = 6, c = INK, under, uw = 0, dash, cam = false, tipS = 1.2 }) => {
  if (t < at) return null;
  const L = plen(pts), r = lin01(t, at, at + dur), u = cam ? camEase(r) : refE(r), tp = pAt(pts, L * u), d = pd(pts);
  const tipO = r < 1 ? 1 : 1 - lin01(t, at + dur, at + dur + 0.13);
  const da = `${L * u} ${L + 10}`;
  const id = `f${Math.round(at * 100)}_${Math.round(pts[0][0])}_${Math.round(pts[1][0])}_${Math.round(pts[1][1])}`;
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    {under ? <path d={d} fill="none" stroke={under} strokeWidth={uw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} /> : null}
    {dash ? <><mask id={id} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 8} strokeDasharray={da} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} mask={`url(#${id})`} /></>
      : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />}
    <Tip x={tp[0]} y={tp[1]} o={tipO} s={tipS} />
  </svg>;
};
const Line: React.FC<{ t: number; at: number; d: string; c?: string; w?: number; dur?: number; cam?: boolean; head?: [number, number, number] }> = ({ t, at, d, c = GRN, w = 12, dur = 0.6, cam = false, head }) => {
  if (t < at) return null;
  const pts = elbow(parseD(d), 22);
  if (!cam) dur = penDur(plen(pts));
  const hk = lin01(t, at + dur - 0.02, at + dur + 0.06);
  return <>
    <PenPath t={t} at={at} dur={dur} pts={pts} w={w} c={c} under={INK} uw={w + 10} cam={cam} />
    {head && hk > 0 ? <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><polygon points={`${head[0]},${head[1] + 26} ${head[0] - 30},${head[1] - 18} ${head[0] + 30},${head[1] - 18}`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${head[2]} ${head[0]} ${head[1]})`} opacity={hk} /></svg> : null}
  </>;
};
const PenBox: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; r?: number; bw?: number; c?: string; dash?: string; dur?: number }> = ({ t, at, x, y, w, h, r = 28, bw = 8, c = INK, dash, dur = 0.16 }) => {
  if (t < at) return null;
  const [A, B] = box2(x, y, w, h, r);
  return <><PenPath t={t} at={at} dur={dur} pts={A} w={bw} c={c} dash={dash} tipS={1.5} /><PenPath t={t} at={at} dur={dur} pts={B} w={bw} c={c} dash={dash} tipS={1.5} /></>;
};
// 黄色い点線の囲み（画面に1つずつ）
const DashBox: React.FC<{ t: number; at: number; out: number; x: number; y: number; w: number; h: number }> = ({ t, at, out, x, y, w, h }) => {
  if (t < at || t > out + 0.12) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - lin01(t, out, out + 0.1) }}><PenBox t={t} at={at} x={x} y={y} w={w} h={h} r={26} bw={9} c={GOLD} dash="26 15" /></div>;
};
// 札：枠をペン先2つで描く → 描いている間に中身が出る
const textW = (s: string, fs: number) => [...s].reduce((a, ch) => a + (ch === " " ? 0.3 : /[0-9A-Za-z.%,]/.test(ch) ? 0.6 : 1), 0) * fs;
const Node: React.FC<{ t: number; at: number; x: number; y: number; bg?: string; c?: string; fs?: number; txt: string; children: React.ReactNode }> = ({ t, at, x, y, bg = "#fff", c = INK, fs = 56, txt, children }) => {
  if (t < at) return null;
  const bw = Math.round(fs / 9), w = textW(txt, fs) + fs * 1.0 + bw * 2, h = fs * 1.44 + bw * 2, r = fs * 0.45;
  const ci = lin01(t, at + 0.07, at + 0.2), gs = 1.06 - 0.06 * (1 - Math.pow(1 - ci, 3));
  const [A, B] = box2(x - w / 2 + bw / 2, y - h / 2 + bw / 2, w - bw, h - bw, r);
  return <>
    {ci < 1 ? <><PenPath t={t} at={at} dur={0.13} pts={A} w={bw} tipS={1.3} /><PenPath t={t} at={at} dur={0.13} pts={B} w={bw} tipS={1.3} /></> : null}
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${gs})`, opacity: ci, background: bg, border: `${bw}px solid ${INK}`, borderRadius: r, boxShadow: `0 ${fs * 0.14}px 0 ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: fs, color: c, whiteSpace: "nowrap", lineHeight: 1.2 }}>{children}</div>
  </>;
};
// ✕を2画で描く（悪い話：光なし）
const Batsu: React.FC<{ t: number; at: number; x: number; y: number; s?: number }> = ({ t, at, x, y, s = 120 }) => {
  if (t < at) return null;
  const a: P[] = [[x - s, y - s * 0.7], [x + s, y + s * 0.7]], b: P[] = [[x + s, y - s * 0.7], [x - s, y + s * 0.7]];
  return <><PenPath t={t} at={at} dur={0.13} pts={a} w={26} c={RED} under={INK} uw={38} tipS={1.6} /><PenPath t={t} at={at + 0.15} dur={0.13} pts={b} w={26} c={RED} under={INK} uw={38} tipS={1.6} /></>;
};

// ══════════ 冒頭（0〜19.0）：黄緑の動く柄＋全身たいち ══════════
type BgK = "sun" | "dots" | "stripe" | "check" | "grid" | "coins";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "sun") { const n = 20, rot = lt * 20; const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -500, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />; }
  if (k === "dots") { const o = (lt * 60) % 80; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 10px, transparent 11px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />; }
  if (k === "stripe") { const o = (lt * 90) % 113; return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />; }
  if (k === "check") { const o = (lt * 70) % 120; return <div style={{ position: "absolute", inset: 0, backgroundColor: c, backgroundImage: `linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%), linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%)`, backgroundSize: "120px 120px", backgroundPosition: `${o}px ${o}px, ${o + 60}px ${o + 60}px` }} />; }
  if (k === "grid") { const o = (lt * 40) % 72; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `linear-gradient(${c2} 4px, transparent 4px), linear-gradient(90deg, ${c2} 4px, transparent 4px)`, backgroundSize: "72px 72px", backgroundPosition: `${o}px ${o}px` }} />; }
  const o = (lt * 70) % 150;
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>{Array.from({ length: 16 * 9 }).map((_, j) => { const r = Math.floor(j / 9), q = j % 9; const x = q * 150 - 150 + (r % 2) * 75 + o, y = r * 150 - 150 + o;
    return <div key={j} style={{ position: "absolute", left: x, top: y, width: 66, height: 66, borderRadius: "50%", border: `9px solid ${c2}`, boxSizing: "border-box" }}><div style={{ position: "absolute", left: 14, top: 14, width: 20, height: 20, borderRadius: "50%", border: `6px solid ${c2}`, boxSizing: "border-box" }} /></div>; })}</div>;
};
const IB: [number, BgK, string, string, "iris" | "slash" | "up"][] = [
  [0, "sun", "#FFD43B", "#FFE36E", "iris"], [2.08, "stripe", "#2FA65A", "#3DB468", "slash"], [4.14, "dots", "#FFD43B", "#FFE98A", "up"],
  [7.22, "grid", "#FFE14D", "#F5C518", "iris"], [12.32, "check", "#2FA65A", "#45B866", "slash"], [15.12, "sun", "#1E8C4E", "#2FA65A", "iris"],
  [16.82, "coins", "#FFD43B", "#F2BC1B", "up"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
// 上の字幕（太フチ・言葉ごとにぽん）
const ICAP: [number, [string, number][], number?][] = [
  [2.08, [["*ふるさと納税*", 2.08], ["した方がいいって", 2.98], ["聞くけど", 3.72]], 74],
  [4.14, [["やり方が", 4.14], ["*分からなくて*", 4.82], ["まだやってない", 5.32]], 74],
  [5.92, [["そんな人も", 5.92], ["*多い*と思います", 6.68]], 80],
  [7.22, [["実は ", 7.22], ["*同じ税金*を", 7.94], ["払っていても", 8.74]], 74],
  [9.36, [["ただ払うだけの人と", 9.36], ["*返礼品*までもらう人", 10.66]], 70],
  [12.32, [["やらないままだと", 12.32], ["毎年その分 *損*", 13.44]], 76],
  [15.12, [["でもやり方は", 15.12], ["*意外と簡単*", 15.84]], 80],
  [16.82, [["しくみとやり方を", 16.82], ["*解説します*", 18.5]], 76],
];
const Cap: React.FC<{ t: number }> = ({ t }) => {
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  if (ci < 0) return null;
  const [, chunks, fs0] = ICAP[ci], fs = fs0 ?? 76;
  const out = ci + 1 < ICAP.length ? interpolate(t, [ICAP[ci + 1][0] - 0.08, ICAP[ci + 1][0]], [1, 0], clamp) : interpolate(t, [TR - 0.2, TR], [1, 0], clamp);
  return <div style={{ position: "absolute", left: 80, right: 80, top: 285, textAlign: "center", lineHeight: 1.22, opacity: out }}>
    {chunks.map(([s, at], i) => {
      if (t < at) return null;
      const p = spr(F(t), at, 8, 260);
      return <span key={i} style={{ display: "inline-block", transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: "50% 80%" }}>
        {s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: j % 2 ? fs * 1.12 : fs, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `${Math.round(fs * 0.2)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.09}px 0 ${INK}` }}>{x}</span>)}
      </span>;
    })}
  </div>;
};
// 全身たいち（ポーズを次々に変えて話す）。上下2画面の間（7.15〜15.1）は出さない
const FG: [number, string][] = [
  [0, "explain_both"], [1.46, "scream"], [2.08, "ear_listen"], [3.72, "think_chin"], [4.14, "scratch_head"], [5.92, "one_finger"],
  [15.12, "idea_clap"], [15.84, "open_arms"], [16.82, "present"], [18.4, "thumbs_up"],
];
const TB = 1440;
const IntroTaichi: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.4) return null;
  const hide = ez(t, 7.1, 7.35, 0, 1) * (1 - ez(t, 15.0, 15.3, 0, 1));
  if (hide >= 0.999) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const f = Math.round(t * 30), lv = f < FR_MOUTH.length ? FR_MOUTH.charCodeAt(f) - 48 : 0;
  const talkOK = next - at0 > 1.4 && t > at0 + 0.9 && !["scream", "idea_clap", "thumbs_up"].includes(want);
  const pose = talkOK ? (lv >= 2 ? "full_talk_open" : lv === 1 ? "full_talk_mid" : "full_talk_closed") : `full_${want}`;
  const p = spr(F(t), talkOK ? at0 + 0.9 : at0, 7, 260);
  const enter = (1 - eo(t / 0.25)) * 500 + hide * 700 + eo((t - (TR - 0.15)) / 0.3) * 700;
  const fear = t >= 1.46 && t < 2.1 ? Math.sin((t - 1.46) * 50) * 5 : 0;
  return <div style={{ position: "absolute", left: 540, top: TB + enter - lv * 6, transform: `translate(-50%,-100%) rotate(${Math.sin(t * 2.3) * 2.5 + fear}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={380} style={{ position: "relative" }} />
  </div>;
};
// 0〜2.1：題＋返礼品の箱（0秒から何の話か分かる）→「大損」
const DAI = 1.46;
const Opening: React.FC<{ t: number }> = ({ t }) => {
  if (t > 2.4) return null;
  const out = ez(t, 2.05, 2.3, 0, 1, Easing.in(Easing.cubic));
  const dark = t >= DAI;
  const bk = t < 0.05 ? 1.25 : 1 + squash(t, 0.0, 0.12) + squash(t, 0.36, 0.08);
  return <AbsoluteFill style={{ transform: `translateY(${-out * 1500}px)` }}>
    <div style={{ position: "absolute", left: 540 - 300, top: 800 - 300, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, #FFFBEA 0 62%, rgba(255,251,234,0) 63%)", border: `8px solid ${INK}`, boxSizing: "border-box", opacity: dark ? 0.25 : 1 }} />
    <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,-50%) scale(${bk})`, filter: dark ? "saturate(0.3) brightness(0.75)" : undefined }}>
      <FrPic n="fr_gift_box" h={380} fb={<GiftBox s={2.1} open={ez(t, 0.4, 0.8, 0, 1)} />} />
    </div>
    {/* 大損：返礼品が箱から飛んでいってしまう */}
    {dark ? (["tp", "salmon", "tan", "hotate", "tp", "salmon"] as const).map((k, i) => {
      const q = t - DAI - i * 0.03; if (q < 0) return null;
      const ang = -Math.PI / 2 + (i - 2.5) * 0.45, sp = 1300;
      return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * sp * q, top: 760 + Math.sin(ang) * sp * q + 900 * q * q, transform: `translate(-50%,-50%) rotate(${(i - 2.5) * 200 * q}deg)`, opacity: 1 - lin01(q, 0.4, 0.6), filter: "saturate(0.4)" }}><ItemIcon k={k} s={1.1} /></div>;
    }) : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, display: "flex", flexDirection: "column", alignItems: "center", opacity: dark ? 1 - ez(t, DAI, DAI + 0.15, 0, 0.85) : 1 }}>
      <div style={{ transform: `scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(t - 0.1) / 0.14) + (t < 0.12 ? 0.25 * (1 - t / 0.12) : 0)}) rotate(-3deg)`, background: GRN, border: `7px solid ${INK}`, borderRadius: 22, padding: "0 30px", boxShadow: "0 10px 0 rgba(46,44,38,0.9)", marginBottom: 10 }}><Out fs={110}>ふるさと納税</Out></div>
      <div style={{ transform: `scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(t - 0.74) / 0.14)})` }}><Out fs={92}>やらないままだと</Out></div>
    </div>
  </AbsoluteFill>;
};
const Daison: React.FC<{ t: number }> = ({ t }) => {
  const a = DAI, b = 2.02; if (t < a - 0.02 || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.16, 0, 1);
  const sk = shake(t, a + 0.1 + 0.12, 1.2);
  return <AbsoluteFill style={{ opacity: o, transform: `translate(${sk.x}px,${sk.y}px)` }}>
    <DarkVeil t={t} a={a - 0.02} b={b + 0.1} o={0.9} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 10 }}>
      {["大", "損"].map((c, i) => { const at = a + i * 0.1; if (t < at) return <div key={i} style={{ width: 330 }} />;
        const dy = -620 * Math.max(0, 1 - (t - at) / 0.12) ** 2, sq = squash(t, at + 0.12, 0.22);
        return <div key={i} style={{ ...K, fontSize: 330, lineHeight: 1, color: "#FF5A44", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 18px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
    <Pop t={t} at={1.8} x={540} y={810}><Out fs={90}>します</Out></Pop>
  </AbsoluteFill>;
};
// 2.1〜7.2：「した方がいい」の声 → やり方が分からない（？がどんどん増える）
const Hear: React.FC<{ t: number }> = ({ t }) => {
  if (t < 2.08 || t > 7.4) return null;
  const o1 = 1 - ez(t, 4.05, 4.25, 0, 1);
  const bub = (x: number, y: number, at: number, s: string, r: number) => <Pop t={t} at={at} out={4.2} x={x} y={y + Math.sin(t * 3 + x) * 8}>
    <div style={{ position: "relative", background: "#fff", border: `6px solid ${INK}`, borderRadius: 40, padding: "14px 30px", ...K, fontSize: 50, color: INK, transform: `rotate(${r}deg)`, boxShadow: `0 8px 0 ${INK}` }}>{s}
      <div style={{ position: "absolute", left: r < 0 ? 40 : "auto", right: r < 0 ? "auto" : 40, bottom: -26, width: 34, height: 34, background: "#fff", borderRight: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, transform: "rotate(45deg)" }} />
    </div></Pop>;
  const k2 = popK(t, 4.2, 12, 130), o2 = 1 - ez(t, 7.15, 7.32, 0, 1);
  return <>
    <div style={{ opacity: o1 }}>
      {bub(300, 600, 2.3, "やった方がいいよ！", -5)}
      {bub(770, 760, 2.98, "お得らしいよ", 6)}
      {bub(330, 920, 3.42, "やってないの？", -4)}
    </div>
    {k2 > 0 ? <div style={{ position: "absolute", left: 540, top: 800, transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * k2)})`, opacity: Math.min(1, k2 * 2) * o2 }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 640, height: 640, marginLeft: -320, marginTop: -320, borderRadius: "50%", background: "#FFFBEA", border: `7px solid ${INK}`, boxSizing: "border-box" }} />
      <div style={{ position: "relative", transform: `translateY(${Math.sin(t * 2.4) * 6}px)` }}>
        <FrPic n="fr_couple_phone_worry" h={370} fb={<div style={{ position: "relative", width: 380, height: 420 }}>
          <div style={{ position: "absolute", left: 20, top: 120 }}><Person s={1.4} c="#2F4A7A" face="flat" /></div>
          <div style={{ position: "absolute", left: 190, top: 130 }}><Person s={1.35} c="#C9A27A" face="flat" /></div>
          <div style={{ position: "absolute", left: 140, top: 210, transform: "rotate(-8deg)" }}><Phone w={110} h={190}><div style={{ ...K, fontSize: 70, color: SUB, textAlign: "center", marginTop: 40 }}>？</div></Phone></div>
        </div>} />
      </div>
    </div> : null}
    {o2 > 0 ? [[190, 540, 4.82], [890, 540, 5.04], [150, 1060, 5.32], [930, 1060, 5.6], [150, 800, 5.92], [930, 800, 6.42], [540, 1180, 6.68]].map(([x, y, at], i) => <div key={i} style={{ opacity: o2 }}><Hatena t={t} at={at} x={x} y={y} i={i} fs={i > 4 ? 90 : 110} /></div>) : null}
  </>;
};
// 7.2〜15.1：上下2画面「ただ払うだけの人」と「返礼品ももらう人」
const Split: React.FC<{ t: number }> = ({ t }) => {
  if (t < 7.2 || t > 15.4) return null;
  const out = ez(t, 15.05, 15.35, 0, 1, Easing.in(Easing.cubic));
  const inL = eo((t - 7.22) / 0.3), inR = eo((t - 7.32) / 0.3);
  const gray = ez(t, 13.44, 13.8, 0, 1);
  const CW = 440, CH = 640, CT = 500;
  const col = (x: number, k: number, from: number, label: string, lc: string, lat: number, children: React.ReactNode, g = 0) => <div style={{ position: "absolute", left: x, top: CT + from * (1 - k), width: CW, height: CH, opacity: Math.min(1, k * 2) * (1 - out), transform: `scale(${1 - out * 0.2})` }}>
    <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}`, filter: g ? `grayscale(${g})` : undefined }} />
    <div style={{ position: "absolute", inset: 0, filter: g ? `grayscale(${g * 0.95}) brightness(${1 - g * 0.2})` : undefined }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: -36, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(t - lat - 0.1) / 0.15)})` }}><Pill bg={lc} fs={44}>{label}</Pill></div>
  </div>;
  // 封筒（税金）が男性の手から自治体へ上がる（8.74）
  const env = (at: number) => { if (t < 7.94) return null; const q = eo((t - at) / 0.45); const y = 430 - 260 * q;
    return <div style={{ position: "absolute", left: CW / 2 + Math.sin(q * Math.PI) * 50, top: y, transform: `translate(-50%,-50%) scale(${popK(t, 7.94, 10, 170) * (1 - 0.3 * q)})`, opacity: 1 - lin01(t, at + 0.4, at + 0.55) }}><Envelope s={1.1} /></div>; };
  const hall = <div style={{ position: "absolute", left: CW / 2, top: 118, transform: "translate(-50%,-50%)" }}><FrPic n="fr_town_hall" h={165} fb={<TownHall s={0.9} />} /></div>;
  const boxes = [10.9, 11.1, 11.3, 13.5, 13.75, 14.0];
  return <>
    {col(80, inL, 900, "ただ払うだけの人", "#8E8A80", 9.36, <>
      {hall}
      <div style={{ position: "absolute", left: CW / 2, top: 615, transform: "translate(-50%,-100%)" }}><FrPic n="fr_man_pay_only" h={400} fb={<Person s={2} face="flat" />} /></div>
      {env(8.74)}
      {t >= 11.0 ? <Pop t={t} at={11.0} x={CW / 2} y={250}><div style={{ ...K, fontSize: 48, color: SUB, background: "#F1EEE6", borderRadius: 14, padding: "4px 20px" }}>返礼品 なし</div></Pop> : null}
    </>, gray)}
    {col(560, inR, 900, "返礼品ももらう人", GRN, 10.66, <>
      {hall}
      <div style={{ position: "absolute", left: CW / 2, top: 615, transform: `translate(-50%,-100%) scale(${1 + squash(t, 11.2, 0.08)})`, transformOrigin: "50% 100%" }}><FrPic n="fr_man_gifts_happy" h={400} fb={<Person s={2} face="smile" />} /></div>
      {env(8.84)}
      {boxes.map((at, i) => { if (t < at) return null; const q = eo((t - at) / 0.35);
        const tx = i < 3 ? 60 + i * 0 : CW - 60, ty = 585 - (i % 3) * 78;
        const x = CW / 2 + (tx - CW / 2) * q, y = 180 + (ty - 180) * q - Math.sin(q * Math.PI) * 60; const sq = squash(t, at + 0.35, 0.14);
        return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${(0.6 + 0.4 * q) * (1 + sq)}, ${(0.6 + 0.4 * q) * (1 - sq)})` }}><FrPic n="fr_gift_box" h={84} fb={<GiftBox s={0.5} />} /></div>; })}
    </>)}
    <Pop t={t} at={7.94} out={9.3} x={540} y={1225}><div style={{ ...K, fontSize: 56, color: "#fff", background: RED, border: `6px solid ${INK}`, borderRadius: 999, padding: "6px 34px", boxShadow: `0 7px 0 ${INK}` }}>どちらも 同じ税金</div></Pop>
    {[["1年目", 13.44], ["2年目", 13.74], ["3年目…", 14.04]].map(([s, at], i) => <Pop key={i} t={t} at={at as number} out={15.1} x={300 + i * 240} y={1225}><div style={{ ...K, fontSize: 50, color: INK, background: YEL, border: `5px solid ${INK}`, borderRadius: 16, padding: "4px 22px", boxShadow: `0 6px 0 ${INK}` }}>{s}</div></Pop>)}
    <HankoAt t={t} at={14.24} out={15.1} x={300} y={830} rot={-12} burst={false}><Stamp fs={130}>損</Stamp></HankoAt>
  </>;
};
// 15.1〜19.0：でも やり方は簡単（3つだけのカード）→ しくみ＋やり方を解説
const Easy: React.FC<{ t: number }> = ({ t }) => {
  if (t < 15.1 || t > TR + 0.4) return null;
  const k = popK(t, 15.3, 11, 160);
  return <>
    <div style={{ position: "absolute", left: 300, top: 520, width: 480, height: 520, transform: `scale(${0.4 + 0.6 * k}) rotate(${-2 + Math.sin(t * 2) * 1}deg)`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", ...K, fontSize: 50, color: GRN }}>やり方</div>
      {["上限額を調べる", "選んで寄附", "申請する"].map((s, i) => { const at = 15.6 + i * 0.22, kk = popK(t, at, 10, 200); return kk > 0 ? <div key={i} style={{ position: "absolute", left: 36, top: 116 + i * 120, display: "flex", alignItems: "center", gap: 16, transform: `scale(${kk})`, transformOrigin: "0 50%" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", border: `6px solid ${INK}`, background: YEL, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 48, color: INK }}>{i + 1}</div>
        <div style={{ ...K, fontSize: 44, color: INK, whiteSpace: "nowrap" }}>{s}</div>
      </div> : null; })}
    </div>
    <HankoAt t={t} at={16.22} x={235} y={1110} rot={-8}><Stamp c={GRN} fs={60}>意外と簡単</Stamp></HankoAt>
    <Pop t={t} at={17.68} x={180} y={700}><Pill bg={GRN} fs={46}>しくみ</Pill></Pop>
    <Pop t={t} at={18.08} x={900} y={700}><Pill bg={RED} fs={46}>やり方</Pill></Pop>
  </>;
};
// 「ピッピッ」→ 図解へ
const WH0 = TR - 0.12, WHD = 0.3;
const whip = (t: number) => IO(Math.max(0, Math.min(1, (t - WH0) / WHD)));
const Speed: React.FC<{ t: number }> = ({ t }) => {
  const el: React.ReactNode[] = [];
  [WH0 - 0.3, WH0 - 0.15, WH0, WH0 + 0.13].forEach((at, b) => {
    for (let j = 0; j < 4; j++) {
      const d = t - at - j * 0.025; if (d < 0 || d > 0.2) continue;
      const y = 300 + rnd(b * 9 + j) * 1150, L = 300 + rnd(b * 5 + j + 40) * 500;
      const x = 1180 - (d / 0.2) * (1180 + L + 200);
      el.push(<div key={`${b}${j}`} style={{ position: "absolute", left: x, top: y, width: L, height: 8 + (j % 2) * 6, borderRadius: 8, background: "#fff", boxShadow: `0 0 0 4px ${INK}` }} />);
    }
  });
  const rq = t - (WH0 + WHD); // 着いたら輪がポン
  return <>{el}{rq > 0 && rq < 0.4 ? <div style={{ position: "absolute", left: 540 - 60 - rq * 700, top: 700 - 60 - rq * 700, width: 120 + rq * 1400, height: 120 + rq * 1400, borderRadius: "50%", border: `${14 * (1 - rq / 0.4)}px solid ${GOLD}`, boxSizing: "border-box", opacity: 1 - rq / 0.4 }} /> : null}</>;
};

// ══════════ 図解：1枚の地図（横2160×縦8000）をカメラが渡る ══════════
const MW = 2160, MH = 8800;
const Y2 = 1200, Y3 = 2100, Y4 = 3000, Y5 = 4250, Y6 = 5250, Y7 = 6300, Y8 = 7350; // 画面ごとの地図の上端（画面のy＝地図のy−これ）
const CAMK: [number, number, number, number][] = [
  [0, 540, 960, 1],
  [27.9, 540, 960 + Y2, 1],     // 例：年収600万円
  [40.45, 540, 960 + Y3, 1],    // 食費・日用品が浮く
  [43.05, 540, 960 + Y4, 1],    // ネットで買い物と同じ・3つだけ
  [47.2, 540, 960 + Y5, 1],     // ① 上限額を調べる
  [53.1, 540, 960 + Y6, 1],     // ② 選んで寄附
  [58.18, 540, 960 + Y7, 1],    // ③ 申請
  [64.04, 540, 960 + Y8, 1],    // 会社員 → ワンストップ特例
  [68.4, 1620, 960 + Y8, 1],    // 個人事業主 → 確定申告
];
const CAMD = 0.6;
const camAt = (t: number) => {
  let i = 0; while (i < CAMK.length - 1 && t >= CAMK[i + 1][0]) i++;
  const [a, x1, y1, z1] = CAMK[i];
  if (i === 0) return { x: x1, y: y1, z: z1 };
  const [, x0, y0, z0] = CAMK[i - 1];
  const k = camEase((t - a) / CAMD);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z: z0 + (z1 - z0) * k };
};

// ── しくみ（19.0〜27.9）：寄附の棒が「2,000円」と「控除」に割れる ──
const BX = 150, BY = 950, BW = 780, BH = 170; // 上限の枠
const Shikumi: React.FC<{ t: number }> = ({ t }) => {
  const focus = ez(t, 27.2, 27.4, 0, 1); // ピント送り（控除だけくっきり）
  const blurSt: React.CSSProperties = focus > 0 ? { filter: `blur(${focus * 7}px)`, opacity: 1 - focus * 0.55 } : {};
  const fill = ez(t, 24.56, 25.15, 0, 1, Easing.out(Easing.cubic));
  const sp = ez(t, 25.3, 25.55, 0, 1, Easing.out(Easing.back(2)));
  const IW = BW - 40, LW = 96; // 中の棒・2,000円の部分
  const crackSh = t > 25.3 && t < 25.6 ? Math.sin((t - 25.3) * 80) * 5 * (1 - (t - 25.3) / 0.3) : 0;
  // あなた → 自治体（寄附のコイン）／自治体 → あなた（返礼品）
  const coinQ = ez(t, 21.95, 22.4, 0, 1, Easing.inOut(Easing.cubic));
  const boxQ = ez(t, 23.1, 23.6, 0, 1, Easing.inOut(Easing.cubic));
  return <>
    <div style={{ position: "absolute", inset: 0, ...blurSt }}>
      <Node t={t} at={19.12} x={540} y={330} fs={64} txt="ふるさと納税のしくみ"><span style={{ color: GRN }}>ふるさと納税</span>のしくみ</Node>
      <Obj t={t} at={21.62} x={195} y={585}><FrPic n="fr_man_pay_only" h={330} fb={<Person s={1.55} />} /></Obj>
      <Pop t={t} at={21.7} x={195} y={780}><div style={{ ...K, fontSize: 44, color: INK }}>あなた</div></Pop>
      <Obj t={t} at={21.75} x={820} y={590}><FrPic n="fr_town_hall" h={235} fb={<TownHall s={1.2} />} /></Obj>
      <Pop t={t} at={21.85} x={835} y={780}><div style={{ ...K, fontSize: 40, color: INK }}>応援したい自治体</div></Pop>
      <Line t={t} at={21.8} d="M 330 540 H 665" c={GOLD} w={12} head={[685, 540, -90]} />
      <Pop t={t} at={21.9} x={505} y={490}><div style={{ ...K, fontSize: 42, color: "#B07A10" }}>寄附</div></Pop>
      {t >= 21.95 && coinQ < 1 ? <div style={{ position: "absolute", left: 340 + 340 * coinQ, top: 540 - Math.sin(coinQ * Math.PI) * 40, transform: "translate(-50%,-50%)" }}><Coin s={70} spin={t * 9} /></div> : null}
      <Line t={t} at={23.0} d="M 665 650 H 330" c={GRN} w={12} head={[310, 650, 90]} />
      <Pop t={t} at={23.1} x={505} y={705}><div style={{ ...K, fontSize: 42, color: GRN }}>返礼品</div></Pop>
      {t >= 23.1 ? <div style={{ position: "absolute", left: 680 - 360 * boxQ, top: 640 - Math.sin(boxQ * Math.PI) * 50, transform: `translate(-50%,-50%) scale(${1 + squash(t, 23.6, 0.15)})`, opacity: 1 - lin01(t, 23.75, 23.95) }}><GiftBox s={0.7} open={lin01(t, 23.6, 23.8)} /></div> : null}
      {t >= 22.18 ? <div style={{ position: "absolute", left: 540, top: 865, transform: `translate(-50%,-50%) rotate(-3deg) scaleX(${kf(t, [22.18, 22.3, 22.36, 22.42], [0.05, 1.04, 0.99, 1])})` }}><div style={{ ...K, fontSize: 52, color: INK, background: YEL, border: `6px solid ${INK}`, borderRadius: 18, padding: "4px 22px", boxShadow: `0 7px 0 ${INK}`, overflow: "hidden", whiteSpace: "nowrap" }}><div style={{ transform: `translateY(${kf(t, [22.26, 22.42], [110, 0])}%)` }}>自己負担 <span style={{ color: RED }}>2,000円</span>だけ</div></div></div> : null}
    </div>
    {/* 上限の枠（20.22 ペンで描く） */}
    <div style={{ position: "absolute", inset: 0, ...(focus > 0 ? { opacity: 1 - focus * 0.4 } : {}) }}>
      <PenBox t={t} at={20.22} x={BX} y={BY} w={BW} h={BH} r={30} bw={8} />
      <Pop t={t} at={20.4} x={BX + BW - 130} y={BY - 2}><div style={{ ...K, fontSize: 38, color: "#fff", background: RED, border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 18px" }}>上限額まで</div></Pop>
    </div>
    {/* 寄附の棒 → 割れる */}
    {fill > 0 ? <div style={{ position: "absolute", left: BX + 20 + crackSh, top: BY + 20, width: IW * fill, height: BH - 40, overflow: "visible" }}>
      <div style={{ position: "absolute", left: 0, top: sp * 26, width: LW, height: "100%", background: GOLD, border: `6px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", ...blurSt }} />
      <div style={{ position: "absolute", left: LW + sp * 18, top: 0, right: 0, height: "100%", background: "#55B97C", border: `6px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 56, color: "#fff", WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
        {t < 25.3 ? <span style={TAB}>寄附 {yen(c935(t, 24.6, 60000, 0.83))}円</span> : <span style={{ ...TAB, display: "inline-block", transform: `scale(${kf(t, [25.3, 25.34, 25.45, 25.55], [1.25, 1.15, 0.97, 1])})` }}>58,000円</span>}
      </div>
      {sp > 0 ? <div style={{ position: "absolute", left: -10, top: -70 + sp * 26, width: LW + 40, textAlign: "center", opacity: sp, ...blurSt }}><div style={{ ...K, fontSize: 32, color: INK }}>2,000円</div></div> : null}
    </div> : null}
    {sp > 0 ? <Pop t={t} at={25.4} x={BX + 70} y={BY + BH + 50}><div style={{ ...K, fontSize: 34, color: "#B07A10", ...blurSt }}>自己負担</div></Pop> : null}
    <Sparks t={t} at={25.3} x={BX + 20 + LW + 9} y={BY + BH / 2} c="#fff" n={10} r={90} />
    {/* 税金から控除 */}
    <Line t={t} at={26.6} d={`M 600 ${BY + BH + 8} V ${BY + BH + 30}`} c={GRN} w={12} head={[600, BY + BH + 36, 0]} />
    <div style={{ position: "absolute", left: 600, top: 1212, transform: `translate(-50%,-50%) scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(t - 27.3) / 0.2)})` }}>
      <Node t={t} at={26.86} x={0} y={0} bg={GRN} c="#fff" fs={60} txt="税金から 控除">税金から <span style={{ color: YEL }}>控除</span></Node>
      {(() => { const b = nodeBox(0, 0, 60, "税金から 控除"); return <Sweep t={t} at={27.32} {...b} />; })()}
    </div>
    <DashBox t={t} at={27.32} out={27.95} x={BX + 110} y={BY - 14} w={BW - 100} h={340} />
  </>;
};

// ══ しくみ v4（19.0〜27.95）：参考5の密度（0.5秒に1回 大きく変わる）を、たいちのノートの道具で ══
//  A（19.0〜24.1）上限額のびん → コインで満ちる → あなた／2,000円のコイン1枚 → 返礼品が飛んでくる
//  B（24.06〜27.95）寄附＝コインの山（1枚＝1,000円・60枚）→ 2枚だけ自己負担 → 残り58枚が税金の紙へ飛んで控除
const Stk: React.FC<{ n: number; x: number; y: number; c?: string; w?: number }> = ({ n, x, y, c = GOLD, w = 122 }) => <>{Array.from({ length: n }, (_, i) =>
  <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - i * 21 - 34, width: w, height: 34, borderRadius: "50%", background: c, border: `4px solid ${c === GOLD ? "#8A5E0B" : INK}`, boxSizing: "border-box", boxShadow: "inset 0 -5px 0 rgba(0,0,0,0.15)" }} />)}</>;
const Shikumi2: React.FC<{ t: number }> = ({ t }) => {
  const P = 24.06, pq = lin01(t, P, P + 0.1); // 上へ抜ける（3コマ）
  const aY = -1500 * Easing.in(Easing.quad)(pq), bY = t < P ? 1500 : 1500 * (1 - Easing.out(Easing.cubic)(lin01(t, P, P + 0.13)));
  const blurA = pq > 0 && pq < 1 ? 10 : 0, blurB = t >= P && t < P + 0.13 ? 10 * (1 - lin01(t, P, P + 0.13)) : 0;
  const sw = (i: number, a = 1.2) => `rotate(${Math.sin(t * 2.4 + i) * a}deg) translateY(${Math.sin(t * 2.0 + i * 1.7) * 4}px)`;
  // ── 見出し：「ふるさと納税」を押して → 4コマで上の付箋へ飛ぶ ──
  const H = 19.04, fly = lin01(t, 19.9, 19.9 + 4 / 30), hs = hanko(t, H);
  const hx = 540, hy = interpolate(fly, [0, 1], [640, 330]), hsc = interpolate(fly, [0, 0.33, 0.66, 1], [1, 0.8, 0.62, 0.55]);
  // ── A：びん ──
  const JX = t < 21.6 ? 540 : interpolate(eo((t - 21.6) / 0.14), [0, 1], [540, 270]), JS = t < 21.6 ? 1 : interpolate(eo((t - 21.6) / 0.14), [0, 1], [1, 0.74]);
  const jd = 20.22, jland = jd + 0.2, jy = t < jland ? interpolate(Easing.in(Easing.quad)(lin01(t, jd, jland)), [0, 1], [-500, 860]) : 860;
  const jsq = t < jland ? 0 : kf((t - jland) * 30, [0, 3, 6, 9], [0, 1, -0.3, 0]);
  const sk = shake(t, jland, 0.8), JW = 420, JH = 520;
  const coins = Array.from({ length: 14 }, (_, i) => 20.9 + i * 0.03);
  const fillN = coins.filter((a) => t >= a + 0.18).length, fill = fillN / 14 * 0.78;
  // ── A：2,000円のコイン ──
  const c2 = 22.18, c2to = lin01(t, 22.44, 22.62);
  const gift = 23.06, gq = lin01(t, gift, gift + 0.26);
  return <>
    {/* 見出し（ずっと残る） */}
    {t >= H ? <div style={{ position: "absolute", left: hx, top: hy, transform: `translate(-50%,-50%) rotate(${hs.r * (1 - fly)}deg) scale(${hs.s * hs.sx * hsc}, ${hs.s * hs.sy * hsc})` }}>
      <div style={{ background: GRN, border: `8px solid ${INK}`, borderRadius: 26, padding: "4px 36px", boxShadow: `0 10px 0 ${INK}`, ...K, fontSize: 104, color: "#fff", whiteSpace: "nowrap" }}>ふるさと納税{fly >= 1 ? <span style={{ color: YEL }}>のしくみ</span> : null}</div>
    </div> : null}
    <PenBurst t={t} at={H + 2 / 30} x={540} y={640} r={330} />
    {/* ══ A ══ */}
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${aY}px)`, filter: blurA ? `blur(${blurA}px)` : undefined }}>
      {t >= jd ? <div style={{ position: "absolute", left: JX + sk.x, top: jy + sk.y, transform: `translate(-50%,-50%) scale(${JS * (1 + jsq * 0.12)}, ${JS * (1 - jsq * 0.14)}) ${sw(1, 0.8)}`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "relative", width: JW, height: JH }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: -26, height: 44, borderRadius: 12, background: "#C9B27A", border: `7px solid ${INK}` }} />
          <div style={{ position: "absolute", inset: 0, top: 14, borderRadius: "60px 60px 70px 70px", background: "rgba(230,240,248,0.75)", border: `8px solid ${INK}`, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: `repeating-linear-gradient(0deg, ${GOLD} 0 24px, #E3A92A 24px 28px)`, transition: "none" }} />
            <div style={{ position: "absolute", left: 30, top: 30, width: 26, height: 150, borderRadius: 14, background: "rgba(255,255,255,0.7)" }} />
          </div>
          {/* 上限の線（ペンで引く） */}
          {t >= 20.9 ? <div style={{ position: "absolute", left: -30, top: JH * 0.2, width: (JW + 60) * eo((t - 20.9) / 0.15), borderTop: `9px dashed ${RED}` }} /> : null}
          {t >= 20.95 ? <div style={{ position: "absolute", left: JW + 20, top: JH * 0.2 - 30, ...K, fontSize: 44, color: RED, whiteSpace: "nowrap", opacity: lin01(t, 20.95, 21.05) }}>上限</div> : null}
          {/* 落ちるコイン */}
          {coins.map((a, i) => { const q = lin01(t, a, a + 0.18); if (t < a || q >= 1) return null; return <div key={i} style={{ position: "absolute", left: 70 + rnd(i) * 180, top: -160 + q * (JH * (1 - fill) + 100), transform: `rotate(${i * 40}deg)` }}><Coin s={56} spin={t * 12 + i} /></div>; })}
        </div>
      </div> : null}
      <HankoAt t={t} at={20.52} x={JX} y={900} rot={-6} burst={t < 21.6}><div style={{ transform: `scale(${JS})` }}><Stamp c={RED} fs={62}>上限額</Stamp></div></HankoAt>
      {t >= 21.32 && t < 21.62 ? <PenBurst t={t} at={21.32} x={540} y={700} r={220} c={GRN} /> : null}
      {/* あなた */}
      <Tai t={t} a={21.6} x={800} y={1230} h={560} ps={[[21.6, "one_finger"], [22.18, "present"], [22.7, "talk"], [23.32, "jump"], [23.8, "circle_ok"]]} />
      <HankoAt t={t} at={21.88} x={800} y={590} rot={4} burst={false}><Pill bg={YEL} c={INK} fs={50}>自己負担</Pill></HankoAt>
      {/* 2,000円のコイン：ど真ん中に押す → 手元へ */}
      {t >= c2 ? <div style={{ position: "absolute", left: interpolate(eo(c2to), [0, 1], [540, 700]), top: interpolate(eo(c2to), [0, 1], [760, 1000]), transform: `translate(-50%,-50%) scale(${hanko(t, c2).s * interpolate(c2to, [0, 1], [1, 0.42])})` }}>
        <div style={{ width: 250, height: 250, borderRadius: "50%", background: `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, #D99A16)`, border: `10px solid #8A5E0B`, boxShadow: "0 12px 0 rgba(120,80,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 52, color: "#6B4708", whiteSpace: "nowrap", ...TAB }}>2,000円</div></div> : null}
      {t >= c2 && t < 22.45 ? <PenBurst t={t} at={c2 + 2 / 30} x={540} y={760} r={170} /> : null}
      {/* だけ（蛍光ペン） */}
      {t >= 22.7 ? <div style={{ position: "absolute", left: 560, top: 1200, transform: "translate(-50%,-50%)", ...K, fontSize: 64, color: INK, whiteSpace: "nowrap" }}>
        <span style={{ background: `linear-gradient(90deg, rgba(255,224,70,0.85) ${eo((t - 22.7) / 0.2) * 100}%, transparent 0)`, backgroundSize: "100% 45%", backgroundRepeat: "no-repeat", backgroundPosition: "0 85%", padding: "0 10px" }}><span style={{ color: RED }}>2,000円</span>だけ</span></div> : null}
      {/* 返礼品の箱：びんから飛んで あなたへ → 中身が弾ける */}
      {t >= gift && t < gift + 0.3 ? <div style={{ position: "absolute", left: interpolate(gq, [0, 1], [250, 790]), top: 720 - Math.sin(gq * Math.PI) * 300 + gq * 120, transform: `translate(-50%,-50%) rotate(${gq * 360}deg)` }}><GiftBox s={0.9} /></div> : null}
      {(["tp", "salmon", "tan", "hotate"] as const).map((k, i) => { const a = 23.32 + i * 0.08; if (t < a) return null; const ang = -2.6 + i * 0.75, R = 250;
        return <div key={k} style={{ position: "absolute", left: 790 + Math.cos(ang) * R * over(t, a, 0.3), top: 860 + Math.sin(ang) * R * 0.9 * over(t, a, 0.3), transform: `translate(-50%,-50%) scale(${over(t, a, 0.3)}) ${sw(i + 5, 4)}` }}><div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: 10, boxShadow: `0 7px 0 ${INK}` }}><ItemIcon k={k} s={1.0} /></div></div>; })}
      <HankoAt t={t} at={23.78} x={270} y={540} rot={-8}><Stamp c={GRN} fs={60}>もらえる</Stamp></HankoAt>
    </div> : null}
    {/* ══ B ══ */}
    {t >= P ? <ShikumiB t={t} y={bY} blur={blurB} sw={sw} /> : null}
  </>;
};
const ShikumiB: React.FC<{ t: number; y: number; blur: number; sw: (i: number, a?: number) => string }> = ({ t, y, blur, sw }) => {
  const S0 = 24.56, XS = [175, 321, 467, 613, 759, 905], BASE = 1000;
  const sq = (i: number) => { const a = S0 + i * 0.1; return t < a ? null : { y: t < a + 0.12 ? interpolate(Easing.in(Easing.quad)(lin01(t, a, a + 0.12)), [0, 1], [-700, 0]) : 0, s: t < a + 0.12 ? 0 : kf((t - a - 0.12) * 30, [0, 3, 6], [0, 1, 0]) }; };
  const split = 25.28, green = 26.0, tax = 26.6, kou = 27.24;
  const lift = lin01(t, split, split + 0.25); // 2枚が上へ外れて左下へ
  const slide = eo((t - 26.3) / 0.16); // 山が左へ寄る
  const sx = (x: number) => interpolate(slide, [0, 1], [x, 110 + (x - 170) * 0.62]);
  const cnum = t < split ? c935(t, S0, 60000, 0.86) : t < green ? 60000 : 60000 - 2000 * eo((t - green) / 0.3);
  const fly = (i: number) => lin01(t, kou + i * 0.03, kou + i * 0.03 + 0.2);
  const taxLeft = t < kou + 0.2 ? 1 : interpolate(eo((t - kou - 0.2) / 0.25), [0, 1], [1, 0.25]);
  const tsk = shake(t, tax + 0.18, 0.7);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>
    {/* 寄附の金額（カウントアップ→ 58,000 へ） */}
    {t >= S0 ? <div style={{ position: "absolute", left: 540, top: 560, transform: `translate(-50%,-50%) scale(${over(t, S0, 0.3)})`, ...K, fontSize: 60, color: INK, whiteSpace: "nowrap", ...TAB }}>
      寄附 <span style={{ fontSize: 96, color: t >= green ? GRN : INK }}>{yen(cnum)}</span>円</div> : null}
    {/* コインの山：1枚＝1,000円、10枚×6 */}
    {XS.map((x, i) => { const q = sq(i); if (!q) return null; const last = i === 5; const n = last && t >= split ? 8 : 10; const gOn = t >= green + i * 0.05;
      return <div key={i} style={{ position: "absolute", left: 0, top: q.y, transform: `scale(${1 + q.s * 0.1}, ${1 - q.s * 0.12})`, transformOrigin: `${sx(x)}px ${BASE}px`, opacity: t >= kou + i * 0.03 ? 1 - fly(i) : 1 }}>
        <Stk n={n} x={sx(x)} y={BASE} c={gOn ? "#55B97C" : GOLD} /></div>; })}
    {t >= S0 + 0.6 ? <div style={{ position: "absolute", left: 60, right: 60, top: BASE + 6, borderTop: `6px solid ${INK}`, transform: `scaleX(${slide > 0 ? interpolate(slide, [0, 1], [1, 0.6]) : 1})`, transformOrigin: "0 0" }} /> : null}
    {/* 2枚（2,000円）だけ外れて 自己負担へ */}
    {t >= split ? <div style={{ position: "absolute", left: 0, top: 0 }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${interpolate(eo(lift), [0, 1], [0, -620])}px, ${interpolate(lift, [0, 0.4, 1], [0, -150, 280])}px)` }}><Stk n={2} x={905} y={BASE - 168} /></div>
    </div> : null}
    <HankoAt t={t} at={split + 0.25} x={290} y={1190} rot={-6} burst={false}><div style={{ ...K, fontSize: 36, color: "#8A5E0B", background: "#fff", border: `5px solid #8A5E0B`, borderRadius: 14, padding: "4px 14px", whiteSpace: "nowrap" }}>自己負担 2,000円</div></HankoAt>
    {/* 税金の紙 */}
    {t >= tax ? <div style={{ position: "absolute", left: 790 + tsk.x, top: (t < tax + 0.18 ? interpolate(Easing.in(Easing.quad)(lin01(t, tax, tax + 0.18)), [0, 1], [-400, 820]) : 820) + tsk.y, transform: `translate(-50%,-50%) ${sw(9, 1)}` }}>
      <div style={{ position: "relative", width: 330, height: 420, background: "#fff", border: `7px solid ${INK}`, borderRadius: 18, boxShadow: `0 10px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ ...K, fontSize: 54, color: INK, textAlign: "center", marginTop: 20 }}>税金</div>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 270 * taxLeft, borderRadius: 10, background: `repeating-linear-gradient(-45deg, #9A958A 0 6px, transparent 6px 16px)`, border: `5px solid #8E8A80` }} />
      </div></div> : null}
    {/* 58枚が紙へ飛ぶ */}
    {t >= kou ? [0, 1, 2, 3, 4, 5].map((i) => { const q = fly(i); if (q <= 0 || q >= 1) return null; return <div key={i} style={{ position: "absolute", left: interpolate(q, [0, 1], [sx(XS[i]), 790]) - 46, top: BASE - 90 - Math.sin(q * Math.PI) * 200 + q * -40 }}><Stk n={4} x={46} y={0} c="#55B97C" /></div>; }) : null}
    <HankoAt t={t} at={kou + 0.12} x={790} y={740} rot={-8}><div style={{ position: "relative", overflow: "hidden", borderRadius: 18 }}><Stamp c={GRN} fs={84}>控除</Stamp><Sweep t={t} at={kou + 0.45} x={0} y={0} w={260} h={130} r={0} /></div></HankoAt>
  </div>;
};

// ── 例（27.9〜40.4）：年収600万円 → 上限6〜7万円の枠 → 返礼品4つが入る ──
const FX = 130, FY = Y2 + 735, FW = 820, FH = 560; // 枠（画面 690〜1140）
const ITEMS: { k: "tp" | "salmon" | "tan" | "hotate"; n: string; a: string; b: string; at: number; big: number }[] = [
  { k: "tp", n: "fr_toilet_paper", a: "トイレットペーパー", b: "96ロール", at: 34.3, big: 35.16 },
  { k: "salmon", n: "fr_salmon", a: "鮭", b: "2kg", at: 36.26, big: 36.48 },
  { k: "tan", n: "fr_gyutan", a: "牛タン", b: "1kg", at: 36.84, big: 37.36 },
  { k: "hotate", n: "fr_hotate", a: "ホタテ", b: "1kg", at: 37.92, big: 38.3 },
];
const Rei: React.FC<{ t: number }> = ({ t }) => {
  const lv = [0, 0.24, 0.48, 0.72, 0.94];
  let li = 0; ITEMS.forEach((it, i) => { if (t >= it.at + 0.3) li = i + 1; });
  const lvl = lv[Math.max(0, li - 1)] + (lv[li] - lv[Math.max(0, li - 1)]) * (li > 0 ? ez(t, ITEMS[li - 1].at + 0.3, ITEMS[li - 1].at + 0.6, 0, 1) : 0);
  const sk = shake(t, 39.06 + 3 / 30, 0.8);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${sk.x}px,${sk.y}px)` }}>
    <Pop t={t} at={27.98} x={190} y={Y2 + 300}><Pill bg={YEL} c={INK} fs={42}>例えば</Pill></Pop>
    <Node t={t} at={28.36} x={620} y={Y2 + 300} fs={58} txt="年収600万円の会社員">年収<span style={{ color: RED }}>600万円</span>の会社員</Node>
    {[["独身・共働き", "7.7万円"], ["夫婦", "6.9万円"], ["夫婦＋高校生", "6.0万円"]].map(([s, v], i) => { const at = 30.6 + i * 0.2; if (t < at) return null; const k = over(t, at, 0.3);
      const fl = flip(t, 32.75 + i * 0.12);
      return <div key={s} style={{ position: "absolute", left: 240 + i * 300, top: Y2 + 480, width: 280, height: 140, transform: `translate(-50%,-50%) scale(${k}) scaleX(${fl.sx})`, background: fl.back ? "#EAF5E1" : "#fff", border: `6px solid ${INK}`, borderRadius: 20, boxShadow: `0 7px 0 ${INK}`, boxSizing: "border-box", textAlign: "center", overflow: "hidden" }}>
        <div style={{ ...K, fontSize: s.length > 4 ? 34 : 40, color: INK, marginTop: 12, whiteSpace: "nowrap" }}>{s}</div>
        <div style={{ ...K, fontSize: 46, color: fl.back ? GRN : "#C9C2B2", lineHeight: 1.1 }}>{fl.back ? v : "？"}</div>
        <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${fl.shade})` }} />
      </div>; })}
    <div style={{ position: "absolute", left: 125, top: Y2 + 570, display: "flex", alignItems: "baseline", gap: 6, transformOrigin: "0 50%" }}>
      {t >= 32.2 ? <div style={{ transform: `scale(${popK(t, 32.2, 10, 200)})` }}><BigNum c={INK} fs={72}>上限</BigNum></div> : null}
      <ZoomIn t={t} at={32.7}><BigNum fs={100}>6万</BigNum></ZoomIn>
      <ZoomIn t={t} at={33.44}><BigNum fs={100}>〜7万円</BigNum></ZoomIn>
      {t >= 33.98 ? <div style={{ transform: `scale(${popK(t, 33.98, 10, 200)})` }}><BigNum c={INK} fs={50}>くらい</BigNum></div> : null}
    </div>
    {/* 上限の枠：返礼品が入るたびに満ちていく */}
    {t >= 34.0 ? <div style={{ position: "absolute", left: FX + 8, top: FY + 8 + (FH - 16) * (1 - lvl), width: FW - 16, height: (FH - 16) * lvl, background: "linear-gradient(180deg, rgba(85,185,124,0.35), rgba(85,185,124,0.18))", borderRadius: "0 0 26px 26px" }} /> : null}
    <PenBox t={t} at={34.0} x={FX} y={FY} w={FW} h={FH} r={34} bw={8} />
    <Pop t={t} at={34.1} x={FX + 150} y={FY}><div style={{ ...K, fontSize: 36, color: "#fff", background: RED, border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 18px" }}>上限 約6〜7万円</div></Pop>
    {ITEMS.map((it, i) => { if (t < it.at) return null;
      const cx = FX + 210 + (i % 2) * 400, cy = FY + 145 + Math.floor(i / 2) * 270;
      const dy = dropY(t, it.at, 500, 0.3), sq = squash(t, it.at + 0.3, 0.14), pb = 1 + 0.12 * Math.max(0, 1 - Math.abs(t - it.big - 0.08) / 0.14);
      return <div key={i} style={{ position: "absolute", left: cx, top: cy + dy, transform: `translate(-50%,-50%) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%" }}>
        <div style={{ position: "relative", background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, boxShadow: `0 8px 0 ${INK}`, width: 380, height: 246, boxSizing: "border-box", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(`gen/${it.n}.png`)} style={{ maxWidth: 330, maxHeight: 160, objectFit: "contain" }} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 10, whiteSpace: "nowrap" }}><span style={{ ...K, fontSize: it.a.length > 5 ? 24 : 42, color: INK }}>{it.a.length > 5 ? "トイレット|ペーパー".split("|").map((x, j) => <div key={j} style={{ lineHeight: 1.05 }}>{x}</div>) : it.a}</span><span style={{ ...K, fontSize: 54, color: RED, display: "inline-block", transform: `scale(${pb})` }}>{it.b}</span></div>
        </div>
      </div>; })}
    <HankoAt t={t} at={39.06} x={540} y={FY + FH / 2} rot={-6}><div style={{ position: "relative", border: `12px solid ${RED}`, borderRadius: 26, padding: "8px 34px", background: "rgba(255,255,255,0.95)", textAlign: "center", boxShadow: "0 14px 0 rgba(150,30,20,0.35)", overflow: "hidden" }}>
      <div style={{ ...K, fontSize: 44, color: RED }}>全部で 自己負担</div><div style={{ ...K, fontSize: 110, color: RED, lineHeight: 1 }}>2,000円</div>
      <Sweep t={t} at={39.5} x={0} y={0} w={420} h={200} r={0} /></div></HankoAt>
  </div>;
};
// ── 食費・日用品のお金が浮く（40.4〜43.0）──
const Uku: React.FC<{ t: number }> = ({ t }) => {
  const wy = Y3 + 680;
  return <>
    <Obj t={t} at={40.6} x={540} y={wy}><FrPic n="fr_wallet_saved" h={600} fb={<Wallet s={1.6} />} /></Obj>
    <Pop t={t} at={41.12} x={200} y={wy - 200}><Pill bg={YEL} c={INK} fs={54}>食費</Pill></Pop>
    <Pop t={t} at={41.62} x={880} y={wy - 200}><Pill bg={YEL} c={INK} fs={54}>日用品</Pill></Pop>
    {t >= 42.45 ? Array.from({ length: 7 }, (_, i) => { const at = 42.45 + i * 0.07, q = t - at; if (q < 0) return null;
      const x = 390 + i * 50 + Math.sin(q * 5 + i) * 18, y = wy + 150 - q * 420 - Math.min(q, 0.3) * 260;
      return <div key={i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: 1 - lin01(q, 0.5, 0.75) }}><Coin s={76} spin={t * 7 + i} /></div>; }) : null}
    {t >= 42.52 ? <div style={{ position: "absolute", left: 540, top: wy + 370, transform: "translate(-50%,-50%)" }}><Rise t={t} at={42.52} s="お金が浮く" step={0.07}>{(ch) => <BigNum c={GRN} fs={120}>{ch}</BigNum>}</Rise></div> : null}
  </>;
};
// ── やり方の入口（43.0〜47.2）：ネットで買い物 ≒ ふるさと納税 → やることは3つ ──
const MiniShop: React.FC<{ gift?: boolean }> = ({ gift }) => <div style={{ position: "absolute", inset: 0, padding: 16, display: "flex", flexWrap: "wrap", gap: 10, alignContent: "flex-start", paddingTop: 38 }}>
  {(["tp", "salmon", "tan", "hotate"] as const).map((k, i) => <div key={i} style={{ width: 104, height: 104, borderRadius: 12, background: gift ? "#FFF3D6" : "#EDE8DA", border: `3px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{gift ? <Img src={staticFile(`gen/${({ tp: "fr_toilet_paper", salmon: "fr_salmon", tan: "fr_gyutan", hotate: "fr_hotate" } as const)[k]}.png`)} style={{ maxWidth: 88, maxHeight: 88, objectFit: "contain" }} /> : <div style={{ width: 40, height: 40, borderRadius: 8, background: ["#9CCBE0", "#F3CF6E", "#EE8B78", "#7CC495"][i] }} />}</div>)}
  <div style={{ width: "100%", height: 56, borderRadius: 12, background: GRN, border: `3px solid ${INK}`, ...K, fontSize: 32, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{gift ? "寄附する" : "カートへ"}</div>
</div>;
const Iriguchi: React.FC<{ t: number }> = ({ t }) => {
  const y = Y4 + 590;
  return <>
    <Obj t={t} at={43.4} x={290} y={y}><Phone w={290} h={500}><MiniShop /></Phone></Obj>
    <Pop t={t} at={43.78} x={290} y={y + 300}><div style={{ ...K, fontSize: 46, color: INK }}>ネットで買い物</div></Pop>
    <Obj t={t} at={44.6} x={790} y={y}><Phone w={290} h={500}><MiniShop gift /></Phone></Obj>
    <Pop t={t} at={44.7} x={790} y={y + 300}><div style={{ ...K, fontSize: 46, color: GRN }}>ふるさと納税</div></Pop>
    <Pop t={t} at={45.38} x={540} y={y - 10}><div style={{ ...K, fontSize: 150, color: RED, WebkitTextStroke: `16px #fff`, paintOrder: "stroke fill", lineHeight: 1, transform: `rotate(${kf(t, [45.38, 45.5, 45.62, 45.72], [-40, 12, -4, 0])}deg)` }}>≒</div></Pop>
    <Pop t={t} at={45.4} x={540} y={y + 110}><div style={{ ...K, fontSize: 34, color: RED }}>ほとんど同じ</div></Pop>
    <div style={{ position: "absolute", top: Y4 + 950, display: "flex", alignItems: "baseline", gap: 8, left: 190 }}>
      {t >= 45.8 ? <div style={{ transform: `scale(${popK(t, 45.8, 10, 200)})` }}><BigNum c={INK} fs={70}>やることは</BigNum></div> : null}
      <ZoomIn t={t} at={46.48}><BigNum fs={130}>3つ</BigNum></ZoomIn>
      {t >= 46.8 ? <div style={{ transform: `scale(${popK(t, 46.8, 10, 200)})` }}><BigNum c={INK} fs={70}>だけ</BigNum></div> : null}
    </div>
    {[0, 1, 2].map((i) => <Pop key={i} t={t} at={46.55 + i * 0.12} x={300 + i * 240} y={Y4 + 1180}><div style={{ width: 96, height: 96, borderRadius: "50%", background: YEL, border: `7px solid ${INK}`, boxShadow: `0 7px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 58, color: INK }}>{i + 1}</div></Pop>)}
  </>;
};
// ── ① 上限額を調べる（47.2〜53.1）：スマホで年収・家族構成を入力 → 目安が出る ──
const typed = (t: number, at: number, s: string, per = 0.07) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - at) / per) + 1)));
const Step1: React.FC<{ t: number }> = ({ t }) => {
  const RS = 52.2, res = over(t, RS, 0.3), rdone = RS + 0.15 + 5 * 0.13;
  const field = (y: number, label: string, val: string, at: number) => <div style={{ position: "absolute", left: 30, right: 30, top: y }}>
    <div style={{ ...K, fontSize: 30, color: SUB }}>{label}</div>
    <div style={{ marginTop: 6, height: 70, borderRadius: 14, border: `4px solid ${t >= at && t < at + 0.8 ? GOLD : INK}`, background: "#fff", ...K, fontSize: 40, color: INK, display: "flex", alignItems: "center", paddingLeft: 18 }}>{t >= at ? typed(t, at, val) : ""}{t >= at && t < at + 0.8 && Math.floor(t * 4) % 2 === 0 ? "｜" : ""}</div>
  </div>;
  const IH = 760, IW = IH * 1000 / 997, IL = 540 - IW / 2, IT = Y5 + 420;
  const fx = IL + IW * 0.31, f1 = IT + IH * 254 / 997, f2 = IT + IH * 436 / 997;
  const ph = popK(t, 47.65, 12, 130);
  const tx = (y: number, lab: string, val: string, at: number) => t < at - 0.5 ? null : <div style={{ position: "absolute", left: fx, top: y, transform: "translateY(-50%)", display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap", opacity: lin01(t, at - 0.5, at - 0.3) }}>
    <span style={{ ...K, fontSize: 50, color: INK }}>{t >= at ? typed(t, at, val) : ""}{t >= at - 0.3 && t < at + 0.8 && Math.floor(t * 4) % 2 === 0 ? "｜" : ""}</span></div>;
  return <>
    <Node t={t} at={47.3} x={540} y={Y5 + 330} bg={YEL} fs={62} txt="① 上限額を調べる">① 上限額を調べる</Node>
    {ph > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: MH, opacity: Math.min(1, ph * 2), transform: `translateY(${(1 - ph) * 60}px)` }}>
      <Img src={staticFile("gen/fr_phone_input.png")} style={{ position: "absolute", left: IL, top: IT, height: IH, width: IW }} />
      {tx(f1, "年収", "600万円", 50.56)}
      {tx(f2, "家族", "夫婦", 51.22)}
    </div> : null}
    {res > 0 ? <div style={{ position: "absolute", left: 540, top: IT + IH * 0.42, transform: `translate(-50%,-50%) scale(${res}) rotate(-3deg)`, opacity: Math.min(1, res * 2), background: "#fff", border: `9px solid ${INK}`, borderRadius: 32, padding: "20px 46px", overflow: "hidden", boxShadow: `0 14px 0 ${INK}`, textAlign: "center" }}>
      <div style={{ ...K, fontSize: 44, color: SUB }}>{t < rdone ? "けいさん中…" : "上限額の目安"}</div>
      <div style={{ ...K, fontSize: 116, color: RED, lineHeight: 1.05 }}><Scramble t={t} at={RS + 0.15} s="69,000" step={0.13} fs={116} c={RED} /><span style={{ fontSize: 62, color: t >= rdone ? RED : INK }}>円</span></div>
      <Sweep t={t} at={rdone + 0.05} x={0} y={0} w={560} h={260} r={0} />
    </div> : null}
  </>;
};
// ── ② 返礼品を選んで寄附（53.1〜58.2）：たいちさんの画面録画をスマホに流す ──
const Step2: React.FC<{ t: number }> = ({ t }) => {
  const pk = popK(t, 53.35, 12, 130);
  const PW = 430, PH = Math.round(PW * 2410 / 1180 * 0.93) + 34;
  return <>
    <Node t={t} at={53.2} x={540} y={Y6 + 330} bg={YEL} fs={60} txt="② 返礼品を選んで寄附">② 返礼品を選んで寄附</Node>
    {pk > 0 ? <div style={{ position: "absolute", left: 470, top: Y6 + 400, transform: `translateX(-50%) scale(${0.6 + 0.4 * pk})`, transformOrigin: "50% 0%", opacity: Math.min(1, pk * 2) }}>
      <Phone w={PW} h={Math.min(PH, 740)}>
        <Sequence from={F(53.35)} layout="none"><OffthreadVideo src={staticFile("private/furu/site_scroll.mp4")} muted style={{ width: "100%", display: "block" }} /></Sequence>
        {/* 選ぶ → 寄附するボタン */}
        {t >= 56.75 ? <div style={{ position: "absolute", left: 40, top: 250, width: 160, height: 160, borderRadius: 16, border: `7px solid ${GOLD}`, boxSizing: "border-box", transform: `scale(${popK(t, 56.75, 10, 200)})` }} /> : null}
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, height: 76, borderRadius: 18, background: RED, border: `5px solid ${INK}`, ...K, fontSize: 40, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - eo((t - 56.9) / 0.25)) * 140}px) scale(${t >= 57.5 && t < 57.62 ? 0.93 : 1})` }}>寄附する（支払い）</div>
      </Phone>
    </div> : null}
    <Finger t={t} at={56.75} x={580} y={Y6 + 730} />
    <Finger t={t} at={57.5} x={480} y={Y6 + 1100} />
    {t >= 57.75 ? <div style={{ position: "absolute", left: 870, top: Y6 + 1000 + dropY(t, 57.75, 400, 0.3), transform: `translate(-50%,-50%) scale(${1 + squash(t, 58.05, 0.16)}, ${1 - squash(t, 58.05, 0.16)})` }}><FrPic n="fr_gift_box" h={200} fb={<GiftBox s={0.9} />} /></div> : null}
    <Pop t={t} at={58.0} x={870} y={Y6 + 860}><div style={{ ...K, fontSize: 44, color: GRN }}>届く！</div></Pop>
  </>;
};
// ── ③ 申請する（58.2〜64.0）：寄附しただけでは控除されない（悪い話：灰色・✕・光なし）──
const Step3: React.FC<{ t: number }> = ({ t }) => {
  const g = ez(t, 61.3, 61.5, 0, 1);
  const sh = t > 62.86 && t < 63.3 ? Math.sin((t - 62.86) * 60) * 8 * (1 - (t - 62.86) / 0.44) : 0;
  return <>
    <Node t={t} at={58.3} x={540} y={Y7 + 330} bg={YEL} fs={64} txt="③ 申請する">③ 申請する</Node>
    {t >= 60.0 ? <div style={{ position: "absolute", left: 540, top: Y7 + 560, transform: `translate(-50%,-50%) scale(${popK(t, 60.0, 11, 160)})`, filter: `grayscale(${g})`, opacity: 1 - g * 0.3 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ ...K, fontSize: 62, color: "#fff", background: "#55B97C", border: `7px solid ${INK}`, borderRadius: 20, padding: "10px 30px", boxShadow: `0 9px 0 ${INK}` }}>58,000円</div>
        <div style={{ ...K, fontSize: 60, color: INK }}>税金から控除</div>
      </div>
    </div> : null}
    <Batsu t={t} at={61.32} x={540} y={Y7 + 560} s={170} />
    <Pop t={t} at={61.8} x={540} y={Y7 + 720}><Out fs={76} c="#FF5A44">控除されない</Out></Pop>
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${sh}px)` }}>
      <Obj t={t} at={58.65} x={300} y={Y7 + 1050} fl={2}><FrPic n={t >= 62.1 ? "fr_man_forget" : "fr_onestop_form"} h={t >= 62.1 ? 400 : 340} fb={<div style={{ position: "relative", transform: `rotate(${t >= 62.1 ? -8 : 0}deg)` }}><FormPaper s={1.05} />{t >= 62.1 ? <svg width={60} height={80} viewBox="0 0 60 80" style={{ position: "absolute", right: -40, top: -30 }}><path d="M 30 4 Q 56 44 52 56 A 22 22 0 0 1 8 56 Q 4 44 30 4 Z" fill="#9CCBE0" stroke={INK} strokeWidth={6} /></svg> : null}</div>} /></Obj>
      <Pop t={t} at={58.9} x={745} y={Y7 + 930}><div style={{ ...K, fontSize: 46, color: INK, background: "#fff", border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 22px", boxShadow: `0 6px 0 ${INK}` }}>寄附のあとに申請</div></Pop>
      <HankoAt t={t} at={62.86} x={745} y={Y7 + 1080} rot={-8} burst={false}><Stamp fs={84}>忘れやすい</Stamp></HankoAt>
    </div>
  </>;
};
// ── 会社員／個人事業主（64.0〜72.2）：枝分かれ ──
const Branch: React.FC<{ t: number }> = ({ t }) => {
  const leftDim = ez(t, 68.4, 68.8, 0, 1), rightDim = 0;
  const dimSt = (d: number): React.CSSProperties => ({ position: "absolute", inset: 0, filter: d > 0 ? `grayscale(${d * 0.85})` : undefined, opacity: 1 - d * 0.55 });
  return <>
    <div style={dimSt(leftDim)}>
      <Node t={t} at={64.14} x={540} y={Y8 + 330} fs={56} txt="確定申告が必要ない会社員">確定申告が<span style={{ color: RED }}>必要ない</span>会社員</Node>
      <Pop t={t} at={64.9} x={540} y={Y8 + 455}><div style={{ ...K, fontSize: 40, color: SUB }}>年末調整で終わる人</div></Pop>
      <Line t={t} at={65.9} d={`M 540 ${Y8 + 500} V ${Y8 + 560}`} c={GRN} w={12} head={[540, Y8 + 568, 0]} />
      <div style={{ position: "absolute", left: 540, top: Y8 + 650, transform: `translate(-50%,-50%) scale(${1 + 0.07 * Math.max(0, 1 - Math.abs(t - 66.9) / 0.2)})` }}>
        <Node t={t} at={65.98} x={0} y={0} bg={GRN} c="#fff" fs={76} txt="ワンストップ特例">ワンストップ特例</Node>
        {(() => { const b = nodeBox(0, 0, 76, "ワンストップ特例"); return <Sweep t={t} at={66.85} {...b} />; })()}
      </div>
      <DashBox t={t} at={66.5} out={68.3} x={170} y={Y8 + 575} w={740} h={150} />
      <Obj t={t} at={67.44} x={350} y={Y8 + 960}><FrPic n="fr_onestop_form" h={400} fb={<FormPaper s={1.1} />} /></Obj>
      <Pop t={t} at={67.7} x={720} y={Y8 + 930}><div style={{ ...K, fontSize: 46, color: INK, background: "#fff", border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 22px", boxShadow: `0 6px 0 ${INK}` }}>申請するだけ</div></Pop>
    </div>
    <div style={dimSt(rightDim)}>
      <Node t={t} at={68.5} x={1620} y={Y8 + 330} fs={60} txt="個人事業主">個人事業主</Node>
      <Pop t={t} at={68.95} x={1620} y={Y8 + 455}><div style={{ ...K, fontSize: 40, color: SUB }}>毎年 確定申告する人</div></Pop>
      <Line t={t} at={69.6} d={`M 1620 ${Y8 + 500} V ${Y8 + 560}`} c="#E8A21A" w={12} head={[1620, Y8 + 568, 0]} />
      <Node t={t} at={69.68} x={1620} y={Y8 + 650} bg="#E8A21A" c="#fff" fs={66} txt="確定申告で一緒に">確定申告で一緒に</Node>
      <Obj t={t} at={70.3} x={1450} y={Y8 + 960}><FrPic n="fr_freelance_pc" h={380} fb={<Laptop s={1.35} />} /></Obj>
      <HankoAt t={t} at={71.62} x={1830} y={Y8 + 950} rot={-8}><div style={{ width: 210, height: 210, borderRadius: "50%", background: GRN, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 100, color: "#fff", boxShadow: "0 12px 0 rgba(46,44,38,0.85)" }}>OK</div></HankoAt>
    </div>
  </>;
};

// ══ しくみ v5（19.0〜27.95）：あなた → 応援したい自治体（寄附）→ 返礼品／住んでいる地域 → 税金の控除 の3者の流れ ══
//  たいちさんが送った「ふるさと納税のしくみ図」の並び（3者と矢印）だけを使い、絵はたいちのノートで描き直す
const Houses: React.FC = () => <svg width={300} height={170} viewBox="0 0 300 170" style={{ display: "block", overflow: "visible" }}>
  {[[10, 60, "#F3CF6E"], [105, 30, "#9CCBE0"], [200, 70, "#EE8B78"]].map(([x, y, c], i) => <g key={i} transform={`translate(${x},${y})`}>
    <polygon points="0,50 45,8 90,50" fill={c as string} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={10} y={50} width={70} height={90 - (y as number) + 30} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={34} y={80} width={22} height={60 - (y as number) + 30} fill={INK} opacity={0.75} /></g>)}
</svg>;
// モノが矢印の上を1回だけ流れる（ループしない）
const Flow: React.FC<{ t: number; at: number; d: P[]; c: string; n?: number; every?: number; dur?: number; k?: "coin" | "gift" }> = ({ t, at, d, c, n = 3, every = 0.16, dur = 0.8, k = "coin" }) => {
  if (t < at) return null; const L = plen(d);
  return <>{Array.from({ length: n }, (_, i) => { const a = at + i * every, q = (t - a) / dur; if (q < 0 || q > 1) return null; const p = pAt(d, L * Easing.inOut(Easing.quad)(q));
    return <div key={i} style={{ position: "absolute", left: p[0], top: p[1], transform: "translate(-50%,-50%)", opacity: Math.min(1, (1 - q) * 6) }}>{k === "coin" ? <div style={{ width: 46, height: 46, borderRadius: "50%", background: c, border: `5px solid ${c === GOLD ? "#8A5E0B" : INK}`, boxSizing: "border-box" }} /> : <GiftBox s={0.42} />}</div>; })}</>;
};
// ふわっと出る（ハンコほど強くない）。0.35秒
const Soft: React.FC<{ t: number; at: number; x: number; y: number; children: React.ReactNode }> = ({ t, at, x, y, children }) => {
  if (t < at) return null; const q = Easing.out(Easing.cubic)(lin01(t, at, at + 0.35));
  return <div style={{ position: "absolute", left: x, top: y + (1 - q) * 30, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * q})`, opacity: q }}>{children}</div>;
};
const ArrowHead: React.FC<{ t: number; at: number; pts: string; c: string }> = ({ t, at, pts, c }) => t < at ? null :
  <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: lin01(t, at, at + 0.1) }}><polygon points={pts} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>;
// まっすぐな矢印（0.7秒で引く）＋先の三角
const Arr: React.FC<{ t: number; at: number; a: P; b: P; c: string }> = ({ t, at, a, b, c }) => {
  if (t < at) return null; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const tip: P = [b[0] + ux * 30, b[1] + uy * 30], l: P = [b[0] - uy * 26, b[1] + ux * 26], r: P = [b[0] + uy * 26, b[1] - ux * 26];
  return <><PenPath t={t} at={at} dur={0.7} pts={[a, b]} w={16} c={c} under={INK} uw={28} />
    <ArrowHead t={t} at={at + 0.7} pts={`${tip[0]},${tip[1]} ${l[0]},${l[1]} ${r[0]},${r[1]}`} c={c} /></>;
};
const Tag: React.FC<{ bg: string; c?: string; fs?: number; children: React.ReactNode }> = ({ bg, c = "#fff", fs = 46, children }) =>
  <div style={{ ...K, fontSize: fs, color: c, background: bg, border: `6px solid ${INK}`, borderRadius: 16, padding: "2px 20px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${INK}`, ...TAB }}>{children}</div>;
// ══ しくみ（19.0〜27.95）：送ってもらった2枚目の図の形。3者＋番号つきの箱①②③＋矢印。正しさ最優先 ══
const StepBox: React.FC<{ t: number; at: number; x: number; y: number; n: number; c: string; children: React.ReactNode }> = ({ t, at, x, y, n, c, children }) =>
  <Soft t={t} at={at} x={x} y={y}><div style={{ position: "relative", background: "#fff", border: `6px solid ${c}`, borderRadius: 14, padding: "26px 26px 10px", ...K, fontSize: 40, color: INK, textAlign: "center", lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: `0 6px 0 ${c === GRN ? "#1F6E40" : c === "#F2B61F" ? "#A47A0E" : INK}` }}>
    <div style={{ position: "absolute", left: "50%", top: -30, marginLeft: -28, width: 56, height: 56, borderRadius: "50%", background: c, color: c === "#F2B61F" ? INK : "#fff", fontSize: 36, lineHeight: "56px", textAlign: "center", border: "4px solid #fff", boxSizing: "content-box", transform: "translateX(-4px)" }}>{n}</div>{children}</div></Soft>;
const Blob: React.FC<{ t: number; at: number; x: number; y: number; r?: number }> = ({ t, at, x, y, r = 170 }) => t < at ? null :
  <div style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 1.8, marginLeft: -r, marginTop: -r * 0.9, borderRadius: "46% 54% 50% 50% / 55% 45% 55% 45%", background: "rgba(85,185,124,0.16)", transform: `scale(${Easing.out(Easing.cubic)(lin01(t, at, at + 0.35))})` }} />;
const Shikumi3: React.FC<{ t: number }> = ({ t }) => {
  const H = 19.04, fly = Easing.inOut(Easing.cubic)(lin01(t, 19.95, 20.35)), hs = hanko(t, H);
  const hy = interpolate(fly, [0, 1], [640, 310]), hsc = interpolate(fly, [0, 1], [1, 0.5]);
  const A1: P[] = [[215, 610], [215, 470], [855, 470], [855, 590]];
  const A2: P[] = [[690, 800], [390, 800]];
  const A3: P[] = [[690, 1070], [110, 1070], [110, 930]];
  const gq = lin01(t, 23.6, 24.3);
  return <>
    {t >= H ? <div style={{ position: "absolute", left: 540, top: hy, transform: `translate(-50%,-50%) rotate(${hs.r * (1 - fly)}deg) scale(${hs.s * hs.sx * hsc}, ${hs.s * hs.sy * hsc})` }}>
      <div style={{ background: GRN, border: `8px solid ${INK}`, borderRadius: 26, padding: "4px 36px", boxShadow: `0 10px 0 ${INK}`, ...K, fontSize: 104, color: "#fff", whiteSpace: "nowrap" }}>ふるさと納税{fly >= 1 ? <span style={{ color: YEL, opacity: lin01(t, 20.35, 20.6) }}>のしくみ</span> : null}</div></div> : null}
    <PenBurst t={t} at={H + 2 / 30} x={540} y={640} r={330} />
    {/* あなた */}
    <Blob t={t} at={20.15} x={215} y={830} r={175} />
    <Soft t={t} at={20.2} x={215} y={810}><Pic n={t >= 27.42 ? "taichi_full_circle_ok" : t >= 23.9 && t < 24.6 ? "taichi_full_open_arms" : "taichi_full_present"} h={300} /></Soft>
    <Soft t={t} at={20.3} x={215} y={985}><Tag bg={RED} fs={40}>あなた</Tag></Soft>
    {/* 寄附する自治体 */}
    <Blob t={t} at={20.45} x={855} y={790} r={170} />
    <Soft t={t} at={20.5} x={855} y={760}><FrPic n="fr_town_hall" h={170} fb={<TownHall s={0.9} />} /></Soft>
    <Soft t={t} at={20.6} x={855} y={900}><div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", lineHeight: 1.2 }}>寄附する<br />自治体</div></Soft>
    {/* ① ふるさと納税をする */}
    {t >= 20.9 ? <PenPath t={t} at={20.9} dur={0.8} pts={elbow(A1, 24)} w={14} c={GRN} /> : null}
    <ArrowHead t={t} at={21.7} pts="855,622 831,590 879,590" c={GRN} />
    <StepBox t={t} at={21.0} x={540} y={470} n={1} c={GRN}>ふるさと納税をする</StepBox>
    <Soft t={t} at={21.35} x={540} y={565}><div style={{ ...K, fontSize: 38, color: INK, whiteSpace: "nowrap", ...TAB }}><span style={{ fontSize: 60, color: RED }}>60,000</span><span style={{ color: RED }}>円</span> 寄附</div></Soft>
    {/* 実質自己負担 2,000円 */}
    <Soft t={t} at={22.18} x={215} y={600}><div style={{ position: "relative", background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, padding: "4px 18px", ...K, fontSize: 30, color: INK, textAlign: "center", lineHeight: 1.2, whiteSpace: "nowrap", ...TAB }}>実質自己負担<br /><span style={{ fontSize: 46, color: RED }}>2,000円</span>
      <div style={{ position: "absolute", left: "50%", bottom: -22, marginLeft: -14, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `20px solid ${INK}` }} /></div></Soft>
    {/* ② 返礼品の受け取り */}
    {t >= 23.06 ? <PenPath t={t} at={23.06} dur={0.6} pts={A2} w={14} c={INK} /> : null}
    <ArrowHead t={t} at={23.66} pts="360,800 392,776 392,824" c={INK} />
    <StepBox t={t} at={23.1} x={540} y={800} n={2} c={INK}>返礼品の<br />受け取り</StepBox>
    {gq > 0 && gq < 1 ? <div style={{ position: "absolute", left: interpolate(Easing.inOut(Easing.quad)(gq), [0, 1], [760, 330]), top: 700 - Math.sin(gq * Math.PI) * 20, transform: "translate(-50%,-50%)" }}><FrPic n="fr_gift_box" h={100} fb={<GiftBox s={0.5} />} /></div> : null}
    {/* 住んでいる自治体 */}
    <Blob t={t} at={24.55} x={855} y={1075} r={165} />
    <Soft t={t} at={24.6} x={855} y={995}><div style={{ transform: "scale(0.8)" }}><Houses /></div></Soft>
    <Soft t={t} at={24.7} x={855} y={1150}><div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", lineHeight: 1.2 }}>住んでいる<br />自治体</div></Soft>
    {/* ③ 税金の控除・還付 */}
    {t >= 26.1 ? <PenPath t={t} at={26.1} dur={0.8} pts={elbow(A3, 24)} w={16} c="#F2B61F" under={INK} uw={24} /> : null}
    <ArrowHead t={t} at={26.9} pts="110,894 82,930 138,930" c="#F2B61F" />
    <StepBox t={t} at={26.15} x={470} y={1070} n={3} c="#F2B61F">税金の<br />控除・還付</StepBox>
    <Soft t={t} at={26.6} x={470} y={1185}><div style={{ ...K, fontSize: 32, color: INK, whiteSpace: "nowrap", textAlign: "center", ...TAB }}>翌年の住民税や所得税から <span style={{ fontSize: 50, color: RED }}>58,000</span><span style={{ color: RED }}>円</span> 減額</div></Soft>
  </>;
};

// ふわっと出る（ハンコの代わり。回転だけ残す）
const SoftR: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; burst?: boolean; children: React.ReactNode }> = ({ t, at, x, y, rot = 0, children }) => {
  if (t < at) return null; const q = Easing.out(Easing.cubic)(lin01(t, at, at + 0.35));
  return <div style={{ position: "absolute", left: x, top: y + (1 - q) * 24, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.88 + 0.12 * q})`, opacity: q }}>{children}</div>;
};
const SoftZ: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  if (t < at) return null; const q = Easing.out(Easing.cubic)(lin01(t, at, at + 0.35));
  return <div style={{ display: "inline-block", transform: `scale(${0.85 + 0.15 * q})`, opacity: q }}>{children}</div>;
};
// ══════════ v4 図解（27.9〜72.2）：場面を上へ抜いてつなぐ・たいちが横で説明する・0.5秒ごとに大きく動く ══════════
const SC: React.FC<{ t: number; a: number; b: number; dir?: "up" | "left"; children: React.ReactNode }> = ({ t, a, b, dir = "up", children }) => {
  if (t < a || t > b + 0.3) return null;
  const ein = Easing.out(Easing.cubic)(lin01(t, a + 0.2, a + 0.6)), eout = Easing.in(Easing.cubic)(lin01(t, b, b + 0.2));
  const d = 500 * (1 - ein) - 500 * eout, bl = 0;
  return <div style={{ position: "absolute", inset: 0, transform: dir === "up" ? `translateY(${d}px)` : `translateX(${d * 0.75}px)`, opacity: Math.min(ein, 1 - eout) }}>{children}</div>;
};
const TAI_OFF = true; // 1/1 たいちさん「おれずっと話すのやめよう じゃまやわ」→ 図解の中の説明役たいちは出さない
// たいち（解説役）：言葉に合わせてポーズを変える。"talk" は口パク。切り替わるたびにぴょんと跳ねる
const Tai: React.FC<{ t: number; a: number; x: number; y: number; h?: number; ps: [number, string][] }> = ({ t, a, x, y, h = 380, ps }) => {
  if (TAI_OFF || t < a) return null;
  let k = 0; ps.forEach(([at], j) => { if (t >= at) k = j; });
  const [sw, pose0] = ps[k];
  const f = Math.round(t * 30), lv = f < FR_MOUTH.length ? FR_MOUTH.charCodeAt(f) - 48 : 0;
  const pose = pose0 === "talk" ? (lv >= 2 ? "talk_open" : lv === 1 ? "talk_mid" : "talk_closed") : pose0;
  const q = Math.min(1, (t - sw) / 0.22), hop = pose0 === "talk" && k > 0 && ps[k - 1][1] === "talk" ? 0 : Math.sin(q * Math.PI) * 8;
  const sq = pose0 === "talk" ? 0 : squash(t, sw + 0.22, 0.1), e = over(t, a, 0.3);
  return <div style={{ position: "absolute", left: x, top: y - hop + (1 - Math.min(1, e)) * 300, transform: `translate(-50%,-100%) rotate(${Math.sin(t * 2.3) * 0.8}deg) scale(${(1 + sq)}, ${(1 - sq)})`, transformOrigin: "50% 100%", opacity: Math.min(1, e * 3) }}>
    <div style={{ position: "absolute", left: "50%", bottom: -10, width: h * 0.5, height: 26, marginLeft: -h * 0.25, borderRadius: "50%", background: "rgba(0,0,0,0.13)" }} />
    <Pic n={`taichi_full_${pose}`} h={h} style={{ position: "relative" }} /></div>;
};
// 章の番号：真ん中に大きく押す → 0.45秒後に4コマで左上へ飛んで付箋になる → 題名がせり上がる
const Chap: React.FC<{ t: number; at: number; n: string; title: string; tAt: number }> = ({ t, at, n, title, tAt }) => {
  if (t < at) return null; const h = hanko(t, at), fl = Easing.inOut(Easing.cubic)(lin01(t, at + 0.5, at + 0.9));
  const x = interpolate(fl, [0, 1], [540, 150]), y = interpolate(fl, [0, 1], [760, 340]), s = interpolate(fl, [0, 0.33, 0.66, 1], [1, 0.7, 0.45, 0.36]);
  return <>
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${h.r * (1 - fl) - 4 * fl}deg) scale(${h.s * h.sx * s}, ${h.s * h.sy * s})` }}>
      <div style={{ width: 330, height: 330, background: YEL, border: `14px solid ${INK}`, borderRadius: 40, boxShadow: `0 18px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 250, color: INK, lineHeight: 1 }}>{n}</div></div>
    
    {t >= tAt ? <div style={{ position: "absolute", left: 240, top: 340, transform: "translateY(-50%)", ...K, fontSize: 66, color: INK, whiteSpace: "nowrap" }}>
      <span style={{ background: `linear-gradient(90deg, rgba(255,224,70,0.85) ${eo((t - tAt - 0.15) / 0.2) * 100}%, transparent 0)`, backgroundSize: "100% 42%", backgroundRepeat: "no-repeat", backgroundPosition: "0 90%" }}><Rise t={t} at={tAt} s={title} step={0.04} /></span></div> : null}
  </>;
};
const Card: React.FC<{ children: React.ReactNode; w?: number; pad?: string; bg?: string }> = ({ children, w, pad = "10px 28px", bg = "#fff" }) =>
  <div style={{ width: w, background: bg, border: `6px solid ${INK}`, borderRadius: 22, boxShadow: `0 8px 0 ${INK}`, padding: pad, ...K, color: INK, whiteSpace: "nowrap", textAlign: "center" }}>{children}</div>;
const swy = (t: number, i: number, a = 1.5) => `rotate(${Math.sin(t * 1.6 + i) * a * 0.4}deg) translateY(${Math.sin(t * 1.4 + i * 1.7) * 2}px)`;
const Drop: React.FC<{ t: number; at: number; x: number; y: number; d?: number; k?: number; children: React.ReactNode }> = ({ t, at, x, y, d = 0.18, k = 0.6, children }) => {
  if (t < at) return null; const q = Easing.out(Easing.cubic)(lin01(t, at, at + 0.4)); const yy = -60 * (1 - q); const sq = 0; void d; void k;
  return <div style={{ position: "absolute", left: x, top: y + yy, transform: `translate(-50%,-100%) scale(${1 + sq * 0.2}, ${1 - sq * 0.22})`, transformOrigin: "50% 100%", opacity: q }}>{children}</div>;
};
const BigCoin: React.FC<{ s?: number; txt: string }> = ({ s = 250, txt }) => <div style={{ width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, #D99A16)`, border: `${s * 0.04}px solid #8A5E0B`, boxShadow: "0 12px 0 rgba(120,80,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.21, color: "#6B4708", whiteSpace: "nowrap", ...TAB }}>{txt}</div>;

// ── ① 例え（27.9〜40.5）──
const REI_ITEMS = [
  { k: "tp", n: "fr_toilet_paper", a: "トイレットペーパー", b: "96ロール", at: 34.24, big: 35.16 },
  { k: "salmon", n: "fr_salmon", a: "鮭", b: "2kg", at: 36.26, big: 36.48 },
  { k: "tan", n: "fr_gyutan", a: "牛タン", b: "1kg", at: 36.84, big: 37.36 },
  { k: "hotate", n: "fr_hotate", a: "ホタテ", b: "1kg", at: 37.92, big: 38.3 },
];
const Rei4: React.FC<{ t: number }> = ({ t }) => {
  const P = 34.1, pq = Easing.in(Easing.cubic)(lin01(t, P, P + 0.3));
  const FX = 300, FY = 430, FW = 680, FH = 700;
  const inN = REI_ITEMS.filter((it) => t >= it.at + 0.18).length, lvl = inN / 4 * 0.9;
  const sk = { x: 0, y: 0 };
  return <>
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-400 * pq}px)`, opacity: 1 - pq }}>
      <SoftR t={t} at={27.98} x={200} y={340} rot={-6} burst={false}><Pill bg={YEL} c={INK} fs={48}>例えば</Pill></SoftR>
      {t >= 28.38 ? <div style={{ position: "absolute", left: 560, top: 500, transform: "translate(-50%,-50%)", display: "flex", alignItems: "baseline", ...K, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 70, color: INK, transform: `scale(${over(t, 28.38, 0.3)})`, display: "inline-block" }}>年収</span>
        <span style={{ fontSize: 150, color: RED, ...TAB }}><Rise t={t} at={28.94} s="600" step={0.07} /></span>
        {t >= 29.14 ? <span style={{ fontSize: 76, color: RED, transform: `scale(${over(t, 29.14, 0.3)})`, display: "inline-block" }}>万円</span> : null}</div> : null}
      <SoftR t={t} at={29.9} x={560} y={640} burst={false}><Card pad="4px 26px"><span style={{ fontSize: 50 }}>の会社員</span></Card></SoftR>
      {[["独身・共働き", "7.7万円"], ["夫婦", "6.9万円"], ["夫婦＋高校生", "6.0万円"]].map(([s, v], i) => { const at = 30.94 + i * 0.1; if (t < at) return null; const fl = flip(t, 32.2 + i * 0.12);
        return <div key={s} style={{ position: "absolute", left: 250 + i * 290, top: 840, width: 270, height: 180, transform: `translate(-50%,-50%) scale(${over(t, at, 0.3)}) scaleX(${fl.sx}) ${swy(t, i, 1)}`, background: fl.back ? "#EAF5E1" : "#fff", border: `6px solid ${INK}`, borderRadius: 22, boxShadow: `0 8px 0 ${INK}`, boxSizing: "border-box", textAlign: "center", overflow: "hidden" }}>
          <div style={{ ...K, fontSize: s.length > 4 ? 34 : 42, color: INK, marginTop: 20, whiteSpace: "nowrap" }}>{s}</div>
          <div style={{ ...K, fontSize: 60, color: fl.back ? GRN : "#C9C2B2", lineHeight: 1.25, ...TAB }}>{fl.back ? v : "？"}</div>
          <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${fl.shade})` }} /></div>; })}
      <div style={{ position: "absolute", left: 620, top: 1100, transform: "translate(-50%,-50%)", display: "flex", alignItems: "baseline", gap: 6, whiteSpace: "nowrap" }}>
        {t >= 32.2 ? <div style={{ transform: `scale(${over(t, 32.2, 0.3)})` }}><BigNum c={INK} fs={66}>上限</BigNum></div> : null}
        <SoftZ t={t} at={32.7}><BigNum fs={110}>6万</BigNum></SoftZ>
        <SoftZ t={t} at={33.44}><BigNum fs={110}>〜7万円</BigNum></SoftZ>
        {t >= 33.98 ? <div style={{ transform: `scale(${over(t, 33.98, 0.3)})` }}><BigNum c={INK} fs={46}>くらい</BigNum></div> : null}</div>
    </div> : null}
    {/* 上限の枠（ズームアウトで下から）→ 返礼品が落ちて満ちていく */}
    {t >= P ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${400 * (1 - Easing.out(Easing.cubic)(lin01(t, P, P + 0.4)))}px)`, opacity: lin01(t, P, P + 0.3) }}>
      <div style={{ position: "absolute", left: FX, top: FY, width: FW, height: FH, borderRadius: 40, border: `9px solid ${INK}`, background: "rgba(255,255,255,0.7)", overflow: "hidden", boxShadow: `0 12px 0 ${INK}` }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${interpolate(lvl, [0, 1], [0, 100])}%`, background: "linear-gradient(180deg, rgba(85,185,124,0.45), rgba(85,185,124,0.22))" }} /></div>
      <div style={{ position: "absolute", left: FX - 20, top: FY + 60, width: FW + 40, borderTop: `9px dashed ${RED}` }} />
      <SoftR t={t} at={P + 0.12} x={FX + FW / 2} y={FY - 6} burst={false}><div style={{ ...K, fontSize: 40, color: "#fff", background: RED, border: `5px solid ${INK}`, borderRadius: 14, padding: "2px 20px" }}>上限 約6〜7万円</div></SoftR>
      {REI_ITEMS.map((it, i) => { const cx = FX + 175 + (i % 2) * 330, cy = FY + 330 + Math.floor(i / 2) * 320; const pb = 1 + 0.18 * Math.max(0, 1 - Math.abs(t - it.big - 0.08) / 0.14);
        const hopI = t >= 38.74 ? Math.max(0, Math.sin(lin01(t, 38.74 + i * 0.06, 38.74 + i * 0.06 + 0.2) * Math.PI)) * 30 : 0;
        return <Drop key={i} t={t} at={it.at} x={cx} y={cy - hopI}><div style={{ position: "relative", background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, boxShadow: `0 8px 0 ${INK}`, width: 310, height: 290, boxSizing: "border-box", overflow: "hidden", transform: swy(t, i, 1) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 190, display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile(`gen/${it.n}.png`)} style={{ maxWidth: 270, maxHeight: 190, objectFit: "contain" }} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", whiteSpace: "nowrap" }}><span style={{ ...K, fontSize: it.a.length > 5 ? 26 : 36, color: INK }}>{it.a.length > 5 ? "トイレットペーパー" : it.a} </span><span style={{ ...K, fontSize: 48, color: RED, display: "inline-block", transform: `scale(${pb})` }}>{it.b}</span></div>
        </div></Drop>; })}
      {t >= 39.06 ? <div style={{ position: "absolute", left: FX + FW / 2, top: FY + FH / 2 + 20, transform: `translate(-50%,-50%) rotate(${hanko(t, 39.06).r}deg) scale(${hanko(t, 39.06).s})` }}>
        <div style={{ position: "relative", background: "rgba(255,255,255,0.96)", border: `12px solid ${RED}`, borderRadius: 30, padding: "10px 36px", textAlign: "center", overflow: "hidden", boxShadow: "0 14px 0 rgba(150,30,20,0.35)" }}>
          <div style={{ ...K, fontSize: 44, color: RED }}>全部で 自己負担</div><div style={{ ...K, fontSize: 120, color: RED, lineHeight: 1, whiteSpace: "nowrap", ...TAB }}>2,000円</div>
          <Sweep t={t} at={39.5} x={0} y={0} w={480} h={230} r={0} /></div></div> : null}
      
    </div> : null}
    <Tai t={t} a={28.0} x={160} y={1255} h={380} ps={[[28.0, "one_finger"], [28.5, "talk"], [30.52, "think_chin"], [32.2, "present"], [32.9, "talk"], [34.24, "open_arms"], [35.2, "talk"], [36.26, "point_right"], [36.9, "talk"], [38.74, "talk"], [39.06, "jump"], [39.6, "circle_ok"]]} />
  </>;
};
// ── ② 食費・日用品のお金が浮く（40.5〜43.1）──
const Uku4: React.FC<{ t: number }> = ({ t }) => <>
  {t >= 40.55 ? <div style={{ position: "absolute", left: 560, top: 1090 + (1 - over(t, 40.55, 0.3)) * 500, transform: `translate(-50%,-100%) ${swy(t, 2, 1)}`, transformOrigin: "50% 100%" }}><FrPic n="fr_wallet_saved" h={600} fb={<Wallet s={1.6} />} /></div> : null}
  {([["食費", 41.12, 230, "¥"], ["日用品", 41.62, 880, "¥"]] as const).map(([s, at, x], i) => t < at ? null : <React.Fragment key={s}>
    <SoftR t={t} at={at} x={x} y={520} rot={i ? 6 : -6} burst={false}><Pill bg={YEL} c={INK} fs={58}>{s}</Pill></SoftR>
    {/* 払わずにすんだ分：コインが財布へ戻る（金額は出さない） */}
    {[0, 1, 2].map((j) => { const q = lin01(t, at + 0.15 + j * 0.07, at + 0.45 + j * 0.07); if (q <= 0 || q >= 1) return null;
      return <div key={j} style={{ position: "absolute", left: interpolate(q, [0, 1], [x, 560]), top: 600 - Math.sin(q * Math.PI) * 160 + q * 250, transform: "translate(-50%,-50%)" }}><Coin s={70} spin={t * 9 + j} /></div>; })}
  </React.Fragment>)}
  {t >= 42.3 ? Array.from({ length: 6 }, (_, i) => { const at = 42.3 + i * 0.1, q = t - at; if (q < 0) return null; const x = 560 + (rnd(i) - 0.5) * 520, y = 800 - q * 300;
    return <div key={i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: 1 - lin01(q, 0.6, 1.0) }}><Coin s={70 + (i % 3) * 12} spin={t * 7 + i} /></div>; }) : null}
  {t >= 42.52 ? <div style={{ position: "absolute", left: 540, top: 1190, transform: "translate(-50%,-50%)" }}><Rise t={t} at={42.52} s="お金が浮く" step={0.06}>{(ch) => <BigNum c={GRN} fs={130}>{ch}</BigNum>}</Rise></div> : null}
</>;
// ── ③ ネットで買い物と同じ → やることは3つ（43.1〜47.2）──
const Iri4: React.FC<{ t: number }> = ({ t }) => {
  const P = 45.8, pq = Easing.in(Easing.cubic)(lin01(t, P, P + 0.3));
  return <>
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-400 * pq}px)`, opacity: 1 - pq }}>
      {t >= 43.4 ? <div style={{ position: "absolute", left: 280, top: 780, transform: `translate(-50%,-50%) scale(${over(t, 43.4, 0.3)}) ${swy(t, 1, 1.5)}` }}><FrPic n="fr_phone_cart" h={520} fb={<Phone w={290} h={500}><MiniShop /></Phone>} /></div> : null}
      <SoftR t={t} at={43.78} x={280} y={1110} burst={false}><Card><span style={{ fontSize: 46 }}>ネットで買い物</span></Card></SoftR>
      {t >= 44.6 ? <div style={{ position: "absolute", left: 800, top: 780, transform: `translate(-50%,-50%) scale(${over(t, 44.6, 0.3)}) ${swy(t, 4, 1.5)}` }}><Phone w={290} h={500}><MiniShop gift /></Phone></div> : null}
      <SoftR t={t} at={44.7} x={800} y={1110} burst={false}><Card bg="#EAF5E1"><span style={{ fontSize: 46, color: GRN }}>ふるさと納税</span></Card></SoftR>
      {t >= 45.38 ? <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%,-50%) scale(${over(t, 45.38, 0.3)}) rotate(${kf(t, [45.38, 45.5, 45.62, 45.72], [-40, 12, -4, 0])}deg)`, ...K, fontSize: 170, color: RED, WebkitTextStroke: "18px #fff", paintOrder: "stroke fill", lineHeight: 1 }}>≒</div> : null}
      
    </div> : null}
    {t >= P ? <div style={{ position: "absolute", inset: 0 }}>
      <SoftR t={t} at={P} x={600} y={520} burst={false}><BigNum c={INK} fs={80}>やることは</BigNum></SoftR>
      <div style={{ position: "absolute", left: 600, top: 760, transform: "translate(-50%,-50%)" }}><SoftZ t={t} at={46.48}><BigNum fs={230}>3つ</BigNum></SoftZ></div>
      {[0, 1, 2].map((i) => <SoftR key={i} t={t} at={46.66 + i * 0.1} x={420 + i * 200} y={1060} rot={(i - 1) * 6} burst={i === 2}><div style={{ width: 150, height: 150, background: YEL, border: `8px solid ${INK}`, borderRadius: 24, boxShadow: `0 9px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 100, color: INK }}>{i + 1}</div></SoftR>)}
      <Tai t={t} a={P} x={170} y={1255} h={380} ps={[[P, "talk"], [46.48, "three_fingers"]]} />
    </div> : null}
  </>;
};
// ── ④ 1つ目 上限額を調べる（47.2〜53.2）──
const St1: React.FC<{ t: number }> = ({ t }) => {
  const IH = 700, IW = IH * 1000 / 997, IL = 640 - IW / 2, IT = 470;
  const fx = IL + IW * 0.31, f1 = IT + IH * 254 / 997, f2 = IT + IH * 436 / 997;
  const ph = over(t, 49.16, 0.35);
  const tx = (y: number, val: string, at: number) => t < at - 0.5 ? null : <div style={{ position: "absolute", left: fx, top: y, transform: "translateY(-50%)", ...K, fontSize: 48, color: INK, whiteSpace: "nowrap", opacity: lin01(t, at - 0.5, at - 0.3) }}>{t >= at ? typed(t, at, val) : ""}{t >= at - 0.3 && t < at + 0.8 && Math.floor(t * 4) % 2 === 0 ? "｜" : ""}</div>;
  const RS = 52.2, rdone = RS + 0.15 + 5 * 0.13, res = over(t, RS, 0.3);
  return <>
    <Chap t={t} at={47.24} n="1" title="上限額を調べる" tAt={47.9} />
    {ph > 0 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - Math.min(1, ph)) * 500}px)` }}>
      <Img src={staticFile("gen/fr_phone_input.png")} style={{ position: "absolute", left: IL, top: IT, height: IH, width: IW, transform: swy(t, 2, 0.6) }} />
      {tx(f1, "600万円", 50.56)}{tx(f2, "夫婦", 51.22)}
    </div> : null}
    {res > 0 ? <div style={{ position: "absolute", left: 620, top: IT + IH * 0.45, transform: `translate(-50%,-50%) scale(${res}) rotate(-3deg)`, background: "#fff", border: `9px solid ${INK}`, borderRadius: 32, padding: "20px 46px", boxShadow: `0 14px 0 ${INK}`, textAlign: "center", overflow: "hidden" }}>
      <div style={{ ...K, fontSize: 44, color: SUB }}>{t < rdone ? "けいさん中…" : "上限額の目安"}</div>
      <div style={{ ...K, fontSize: 116, color: RED, lineHeight: 1.05 }}><Scramble t={t} at={RS + 0.15} s="69,000" step={0.13} fs={116} c={RED} /><span style={{ fontSize: 62, color: t >= rdone ? RED : INK }}>円</span></div>
      <Sweep t={t} at={rdone + 0.05} x={0} y={0} w={560} h={260} r={0} /></div> : null}
    <Tai t={t} a={47.5} x={160} y={1255} h={370} ps={[[47.5, "point_upright"], [48.2, "talk"], [50.56, "point_right"], [51.3, "talk"], [52.2, "think_chin"], [52.98, "circle_ok"]]} />
  </>;
};
// ── ⑤ 2つ目 返礼品を選んで寄附（53.2〜58.2）──
const St2: React.FC<{ t: number }> = ({ t }) => {
  const pk = over(t, 54.2, 0.35), PW = 400, PH = 720;
  return <>
    <Chap t={t} at={53.16} n="2" title="返礼品を選んで寄附" tAt={54.0} />
    {pk > 0 ? <div style={{ position: "absolute", left: 600, top: 440, transform: `translateX(-50%) scale(${pk})`, transformOrigin: "50% 0%" }}>
      <Phone w={PW} h={PH}>
        <Sequence from={F(54.2)} layout="none"><OffthreadVideo src={staticFile("private/furu/site_scroll.mp4")} muted style={{ width: "100%", display: "block" }} /></Sequence>
        {t >= 56.75 ? <div style={{ position: "absolute", left: 36, top: 240, width: 150, height: 150, borderRadius: 16, border: `8px solid ${GOLD}`, boxSizing: "border-box", transform: `scale(${over(t, 56.75, 0.25)})` }} /> : null}
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, height: 76, borderRadius: 18, background: RED, border: `5px solid ${INK}`, ...K, fontSize: 38, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - eo((t - 56.9) / 0.2)) * 140}px) scale(${t >= 57.5 && t < 57.62 ? 0.92 : 1})` }}>寄附する（支払い）</div>
      </Phone></div> : null}
    <Finger t={t} at={56.75} x={700} y={760} />
    <Finger t={t} at={57.5} x={620} y={1100} />
    <Drop t={t} at={57.7} x={880} y={760} d={0.2}><FrPic n="fr_gift_box" h={230} fb={<GiftBox s={0.9} />} /></Drop>
    <SoftR t={t} at={57.96} x={880} y={520} rot={6}><Stamp c={GRN} fs={60}>届く！</Stamp></SoftR>
    <Tai t={t} a={53.5} x={160} y={1255} h={370} ps={[[53.5, "point_upright"], [54.3, "talk"], [55.8, "point_right"], [56.4, "talk"], [57.96, "guts"]]} />
  </>;
};
// ── ⑥ 3つ目 申請する（58.2〜64.1）悪い話：灰色・✕・線も光もなし ──
const St3: React.FC<{ t: number }> = ({ t }) => {
  const P = 62.02, pq = Easing.in(Easing.cubic)(lin01(t, P, P + 0.3)), g = lin01(t, 61.32, 61.32 + 4 / 30);
  const formOut = eo((t - 60.0) / 0.15);
  return <>
    <Chap t={t} at={58.24} n="3" title="申請する" tAt={58.96} />
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-400 * pq}px)`, opacity: 1 - pq }}>
      {t < 60.2 ? <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${formOut * 900}px)` }}><Drop t={t} at={59.22} x={640} y={1150} d={0.18}><div style={{ transform: swy(t, 1, 1.5) }}><FrPic n="fr_onestop_form" h={480} fb={<FormPaper s={1.2} />} /></div></Drop></div> : null}
      {/* 寄附 → 控除 のはずが…… */}
      <div style={{ position: "absolute", inset: 0, filter: g > 0 ? `grayscale(${g})` : undefined, opacity: 1 - g * 0.25 }}>
        <Drop t={t} at={60.02} x={400} y={900} d={0.16}><div style={{ transform: swy(t, 2, 1.5) }}><GiftBox s={1.0} /></div></Drop>
        <SoftR t={t} at={60.24} x={400} y={980} burst={false}><Card pad="2px 22px"><span style={{ fontSize: 44 }}>寄附した</span></Card></SoftR>
        {t >= 60.6 ? <Line t={t} at={60.6} d="M 530 800 H 700" c={GRN} w={14} head={[722, 800, -90]} /> : null}
        {t >= 60.74 ? <div style={{ position: "absolute", left: 0, top: 0 }}>{[0, 1, 2].map((i) => <Drop key={i} t={t} at={60.74 + i * 0.06} x={800 + (i - 1) * 50} y={900} d={0.14}><div style={{ position: "relative", width: 122, height: 240 }}><Stk n={9} x={61} y={240} c="#55B97C" /></div></Drop>)}</div> : null}
        <SoftR t={t} at={61.0} x={800} y={980} burst={false}><Card pad="2px 22px" bg="#EAF5E1"><span style={{ fontSize: 44, color: GRN }}>税金から控除</span></Card></SoftR>
      </div>
      <Batsu t={t} at={61.32} x={640} y={830} s={230} />
      <SoftR t={t} at={61.8} x={600} y={1150} burst={false}><Out fs={84} c="#FF5A44">控除されない</Out></SoftR>
    </div> : null}
    {t >= P ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${400 * (1 - Easing.out(Easing.cubic)(lin01(t, P, P + 0.4)))}px)`, opacity: lin01(t, P, P + 0.3) }}>
      <div style={{ position: "absolute", left: 540, top: 1180, transform: `translate(-50%,-100%) ${swy(t, 5, 1)}`, transformOrigin: "50% 100%" }}><FrPic n="fr_man_forget" h={640} fb={<FormPaper s={1.1} />} /></div>
      <SoftR t={t} at={62.58} x={300} y={520} rot={-6} burst={false}><Card pad="4px 24px"><span style={{ fontSize: 50 }}>ここが一番</span></Card></SoftR>
      <SoftR t={t} at={62.86} x={740} y={1060} rot={-8} burst={false}><Stamp fs={96}>忘れやすい</Stamp></SoftR>
    </div> : null}
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1500 * pq}px)` }}><Tai t={t} a={58.5} x={150} y={1255} h={360} ps={[[58.5, "point_upright"], [59.2, "talk"], [61.32, "cross_no"]]} /></div> : null}
  </>;
};
// ── ⑦ 会社員 → ワンストップ特例／個人事業主 → 確定申告（64.1〜72.2）──
const Br4: React.FC<{ t: number }> = ({ t }) => {
  const P = 68.46, pq = Easing.in(Easing.cubic)(lin01(t, P, P + 0.3)), pin = Easing.out(Easing.cubic)(lin01(t, P, P + 0.4));
  const one = nodeBox(540, 650, 80, "ワンストップ特例");
  return <>
    {t < P + 0.12 ? <div style={{ position: "absolute", inset: 0, transform: `translateX(${-400 * pq}px)`, opacity: 1 - pq }}>
      <Node t={t} at={64.1} x={560} y={380} fs={58} txt="確定申告が必要ない会社員">確定申告が<span style={{ color: RED }}>必要ない</span>会社員</Node>
      <Pop t={t} at={64.9} x={560} y={480}><div style={{ ...K, fontSize: 40, color: SUB }}>年末調整で終わる人</div></Pop>
      <Line t={t} at={65.8} d="M 560 515 V 560" c={GRN} w={12} head={[560, 568, 0]} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(t - 66.9) / 0.2)})`, transformOrigin: "560px 650px" }}>
        <Node t={t} at={65.96} x={560} y={650} bg={GRN} c="#fff" fs={80} txt="ワンストップ特例">ワンストップ特例</Node>
        <Sweep t={t} at={66.85} {...one} x={one.x + 20} /></div>
      <Drop t={t} at={67.44} x={600} y={1200} d={0.18}><div style={{ transform: swy(t, 3, 1.5) }}><FrPic n="fr_onestop_form" h={400} fb={<FormPaper s={1.1} />} /></div></Drop>
      <SoftR t={t} at={67.96} x={760} y={900} rot={6}><Stamp c={GRN} fs={56}>申請するだけ</Stamp></SoftR>
      <Tai t={t} a={64.3} x={150} y={1255} h={360} ps={[[64.3, "talk"], [65.96, "point_upright"], [66.6, "talk"], [67.96, "circle_ok"]]} />
    </div> : null}
    {t >= P ? <div style={{ position: "absolute", inset: 0, transform: `translateX(${400 * (1 - pin)}px)`, opacity: pin }}>
      <Node t={t} at={P + 0.05} x={560} y={380} fs={64} txt="個人事業主">個人事業主</Node>
      <Pop t={t} at={68.95} x={560} y={480}><div style={{ ...K, fontSize: 40, color: SUB }}>毎年 確定申告する人</div></Pop>
      <Line t={t} at={69.56} d="M 560 515 V 560" c="#E8A21A" w={12} head={[560, 568, 0]} />
      <Node t={t} at={69.66} x={560} y={650} bg="#E8A21A" c="#fff" fs={70} txt="確定申告で一緒に">確定申告で一緒に</Node>
      <Drop t={t} at={70.3} x={560} y={1200} d={0.18}><div style={{ transform: swy(t, 4, 1) }}><FrPic n="fr_freelance_pc" h={400} fb={<Laptop s={1.35} />} /></div></Drop>
      <SoftR t={t} at={71.62} x={830} y={900} rot={-8}><div style={{ width: 200, height: 200, borderRadius: "50%", background: GRN, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 96, color: "#fff", boxShadow: "0 12px 0 rgba(46,44,38,0.85)" }}>OK</div></SoftR>
      <Tai t={t} a={P + 0.1} x={150} y={1255} h={360} ps={[[P + 0.1, "point_upright"], [69.2, "talk"], [71.62, "thumbs_up"]]} />
    </div> : null}
  </>;
};
// ── 図解：やり方はネットの買い物とほぼ同じ → やることは3つ（43.1〜47.2）──
const YL = "#F2B61F";
const SBox: React.FC<{ t: number; at: number; x: number; y: number; c?: string; bg?: string; fg?: string; dim?: boolean; fs?: number; w?: number; children: React.ReactNode }> = ({ t, at, x, y, c = INK, bg = "#fff", fg = INK, dim = false, fs = 40, w = 240, children }) =>
  <Soft t={t} at={at} x={x} y={y}><div style={{ width: w, boxSizing: "border-box", background: bg, border: `6px solid ${dim ? "#BDB6A6" : c}`, borderRadius: 16, padding: "10px 12px", ...K, fontSize: fs, color: dim ? "#A8A294" : fg, textAlign: "center", lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: dim ? "none" : `0 6px 0 ${c === YL ? "#A47A0E" : c === GRN ? "#1F6E40" : INK}` }}>{children}</div></Soft>;
const Chev: React.FC<{ t: number; at: number; x: number; y: number; c?: string; rot?: number }> = ({ t, at, x, y, c = INK, rot = 0 }) =>
  <Soft t={t} at={at} x={x} y={y}><svg width={36} height={44} viewBox="0 0 36 44" style={{ display: "block", transform: `rotate(${rot}deg)` }}><polygon points="4,2 34,22 4,42" fill={c} /></svg></Soft>;
const Iri5: React.FC<{ t: number }> = ({ t }) => <>
  <Soft t={t} at={43.2} x={230} y={430}><div style={{ ...K, fontSize: 38, color: "#6E6A5E", whiteSpace: "nowrap" }}>ネットで買い物</div></Soft>
  <SBox t={t} at={43.78} x={240} y={540}>選ぶ</SBox><Chev t={t} at={44.0} x={385} y={540} />
  <SBox t={t} at={44.05} x={540} y={540}>払う</SBox><Chev t={t} at={44.25} x={685} y={540} />
  <SBox t={t} at={44.3} x={840} y={540}>届く</SBox>
  <Soft t={t} at={44.7} x={215} y={665}><div style={{ ...K, fontSize: 38, color: GRN, whiteSpace: "nowrap" }}>ふるさと納税</div></Soft>
  <SBox t={t} at={44.85} x={240} y={790} c={GRN}><span style={{ color: GRN }}>①</span> 上限を<br />調べる</SBox><Chev t={t} at={45.05} x={385} y={790} c={GRN} />
  <SBox t={t} at={45.1} x={540} y={790} c={GRN}><span style={{ color: GRN }}>②</span> 選んで<br />寄附</SBox><Chev t={t} at={45.3} x={685} y={790} c={GRN} />
  <SBox t={t} at={45.38} x={840} y={790} dim>届く</SBox>
  <Soft t={t} at={45.45} x={540} y={665}><div style={{ ...K, fontSize: 44, color: RED, whiteSpace: "nowrap" }}>ほぼ同じ！</div></Soft>
  <Soft t={t} at={45.8} x={540} y={340}><div style={{ ...K, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>やることは <span style={{ fontSize: 80, color: RED }}>{t >= 46.48 ? "3つ" : "　　"}</span> だけ</div></Soft>
  {t >= 46.3 ? <PenPath t={t} at={46.3} dur={0.4} pts={[[840, 880], [840, 960]]} w={14} c={YL} under={INK} uw={22} /> : null}
  <ArrowHead t={t} at={46.7} pts="840,990 816,958 864,958" c={YL} />
  <SBox t={t} at={46.55} x={820} y={1065} c={YL} w={300}><span style={{ color: "#D89A0E" }}>③</span> 申請する</SBox>
  <Soft t={t} at={46.8} x={400} y={1065}><div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", lineHeight: 1.3, whiteSpace: "nowrap" }}>ちがうのは<br /><span style={{ fontSize: 50, color: "#D89A0E" }}>最後の申請だけ</span> →</div></Soft>
</>;
// ── 図解：確定申告をする？ → 会社員はワンストップ特例／個人事業主は確定申告（64.1〜72.2）──
const Br5: React.FC<{ t: number }> = ({ t }) => <>
  <SBox t={t} at={64.1} x={540} y={380} w={560} fs={46}>確定申告をする？</SBox>
  {t >= 64.5 ? <PenPath t={t} at={64.5} dur={0.6} pts={elbow([[540, 460], [540, 520], [270, 520], [270, 590]], 20)} w={14} c={GRN} under={INK} uw={22} /> : null}
  <ArrowHead t={t} at={65.1} pts="270,622 246,590 294,590" c={GRN} />
  <Soft t={t} at={64.7} x={380} y={520}><Tag bg={GRN} fs={34}>しない</Tag></Soft>
  <Soft t={t} at={65.0} x={270} y={680}><div style={{ ...K, fontSize: 36, color: "#555", textAlign: "center", lineHeight: 1.3, whiteSpace: "nowrap" }}>会社員<br />（年末調整で終わる）</div></Soft>
  {t >= 65.7 ? <PenPath t={t} at={65.7} dur={0.3} pts={[[270, 745], [270, 790]]} w={14} c={GRN} under={INK} uw={22} /> : null}
  <ArrowHead t={t} at={66.0} pts="270,820 246,788 294,788" c={GRN} />
  <div style={{ position: "absolute", left: 0, top: 0 }}><SBox t={t} at={65.96} x={270} y={905} c={GRN} bg={GRN} fg="#fff" fs={46} w={330}>ワンストップ<br />特例</SBox></div>
  <Soft t={t} at={67.44} x={270} y={1110}><FrPic n="fr_onestop_form" h={190} fb={<FormPaper s={0.8} />} /></Soft>
  <Soft t={t} at={67.96} x={270} y={1240}><div style={{ ...K, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>申請書を出す<span style={{ color: GRN }}>だけ</span></div></Soft>
  {t >= 68.46 ? <PenPath t={t} at={68.46} dur={0.6} pts={elbow([[540, 520], [810, 520], [810, 590]], 20)} w={14} c={YL} under={INK} uw={22} /> : null}
  <ArrowHead t={t} at={69.06} pts="810,622 786,590 834,590" c={YL} />
  <Soft t={t} at={68.6} x={700} y={520}><Tag bg={YL} c={INK} fs={34}>する</Tag></Soft>
  <Soft t={t} at={68.9} x={810} y={680}><div style={{ ...K, fontSize: 36, color: "#555", textAlign: "center", lineHeight: 1.3, whiteSpace: "nowrap" }}>個人事業主 など</div></Soft>
  {t >= 69.36 ? <PenPath t={t} at={69.36} dur={0.3} pts={[[810, 745], [810, 790]]} w={14} c={YL} under={INK} uw={22} /> : null}
  <ArrowHead t={t} at={69.66} pts="810,820 786,788 834,788" c={YL} />
  <SBox t={t} at={69.66} x={810} y={905} c={YL} bg={YL} fs={46} w={330}>確定申告で<br />一緒に</SBox>
  <Soft t={t} at={70.3} x={810} y={1110}><FrPic n="fr_freelance_pc" h={190} fb={<Laptop s={0.9} />} /></Soft>
  <Soft t={t} at={71.0} x={790} y={1240}><div style={{ ...K, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>寄附の分も申告すれば<span style={{ color: "#D89A0E" }}>OK</span></div></Soft>
</>;
const PAPER4: [number, "yellow" | "green"][] = [[27.9, "yellow"], [30.52, "green"], [32.2, "yellow"], [34.1, "green"], [38.74, "yellow"], [40.5, "green"], [43.12, "yellow"], [45.8, "green"], [47.24, "yellow"], [49.16, "green"], [52.2, "yellow"], [53.16, "green"], [55.8, "yellow"], [58.24, "green"], [60.02, "yellow"], [62.02, "green"], [64.1, "yellow"], [65.96, "green"], [68.46, "yellow"], [69.66, "green"]];
const Diagram4: React.FC<{ t: number }> = ({ t }) => {
  if (t < 27.9 || t > 72.5) return null;
  return <AbsoluteFill>
    <PaperTint t={t} dots={false} steps={[[27.9, "yellow"]]} />
    <div style={{ position: "absolute", inset: -60, backgroundImage: "radial-gradient(rgba(176,146,60,0.2) 3px, transparent 3.6px)", backgroundSize: "40px 40px", backgroundPosition: `${t * 18}px ${t * 18}px` }} />
    <SC t={t} a={27.9} b={40.45}><Rei4 t={t} /></SC>
    <SC t={t} a={40.45} b={43.1}><Uku4 t={t} /></SC>
    <SC t={t} a={43.1} b={47.2}><Iri5 t={t} /></SC>
    <SC t={t} a={47.2} b={53.12}><St1 t={t} /></SC>
    <SC t={t} a={53.12} b={58.2}><St2 t={t} /></SC>
    <SC t={t} a={58.2} b={64.06}><St3 t={t} /></SC>
    <SC t={t} a={64.06} b={72.4}><Br5 t={t} /></SC>
  </AbsoluteFill>;
};

// 地図ぜんたい
const World: React.FC<{ t: number }> = ({ t }) => {
  if (t < WH0 || t > 28.1) return null;
  const cam = camAt(Math.min(t, 27.89)), w = whip(t), wout = Easing.in(Easing.quad)(lin01(t, 27.9, 27.9 + 3 / 30));
  const on = (a: number, b: number, el: React.ReactNode) => (t >= a && t <= b ? el : null);
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${1920 * (1 - w) - 1500 * wout}px)`, filter: wout > 0 ? "blur(10px)" : undefined }}>
    <PaperTint t={t} dots={false} steps={[[0, "yellow"], [27.9, "yellow"]]} />
    <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "0 0", transform: `translate(${540 - cam.x * cam.z}px, ${960 - cam.y * cam.z}px) scale(${cam.z})` }}>
      <div style={{ position: "absolute", left: -600, top: -600, width: MW + 1200, height: MH + 1200, backgroundImage: "radial-gradient(rgba(176,146,60,0.2) 3px, transparent 3.6px)", backgroundSize: "40px 40px", backgroundPosition: `${t * 18}px ${t * 18}px` }} />
      {on(TR - 0.2, 29, <Shikumi3 t={t} />)}
    </div>
  </div>;
};

// ══════════ 締め（72.2〜79.2）：口パクのたいち → フォロー ══════════
export const CL = 72.22, FOL = 76.02;
export const Closing: React.FC<{ t: number }> = ({ t }) => {
  if (t < CL - 0.05) return null;
  const bg = ez(t, CL, CL + 0.25, 0, 1);
  const f = Math.round(t * 30), lv = f < FR_MOUTH.length ? FR_MOUTH.charCodeAt(f) - 48 : 0;
  const blink = f % 84 >= 80 && lv === 0;
  const POSE: [number, number, string][] = [[77.3, 78.2, "taichi_point_up"], [78.25, 80, "taichi_happy_big"]];
  const pz = POSE.find(([a, b]) => t >= a && t < b);
  let img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  if (pz) img = pz[2];
  const lastSw = POSE.map(([p]) => p).filter((x) => t >= x).pop();
  const hop = lastSw === undefined ? 0 : Math.sin(Math.min(1, (t - lastSw) / 0.22) * Math.PI) * 18;
  const tk = popK(t, CL + 0.05, 11, 150);
  const o1 = 1 - ez(t, FOL - 0.1, FOL + 0.1, 0, 1);
  const prof = popK(t, FOL + 0.05, 12, 150);
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: "#FBF6D8", opacity: bg * 0.96 }} />
    <div style={{ position: "absolute", inset: 0, opacity: bg, backgroundImage: "radial-gradient(rgba(176,146,60,0.2) 3px, transparent 3.6px)", backgroundSize: "40px 40px" }} />
    <div style={{ position: "absolute", left: 540, top: 1310 - hop, transform: `translate(-50%,-100%) scale(${0.6 + 0.4 * tk})`, transformOrigin: "50% 100%", opacity: Math.min(1, tk * 2) }}>
      <Pic n={img} h={480} style={{ width: 480, height: 480, objectFit: "contain", objectPosition: "50% 100%" }} />
    </div>
    <div style={{ opacity: o1 }}>
      <Pop t={t} at={72.5} x={540} y={420}><Out fs={74}>お金で<span style={{ color: "#FF5A44" }}>損する人</span>を</Out></Pop>
      <Pop t={t} at={73.72} x={540} y={540}><Out fs={90}><span style={{ color: YEL }}>1人でも</span>減らしたい</Out></Pop>
    </div>
    {prof > 0 ? <div style={{ position: "absolute", left: 90, top: 290, width: 900, transform: `translateY(${(1 - prof) * 120}px) rotate(-1deg)`, opacity: Math.min(1, prof * 2) }}>
      <div style={{ position: "relative", width: 900, height: 330, borderRadius: 16, overflow: "hidden", background: "#fff", boxShadow: "0 14px 30px rgba(90,70,20,0.18)" }}>
        <img src={staticFile("cta_common/igprofile.jpg")} style={{ width: 900, display: "block" }} />
      </div>
    </div> : null}
    {/* Instagramの「フォロー」ボタン（名前の右・画面下）を指さす。位置は目安 */}
    {t >= 76.9 ? (() => { const q = Easing.out(Easing.cubic)(lin01(t, 76.9, 77.3)), bob = Math.sin((t - 76.9) * Math.PI * 2 * 1.2) * 16;
      return <>
        <div style={{ position: "absolute", left: 360, top: 1400 - (1 - q) * 30, transform: "translate(-50%,-50%)", opacity: q, ...K, fontSize: 54, color: "#fff", background: GRN, border: `6px solid ${INK}`, borderRadius: 20, padding: "4px 26px", whiteSpace: "nowrap", boxShadow: `0 8px 0 ${INK}` }}>ここからフォロー</div>
        <div style={{ position: "absolute", left: 660, top: 1500 + bob * 0.6 - (1 - q) * 60, opacity: q, transform: "rotate(180deg) scale(1.15)", transformOrigin: "0 0" }}>
          <svg width={90} height={120} viewBox="0 0 90 120" style={{ position: "absolute", left: -18, top: -6, overflow: "visible" }}><path d="M 18 8 Q 18 0 26 0 Q 34 0 34 8 L 34 50 L 62 54 Q 76 58 74 72 L 68 108 L 22 108 L 6 70 Q 2 60 12 58 L 18 62 Z" fill="#FCE3C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg></div>
      </>; })() : null}
  </AbsoluteFill>;
};

// ══════════ 注記（設計書の一覧どおり・確定した事実だけ）══════════
const NOTES: [number, number, string][] = [
  [21.6, 24.5, "※上限額を超えた分は自己負担がふえます"],
  [24.56, 27.9, "※控除は所得税と住民税から（60,000円は例）"],
  [30.52, 34.2, "※総務省の目安（給与収入600万円・ほかの控除なし）"],
  [34.24, 43.0, "※返礼品と必要な寄附額は自治体・品によって違います（例）"],
  [49.16, 53.1, "※上限額はほかの控除（医療費・住宅ローン等）でも変わります"],
  [55.8, 58.1, "※その年の分は1月1日〜12月31日の寄附が対象"],
  [65.96, 68.4, "※ワンストップ特例：寄附先5自治体まで・翌年1月10日必着"],
  [68.46, 72.1, "※医療費控除などで確定申告する人は確定申告で手続き"],
];

// ── 効果音（u01〜u11のみ・u04は3回まで）──
const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 0.4, 0.1), sf("u11", DAI, 0.2),
  sf("u05s", 2.08, 0.1), sf("u02s", 2.3, 0.09), sf("u02s", 2.98, 0.09), sf("u02s", 3.42, 0.09),
  sf("u05s", 4.14, 0.1), sf("u02s", 4.82, 0.08), sf("u02s", 5.04, 0.08), sf("u02s", 5.32, 0.08), sf("u02s", 5.6, 0.08), sf("u02s", 5.92, 0.08), sf("u02s", 6.42, 0.08), sf("u02s", 6.68, 0.08),
  sf("u05s", 7.22, 0.1), sf("u02s", 7.94, 0.09), sf("u05s", 8.74, 0.08), sf("u02s", 9.4, 0.09), sf("u02s", 10.7, 0.09),
  sf("u02s", 10.9, 0.08), sf("u02s", 11.15, 0.08), sf("u02s", 11.4, 0.08),
  sf("u05s", 12.32, 0.1), sf("u02s", 13.44, 0.08), sf("u02s", 13.74, 0.08), sf("u02s", 14.04, 0.08), sf("u03s", 14.24, 0.14),
  sf("u05s", 15.12, 0.1), sf("u02s", 15.6, 0.08), sf("u02s", 15.82, 0.08), sf("u02s", 16.04, 0.08), sf("u03s", 16.22, 0.12), sf("u02s", 17.68, 0.08), sf("u02s", 18.08, 0.08),
  sf("u03", WH0 + WHD, 0.12),
  sf("u03s", 19.04, 0.12), sf("u05s", 19.95, 0.07), sf("u02s", 20.7, 0.06), sf("u03s", 22.18, 0.1), sf("u02s", 23.1, 0.06), sf("u02s", 23.9, 0.06),
  sf("u02s", 24.6, 0.06), sf("u02s", 25.58, 0.06), sf("u02s", 26.1, 0.06), sf("u03s", 27.42, 0.12),
  sf("u05s", 27.9, 0.1), sf("u03s", 27.98, 0.1), sf("u02s", 28.38, 0.08), sf("u02s", 28.94, 0.06), sf("u02s", 29.02, 0.06), sf("u02s", 29.1, 0.06), sf("u02s", 29.9, 0.08), sf("u02s", 30.94, 0.07), sf("u02s", 31.04, 0.07), sf("u02s", 31.14, 0.07),
  sf("u05s", 32.2, 0.06), sf("u05s", 32.32, 0.06), sf("u05s", 32.44, 0.06), sf("u03s", 32.86, 0.11), sf("u03s", 33.6, 0.11), sf("u05s", 34.1, 0.1), sf("u02s", 34.42, 0.1), sf("u02s", 36.44, 0.1), sf("u02s", 37.02, 0.1), sf("u02s", 38.1, 0.1), sf("u02s", 38.74, 0.07), sf("u04", 39.06, 0.15),
  sf("u05s", 40.45, 0.1), sf("u03s", 41.12, 0.1), sf("u03s", 41.62, 0.1), sf("u08", 42.35, 0.1), sf("u02s", 42.52, 0.08),
  sf("u05s", 43.1, 0.1), sf("u02s", 43.4, 0.08), sf("u02s", 43.78, 0.08), sf("u02s", 44.6, 0.08), sf("u02s", 44.7, 0.08), sf("u03s", 45.38, 0.12), sf("u05s", 45.8, 0.1), sf("u03s", 46.6, 0.12), sf("u02s", 46.66, 0.08), sf("u02s", 46.76, 0.08), sf("u02s", 46.86, 0.08),
  sf("u05s", 47.2, 0.1), sf("u03s", 47.24, 0.12), sf("u05s", 47.69, 0.07), sf("u02s", 49.16, 0.08), sf("u02s", 50.6, 0.06), sf("u02s", 51.26, 0.06), sf("u02s", 52.2, 0.09), sf("u03s", 53.0, 0.11),
  sf("u05s", 53.12, 0.1), sf("u03s", 53.16, 0.12), sf("u05s", 53.61, 0.07), sf("u02s", 54.2, 0.08), sf("u02s", 56.75, 0.09), sf("u02s", 57.5, 0.09), sf("u03s", 57.9, 0.11), sf("u03s", 57.96, 0.1),
  sf("u05s", 58.2, 0.1), sf("u03s", 58.24, 0.12), sf("u05s", 58.69, 0.07), sf("u03s", 59.4, 0.1), sf("u02s", 60.02, 0.08), sf("u02s", 60.24, 0.07), sf("u02s", 60.9, 0.07), sf("u02s", 61.0, 0.07), sf("u11", 61.32, 0.18), sf("u05s", 62.02, 0.1), sf("u02s", 62.58, 0.08), sf("u03s", 62.86, 0.13),
  sf("u05s", 64.06, 0.1), sf("u02s", 64.12, 0.09), sf("u02s", 66.0, 0.09), sf("u03s", 67.62, 0.1), sf("u03s", 67.96, 0.1),
  sf("u05s", 68.46, 0.1), sf("u02s", 68.52, 0.09), sf("u02s", 69.7, 0.09), sf("u03s", 70.48, 0.1), sf("u04", 71.62, 0.15),
  sf("u05s", CL, 0.1), sf("u02s", 72.5, 0.08), sf("u02s", 73.72, 0.08), sf("u05s", FOL, 0.1), sf("u04", 77.52, 0.14),
];

export const FurusatoReel: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const w = whip(t);
  return <AbsoluteFill style={{ backgroundColor: "#FFD43B", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("furusato-narration.wav")} />
    <SfxTrack cues={CUES} />
    {t < TR + 0.5 ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * w}px)` }}>
      <IntroBg t={t} />
      <Opening t={t} />
      <Hear t={t} />
      <Split t={t} />
      <Easy t={t} />
      <Cap t={t} />
      <IntroTaichi t={t} />
      <Daison t={t} />
    </div> : null}
    <World t={t} />
    <Diagram4 t={t} />
    <Speed t={t} />
    <Closing t={t} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    {t >= TR ? <>
      <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: CREAM, border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)", opacity: interpolate(t, [TR, TR + 0.25], [0, 1], clamp) * (1 - lin01(t, 76.75, 76.95)) }} />
      <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)", opacity: 1 - lin01(t, 76.75, 76.95) }}><TypeCap subs={SUBS} end={END} from={TR} top={1356} /></div>
    </> : null}
  </AbsoluteFill>;
};
export { World as ShikumiWorld };
export { Br5 as TreeBranch };
