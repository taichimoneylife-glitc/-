import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GenSlot } from "../MileLifePlan";
import { F, K } from "../components/zukaiKit";
import { SfxTrack } from "../components/sfx";
import { clamp, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしも こどもNISAで貯めた600万円を、18歳の子どもが自由に使えるとしたら（AI音声・全部図解）
//  設計書：assets/moshi/kodomo_nisa_blueprint.md ／ 台本：assets/moshi/script_kodomo_nisa_moshi.md（確定）
//  主役＝こどもNISAの「びん」（名義：娘）1つ。貯まる → 増える → 付箋 → 名札 → 鍵 → 2つの条件 → 娘の手へ。後半は親のびんと並ぶ
//  声はまだ → 秒は文字数からの見込み（声が届いたら VOICE に差し替え）。画像 kn18_* は届くまで名前入りの仮枠
// ════════════════════════════════════════════════════════════════════
const GRN = BND, GOLD = "#F0BC3E", GOLDD = "#C8921A", DEP = "#4F9BDB", PINK = "#E8789A", CREAM = "#FFFDF6";
const tt = (f: number) => f / 30;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

// ── 台本（字幕）── [キー, 字幕（*緑* !赤!）]
const LINES: [string, string][] = [
  ["k01", "もしも、こどもNISAで貯めた*600万円*を"], ["k02", "18歳の子どもが*自由に*使えるとしたら"],
  ["k03", "0歳の娘がいる共働きの家"], ["k04", "1月から始まるこどもNISAで、毎月*5万円*"], ["k05", "10年で、枠いっぱいの*600万円*を積み立てました"],
  ["k06", "そのまま置いておいたら"], ["k07", "娘が18歳になるころには、*1,000万円*を超えていました"],
  ["k08", "「娘の大学費用は、これで安心」"], ["k09", "そう思いますよね"],
  ["k10", "しかし、こどもNISAのお金は、!娘本人のお金!です"], ["k11", "中学に入るまでは、原則引き出せず"],
  ["k12", "中学に入ってからは、学費や生活費のためなら引き出せますが"], ["k13", "そのときも、!娘の同意!が必要です"],
  ["k14", "そして18歳からは、娘が自分で!自由に!使えるようになります"],
  ["k15", "高校3年生の冬"], ["k16", "娘は大学に行かず、就職を決めました"],
  ["k17", "社会人1年目で、自分の口座に*1,000万円*"], ["k18", "車も、好きなブランドの服も、すぐに買えます"],
  ["k19", "教育資金のつもりで貯めたお金は"], ["k20", "そのまま!娘が自由に使えるお金!になりました"],
  ["k21", "教育資金を、こどもNISAで貯めようとしていませんか？"],
  ["k22", "もし同じお金を、*パパとママのNISA*で貯めていたら"],
  ["k23", "進学するなら、学費の分だけ売って払う"], ["k24", "進学しなかったら、そのまま*夫婦の老後のお金*になります"],
  ["k25", "じゃあ、こどもNISAはいらないのか"], ["k26", "そうではありません"],
  ["k27", "例えば、月5,000円を|「あなたの将来のお金だよ」と積み立てておけば"], ["k27b", "子どもの将来の*選択肢*が広がるかもしれない"],
  ["k28", "高校生になったら、一緒に画面を開いて"], ["k29", "増えたり減ったりするのを見せれば"], ["k30", "*お金の勉強*にもなります"],
  ["k31", "教育費を親が準備するなら"], ["k32", "親の口座で貯めておく方が"], ["k33", "使い道を*親が決めやすく*なります"],
  ["k37", "新NISAとこどもNISA"], ["k38", "それぞれ何のためのお金なのか"], ["k39", "*目的*を決めておきましょう"],
];
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
const SUBS: [number, string][] = [];
let END = 0;
// 声（public/kodomo-nisa-narration.wav：AI音声2本目（台本変更版）・長い間を詰めて106.0秒→83.7秒）の無音の切れ目と言葉ごとの時刻から合わせた、各行の始まりの秒
const VOICE: Record<string, number> = {
  k01: 0.15, k02: 2.28, k03: 4.61, k04: 6.73, k05: 9.63, k06: 12.38, k07: 13.59, k08: 16.88, k09: 18.96, k10: 19.9,
  k11: 23.35, k12: 25.41, k13: 28.78, k14: 30.82, k15: 34.62, k16: 35.93, k17: 38.22, k18: 40.88, k19: 43.51, k20: 45.33,
  k21: 47.97, k22: 50.61, k23: 53.25, k24: 55.64, k25: 58.94, k26: 60.48, k27: 61.51, k27b: 65.61, k28: 68.0, k29: 70.19,
  k30: 71.93, k31: 73.51, k32: 75.14, k33: 76.75, k37: 78.85, k38: 80.29, k39: 82.03,
};
const VOICE_END = 83.21;
{
  LINES.forEach(([k, s], i) => { TM[k] = VOICE[k]; SUBS.push([VOICE[k], s]); const nx = i + 1 < LINES.length ? VOICE[LINES[i + 1][0]] : VOICE_END + 0.2; TE[k] = nx - 0.2; });
  END = VOICE_END + 1.1;
}
const T = (k: string) => TM[k];
const TEND = (k: string) => TE[k];

// ── 動きの部品 ──
const spr = (f: number, at: number, damping = 12, stiffness = 150) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness, mass: 0.9 } });
const fadeIn = (f: number, at: number, d = 7) => interpolate(f - F(at), [0, d], [0, 1], clamp);
const fadeOut = (f: number, at: number, d = 7) => interpolate(f - F(at), [0, d], [1, 0], clamp);
const grow = (f: number, at: number, d = 14) => interpolate(f - F(at), [0, d], [0, 1], ease);
const win = (t: number, a: number, b: number, d = 0.35) => Math.min(interpolate(t, [a, a + d], [0, 1], ease), interpolate(t, [b - d, b], [1, 0], ease));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;

