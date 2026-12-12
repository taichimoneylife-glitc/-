import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, SER } from "../components/zukaiKit";
import { B } from "../MileLifePlan";

// ════════════════════════════════════════════════════════════════════
//  もしもシリーズ①（別枠・いつもの黄色いノートの図解リールとは混ぜない）
//  もしも年収700万円の人が5,500万円の家を買ったら（自動音声 public/moshi-house-narration.wav 74.9秒）
//  設計書：assets/moshi/house_blueprint.md
//  舞台は最後まで1つ＝「1か月のお金の棚」（上に家・まん中にコイン1枚1万円・下に家族）
//  夜の紺〜紫の背景＋光る線画。上に「今の一言」だけ。
// ════════════════════════════════════════════════════════════════════
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const WHITE = "#F4F1FF", RED = "#FF5A6E", ORG = "#FFA94D", GRN = "#3BE8A0", BLUE = "#5AB4FF", GRAY = "#6B6782", GOLD = "#FFD25A";
const glow = (c: string, a = 1) => `drop-shadow(0 0 ${4 * a}px ${c}) drop-shadow(0 0 ${12 * a}px ${c}aa)`;
const tt = (f: number) => f / 30;
const pop = (f: number, at: number) => interpolate(f - F(at), [0, 4, 8], [0, 1.15, 1], clamp);

// ── 背景：夜のグラデ＋遠近の床 ──
const Stage: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #2A2350 0%, #151230 55%, #0B0A1A 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
      {Array.from({ length: 15 }).map((_, i) => { const x = -400 + i * 135; return <line key={i} x1={540 + (x - 540) * 0.25} y1={1400} x2={x} y2={1920} stroke="#7B6CF0" strokeWidth={2} />; })}
      {Array.from({ length: 8 }).map((_, i) => { const y = 1400 + Math.pow(i / 7, 1.8) * 520; return <line key={i} x1={0} x2={1080} y1={y} y2={y} stroke="#7B6CF0" strokeWidth={2} />; })}
    </svg>
  </AbsoluteFill>
);

// ── 上の「今の一言」（!赤! *緑* #青#） ──
const PH: [number, string][] = [
  [0.0, "もしも*年収700万円*の人が"], [2.34, "!5,500万円!の家を買ったら"], [4.94, "審査が通る#銀行#はあります"],
  [7.56, "夫は33歳の会社員"], [9.72, "妻と、2歳と0歳の子ども"], [12.22, "「この年収なら#大丈夫#ですよ」"], [14.2, "と言われて、35年ローン"],
  [16.78, "毎月の返済は、!約16万円!"], [20.32, "銀行が計算するのは、#額面#の年収"], [23.24, "年収で割ると、#約27%#"], [25.98, "余裕に見えます"],
  [28.04, "でも、家族が使えるのは*手取り*"], [30.92, "手取りで割ると、!35.6%!"], [34.16, "火災保険、固定資産税、修繕費も"],
  [39.32, "無理なく返せるのは"], [40.76, "年収の*5〜6倍*が目安の1つ"], [44.16, "*3,500万円*なら、毎月約10万円"],
  [47.8, "その差、毎月*5万8,000円*があれば"], [50.8, "子どもを*習い事*に通わせられる"], [52.82, "*大学*のお金を貯められる"], [55.34, "*老後資金*も貯められる"], [57.76, "年に1回、家族で*旅行*にも行ける"],
  [60.76, "銀行が見ているのは"], [62.18, "貸したお金が#返ってくるか#"], [64.7, "家族の暮らしまでは!見ていません!"],
  [67.2, "借りられる額ではなく"], [69.78, "今後かかる費用を把握した上で"], [72.66, "*ゆとりを持って返せる金額*で"],
];
const END = 75.2;
const COL: Record<string, string> = { "!": RED, "*": GRN, "#": BLUE };
const parse = (s: string) => { const out: { t: string; c: string }[] = []; let cur = "", mode = ""; for (const ch of s) { if (COL[ch]) { if (cur) out.push({ t: cur, c: mode }); cur = ""; mode = mode === ch ? "" : ch; } else cur += ch; } if (cur) out.push({ t: cur, c: mode }); return out; };
const Phrase: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1; PH.forEach(([s], k) => { if (t >= s) i = k; });
  if (i < 0 || t > END) return null;
  const [s0, raw] = PH[i];
  const segs = parse(raw);
  const total = segs.reduce((n, g) => n + g.t.length, 0);
  const size = total > 15 ? 64 * 15 / total + 6 : 64;
  let idx = 0;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 300, textAlign: "center", whiteSpace: "nowrap" }}>
      {segs.map((g, gi) => <span key={gi}>{Array.from(g.t).map((ch, k) => {
        const p = interpolate(f - F(s0) - idx++ * 0.8, [0, 4], [0, 1], clamp);
        return <span key={k} style={{ display: "inline-block", ...K, fontSize: size, color: g.c ? COL[g.c] : WHITE, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: g.c ? glow(COL[g.c], 0.7) : "drop-shadow(0 3px 6px rgba(0,0,0,0.6))" }}>{ch}</span>;
      })}</span>)}
    </div>
  );
};