const Pop: React.FC<{ at: number; out?: number; children: React.ReactNode; from?: number; origin?: string }> = ({ at, out, children, from = 0.5, origin = "50% 50%" }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const s = spr(f, at);
  const o = Math.min(1, s * 2) * (out !== undefined ? fadeOut(f, out, 9) : 1);
  return <div style={{ transform: `scale(${from + (1 - from) * s})`, transformOrigin: origin, opacity: o, filter: o < 0.95 ? `blur(${(1 - o) * 6}px)` : undefined }}>{children}</div>;
};
const Rise: React.FC<{ at: number; text: string; style: React.CSSProperties; step?: number; col?: Record<number, string> }> = ({ at, text, style, step = 0.04, col }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  return <span style={{ display: "inline-block", whiteSpace: "nowrap", ...style }}>{[...text].map((ch, i) => {
    const s = spr(f, at + i * step, 12, 170);
    return <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * 40}%)`, opacity: Math.min(1, s * 3), color: col?.[i] }}>{ch === " " ? " " : ch}</span>;
  })}</span>;
};
// 数字（段で増える・回る）
const Odo: React.FC<{ value: number; fs: number; color: string; unit?: string }> = ({ value, fs, color, unit = "万円" }) => {
  const s = Math.max(0, Math.round(value)).toLocaleString();
  const raw = Math.max(0, value);
  let place = [...s].filter((d) => d !== ",").length - 1;
  return <span style={{ display: "inline-flex", alignItems: "flex-end", ...K, color, fontSize: fs, lineHeight: 1 }}>
    {[...s].map((d, i) => {
      if (d === ",") return <span key={i} style={{ width: fs * 0.28, textAlign: "center" }}>,</span>;
      const p = place--;
      const v = raw / 10 ** p;
      const frac = p === 0 ? 0 : Math.max(0, (v % 1) - 0.85) / 0.15;
      const cur = Math.floor(v) % 10;
      return <span key={i} style={{ position: "relative", display: "inline-block", width: fs * 0.62, height: fs * 1.08, overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: -frac * fs * 1.08 }}>{cur}</span>
        <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: (1 - frac) * fs * 1.08 }}>{(cur + 1) % 10}</span>
      </span>;
    })}
    <span style={{ fontSize: fs * 0.46, marginLeft: 6, marginBottom: fs * 0.08 }}>{unit}</span>
  </span>;
};
const Coin: React.FC<{ s?: number; spin?: number }> = ({ s = 60, spin = 0 }) => {
  const sx = Math.cos(spin);
  return <div style={{ width: s, height: s, transform: `scaleX(${Math.max(0.12, Math.abs(sx))})`, borderRadius: "50%", background: sx >= 0 ? `radial-gradient(circle at 32% 28%, #FFF3C4, ${GOLD} 55%, ${GOLDD})` : `radial-gradient(circle at 60% 40%, #F7D77A, ${GOLDD})`, border: `${Math.max(3, s * 0.06)}px solid #8A5E0B`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.42, color: "#7A520A" }}>{sx >= 0 ? "¥" : ""}</div>;
};
const Burst: React.FC<{ at: number; x: number; y: number; c?: string; n?: number; r?: number; seed?: number }> = ({ at, x, y, c = GOLD, n = 12, r = 90, seed = 1 }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0 || d > 0.7) return null;
  const p = Easing.out(Easing.cubic)(d / 0.7);
  return <>{Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(i + seed) * 0.4;
    const rr = r * (0.6 + rnd(i * 3 + seed) * 0.6) * p;
    const s = (1 - p) * (8 + rnd(i * 7 + seed) * 8);
    return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * rr - s / 2, top: y + Math.sin(a) * rr - s / 2, width: s, height: s, borderRadius: "50%", background: i % 2 ? c : "#fff", boxShadow: `0 0 8px ${c}` }} />;
  })}</>;
};
const CoinArc: React.FC<{ at: number; x0: number; y0: number; x1: number; y1: number; h?: number; dur?: number; s?: number; label?: string; seed?: number }> = ({ at, x0, y0, x1, y1, h = 160, dur = 0.55, s = 54, label, seed = 1 }) => {
  const f = useCurrentFrame();
  const d = (f - F(at)) / 30;
  if (d < 0 || d > dur + 1.0) return null;
  const e = Easing.inOut(Easing.quad)(Math.min(1, d / dur));
  const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * h;
  const after = d - dur;
  return <>
    {d < dur ? <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2 }}><Coin s={s} spin={d * 14} /></div> : null}
    <Burst at={at + dur} x={x1} y={y1} seed={seed} n={9} r={60} />
    {label && after > 0 ? <div style={{ position: "absolute", left: x1 - 90, top: y1 - 70 - after * 50, width: 180, textAlign: "center", opacity: Math.min(1, (1 - after) * 2), ...K, fontSize: 34, color: GOLDD, textShadow: "0 3px 0 #fff, 2px 0 0 #fff, -2px 0 0 #fff" }}>{label}</div> : null}
  </>;
};
// 枠が線で描かれてから、中身が入る
const DrawIn: React.FC<{ at: number; w: number; h: number; c: string; children: React.ReactNode; r?: number }> = ({ at, w, h, c, children, r = 20 }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 8);
  const s = spr(f, at + 0.22, 13, 170);
  return <div style={{ position: "relative", width: w, height: h }}>
    <svg width={w + 8} height={h + 8} style={{ position: "absolute", left: -4, top: -4, overflow: "visible" }}><rect x={4} y={4} width={w} height={h} rx={r} fill="none" stroke={c} strokeWidth={4} pathLength={1} style={{ strokeDasharray: `${p} 1` }} opacity={1 - Math.min(1, s)} /></svg>
    <div style={{ opacity: Math.min(1, s * 2), transform: `scale(${0.92 + 0.08 * s})` }}>{children}</div>
  </div>;
};
const Chip: React.FC<{ c?: string; bg?: string; fs?: number; children: React.ReactNode; dash?: boolean }> = ({ c = INK, bg = "#fff", fs = 32, children, dash }) => (
  <span style={{ display: "inline-block", background: bg, border: `4px ${dash ? "dashed" : "solid"} ${c}`, borderRadius: 16, padding: "6px 18px", ...K, fontSize: fs, color: c === INK ? INK : c, whiteSpace: "nowrap", boxShadow: "0 10px 22px rgba(90,70,20,0.12)", lineHeight: 1.25, textAlign: "center" }}>{children}</span>
);
// 人物（場面ごとに差し替え・ずっと小さく呼吸）
const Person: React.FC<{ n: string; s: number; at: number; out?: number; k?: number; from?: "l" | "r" }> = ({ n, s, at, out, k = 0, from = "r" }) => {
  const f = useCurrentFrame();
  if (tt(f) < at || (out !== undefined && tt(f) > out + 0.4)) return null;
  const p = spr(f, at, 11, 130);
  const o = out !== undefined ? fadeOut(f, out, 9) : 1;
  return <div style={{ opacity: Math.min(1, p * 2) * o, transform: `translate(${(1 - p) * (from === "r" ? 160 : -160)}px, ${Math.sin(f / 10 + k) * 5}px) scale(${1 + Math.sin(f / 13 + k) * 0.012})`, transformOrigin: "50% 100%" }}><GenSlot name={n} size={s} /></div>;
};
// 線で描くアイコン
const Icon: React.FC<{ k: "car" | "bag" | "school" | "phone" | "lock" | "check" | "gift"; s?: number; c?: string; at: number }> = ({ k, s = 120, c = INK, at }) => {
  const f = useCurrentFrame();
  if (tt(f) < at) return null;
  const p = grow(f, at, 14);
  const L = (d: string, key?: number) => <path key={key} d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />;
  const paths: Record<string, string[]> = {
    car: ["M6 80 L6 64 Q6 56 16 54 L32 52 L44 36 Q48 31 56 31 L80 31 Q88 31 92 37 L104 52 Q114 54 114 64 L114 80 L100 80 M76 80 L48 80 M24 80 L6 80", "M24 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M76 82 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0", "M48 52 L56 40 L86 40 L96 52 Z"],
    bag: ["M25 40 L95 40 L105 108 L15 108 Z", "M42 40 Q42 14 60 14 Q78 14 78 40"],
    school: ["M15 108 L15 52 L60 22 L105 52 L105 108 Z", "M48 108 L48 78 L72 78 L72 108", "M60 22 L60 6 L80 12 L60 16"],
    phone: ["M35 8 L85 8 Q93 8 93 16 L93 104 Q93 112 85 112 L35 112 Q27 112 27 104 L27 16 Q27 8 35 8 Z", "M52 100 L68 100"],
    lock: ["M30 55 L30 38 Q30 14 60 14 Q90 14 90 38 L90 55", "M22 55 L98 55 L98 108 L22 108 Z", "M60 75 L60 90"],
    check: ["M22 62 L50 90 L100 30"],
    gift: ["M18 50 L102 50 L102 108 L18 108 Z", "M12 36 L108 36 L108 50 L12 50 Z", "M60 36 L60 108", "M60 36 Q40 10 30 26 Q26 36 60 36 Q80 10 90 26 Q94 36 60 36"],
  };
  return <svg width={s} height={s} viewBox="0 0 120 120" style={{ overflow: "visible" }}>{paths[k].map((d, i) => L(d, i))}</svg>;
};

// ── 主役：びん ──
const JW = 360, JH = 520, MAXV = 1200;
const Jar: React.FC<{ v: number; tag: string; tagC: string; glow?: number; tagBig?: number; label?: string; labelC?: string; drawAt: number; ribbon?: number; lock?: number; capOpen?: number; capC?: string; frameLabel?: boolean }> = ({ v, tag, tagC, glow = 0, tagBig = 0, label, labelC = INK, drawAt, ribbon = 0, lock = 0, capOpen = 0, capC = DEP, frameLabel = true }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < drawAt) return null;
  const draw = grow(f, drawAt, 12);
  const body = fadeIn(f, drawAt + 0.25, 8);
  const innerH = JH - 90;
  const lv = Math.min(1, Math.max(0, v / MAXV));
  const fillH = innerH * lv;
  const wave = Math.sin(f / 9) * 6;
  const line600 = innerH * (600 / MAXV);
  return <div style={{ position: "relative", width: JW, height: JH + 40 }}>
    {/* 光 */}
    {glow > 0 ? <div style={{ position: "absolute", left: -60, top: 20, width: JW + 120, height: JH + 40, borderRadius: 80, background: `radial-gradient(closest-side, rgba(255,215,90,${0.55 * glow}), transparent)`, filter: "blur(6px)" }} /> : null}
    <svg width={JW} height={JH + 40} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <clipPath id="jarclip"><rect x={26} y={70} width={JW - 52} height={JH - 70} rx={46} /></clipPath>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F7D77A" /><stop offset="0.5" stopColor="#FFE9A6" /><stop offset="1" stopColor="#E8B54A" /></linearGradient>
      </defs>
      {/* 中身 */}
      <g clipPath="url(#jarclip)" opacity={body}>
        <rect x={0} y={70} width={JW} height={JH} fill="rgba(255,255,255,0.55)" />
        <path d={`M0 ${JH - fillH + wave} Q ${JW / 4} ${JH - fillH - 10 + wave} ${JW / 2} ${JH - fillH + wave} T ${JW} ${JH - fillH + wave} L ${JW} ${JH + 20} L 0 ${JH + 20} Z`} fill="url(#gold)" />
        {Array.from({ length: 14 }).map((_, i) => { const yy = JH - (i + 0.5) * 30; return yy > JH - fillH + 16 ? <ellipse key={i} cx={60 + (i % 3) * 120 + (i % 2) * 40} cy={yy} rx={36} ry={10} fill="none" stroke="rgba(200,146,26,0.35)" strokeWidth={4} /> : null; })}
        {/* 枠600万の線 */}
        <line x1={26} x2={JW - 26} y1={JH - line600} y2={JH - line600} stroke={GOLDD} strokeWidth={4} strokeDasharray="12 10" opacity={0.8} />
      </g>
      {/* びん（線で描かれる） */}
      <rect x={26} y={70} width={JW - 52} height={JH - 70} rx={46} fill="none" stroke={INK} strokeWidth={7} pathLength={1} style={{ strokeDasharray: `${draw} 1` }} />
      <g transform={`translate(${capOpen * 190} ${-capOpen * 6}) translate(${JW / 2} 47) rotate(${capOpen * 14}) translate(${-JW / 2} -47)`}>
        <rect x={56} y={24} width={JW - 112} height={46} rx={14} fill={capC} stroke={INK} strokeWidth={7} opacity={body} />
      </g>
      <rect x={44} y={90} width={18} height={JH - 140} rx={9} fill="rgba(255,255,255,0.7)" opacity={body} />
    </svg>
    {frameLabel ? <div style={{ position: "absolute", left: -112, top: JH - line600 - 18, width: 100, textAlign: "right", ...K, fontSize: 26, color: GOLDD, whiteSpace: "nowrap", opacity: body }}>枠600万</div> : null}
    {/* 名札 */}
    <div style={{ position: "absolute", left: JW / 2 - 120, top: 150, width: 240, textAlign: "center", opacity: body, transform: `scale(${1 + tagBig * 0.35}) rotate(${-4 + Math.sin(f / 16) * 1.5}deg)`, transformOrigin: "50% 0%" }}>
      <div style={{ width: 4, height: 30, background: INK, margin: "-30px auto 0" }} />
      <span style={{ display: "inline-block", background: CREAM, border: `5px solid ${tagC}`, borderRadius: 14, padding: "6px 18px", ...K, fontSize: 34, color: tagC, whiteSpace: "nowrap", boxShadow: "0 8px 16px rgba(90,70,20,0.18)" }}>{tag}</span>
    </div>
    {/* 下の名前 */}
    {label ? <div style={{ position: "absolute", left: -40, right: -40, top: JH + 6, textAlign: "center", ...K, fontSize: 38, color: labelC, opacity: body, whiteSpace: "nowrap" }}>{label}</div> : null}
    {/* リボン */}
    {ribbon > 0 ? <div style={{ position: "absolute", left: JW / 2 - 30, top: 52, opacity: ribbon, transform: `scale(${ribbon})` }}><svg width={60} height={50}><path d="M30 25 Q8 0 4 18 Q2 32 30 25 Q52 0 56 18 Q58 32 30 25 L18 48 M30 25 L42 48" fill={PINK} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></svg></div> : null}
    {/* 鍵 */}
    {lock > 0 ? <div style={{ position: "absolute", left: JW / 2 - 60, top: 300, opacity: Math.min(1, lock), transform: `scale(${0.6 + 0.4 * Math.min(1, lock)})` }}><div style={{ width: 120, height: 120, borderRadius: 24, background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", border: `5px solid ${INK}` }}><Icon k="lock" s={96} at={0} /></div></div> : null}
  </div>;
};

// ── 上：娘の年齢の線 ──
const AX0 = 140, AX1 = 940, AY = 300;
const ax = (age: number) => AX0 + (age / 18) * (AX1 - AX0);
const AgeLine: React.FC<{ age: number; zone: number; zoneA: number; zoneB: number; zc: string; zl: string }> = ({ age, zone, zoneA, zoneB, zc, zl }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("k03") + 0.4) return null;
  const g = grow(f, T("k03") + 0.4, 16);
  const out = t >= T("k22") - 0.3 ? 1 - grow(f, T("k22") - 0.3, 10) : 1;
  if (out <= 0) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, opacity: out }}>
    <div style={{ position: "absolute", left: AX0 - 10, top: AY - 62, ...K, fontSize: 26, color: SUB }}>娘の年齢</div>
    {zone > 0 ? <div style={{ position: "absolute", left: ax(zoneA), top: AY - 16, width: ax(zoneB) - ax(zoneA), height: 32, borderRadius: 16, background: zc, opacity: 0.85 * zone }} /> : null}
    {zone > 0 ? <div style={{ position: "absolute", left: ax(zoneA), width: ax(zoneB) - ax(zoneA), top: AY - 70, textAlign: "center", ...K, fontSize: 28, color: zc, opacity: zone, whiteSpace: "nowrap" }}>{zl}</div> : null}
    <svg width={1080} height={420} style={{ position: "absolute", left: 0, top: 0 }}>
      <line x1={AX0} x2={AX0 + (AX1 - AX0) * g} y1={AY} y2={AY} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {[0, 6, 12, 15, 18].map((a, i) => <g key={a} opacity={fadeIn(f, T("k03") + 0.5 + i * 0.06)}>
        <line x1={ax(a)} x2={ax(a)} y1={AY - 14} y2={AY + 14} stroke={INK} strokeWidth={5} />
        <text x={ax(a)} y={AY + 50} textAnchor="middle" fontSize={28} fontWeight={900} fill={INK} fontFamily={FONT}>{a}歳</text>
        <text x={ax(a)} y={AY + 84} textAnchor="middle" fontSize={22} fontWeight={800} fill={SUB} fontFamily={FONT}>{["誕生", "小学校", "中学", "高校", "大人"][i]}</text>
      </g>)}
      <circle cx={ax(age)} cy={AY} r={20 + Math.sin(f / 5) * 3} fill={PINK} opacity={0.25} />
      <circle cx={ax(age)} cy={AY} r={13} fill="#fff" stroke={PINK} strokeWidth={7} />
    </svg>
  </div>;
};