// ── 家（光る線で描かれる・値段が段で動く） ──
const House: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const draw = interpolate(f, [F(0.2), F(1.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const shrink = interpolate(f, [F(44.16), F(44.16) + 14], [0.82, 0.62], { ...clamp, easing: OUT });
  const fs = Math.floor(f / 3) * 3;
  const price = t < 44.16 ? Math.round(interpolate(fs, [F(2.34), F(2.34) + 18], [0, 5500], clamp) / 10) * 10 : Math.round(interpolate(fs, [F(44.16), F(44.16) + 15], [5500, 3500], clamp) / 10) * 10;
  const c = t >= 44.16 ? GRN : WHITE;
  return (
    <div style={{ position: "absolute", left: 230, top: 400, width: 300, height: 300, transform: `scale(${shrink})`, transformOrigin: "50% 0%" }}>
      <svg width={300} height={260} style={{ filter: glow(c) }}>
        {["M20 120 L150 20 L280 120", "M50 100 L50 250 L250 250 L250 100", "M125 250 L125 175 L175 175 L175 250", "M75 130 L115 130 L115 165 L75 165 Z", "M185 130 L225 130 L225 165 L185 165 Z", "M215 70 L215 40 L240 40 L240 90"].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, draw * 1.6 - i * 0.12))} />
        ))}
      </svg>
      {t >= 2.34 ? <div style={{ position: "absolute", left: -40, width: 380, top: 254, textAlign: "center", ...SER, fontSize: 60, color: t >= 44.16 ? GRN : RED, filter: glow(t >= 44.16 ? GRN : RED, 0.6), transform: `scale(${1 / shrink})` }}>{price.toLocaleString("ja-JP")}<span style={{ ...K, fontSize: 30 }}>万円</span></div> : null}
      {t >= 14.76 && t < 39.3 ? <div style={{ position: "absolute", left: 300, top: 60, whiteSpace: "nowrap", ...K, fontSize: 34, color: WHITE, opacity: pop(f, 14.76) > 0 ? 1 : 0, transform: `scale(${pop(f, 14.76)})` }}>35年ローン</div> : null}
    </div>
  );
};

// ── 銀行（青） ──
const Bank: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={200 * s} height={180 * s} viewBox="0 0 200 180" style={{ position: "absolute", left: x, top: y, filter: glow(BLUE) }}>
    <path d="M10 60 L100 10 L190 60 Z" fill="none" stroke={BLUE} strokeWidth={7} strokeLinejoin="round" />
    {[40, 80, 120, 160].map((px) => <line key={px} x1={px} y1={75} x2={px} y2={145} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />)}
    <line x1={15} y1={160} x2={185} y2={160} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

// ── コイン（1枚＝1万円） ──
const N = 58, COLS = 12, CS = 62, STEP = 74, GX = 96, GY = 790;
const pos = (i: number) => ({ x: GX + (i % COLS) * STEP, y: GY + Math.floor(i / COLS) * STEP });
const ICONS = [{ at: 50.8, label: "習い事", from: 10 }, { at: 52.82, label: "大学", from: 11 }, { at: 55.34, label: "老後", from: 12 }, { at: 57.76, label: "旅行", from: 13 }];
const IX = (k: number) => 556 + k * 74, IY = 1190;
const coinState = (i: number, t: number) => {
  if (i >= 45 && t >= 28.66) return "gone";
  if (i < 16) {
    if (t >= 46.48 + (i - 10) * 0.07 && i >= 10) return "green";
    if (t >= 18.36 + i * 0.05) return "red";
  }
  if (i === 16 && t >= 35.12) return "org";
  if (i === 17 && t >= 36.0) return "org";
  if (i === 18 && t >= 37.3) return "org";
  if (i >= 45 && t >= 28.04) return "gray";
  return "white";
};
const Coins: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 16.78) return null;
  const fr = t < 28.66 ? 5 : 4;
  const fh = interpolate(f, [F(28.66), F(28.66) + 10], [5, 4], { ...clamp, easing: OUT });
  const frameC = t < 28.04 ? BLUE : WHITE;
  const dimFam = t >= 67.2 ? 0.25 : 1;
  void fr;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: dimFam }}>
      {/* 枠 */}
      <div style={{ position: "absolute", left: GX - 18, top: GY - 18, width: COLS * STEP - STEP + CS + 36, height: (fh - 1) * STEP + CS + 36, border: `4px solid ${frameC}`, borderRadius: 22, filter: glow(frameC, 0.7), opacity: interpolate(f - F(17.0), [0, 8], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: GX - 18, top: GY - 66, ...K, fontSize: 32, color: frameC, filter: glow(frameC, 0.5) }}>{t < 28.04 ? (t >= 20.32 ? "銀行が見る 額面 月約58万円" : "1か月 月約58万円（額面）") : "家族が使える 手取り 月約45万円"}</div>
      {Array.from({ length: N }).map((_, i) => {
        const p = pos(i);
        const st = coinState(i, t);
        const k = interpolate(f - F(16.9) - i * 0.6, [0, 4, 7], [0, 1.2, 1], clamp);
        let dy = 0, o = 1, rot = 0;
        if (st === "gone" || (i >= 45 && t >= 28.04)) { const d = Math.max(0, f - F(28.04) - (i - 45) * 0.8); dy = d * d * 0.9; o = Math.max(0, 1 - d / 22); rot = d * 8; }
        const flew = ICONS.find((q) => q.from === i && t >= q.at);
        if (flew) {
          const q = interpolate(f - F(flew.at), [0, 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          const k2 = ICONS.indexOf(flew);
          const tx = IX(k2) + 4 - p.x, ty = IY + 4 - p.y;
          if (q >= 1) return null;
          return <div key={i} style={{ position: "absolute", left: p.x + tx * q, top: p.y + ty * q - Math.sin(q * Math.PI) * 120, width: CS, height: CS, borderRadius: "50%", border: `5px solid ${GRN}`, background: `${GRN}33`, filter: glow(GRN) }} />;
        }
        const c = st === "red" ? RED : st === "green" ? GRN : st === "org" ? ORG : st === "gray" || st === "gone" ? GRAY : WHITE;
        const lit = st === "green" && t >= 49.18 && t < 60.7 ? 1 + 0.6 * Math.sin(f / 3) : 1;
        if (o <= 0) return null;
        return <div key={i} style={{ position: "absolute", left: p.x, top: p.y + dy, width: CS, height: CS, borderRadius: "50%", border: `5px solid ${c}`, background: st === "white" ? "transparent" : `${c}33`, transform: `scale(${k}) rotate(${rot}deg)`, opacity: o, filter: st === "gray" || st === "gone" ? undefined : glow(c, 0.6 * lit), display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: c }}>{st === "white" || st === "gray" || st === "gone" ? "" : "¥"}</div>;
      })}
    </div>
  );
};

// ── 家族（線画）＋叶うことのアイコン ──
const Person: React.FC<{ x: number; h: number; at: number; c?: string }> = ({ x, h, at, c = WHITE }) => {
  const f = useCurrentFrame();
  const k = pop(f, at);
  if (k <= 0) return null;
  const r = h * 0.2;
  return (
    <svg width={h * 0.8} height={h + 10} style={{ position: "absolute", left: x, top: 1330 - h, transform: `scale(${k})`, transformOrigin: "50% 100%", filter: glow(c, 0.6) }}>
      <circle cx={h * 0.4} cy={r + 4} r={r} fill="none" stroke={c} strokeWidth={5} />
      <path d={`M${h * 0.08} ${h + 4} Q${h * 0.08} ${r * 2 + 14} ${h * 0.4} ${r * 2 + 14} Q${h * 0.72} ${r * 2 + 14} ${h * 0.72} ${h + 4}`} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};
const IconSvg: React.FC<{ k: number }> = ({ k }) => {
  const d = [
    "M20 40 L20 12 L44 6 L44 34 M20 40 a7 6 0 1 1 -1 -1 M44 34 a7 6 0 1 1 -1 -1", // 音符（習い事）
    "M4 22 L30 10 L56 22 L30 34 Z M16 28 L16 40 Q30 48 44 40 L44 28 M56 22 L56 36", // 大学の帽子
    "M10 32 a20 16 0 1 0 40 0 a20 16 0 1 0 -40 0 M22 18 L18 10 M44 30 L52 28 M24 46 L24 52 M38 46 L38 52 M28 16 L36 16", // ブタの貯金箱
    "M6 34 L54 22 Q60 20 58 26 L12 40 Z M26 30 L36 12 L42 13 L38 27 M14 36 L10 46 L16 45 L22 35", // 飛行機
  ][k];
  return <svg width={62} height={56} viewBox="0 0 62 56"><path d={d} fill="none" stroke={GRN} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
const Family: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const o = t >= 67.2 ? 0.3 : 1;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <Person x={110} h={140} at={7.56} />
      <Person x={220} h={130} at={9.72} />
      <Person x={322} h={92} at={10.44} />
      <Person x={400} h={64} at={10.96} />
      {t >= 8.12 && t < 16.7 ? <div style={{ position: "absolute", left: 104, top: 1338, ...K, fontSize: 26, color: WHITE, opacity: pop(f, 8.12) }}>夫33歳・妻・2歳・0歳</div> : null}
      {ICONS.map((q, k) => {
        const s = interpolate(f - F(q.at) - 12, [0, 4, 8], [0, 1.25, 1], clamp);
        if (s <= 0) return null;
        return (
          <div key={k} style={{ position: "absolute", left: IX(k) - 4, top: IY, width: 70, textAlign: "center", transform: `scale(${s})`, filter: glow(GRN, 0.8) }}>
            <IconSvg k={k} />
            <div style={{ ...K, fontSize: 22, color: GRN, whiteSpace: "nowrap" }}>{q.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── 割合の札（27% → 35.6%） ──
const Ratio: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 24.44 || t >= 39.3) return null;
  const fs = Math.floor(f / 3) * 3;
  const bad = t >= 32.14;
  const v = bad ? interpolate(fs, [F(32.14), F(32.14) + 9], [27.4, 35.6], clamp) : interpolate(fs, [F(24.44), F(24.44) + 12], [0, 27], clamp);
  const sh = bad && f < F(32.14) + 14 ? Math.sin(f * 2.4) * 8 * (1 - (f - F(32.14)) / 14) : 0;
  const c = bad ? RED : BLUE;
  const o = 1 - interpolate(t, [38.9, 39.3], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 620, top: 440, width: 380, textAlign: "center", opacity: o, transform: `translateX(${sh}px) scale(${pop(f, bad ? 32.14 : 24.44) || 1})` }}>
      <div style={{ ...B, fontSize: 28, color: c }}>{bad ? "手取りで割ると" : "額面で割ると"}</div>
      <div style={{ ...SER, fontSize: 120, color: c, filter: glow(c), lineHeight: 1.05 }}>{bad ? v.toFixed(1) : Math.round(v)}<span style={{ fontSize: 60 }}>%</span></div>
      {!bad && t >= 25.98 ? <div style={{ ...K, fontSize: 30, color: GRN, opacity: pop(f, 25.98) }}>余裕に見える？</div> : null}
      {bad ? <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 6 }}>{[["火災保険", 35.12], ["固定資産税", 36.0], ["修繕費", 37.3]].map(([l, a]) => (t >= (a as number) ? <span key={l as string} style={{ border: `3px solid ${ORG}`, color: ORG, borderRadius: 12, padding: "2px 10px", ...K, fontSize: 24, transform: `scale(${pop(f, a as number)})`, filter: glow(ORG, 0.5) }}>{l}</span> : null))}</div> : null}
      {bad && t >= 38.0 ? <div style={{ ...B, fontSize: 24, color: ORG, marginTop: 6, opacity: pop(f, 38.0) }}>＋家の費用もかかる</div> : null}
    </div>
  );
};

// ── ひび・赤い点滅（悪い話） ──
const Alarm: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame();
  if (f < F(at) || f > F(until)) return null;
  const b = 0.5 + 0.5 * Math.sin((f - F(at)) / 2.2);
  const o = 1 - interpolate(f, [F(until) - 6, F(until)], [0, 1], clamp);
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(255,60,80,0) ${55 - 6 * b}%, rgba(255,60,80,${0.45 * o}) 100%)`, pointerEvents: "none" }} />;
};
const Crack: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < F(at) || f > F(at) + 50) return null;
  const p = interpolate(f - F(at), [0, 5], [0, 1], clamp), o = 1 - interpolate(f - F(at), [40, 50], [0, 1], clamp);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}><g transform={`translate(${x} ${y})`}>{["M0 0 L50 -30 L80 -28 L120 -70", "M0 0 L-45 -26 L-70 -60", "M0 0 L-30 40 L-80 55", "M0 0 L40 36 L60 90"].map((d, i) => <path key={i} d={d} fill="none" stroke={RED} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: glow(RED, 0.5) }} />)}</g></svg>;
};
// 良い話の放射線（ゆっくり回る）
const Rays: React.FC<{ at: number; until: number; cx: number; cy: number }> = ({ at, until, cx, cy }) => {
  const f = useCurrentFrame();
  if (f < F(at) || f > F(until) + 8) return null;
  const o = interpolate(f - F(at), [0, 6], [0, 1], clamp) * (1 - interpolate(f, [F(until), F(until) + 8], [0, 1], clamp));
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o * 0.5 }}><g transform={`translate(${cx} ${cy}) rotate(${(f - F(at)) * 0.5})`}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d="M0 0 L-60 -1400 L60 -1400 Z" fill={GRN} opacity={0.35} transform={`rotate(${i * 22.5})`} />)}</g></svg>;
};

// ── 札（中央の答え） ──
const Card: React.FC<{ at: number; until?: number; y: number; c: string; size?: number; children: React.ReactNode; strikeAt?: number }> = ({ at, until = 999, y, c, size = 48, children, strikeAt }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > until + 0.3) return null;
  const k = pop(f, at), o = 1 - interpolate(t, [until, until + 0.3], [0, 1], clamp);
  const st = strikeAt !== undefined ? interpolate(f - F(strikeAt), [0, 6], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", transform: `scale(${k})`, border: `5px solid ${c}`, borderRadius: 22, padding: "10px 34px", background: "rgba(10,8,30,0.85)", ...K, fontSize: size, color: c, filter: glow(c, 0.7), whiteSpace: "nowrap" }}>
        {children}
        {st > 0 ? <div style={{ position: "absolute", left: -10, top: "50%", height: 8, width: `${st * 105}%`, background: RED, borderRadius: 4, transform: "rotate(-4deg)" }} /> : null}
      </div>
    </div>
  );
};
const Foot: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 16.78 || t >= 60.7) return null;
  return (
    <div style={{ position: "absolute", left: 90, width: 740, top: 1372, ...B, fontSize: 22, lineHeight: 1.45, color: "#B9B4D6", opacity: interpolate(f - F(16.78), [0, 8], [0, 1], clamp) }}>
      ※金利1.2%（全期間同じと仮定）・35年・元利均等・ボーナス払いなしで計算。手取りは年約540万円の目安（家族構成などで変わります）{t >= 39.32 ? "。年収の5〜6倍は目安の1つで、正解ではありません" : ""}
    </div>
  );
};

// ── 本体 ──
const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const bankIn = interpolate(f, [F(4.94), F(4.94) + 10], [0, 1], { ...clamp, easing: OUT }) * (1 - interpolate(t, [16.3, 16.78], [0, 1], clamp));
  const bank2 = interpolate(f, [F(60.76), F(60.76) + 10], [0, 1], { ...clamp, easing: OUT }) * (1 - interpolate(t, [66.9, 67.2], [0, 1], clamp));
  const beam = interpolate(f, [F(61.2), F(61.2) + 10], [0, 1], clamp);
  const cut = interpolate(f, [F(64.7), F(64.7) + 8], [0, 1], clamp);
  const fade = t >= 67.2 ? 0.25 : 1;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: fade }}><House /></div>
      {bankIn > 0 ? <div style={{ position: "absolute", inset: 0, opacity: bankIn, transform: `translateX(${(1 - bankIn) * 300}px)` }}>
        <Bank x={680} y={470} />
        {t >= 5.92 ? <div style={{ position: "absolute", left: 700, top: 660, border: `5px solid ${BLUE}`, borderRadius: 14, padding: "2px 18px", ...K, fontSize: 40, color: BLUE, transform: `rotate(-8deg) scale(${interpolate(f - F(5.92), [0, 3, 6], [2, 0.9, 1], clamp)})`, filter: glow(BLUE, 0.6) }}>審査OK</div> : null}
        {t >= 12.22 && t < 14.6 ? <div style={{ position: "absolute", left: 560, top: 740, background: "rgba(90,180,255,0.15)", border: `3px solid ${BLUE}`, borderRadius: 18, padding: "8px 18px", ...K, fontSize: 28, color: WHITE, transform: `scale(${pop(f, 12.22)})` }}>この年収なら大丈夫ですよ</div> : null}
      </div> : null}
      <Coins />
      <Family />
      <Ratio />
      {t >= 40.76 && t < 47.6 ? <div style={{ position: "absolute", left: 560, top: 440, width: 480, whiteSpace: "nowrap", textAlign: "center", ...K, fontSize: 30, color: GRN, opacity: pop(f, 40.76) > 0 ? 1 : 0, filter: glow(GRN, 0.4) }}><div style={{ fontSize: 26, color: WHITE }}>無理なく返せる目安</div>年収700万円 × 5〜6倍<div style={{ ...SER, fontSize: 44 }}>＝3,500〜4,200万円</div></div> : null}
      {t >= 45.78 && t < 47.6 ? <div style={{ position: "absolute", left: 600, top: 690, width: 420, textAlign: "center", ...K, fontSize: 34, color: GRN, opacity: pop(f, 45.78) }}>毎月 約10万円</div> : null}
      <Rays at={49.18} until={50.8} cx={540} cy={940} />
      {t >= 49.18 && t < 60.7 ? <div style={{ position: "absolute", left: 600, top: 500, width: 420, textAlign: "center", transform: `scale(${pop(f, 49.18)})` }}><div style={{ ...K, fontSize: 30, color: WHITE }}>その差 毎月</div><div style={{ ...SER, fontSize: 104, color: GRN, filter: glow(GRN) }}>5.8<span style={{ fontSize: 50 }}>万円</span></div></div> : null}
      {/* 銀行の目：額面だけを見る */}
      {bank2 > 0 ? <div style={{ position: "absolute", inset: 0, opacity: bank2 }}>
        <Bank x={760} y={440} s={0.9} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><polygon points={`840,600 ${GX - 18},${GY - 18} ${GX + 860},${GY - 18 + 330 * beam}`} fill={BLUE} opacity={0.14 * beam} /></svg>
        {t >= 62.18 ? <div style={{ position: "absolute", left: 600, top: 650, ...K, fontSize: 32, color: BLUE, opacity: pop(f, 62.18) > 0 ? 1 : 0 }}>返ってくるか？</div> : null}
        {cut > 0 ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={840} y1={620} x2={840 - 380 * cut} y2={620 + 560 * cut} stroke={RED} strokeWidth={6} strokeDasharray="16 12" /></svg> : null}
        {t >= 65.2 ? <div style={{ position: "absolute", left: 360, top: 1150, ...K, fontSize: 90, color: RED, filter: glow(RED), transform: `scale(${pop(f, 65.2)})` }}>✕</div> : null}
        {t >= 65.2 ? <div style={{ position: "absolute", left: 470, top: 1110, ...K, fontSize: 30, color: RED, opacity: pop(f, 65.2) > 0 ? 1 : 0 }}>家族の暮らしは見ていない</div> : null}
      </div> : null}
      <Alarm at={32.14} until={34.0} />
      <Crack at={32.2} x={810} y={560} />
      {/* 最後の答え */}
      <Card at={68.48} y={620} c={GRAY} strikeAt={69.1}>借りられる額</Card>
      <Card at={69.78} y={790} c={ORG} size={44}>今後かかる費用を把握して</Card>
      <Card at={72.66} y={960} c={GRN} size={56}>ゆとりを持って返せる額で</Card>
      <Rays at={72.66} until={75.2} cx={540} cy={1010} />
      <Foot />
    </>
  );
};

// ── カメラ：ずっとゆっくり寄る＋山場でグッと ──
const KEYS: [number, number][] = [[0, 1], [32.14, 1.05], [33.0, 1.02], [49.18, 1.05], [50.4, 1.02], [72.66, 1.04]];
const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let s = 1;
  for (const [t, v] of KEYS) { const A = F(t); if (f < A) break; s = s + (v - s) * interpolate(f, [A, A + 8], [0, 1], { ...clamp, easing: OUT }); }
  const drift = 1 + 0.02 * (f / F(END));
  return <AbsoluteFill style={{ transform: `scale(${s * drift})`, transformOrigin: "50% 48%" }}>{children}</AbsoluteFill>;
};

// 効果音（u01〜u10・最初の1秒は鳴らさない・小さめ）
const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  sf("u02s", 2.34), sf("u05s", 5.92, 0.13), sf("u02s", 7.56), sf("u02s", 9.72), sf("u02s", 10.44), sf("u02s", 10.96),
  sf("u03s", 16.9), sf("u02s", 18.36), sf("u05s", 24.44, 0.13), sf("u03s", 28.04, 0.13), sf("u10", 32.14, 0.14),
  sf("u02s", 35.12), sf("u02s", 36.0), sf("u02s", 37.3), sf("u03s", 44.16, 0.13), sf("u02s", 46.48), sf("u04", 49.18, 0.13),
  sf("u05s", 50.8), sf("u05s", 52.82), sf("u05s", 55.34), sf("u05s", 57.76), sf("u03s", 60.76), sf("u03s", 65.2, 0.13),
  sf("u03s", 69.1), sf("u02s", 69.78), sf("u04", 72.66, 0.13),
];

export const MOSHI_HOUSE_FRAMES = F(END + 0.6);
export const MoshiHouseReel: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: "#0B0A1A" }}>
    <Audio src={staticFile("moshi-house-narration.wav")} />
    <SfxTrack cues={CUES} />
    <Stage />
    <Cam><Body /></Cam>
    <div style={{ position: "absolute", left: 60, top: 236, border: `3px solid #9C8CFF`, borderRadius: 999, padding: "2px 18px", ...K, fontSize: 24, color: "#C9BEFF" }}>もしもシリーズ</div>
    <Phrase />
  </AbsoluteFill>
);