// ── 表紙 ──
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const end = TEND("k02") + 0.15;
  if (t > end + 0.6) return null;
  const go = interpolate(t, [end, end + 0.5], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = 1 + 0.035 * Math.min(1, t / end);
  const l1 = "もしも こどもNISAで貯めた", l2 = "600万円を18歳の子どもが", l3 = "自由に使えるとしたら";
  const typ = (s: string, a: number, b: number) => s.slice(0, Math.floor(interpolate(t, [a, b], [0, s.length], clamp)));
  const hl = (s: string, words: [string, string][]) => { const out: React.ReactNode[] = []; let i = 0; while (i < s.length) { const w = words.find(([x]) => s.startsWith(x, i)); if (w) { out.push(<span key={i} style={{ color: w[1] }}>{s.slice(i, i + w[0].length)}</span>); i += w[0].length; } else { out.push(s[i]); i++; } } return out; };
  return <div style={{ position: "absolute", left: 90, top: 250, width: 900, height: 980, transform: `translate(${-go * 300}px, ${-go * 520}px) scale(${zoom * (1 - go * 0.85)})`, opacity: 1 - interpolate(go, [0.6, 1], [0, 1], clamp), transformOrigin: "0% 0%" }}>
    <div style={{ position: "absolute", inset: 0, background: CREAM, border: `8px solid ${INK}`, borderRadius: 26, boxShadow: `10px 14px 0 ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 56, background: PINK, borderRight: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 56, right: 0, top: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.12) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
    </div>
    <div style={{ position: "absolute", left: 56, right: 0, top: 46, textAlign: "center", ...K, fontSize: 64, lineHeight: 1.32, color: INK, whiteSpace: "nowrap" }}>
      <div>{hl(typ(l1, T("k01"), T("k01") + 1.0), [["こどもNISA", DEP]])}</div>
      <div>{hl(typ(l2, T("k01") + 0.9, T("k02") + 0.6), [["600万円", GOLDD]])}</div>
      <div>{hl(typ(l3, T("k02") + 0.6, TEND("k02")), [["自由に", RED]])}</div>
    </div>
    <div style={{ position: "absolute", left: 56 + (844 - 560) / 2, top: 250, transform: `scale(${spr(f, 0.35, 11, 140)})`, transformOrigin: "50% 100%" }}><GenSlot name="kn18_cover" size={560} /></div>
    <div style={{ position: "absolute", left: 610, top: 800, opacity: fadeIn(f, T("k02") + 0.3, 9) }}>
      <svg width={240} height={150} viewBox="0 0 240 150"><rect x={70} y={22} width={100} height={120} rx={20} fill="#fff" stroke={INK} strokeWidth={6} /><rect x={88} y={6} width={64} height={22} rx={8} fill={DEP} stroke={INK} strokeWidth={5} /><rect x={78} y={86} width={84} height={48} rx={10} fill={GOLD} /></svg>
    </div>
  </div>;
};

// ── 強調：そこだけ明るく、他は暗く＋ズーム（画面の座標） ──
type Focus = { a: number; b: number; x: number; y: number; w: number; h: number; z: number };
const FOCUS = (): Focus[] => [
  { a: T("k07") + 1.2, b: T("k08") - 0.1, x: 110, y: 385, w: 860, h: 200, z: 1.08 },
  { a: T("k10") + 0.6, b: T("k11") - 0.1, x: 360, y: 560, w: 360, h: 200, z: 1.25 },
  { a: T("k13") + 0.2, b: T("k14") - 0.1, x: 110, y: 1060, w: 860, h: 170, z: 1.08 },
  { a: T("k21") + 0.3, b: T("k22") - 0.1, x: 110, y: 520, w: 860, h: 300, z: 1.08 },
  { a: T("k33") + 0.1, b: TEND("k33") + 0.1, x: 560, y: 440, w: 420, h: 700, z: 1.06 },
];
const camZoom = (t: number) => {
  const push = 1 + Math.sin(t * 0.9) * 0.008 + Math.min(0.03, t * 0.0004);
  for (const q of FOCUS()) {
    const k = win(t, q.a, q.b, 0.4);
    if (k > 0) {
      const cx = q.x + q.w / 2, cy = q.y + q.h / 2;
      const zk = push * (1 + (q.z - 1) * k);
      return { zk, tx: cx + (540 - cx) * 0.5 * k - cx * zk, ty: cy + (760 - cy) * 0.5 * k - cy * zk, q, k };
    }
  }
  return { zk: push, tx: (1 - push) * 540, ty: (1 - push) * 760, q: null as Focus | null, k: 0 };
};
const Spot: React.FC = () => {
  const f = useCurrentFrame();
  const { zk, tx, ty, q, k } = camZoom(tt(f));
  if (!q) return null;
  const pad = 14;
  return <div style={{ position: "absolute", left: (q.x - pad) * zk + tx, top: (q.y - pad) * zk + ty, width: (q.w + pad * 2) * zk, height: (q.h + pad * 2) * zk, borderRadius: 26, boxShadow: `0 0 0 3000px rgba(28,20,6,${0.55 * k})`, outline: `4px solid rgba(255,255,255,${0.85 * k * (0.7 + 0.3 * Math.sin(f / 5))})`, outlineOffset: 2, pointerEvents: "none" }} />;
};

// ── 本編 ──
const kidsV = (t: number) => {
  let v = 0;
  if (t >= T("k04")) v = interpolate(t, [T("k04") + 0.6, TEND("k05")], [0, 600], { ...clamp, easing: Easing.inOut(Easing.sin) });
  if (t >= T("k06")) v = interpolate(t, [T("k06") + 0.3, TEND("k07")], [600, 1140], { ...clamp, easing: Easing.inOut(Easing.sin) });
  if (t >= T("k27") - 0.3) v = interpolate(t, [T("k27") - 0.3, T("k27") + 0.6], [1140, 70], ease);
  return v;
};
const ageAt = (t: number) => {
  if (t < T("k04")) return 0;
  if (t < T("k06")) return interpolate(t, [T("k04") + 0.6, TEND("k05")], [0, 10], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return interpolate(t, [T("k06") + 0.3, TEND("k07")], [10, 18], { ...clamp, easing: Easing.inOut(Easing.sin) });
};
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const v = kidsV(t);
  const age = ageAt(t);
  // びんの位置（まん中 → 後半は左へ小さく → まん中 → 左右に並ぶ）
  const toLeft = grow(f, T("k22"), 18) * (1 - grow(f, T("k25"), 16)) + grow(f, T("k31"), 16);
  const jx = 540 - JW / 2 + (300 - 540) * toLeft;
  const js = 1 - 0.28 * toLeft - (t >= T("k27") - 0.3 && t < T("k31") ? 0.12 * grow(f, T("k27") - 0.3, 14) : 0);
  const jy = 470 + 150 * win(t, T("k07") + 0.3, T("k10"), 0.4) + 70 * win(t, T("k10"), T("k22"), 0.4);
  // 名札・付箋・鍵
  const tagBig = win(t, T("k10") + 0.3, T("k11"), 0.35);
  const lockV = t >= T("k11") ? (t < T("k12") ? grow(f, T("k11") + 0.1, 10) : t < T("k14") ? 1 - grow(f, T("k12") + 0.2, 8) : 0) : 0;
  const cap = t >= T("k14") && t < T("k22") ? grow(f, T("k14") + 0.6, 12) : 0;
  const shiftToGirl = t >= T("k14") && t < T("k22") ? grow(f, T("k14") + 0.8, 16) * -60 : 0;
  const tag = t >= T("k17") && t < T("k22") ? "娘の口座" : t >= T("k27") - 0.3 ? "名義：娘" : "名義：娘";
  const glow = win(t, T("k06"), T("k08"), 0.5);
  const jarLabel = t >= T("k22") ? "こどもNISA" : undefined;
  // 親のびん
  const parentV = t >= T("k23") ? 1140 - 380 * grow(f, T("k23") + 0.9, 14) * (t < T("k24") ? 1 : 1 - grow(f, T("k24"), 14)) : 1140;
  const showParent = t >= T("k22") && (t < T("k25") || t >= T("k31"));
  const parentOut = t >= T("k25") && t < T("k31") ? 1 : 0;
  return <>
    <AgeLine age={age} zone={t >= T("k11") && t < T("k15") ? 1 : 0} zoneA={t < T("k12") ? 0 : t < T("k14") ? 12 : 17.4} zoneB={t < T("k12") ? 12 : t < T("k14") ? 18 : 18} zc={t < T("k12") ? SUB : t < T("k14") ? DEP : RED} zl={t < T("k12") ? "原則 引き出せない" : t < T("k14") ? "学費・生活費なら＋娘の同意" : "自由に"} />
    {/* 金額 */}
    {t >= T("k04") + 0.4 && t < T("k22") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center", opacity: fadeIn(f, T("k04") + 0.4) * (1 - grow(f, T("k21") - 0.2, 8)) * (t >= T("k11") - 0.2 && t < T("k15") ? 1 - grow(f, T("k11") - 0.2, 7) : t >= T("k15") ? grow(f, T("k15"), 8) : 1) }}>
      <div style={{ display: "inline-flex", alignItems: "flex-end", gap: 12 }}>
        <Odo value={Math.min(1000, v)} fs={78} color={t >= T("k06") ? GOLDD : INK} />
        {v >= 999 ? <Pop at={T("k07") + 0.2} from={0.3}><span style={{ ...K, fontSize: 52, color: GOLDD }}>超</span></Pop> : null}
      </div>
    </Abs> : null}
    {/* びん */}
    <div style={{ position: "absolute", left: jx + shiftToGirl, top: jy, transform: `scale(${js})`, transformOrigin: "50% 0%" }}>
      <Jar v={v} tag={tag} tagC={t >= T("k10") && t < T("k22") ? RED : INK} glow={glow} tagBig={tagBig} drawAt={T("k04") + 0.1} label={jarLabel} labelC={DEP} frameLabel={t >= T("k05") && t < T("k15")} lock={lockV} capOpen={cap} ribbon={t >= T("k27") + 0.4 ? grow(f, T("k27") + 0.4, 10) : 0} />
      {/* 大学費用の付箋（貼られる→はがれて落ちる） */}
      {t >= T("k08") && t < T("k10") + 1.4 ? (() => {
        const on = spr(f, T("k08") + 0.2, 10, 160);
        const fall = t >= T("k10") + 0.2 ? (t - T("k10") - 0.2) : 0;
        return <div style={{ position: "absolute", left: 60, top: 350 + fall * fall * 600, transform: `rotate(${-6 + fall * 50}deg) scale(${0.6 + 0.4 * on})`, opacity: Math.min(1, on * 2) * (1 - Math.min(1, fall * 1.1)) }}>
          <div style={{ background: "#FFE58A", padding: "12px 26px", ...K, fontSize: 42, color: INK, boxShadow: "3px 8px 14px rgba(90,70,20,0.22)", whiteSpace: "nowrap" }}>大学費用</div>
        </div>;
      })() : null}
    </div>
    {/* 毎月5万円のコイン */}
    {[0, 1, 2, 3, 4].map((i) => <CoinArc key={i} at={T("k04") + 0.9 + i * 0.45} x0={200 + i * 30} y0={420} x1={540} y1={800} h={160} dur={0.5} s={52} label={i === 0 ? "+5万" : undefined} seed={i + 3} />)}
    {t >= T("k05") && t < T("k08") ? <Abs x={740} y={735}><Pop at={TEND("k05") - 0.4} out={T("k08") - 0.3}><Chip c={GOLDD} fs={34}>枠いっぱい</Chip></Pop></Abs> : null}
    {t >= T("k05") && t < T("k08") ? <Abs x={110} y={880}><Pop at={T("k05") + 0.3} out={T("k07")}><div style={{ ...K, fontSize: 28, color: SUB, lineHeight: 1.4 }}>年60万円 × 10年<br />＝ 600万円</div></Pop></Abs> : null}
    {/* 1,000万円超え：年5%の例の注意（大きく） */}
    {t >= T("k07") + 0.6 && t < T("k10") ? <Abs x={110} y={482}><Pop at={T("k07") + 0.6} out={T("k10") - 0.3}><div style={{ width: 860, textAlign: "center" }}><Chip c={GOLDD} bg="#FFF8E6" fs={34}>年5%で増えた場合の例（約1,140万円）<br /><span style={{ fontSize: 30, color: RED }}>※元本割れすることもあります</span></Chip></div></Pop></Abs> : null}
    {/* 人物 */}
    <Abs x={300} y={520}><Person n="kn18_family_baby" s={480} at={T("k03")} out={T("k04") - 0.15} /></Abs>
    <Abs x={740} y={600}><Person n="kn18_family_baby" s={270} at={T("k04") - 0.05} out={T("k05") - 0.2} /></Abs>
    {t < T("k05") + 0.2 && t >= T("k04") ? <Abs x={90} y={640}><Pop at={T("k04")} out={T("k05") - 0.3}><div style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 18, padding: "10px 18px", ...K, fontSize: 28, color: INK, lineHeight: 1.45, boxShadow: "0 10px 22px rgba(90,70,20,0.12)" }}>0歳の娘<br />共働きの家<br /><span style={{ color: DEP }}>こどもNISA</span><br /><span style={{ fontSize: 24, color: SUB }}>2027年1月から</span></div></Pop></Abs> : null}
    <Abs x={760} y={760}><Person n="kn18_parents_relief" s={240} at={T("k08")} out={T("k10") + 0.2} /></Abs>
    {/* 中学まで・中学から・18歳 */}
    {t >= T("k11") && t < T("k15") ? <Abs x={0} y={408} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k11") + 0.4} out={T("k15") - 0.3}><div style={{ display: "inline-block", background: "#fff", border: `3px solid ${SUB}`, borderRadius: 14, padding: "6px 18px", ...K, fontSize: 30, color: INK, lineHeight: 1.35 }}>{t < T("k12") ? <>正確には <span style={{ color: DEP }}>小6の1月</span> から<br /><span style={{ fontSize: 26, color: SUB }}>（その年3月31日に12歳）例外：災害・病気など</span></> : t < T("k14") ? <>使い道：<span style={{ color: DEP }}>本人の教育費・生活費</span><br /><span style={{ fontSize: 26, color: SUB }}>手続きは親・本人の同意の書類が必要</span></> : <>18歳の年から<br /><span style={{ fontSize: 26, color: SUB }}>本人の大人のNISAへ自動で移る</span></>}</div></Pop></Abs> : null}
    {t >= T("k12") + 0.3 && t < T("k14") ? <Abs x={110} y={1070} style={{ display: "flex", gap: 24, width: 860, justifyContent: "center" }}>
      <DrawIn at={T("k12") + 0.4} w={400} h={150} c={DEP}><div style={{ width: 400, height: 150, background: "#fff", border: `5px solid ${DEP}`, borderRadius: 20, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}><Icon k="check" s={70} c={GRN} at={T("k12") + 1.4} /><div style={{ ...K, fontSize: 32, color: INK, lineHeight: 1.3 }}>使い道が<br />学費・生活費</div></div></DrawIn>
      <DrawIn at={T("k13")} w={400} h={150} c={RED}><div style={{ width: 400, height: 150, background: "#fff", border: `5px solid ${RED}`, borderRadius: 20, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}><Icon k="check" s={70} c={GRN} at={T("k13") + 0.9} /><div style={{ ...K, fontSize: 32, color: INK, lineHeight: 1.3 }}>娘の同意<br /><span style={{ fontSize: 24, color: SUB }}>（同意の書類）</span></div></div></DrawIn>
    </Abs> : null}
    <Abs x={730} y={560}><Person n="kn18_girl_consent" s={280} at={T("k12") + 0.2} out={T("k14") - 0.1} /></Abs>
    {/* 18歳：ふたが開いて娘の手へ */}
    <Abs x={700} y={520}><Person n="kn18_girl_job" s={400} at={T("k15")} out={T("k17") - 0.1} /></Abs>
    {t >= T("k15") && t < T("k17") ? <Abs x={110} y={620}><Pop at={T("k15")} out={T("k17") - 0.3}><Chip c={DEP} fs={36}>高3の冬</Chip></Pop></Abs> : null}
    <Abs x={700} y={510}><Person n="kn18_girl_spend" s={420} at={T("k17")} out={T("k19") - 0.1} /></Abs>
    {t >= T("k18") && t < T("k19") + 0.3 ? <Abs x={110} y={600} style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center", opacity: 1 - grow(f, T("k19"), 8) }}>
      <Icon k="car" s={150} c={INK} at={T("k18") + 0.1} />
      <Icon k="bag" s={130} c={PINK} at={T("k18") + 0.7} />
    </Abs> : null}
    {/* 教育資金のつもり → 娘のお金 */}
    <Abs x={760} y={620}><Person n="kn18_mom_speechless" s={240} at={T("k19")} out={T("k21") - 0.1} /></Abs>
    {t >= T("k19") + 0.2 && t < T("k21") ? <Abs x={0} y={1085} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k19") + 0.2} out={T("k21") - 0.3}><div style={{ position: "relative", display: "inline-block" }}><Chip c={SUB} fs={34} dash>教育資金のつもり</Chip>
      {t >= T("k20") + 0.3 ? <div style={{ position: "absolute", left: -6, right: -6, top: "48%", height: 6, background: RED, transformOrigin: "0 50%", transform: `scaleX(${grow(f, T("k20") + 0.3, 8)})`, borderRadius: 3 }} /> : null}</div></Pop></Abs> : null}
    {/* 問い */}
    {t >= T("k21") && t < T("k22") + 0.2 ? <Abs x={110} y={540}><Pop at={T("k21")} out={T("k22") - 0.2}><div style={{ width: 860, padding: "34px 20px", background: "#fff", border: `6px solid ${INK}`, borderRadius: 28, textAlign: "center", boxSizing: "border-box", boxShadow: "0 18px 36px rgba(90,70,20,0.18)" }}>
      <div style={{ ...K, fontSize: 52, color: INK, lineHeight: 1.35 }}>教育資金を<br /><span style={{ color: DEP }}>こどもNISA</span>で<br />貯めようとしていませんか？</div>
    </div></Pop></Abs> : null}
    {/* 後半：親のびん */}
    {showParent ? <div style={{ position: "absolute", left: 780 - JW / 2, top: jy, transform: `scale(0.72)`, transformOrigin: "50% 0%", opacity: 1 - parentOut }}>
      <Jar v={parentV} tag="名義：親" tagC={GRN} drawAt={T("k22") + 0.4} label="パパとママのNISA" labelC={GRN} capC={GRN} frameLabel={false} />
    </div> : null}
    {t >= T("k22") && t < T("k23") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k22") + 0.6} out={T("k23") - 0.2}><span style={{ ...K, fontSize: 40, color: SUB }}>同じ <span style={{ color: GOLDD, fontSize: 56 }}>1,000万円超</span></span></Pop></Abs> : null}
    {/* 進学するなら学費だけ */}
    {t >= T("k23") && t < T("k25") ? (() => {
      const p = grow(f, T("k23") + 0.9, 18);
      return <>
        <div style={{ position: "absolute", left: 710 + p * 160, top: 700 - p * 440, opacity: t < T("k24") ? 1 : 1 - grow(f, T("k24"), 8), transform: `scale(${1 - p * 0.15})` }}>
          <div style={{ width: 140, height: 90, borderRadius: 14, background: `linear-gradient(160deg, #FFE9A6, ${GOLD})`, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 32, color: INK }}>学費</div>
        </div>
        <Abs x={840} y={200}><Pop at={T("k23") + 0.5} out={T("k24") - 0.2}><div style={{ textAlign: "center" }}><Icon k="school" s={120} at={T("k23") + 0.5} /><div style={{ ...K, fontSize: 30, color: INK }}>大学</div></div></Pop></Abs>
      </>;
    })() : null}
    <Abs x={390} y={930}><Person n="kn18_parents_tuition" s={300} at={T("k23")} out={T("k24") - 0.1} /></Abs>
    {t >= T("k24") && t < T("k25") ? <Abs x={600} y={700} style={{ width: 360, textAlign: "center" }}><Pop at={T("k24") + 0.4} out={T("k25") - 0.3}><Chip c={GRN} fs={34}>夫婦の老後のお金</Chip></Pop></Abs> : null}
    <Abs x={390} y={930}><Person n="kn18_parents_travel" s={300} at={T("k24") + 0.3} out={T("k25") - 0.1} /></Abs>
    {t >= T("k23") && t < T("k24") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k23") + 0.1} out={T("k24") - 0.2}><span style={{ ...K, fontSize: 42, color: INK }}>進学するなら <span style={{ color: GRN }}>学費の分だけ売る</span></span></Pop></Abs> : null}
    {t >= T("k24") && t < T("k25") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k24") + 0.1} out={T("k25") - 0.2}><span style={{ ...K, fontSize: 42, color: INK }}>進学しないなら <span style={{ color: GRN }}>そのまま</span></span></Pop></Abs> : null}
    {/* こどもNISAは「渡すお金」 */}
    {t >= T("k26") && t < T("k27") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k26")} out={T("k27") - 0.1}><span style={{ ...K, fontSize: 48, color: INK }}>いらない<span style={{ color: SUB }}>わけではない</span></span></Pop></Abs> : null}
    {t >= T("k27") && t < T("k31") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k27") + 0.2} out={T("k31") - 0.3}><span style={{ ...K, fontSize: 56, color: INK }}>月 <span style={{ color: GOLDD }}>5,000円</span></span></Pop></Abs> : null}
    {t >= T("k27") + 0.8 && t < T("k31") ? <Abs x={110} y={1080} style={{ width: 860, textAlign: "center" }}><Pop at={T("k27") + 0.8} out={T("k31") - 0.3}><Chip c={PINK} fs={36}>あなたの将来のお金だよ</Chip></Pop></Abs> : null}
    {/* 月5,000円がコツコツ入っていく */}
    {[0, 1, 2, 3, 4].map((i) => <CoinArc key={"m" + i} at={T("k27") + 1.0 + i * 0.55} x0={250 + i * 25} y0={480} x1={540} y1={780} h={140} dur={0.5} s={44} label={i === 0 ? "+5,000円" : undefined} seed={i + 11} />)}
    {/* 選択肢が広がる（かもしれない）：びんから枝が3本 */}
    {t >= T("k27b") && t < T("k28") + 0.3 ? (() => {
      const items: [string, number, number][] = [["進学", 790, 600], ["留学", 830, 760], ["やりたいこと", 790, 920]];
      const o = 1 - grow(f, T("k28") - 0.15, 8);
      return <div style={{ position: "absolute", inset: 0, opacity: o }}>
        <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {items.map(([, x, y], i) => { const p = grow(f, T("k27b") + 0.2 + i * 0.25, 12); return <path key={i} d={`M650 790 C 700 790 ${x - 90} ${y + 30} ${x - 40} ${y + 30}`} fill="none" stroke={PINK} strokeWidth={6} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${p} 1` }} />; })}
        </svg>
        {items.map(([w, x, y], i) => <Abs key={w} x={x - 40} y={y} ><Pop at={T("k27b") + 0.45 + i * 0.25} origin="0% 50%"><Chip c={PINK} fs={32}>{w}</Chip></Pop></Abs>)}
      </div>;
    })() : null}
    {/* 一緒に画面を見る */}
    <Abs x={740} y={560}><Person n="kn18_mom_daughter_study" s={250} at={T("k28")} out={T("k31") - 0.1} /></Abs>
    {t >= T("k28") + 0.3 && t < T("k31") ? <Abs x={110} y={560}><Pop at={T("k28") + 0.3} out={T("k31") - 0.3}>
      <div style={{ position: "relative", width: 230, height: 400, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxSizing: "border-box", overflow: "hidden" }}>
        <svg width={216} height={386} style={{ position: "absolute", left: 0, top: 0 }}>
          {(() => { const pts: string[] = []; const n = 40; const sh = (f / 4); for (let i = 0; i <= n; i++) { const x = 10 + i * (196 / n); const y = 250 - i * 3 - Math.sin((i + sh) / 3) * 30 - Math.sin((i + sh) / 1.7) * 12; pts.push(`${x},${y}`); } return <polyline points={pts.join(" ")} fill="none" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />; })()}
          <text x={108} y={44} textAnchor="middle" fontSize={26} fontWeight={900} fill={INK} fontFamily={FONT}>こどもNISA</text>
        </svg>
      </div>
    </Pop></Abs> : null}
    {t >= T("k30") && t < T("k31") ? <Abs x={110} y={990}><Pop at={T("k30") + 0.1} out={T("k31") - 0.3}><Chip c={GRN} fs={34}>お金の勉強</Chip></Pop></Abs> : null}
    {/* 2つのびんの役割 */}
    {t >= T("k31") ? <>
      <Abs x={560} y={1010} style={{ width: 440, textAlign: "center" }}><Pop at={T("k32") + 0.3} out={T("k37") - 0.2}><Chip c={GRN} fs={30}>教育費<br /><span style={{ fontSize: 26 }}>使い道を親が決めやすい</span></Chip></Pop></Abs>
    </> : null}
    {/* 夫婦で目的を決める */}
    {t >= T("k37") ? <Abs x={0} y={395} style={{ width: 1080, textAlign: "center" }}><Pop at={T("k37") + 0.1}><span style={{ ...K, fontSize: 48, color: INK }}><span style={{ color: GRN }}>新NISA</span> と <span style={{ color: DEP }}>こどもNISA</span></span></Pop></Abs> : null}
    {t >= T("k38") ? <>
      <Abs x={300 - 160} y={700} style={{ width: 320, textAlign: "center" }}><Pop at={T("k38") + 0.2} out={T("k39") + 0.15}><Chip c={INK} fs={34} dash>目的：？</Chip></Pop></Abs>
      <Abs x={780 - 160} y={700} style={{ width: 320, textAlign: "center" }}><Pop at={T("k38") + 0.5} out={T("k39") + 0.15}><Chip c={INK} fs={34} dash>目的：？</Chip></Pop></Abs>
    </> : null}
    {t >= T("k39") + 0.3 ? <>
      <Abs x={300 - 160} y={690} style={{ width: 320, textAlign: "center" }}><Pop at={T("k39") + 0.35}><Chip c={PINK} fs={30}>子どもの将来<br />・お金の勉強</Chip></Pop></Abs>
      <Abs x={780 - 160} y={690} style={{ width: 320, textAlign: "center" }}><Pop at={T("k39") + 0.6}><Chip c={GRN} fs={30}>教育費<br />・夫婦の老後</Chip></Pop></Abs>
    </> : null}
    <Abs x={360} y={880}><Person n="kn18_couple_talk" s={360} at={T("k38") + 0.1} /></Abs>

  </>;
};

// 字幕：1字ずつ光って定着 → 次の行の直前にぼけて消える
const splitAt = (plain: string) => {
  if (plain.length <= 17) return -1;
  const ci = [...plain].map((c, i) => (c === "、" ? i + 1 : -1)).filter((i) => i > 3 && i < plain.length - 3);
  if (ci.length) return ci.reduce((a, b) => (Math.abs(b - plain.length / 2) < Math.abs(a - plain.length / 2) ? b : a));
  const P = "はをにでがのてらもや";
  let best = -1, bd = 99;
  for (let i = 4; i < plain.length - 3; i++) { if (!P.includes(plain[i - 1])) continue; const d = Math.abs(i - plain.length / 2); if (d < bd) { bd = d; best = i; } }
  return best;
};
const TypeCap: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  SUBS.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > END || t < TEND("k02") + 0.1) return null;
  const [st, raw] = SUBS[i];
  const nx = i + 1 < SUBS.length ? SUBS[i + 1][0] : END;
  const out = interpolate(t, [nx - 0.14, nx], [0, 1], clamp);
  const chars: { ch: string; m: string }[] = [];
  let m = "";
  let mbr = -1;
  for (const ch of raw) { if (ch === "|") { mbr = chars.length; continue; } if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m }); }
  const br = mbr >= 0 ? mbr : splitAt(chars.map((c) => c.ch).join(""));
  const lines = br < 0 ? [chars] : [chars.slice(0, br), chars.slice(br)];
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = Math.min(48, Math.floor(840 / Math.max(1, longest)));
  let idx = 0;
  return <div style={{ position: "absolute", left: 100, right: 100, top: 1340, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const d = t - (st + (idx++) * 0.035);
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: fs, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? Math.round(fs * 1.1) : fs, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)` }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};

const sf = (file: string, t: number, volume = 0.15) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => [
  sf("u02s", T("k03") + 0.5), sf("u02s", T("k04") + 0.1),
  ...[0, 1, 2, 3, 4].map((i) => sf("u10", T("k04") + 1.35 + i * 0.45, i ? 0.09 : 0.12)),
  sf("u02s", TEND("k05") - 0.4), sf("u05s", TEND("k07") - 0.2, 0.14), sf("u02s", T("k08") + 0.2),
  sf("u02s", T("k11") + 0.1), sf("u02s", T("k12") + 0.4), sf("u02s", T("k13")), sf("u02s", T("k14") + 0.6),
  sf("u02s", T("k17")), sf("u02s", T("k21")), sf("u03s", T("k22") - 0.1, 0.14), sf("u02s", T("k23") + 0.9), sf("u02s", T("k24") + 0.4),
  sf("u02s", T("k27") + 0.4), ...[0, 1, 2, 3, 4].map((i) => sf("u10", T("k27") + 1.45 + i * 0.55, i ? 0.07 : 0.1)), sf("u02s", T("k30") + 0.1), sf("u02s", T("k32") + 0.3), sf("u02s", T("k27b") + 0.3), sf("u04", T("k39"), 0.14),
];
export const KODOMO_NISA_FRAMES = F(END + 0.4);
export const KodomoNisaReel: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const { zk, tx, ty } = camZoom(t);
  const sway = Math.sin(f / 37) * 5, swayY = Math.cos(f / 47) * 6;
  const titleTab = t >= TEND("k02") + 0.5;
  return (
    <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
      <Audio src={staticFile("kodomo-nisa-narration.wav")} />
      <SfxTrack cues={CUES()} />
      <div style={{ position: "absolute", left: -300, top: -400, width: 1680, height: 2700, background: A2.bg, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)", transform: `translate(${sway}px, ${swayY}px)` }} />
      <AbsoluteFill style={{ transform: `translate(${sway}px, ${swayY}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${zk})` }}>
          <Stage />
        </div>
        <Spot />
        <Cover />
        {titleTab ? <Abs x={110} y={150}><Pop at={TEND("k02") + 0.5} from={0.8}><span style={{ display: "inline-block", background: CREAM, border: `4px solid ${INK}`, borderLeft: `18px solid ${PINK}`, borderRadius: 12, padding: "4px 18px", ...K, fontSize: 28, color: INK }}>もしも こどもNISAの600万円を 18歳が自由に使えたら</span></Pop></Abs> : null}
      </AbsoluteFill>
      {t >= T("k04") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}>
        <div style={{ ...K, fontSize: 30, color: INK, background: "#FFFDF6", borderRadius: 12, padding: "4px 18px", whiteSpace: "nowrap" }}>※こどもNISA：2027年1月開始・年60万円・上限600万円</div>
      </div> : null}
      {t >= TEND("k02") + 0.1 ? <div style={{ position: "absolute", left: 100, width: 880, top: 1322, height: 160, borderRadius: 40, background: "#FFFDF6", boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} /> : null}
      <TypeCap />
    </AbsoluteFill>
  );
};
