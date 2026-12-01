import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { B, GenSlot } from "../MileLifePlan";
import { SfxTrack } from "../components/sfx";
import { F, K, SER, At } from "../components/zukaiKit";
import { Captions } from "../BourakuReel";
import { Ripple, HandCircle } from "../components/marke";
import { clamp, OUTE, INK, RED, SUB, BND, Tag, Big, Head, Alarm, Crack } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしもシリーズ② 父が60歳で年金を繰り上げたら（自動音声・間を詰めた62.6秒 public/kuriage-narration.wav）
//  設計書：assets/moshi/kuriage_blueprint.md ／ 台本：assets/moshi/script_kuriage.md
//  主役＝父の年金の横棒（基礎85＋厚生115＝200万 → 24%減で152万）と、最後の連結図解「繰上げ → 5つの影響」
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, KISO = "#5FA8E0", KOSEI = "#F2A35E", GRAYB = "#B9B3A6", MOM = "#C79BD6";
const PXM = 4.3; // 1万円あたりの横幅
const HATCH = `repeating-linear-gradient(45deg, ${RED} 0 9px, #FFD8CF 9px 18px)`;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const yen1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString("ja-JP", { maximumFractionDigits: 1 });

const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
// 同じ場所で表情・場面を差し替え（ずっと小さく呼吸）
const Swap: React.FC<{ x: number; y: number; s: number; seq: [number, string][]; until: number }> = ({ x, y, s, seq, until }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < seq[0][0] || t >= until + 0.3) return null;
  let cur = seq[0]; seq.forEach((q) => { if (t >= q[0]) cur = q; });
  const inP = interpolate(f - F(seq[0][0]), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(t, [until, until + 0.3], [0, 1], clamp);
  const pop = interpolate(f - F(cur[0]), [0, 3, 7], [1.08, 0.96, 1], clamp);
  const breath = 1 + Math.sin(f / 14) * 0.012;
  const k = f - F(cur[0]);
  const sad = /regret|cane|photo|choose|locked/.test(cur[1]);
  // 明るい場面＝ぴょこっと跳ねる／落ち込む場面＝ずしっと沈んでつぶれる
  const hop = sad ? 0 : -Math.abs(Math.sin(k / 5)) * 14 * Math.max(0, 1 - k / 24);
  const sink = sad ? interpolate(k, [0, 4, 10], [-30, 14, 8], clamp) : 0;
  const squash = sad ? interpolate(k, [0, 4, 10], [1, 0.9, 1], clamp) : 1;
  const tilt = sad ? Math.sin(f / 18) * 1.5 : Math.sin(f / 11) * 2;
  return <div style={{ position: "absolute", left: x + (1 - inP) * 400, top: y + Math.sin(f / 9) * 4 + hop + sink, opacity: 1 - out, transform: `scale(${pop * breath}, ${pop * breath * squash}) rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}><Img n={cur[1]} s={s} /></div>;
};
const Lock: React.FC<{ s?: number; c?: string }> = ({ s = 56, c = INK }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 40 46"><path d="M10 20 V13 a10 10 0 0 1 20 0 V20" fill="none" stroke={c} strokeWidth={5} /><rect x={4} y={19} width={32} height={25} rx={5} fill={c} /><circle cx={20} cy={30} r={3.6} fill="#fff" /><rect x={18.5} y={31} width={3} height={7} fill="#fff" /></svg>
);
const Card: React.FC<{ c?: string; w?: number; children: React.ReactNode; bg?: string }> = ({ c = INK, w, children, bg = "#fff" }) => (
  <div style={{ width: w, background: bg, border: `5px solid ${c}`, borderRadius: 20, padding: "10px 20px", boxShadow: `5px 7px 0 ${INK}`, textAlign: "center", boxSizing: "border-box" }}>{children}</div>
);
const Small: React.FC<{ y: number; at: number; until: number; children: React.ReactNode }> = ({ y, at, until, children }) => (
  <At at={at} until={until} x={70} y={y} mode="fade"><div style={{ width: 920, ...B, fontSize: 24, color: SUB, textAlign: "center", lineHeight: 1.45 }}>{children}</div></At>
);

// ── 表紙（本の表紙のような1枚） ──
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > 3.0) return null;
  const go = interpolate(f, [F(2.42), F(2.42) + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zoom = 1 + 0.04 * Math.min(1, f / F(2.4));
  const l1 = "もしも父が60歳で", l2 = "年金を繰り上げたら";
  const n1 = Math.floor(interpolate(f, [2, F(1.3)], [0, l1.length], clamp)), n2 = Math.floor(interpolate(f, [F(1.3), F(2.25)], [0, l2.length], clamp));
  const col = (s: string, n: number, red: string[]) => {
    const vis = s.slice(0, n);
    const parts: React.ReactNode[] = []; let i = 0;
    while (i < vis.length) { const r = red.find((w) => s.startsWith(w, i)); if (r) { parts.push(<span key={i} style={{ color: RED }}>{vis.slice(i, i + r.length)}</span>); i += r.length; } else { parts.push(vis[i]); i++; } }
    return parts;
  };
  // 年金の棒が「ガシャン」と24%切り落とされる（1.05秒）
  const CUT = 1.05;
  const W = 560, cutW = W * 0.24;
  const barIn = interpolate(f, [F(0.15), F(0.15) + 10], [0, 1], { ...clamp, easing: OUTE });
  const k = f - F(CUT);
  const fall = k > 0 ? k * k * 1.6 : 0, rot = k > 0 ? k * 2.2 : 0;
  const slash = interpolate(k, [-3, 2], [0, 1], clamp);
  const st = k >= 0 ? interpolate(k, [0, 3, 7], [2.4, 0.9, 1], clamp) : 0;
  const tease = (i: number) => interpolate(f - F(1.75 + i * 0.1), [0, 3, 6], [0, 1.15, 1], clamp);
  const bigNum = Math.round(interpolate(k, [0, 8], [200, 152], { ...clamp, easing: OUTE }));
  return (
    <div style={{ position: "absolute", left: 90, top: 290, width: 900, height: 960, transform: `translate(${go * 380}px, ${-go * 470}px) scale(${zoom * (1 - go * 0.82)})`, opacity: 1 - interpolate(go, [0.7, 1], [0, 1], clamp), transformOrigin: "100% 0%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#FFFDF6", border: `8px solid ${INK}`, borderRadius: 26, boxShadow: `10px 14px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 56, background: RED, borderRight: `6px solid ${INK}` }} />
        <div style={{ position: "absolute", left: 56, right: 0, top: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(176,146,60,0.12) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
      </div>
      <div style={{ position: "absolute", left: 56, right: 0, top: 40, textAlign: "center", ...K, fontSize: 76, lineHeight: 1.28, color: INK, whiteSpace: "nowrap" }}>
        <div>{col(l1, n1, ["60歳"])}</div><div>{col(l2, n2, ["繰り上げたら"])}</div>
      </div>
      {/* 年金の棒 */}
      <div style={{ position: "absolute", left: 96, top: 262, opacity: barIn, ...K, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>父の年金 <span style={{ ...SER, fontSize: 56, color: k >= 0 ? RED : INK }}>年{bigNum}万円</span></div>
      <div style={{ position: "absolute", left: 96, top: 350, width: W * barIn, height: 112 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W - cutW, height: 112, display: "flex", border: `6px solid ${INK}`, borderRight: k >= 0 ? `6px solid ${INK}` : "none", borderRadius: "16px 0 0 16px", overflow: "hidden", boxSizing: "border-box" }}>
          <div style={{ flex: 85, background: KISO }} /><div style={{ flex: 115 - 48, background: KOSEI, borderLeft: "3px solid #fff" }} />
        </div>
        {k >= 0 ? <div style={{ position: "absolute", left: W - cutW, top: 0, width: cutW, height: 112, border: `5px dashed ${RED}`, borderRadius: "0 16px 16px 0", background: "rgba(232,85,59,0.08)", boxSizing: "border-box" }} /> : null}
        <div style={{ position: "absolute", left: W - cutW, top: fall, width: cutW, height: 112, background: KOSEI, border: `6px solid ${INK}`, borderLeft: "none", borderRadius: "0 16px 16px 0", transform: `rotate(${rot}deg)`, transformOrigin: "0% 0%", opacity: k > 14 ? 0 : 1, boxSizing: "border-box" }} />
        <svg width={W + 80} height={240} style={{ position: "absolute", left: -40, top: -64, overflow: "visible" }}>
          <line x1={W - cutW + 70} y1={0} x2={W - cutW + 70 - 60 * slash} y2={240 * slash} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={slash <= 0 ? 0 : k < 10 ? 1 : interpolate(k, [10, 16], [1, 0], clamp)} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 650, top: 228 + Math.sin(f / 9) * 3 }}><Img n={k >= 0 ? "kr_dad_regret" : "kr_dad_pension_happy"} s={230} /></div>
      {k >= 0 ? <div style={{ position: "absolute", left: 96, top: 486, display: "flex", alignItems: "center", gap: 18, transform: `scale(${st}) rotate(-3deg)`, transformOrigin: "0 50%" }}>
        <span style={{ ...SER, fontSize: 120, color: RED, lineHeight: 1 }}>−24%</span>
        <span style={{ display: "flex", alignItems: "center", gap: 8, background: RED, color: "#fff", ...K, fontSize: 40, padding: "6px 18px", borderRadius: 14 }}><Lock s={40} c="#fff" />一生このまま</span>
      </div> : null}
      {/* 年金だけじゃない（中身は本編で回収） */}
      {t >= 1.55 ? <div style={{ position: "absolute", left: 56, right: 0, top: 660, textAlign: "center", transform: `scale(${interpolate(f - F(1.55), [0, 3, 6], [0, 1.12, 1], clamp)})` }}><span style={{ display: "inline-block", background: INK, color: "#fff", ...K, fontSize: 48, padding: "8px 30px", borderRadius: 16 }}>減るのは <span style={{ color: "#FFD166" }}>年金だけじゃない</span></span></div> : null}
      <div style={{ position: "absolute", left: 96, top: 770, display: "flex", gap: 16 }}>
        {["障害年金", "遺族年金", "失業手当", "iDeCo"].map((l, i) => <div key={i} style={{ width: 178, height: 150, borderRadius: 20, background: "#fff", border: `5px solid ${INK}`, boxShadow: `4px 6px 0 ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: INK, transform: `scale(${tease(i)}) rotate(${(i % 2 ? 3 : -3) * Math.min(1, tease(i))}deg)` }}><span style={{ ...SER, fontSize: 60, color: RED, lineHeight: 1 }}>？</span>{l}</div>)}
      </div>
    </div>
  );
};

// ── 右上の進み具合 ──
const STEPS: [string, number][] = [["メリット", 2.42], ["1", 26.4], ["2", 30.38], ["3", 35.6], ["4", 40.72], ["5", 49.3]];
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 2.6 || t > 54.2) return null;
  const o = interpolate(f, [F(2.6), F(2.6) + 8], [0, 1], clamp) * (1 - interpolate(f, [F(54.0), F(54.2)], [0, 1], clamp));
  let cur = 0; STEPS.forEach((s, i) => { if (t >= s[1]) cur = i; });
  return (
    <div style={{ position: "absolute", right: 40, top: 160, display: "flex", gap: 8, opacity: o }}>
      {STEPS.map(([l], i) => <div key={i} style={{ minWidth: 54, height: 54, padding: i === 0 ? "0 14px" : 0, borderRadius: 999, background: i === cur ? (i === 0 ? GRN : RED) : i < cur ? "#E8E2D2" : "#fff", border: `3px solid ${i === cur ? INK : "#CFC7B4"}`, ...K, fontSize: 28, color: i === cur ? "#fff" : SUB, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${i === cur ? 1.12 : 1})` }}>{l}</div>)}
    </div>
  );
};

// ── 父の年金の横棒（メリットの前半） ──
const BX = 90, BY = 470, BH = 110;
const PensionBar: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 4.9 || t > 19.6) return null;
  const inP = interpolate(f, [F(4.9), F(4.9) + 10], [0, 1], { ...clamp, easing: OUTE });
  const out = interpolate(f, [F(19.1), F(19.6)], [0, 1], clamp);
  const fs = Math.floor(f / 2) * 2;
  const m = Math.round(interpolate(fs, [F(5.72), F(6.9)], [0, 60], clamp));
  const r = m * 0.004;
  const kiso = 85 * (1 - r), kosei = 115 * (1 - r);
  const cut = 200 - kiso - kosei;
  const big = interpolate(f - F(7.0), [0, 3, 7], [2, 0.9, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inP * (1 - out) }}>
      <div style={{ position: "absolute", left: BX, top: BY - 66, ...K, fontSize: 38, color: INK }}>父の年金（65歳から）<span style={{ ...SER, fontSize: 52 }}>年200万円</span></div>
      <div style={{ position: "absolute", left: BX, top: BY, height: BH, width: 200 * PXM * inP, display: "flex", border: `5px solid ${INK}`, borderRadius: 14, overflow: "hidden", background: "#fff" }}>
        <div style={{ width: kiso * PXM, background: KISO, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", ...K, fontSize: 28, lineHeight: 1.1 }}>基礎<span style={{ fontSize: 40 }}>{yen1(kiso)}万</span></div>
        <div style={{ width: kosei * PXM, background: KOSEI, borderLeft: "3px solid #fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", ...K, fontSize: 28, lineHeight: 1.1 }}>厚生<span style={{ fontSize: 40 }}>{yen1(kosei)}万</span></div>
        {cut > 0.5 ? <div style={{ flex: 1, background: HATCH, display: "flex", alignItems: "center", justifyContent: "center" }}>{cut > 30 ? <span style={{ background: "#fff", color: RED, ...K, fontSize: 26, padding: "0 6px", borderRadius: 8 }}>−{Math.round(cut)}万</span> : null}</div> : null}
      </div>
      {t >= 5.72 ? <div style={{ position: "absolute", left: BX + 380, top: BY + BH + 14, ...K, fontSize: 36, color: INK, whiteSpace: "nowrap", opacity: interpolate(f, [F(5.72), F(5.72) + 6], [0, 1], clamp) }}>0.4%×<span style={{ ...SER, fontSize: 50 }}>{m}</span>か月＝<span style={{ ...SER, fontSize: 70, color: RED }}>−{(m * 0.4).toFixed(0)}%</span></div> : null}
      {t >= 7.0 ? <div style={{ position: "absolute", left: BX, top: BY + BH + 100, transform: `scale(${big})`, transformOrigin: "0 50%", whiteSpace: "nowrap" }}><span style={{ ...K, fontSize: 38, color: INK }}>60歳から </span><span style={{ ...SER, fontSize: 96, color: RED }}>年152万円</span>{t < 8.8 ? <div style={{ ...K, fontSize: 30, color: SUB }}>（基礎64.6万＋厚生87.4万）</div> : null}</div> : null}
    </div>
  );
};

// ── 5年分のブロック（60〜64歳） ──
const Blocks: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 8.8 || t > 19.6) return null;
  const out = interpolate(f, [F(19.1), F(19.6)], [0, 1], clamp);
  const X0 = 90, Y0 = 1250, W = 250, H = 64;
  const at = (i: number) => 10.0 + i * 0.26;
  const n = [0, 1, 2, 3, 4].filter((i) => t >= at(i)).length;
  const sum = n * 152;
  const big = interpolate(f - F(11.2), [0, 3, 7], [2, 0.9, 1], clamp);
  const o0 = interpolate(f, [F(8.8), F(8.8) + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o0 * (1 - out) }}>
      <div style={{ position: "absolute", left: X0, width: W, top: Y0 + 10, textAlign: "center", ...K, fontSize: 28, color: GRN }}>60歳から</div>
      <div style={{ position: "absolute", left: X0 + W + 50, width: W, top: Y0 + 10, textAlign: "center", ...K, fontSize: 28, color: SUB }}>65歳から</div>
      <div style={{ position: "absolute", left: X0 - 10, width: W * 2 + 70, top: Y0, height: 6, background: INK, borderRadius: 3 }} />
      {[0, 1, 2, 3, 4].map((i) => {
        if (t < at(i)) return null;
        const d = interpolate(f - F(at(i)), [0, 7], [-260, 0], { ...clamp, easing: Easing.in(Easing.quad) });
        const b = interpolate(f - F(at(i)) - 7, [0, 3, 6], [0, -6, 0], clamp);
        return <div key={i} style={{ position: "absolute", left: X0, top: Y0 - (i + 1) * (H + 6) + d + b, width: W, height: H, background: GRN, border: `4px solid ${INK}`, borderRadius: 12, ...K, fontSize: 30, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}><span style={{ fontSize: 24, opacity: 0.85 }}>{60 + i}歳</span>152万</div>;
      })}
      <div style={{ position: "absolute", left: X0 + W + 50, top: Y0 - 5 * (H + 6), width: W, height: 5 * (H + 6) - 6, border: `4px dashed ${GRAYB}`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", ...SER, fontSize: 64, color: GRAYB }}>0円</div>
      {n > 0 ? <div style={{ position: "absolute", left: X0, width: W, top: Y0 - 5 * (H + 6) - 92, textAlign: "center", whiteSpace: "nowrap", transform: t >= 11.2 ? `scale(${big})` : undefined }}><span style={{ ...K, fontSize: 26, color: INK }}>合計 </span><span style={{ ...SER, fontSize: t >= 11.2 ? 66 : 54, color: GRN }}>{t >= 11.2 ? "約760" : sum}</span><span style={{ ...K, fontSize: 28 }}>万円</span></div> : null}
    </div>
  );
};

// ── 累計の折れ線（64歳で亡くなったら → 単純比較の分かれ目） ──
const CX = 110, CY = 1200, CW = 840, CH = 680; // 60〜90歳 × 0〜5,000万
const ax = (age: number) => CX + (age - 60) / 30 * CW;
const ay = (man: number) => CY - man / 5000 * CH;
const cumA = (age: number) => Math.max(0, age - 60) * 152;
const cumB = (age: number) => Math.max(0, age - 65) * 200;
const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 19.3 || t > 26.6) return null;
  const o = interpolate(f, [F(19.3), F(19.3) + 8], [0, 1], clamp) * (1 - interpolate(f, [F(25.12), F(25.45)], [0, 1], clamp));
  const end = interpolate(f, [F(19.6), F(20.8)], [60, 64], ease) + interpolate(f, [F(24.7), F(25.6)], [0, 26], ease);
  const path = (fn: (a: number) => number) => { const pts: string[] = []; for (let a = 60; a <= end + 0.001; a += 0.25) pts.push(`${ax(a)},${ay(fn(a))}`); return "M" + pts.join(" L"); };
  const zero = t >= 24.32 ? interpolate(f - F(24.32), [0, 3, 7], [2.2, 0.9, 1], clamp) : 0;
  const crossA = 60 + 760 / 48;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1000, 2000, 3000, 4000, 5000].map((v) => <line key={v} x1={CX} x2={CX + CW} y1={ay(v)} y2={ay(v)} stroke="rgba(46,44,38,0.12)" strokeWidth={2} />)}
        <line x1={CX} x2={CX + CW} y1={CY} y2={CY} stroke={INK} strokeWidth={5} />
        <line x1={CX} x2={CX} y1={CY} y2={CY - CH} stroke={INK} strokeWidth={5} />
        <path d={path(cumB)} fill="none" stroke={GRAYB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d={path(cumA)} fill="none" stroke={GRN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        {end >= 63.95 ? <><circle cx={ax(64)} cy={ay(608)} r={13} fill={GRN} stroke="#fff" strokeWidth={4} /><circle cx={ax(64)} cy={ay(0)} r={13} fill={GRAYB} stroke="#fff" strokeWidth={4} /></> : null}
        <line x1={ax(64)} x2={ax(64)} y1={CY} y2={CY - CH} stroke={RED} strokeWidth={4} strokeDasharray="10 8" opacity={interpolate(f, [F(19.6), F(20.0)], [0, 1], clamp)} />
        {end > crossA ? <circle cx={ax(crossA)} cy={ay(cumA(crossA))} r={16} fill="#fff" stroke={INK} strokeWidth={5} /> : null}
      </svg>
      {[60, 65, 70, 75, 80, 85, 90].map((a) => <div key={a} style={{ position: "absolute", left: ax(a) - 40, width: 80, top: CY + 10, textAlign: "center", ...K, fontSize: 24, color: SUB }}>{a}歳</div>)}
      <div style={{ position: "absolute", left: CX + 12, top: CY - CH - 50, ...K, fontSize: 26, color: SUB }}>受け取った合計（額面）</div>
      <div style={{ position: "absolute", left: ax(64) - 70, top: CY - CH - 4, ...K, fontSize: 26, color: RED, background: "#FFF6F2", padding: "0 10px", borderRadius: 8, opacity: interpolate(f, [F(19.6), F(20.0)], [0, 1], clamp) }}>64歳で亡くなったら</div>
      {t >= 20.86 ? <div style={{ position: "absolute", left: ax(64) + 40, top: CY - 330, transform: `scale(${interpolate(f - F(20.86), [0, 3, 7], [2, 0.9, 1], clamp)})`, transformOrigin: "0 50%" }}><Card c={GRN}><span style={{ ...K, fontSize: 24 }}>60歳から </span><span style={{ ...SER, fontSize: 54, color: GRN }}>約600万円</span></Card></div> : null}
      {t >= 24.32 ? <div style={{ position: "absolute", left: ax(64) + 40, top: CY - 170, transform: `scale(${zero})`, transformOrigin: "0 50%" }}><Card c={SUB}><span style={{ ...K, fontSize: 24 }}>65歳から </span><span style={{ ...SER, fontSize: 64, color: SUB }}>0円</span></Card></div> : null}
      {end > crossA ? <div style={{ position: "absolute", left: ax(crossA) - 250, top: ay(cumA(crossA)) - 120, opacity: interpolate(end, [crossA, crossA + 1.5], [0, 1], clamp) }}><Card c={INK}><span style={{ ...K, fontSize: 26 }}>約80歳10か月で並ぶ</span><div style={{ ...B, fontSize: 18, color: SUB }}>税・保険料・改定・運用・支給停止を考えない単純比較</div></Card></div> : null}
      {end > 70 ? <><div style={{ position: "absolute", left: ax(89) - 150, top: ay(cumA(89)) - 52, ...K, fontSize: 26, color: GRN }}>60歳から</div><div style={{ position: "absolute", left: ax(89) - 150, top: ay(cumB(89)) - 52, ...K, fontSize: 26, color: SUB }}>65歳から</div></> : null}
    </div>
  );
};

// ── 注意点の共通：父の152万の横棒（2色）＋赤い削れ ──
const Bar152: React.FC<{ x: number; y: number; stopK?: number; lockAt?: number; label?: string; kisoOnly?: boolean; c1?: string }> = ({ x, y, stopK = 0, lockAt, label, kisoOnly, c1 = KISO }) => {
  const f = useCurrentFrame();
  const k1 = kisoOnly ? 85 * 0.76 : 64.6, k2 = kisoOnly ? 0 : 87.4, cut = kisoOnly ? 85 * 0.24 : 48;
  const lk = lockAt !== undefined && f >= F(lockAt) ? interpolate(f - F(lockAt), [0, 3, 7], [2.2, 0.9, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      {label ? <div style={{ ...K, fontSize: 34, color: INK, marginBottom: 8, whiteSpace: "nowrap" }}>{label}</div> : null}
      <div style={{ display: "flex", height: 100, border: `5px solid ${INK}`, borderRadius: 14, overflow: "hidden", width: (k1 + k2 + cut) * PXM * (kisoOnly ? 1.6 : 1), background: "#fff" }}>
        <div style={{ flex: k1, background: c1, color: "#fff", ...K, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>{kisoOnly ? `基礎 ${yen1(k1)}万` : "基礎 64.6万"}</div>
        {k2 ? <div style={{ flex: k2, background: stopK > 0 ? `color-mix(in srgb, ${KOSEI} ${Math.round((1 - stopK) * 100)}%, #A39E92)` : KOSEI, borderLeft: "3px solid #fff", color: "#fff", ...K, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>{stopK > 0.5 ? "停止中" : "厚生 87.4万"}</div> : null}
        <div style={{ flex: cut, background: HATCH, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ background: "#fff", color: RED, ...K, fontSize: 28, padding: "0 6px", borderRadius: 8 }}>−24%</span></div>
      </div>
      {lk > 0 ? <div style={{ position: "absolute", right: -34, top: (label ? 52 : 0) - 30, transform: `scale(${lk}) rotate(-8deg)` }}><Lock s={58} c={RED} /></div> : null}
    </div>
  );
};

const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const ageNow = Math.round(interpolate(f, [F(27.2), F(29.7)], [60, 90], clamp) / 5) * 5;
  const stop = interpolate(f, [F(33.54), F(33.54) + 8], [0, 1], clamp) * (1 - interpolate(f, [F(34.04), F(34.04) + 8], [0, 1], clamp));
  return (
    <>
      <Cover />
      {/* 見出し */}
      {t >= 2.42 && t < 25.12 ? <Head at={2.42} tag="メリット" title={<>5年<span style={{ color: GRN }}>早く</span>受け取れる</>} c={GRN} /> : null}
      {t >= 25.12 && t < 26.4 ? <Head at={25.12} tag="しかし" title={<>注意点が <span style={{ color: RED }}>5つ</span></>} /> : null}
      {t >= 26.4 && t < 30.38 ? <Head at={26.4} tag="注意点 ①" title={<>一度申請したら <span style={{ color: RED }}>取り消せない</span></>} /> : null}
      {t >= 30.38 && t < 35.6 ? <Head at={30.38} tag="注意点 ②" title={<>失業手当との <span style={{ color: RED }}>受給調整</span></>} /> : null}
      {t >= 35.6 && t < 40.72 ? <Head at={35.6} tag="注意点 ③" title={<><span style={{ color: RED }}>障害年金</span>を請求できない</>} /> : null}
      {t >= 40.72 && t < 49.3 ? <Head at={40.72} tag="注意点 ④" title={<><span style={{ color: RED }}>遺族年金</span>と両方は×</>} /> : null}
      {t >= 49.3 && t < 54.3 ? <Head at={49.3} tag="注意点 ⑤" title={<>年金を<span style={{ color: RED }}>増やす方法</span>が×</>} /> : null}
      {t >= 54.3 ? <Head at={54.3} tag="まとめ" title={<>繰上げは <span style={{ color: GRN }}>早く受け取れる</span></>} c={GRN} /> : null}

      {/* 前提カード（2.42–4.9）→ 下の注記へ */}
      {t >= 2.6 && t < 5.1 ? <At at={2.6} until={4.8} x={90} y={440} mode="spring"><Card c={INK} w={900}>
        <div style={{ ...K, fontSize: 40, color: INK, marginBottom: 8 }}>この動画の前提</div>
        <div style={{ ...B, fontSize: 34, color: INK, lineHeight: 1.55, textAlign: "left" }}>・父：1966年生まれの男性。会社員でずっと厚生年金<br />・60歳で定年退職。65歳からの年金は <b>年200万円</b><br />　（基礎 約85万＋厚生 約115万）<br />・母も60歳で繰上げ（基礎年金のみ 約85万）<br />・金額は額面。令和8年度の制度・金額で計算</div>
      </Card></At> : null}
      <Swap x={720} y={860} s={300} seq={[[2.9, "kr_dad_retire"], [4.96, "kr_dad_pension_happy"]]} until={8.7} />

      {/* メリット：横棒 → ブロック */}
      <PensionBar />
      <Blocks />
      <Swap x={650} y={880} s={360} seq={[[14.5, "kr_couple_travel"], [15.12, "kr_couple_hobby"], [15.9, "kr_dad_invest_phone"]]} until={19.1} />
      <At at={14.5} until={19.1} x={660} y={830} mode="drop"><Tag c={GRN} size={30}>{t < 15.12 ? "✓ 旅行" : t < 15.9 ? "✓ 趣味" : "✓ 資産運用"}</Tag></At>
      {t >= 12.3 && t < 19.1 ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={`M${90 + 300} ${1250 - 5 * 70 - 20} C 520 820, 560 900, 650 960`} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="14 10" opacity={interpolate(f, [F(12.3), F(12.8)], [0, 1], clamp)} /></svg> : null}
      <Small y={1300} at={15.9} until={19.1}>※資産運用は元本が減ることもあります</Small>

      {/* 64歳で亡くなったら（累計の折れ線） */}
      <Chart />
      <Swap x={420} y={540} s={210} seq={[[19.6, "kr_mom_photo"]]} until={24.6} />
      <Ripple at={24.32} x={ax(64) + 200} y={CY - 290} c={GRN} />
      <Small y={1262} at={20.0} until={25.2}>※失業手当を受けない場合の額面。「0円」は父本人の老齢年金の話（遺族年金は別）</Small>

      {/* しかし注意点 5つ（予告の札） */}
      {t >= 25.5 && t < 26.4 ? <div style={{ position: "absolute", left: 90, top: 620, display: "flex", gap: 22 }}>{["取り消し", "失業手当", "障害年金", "遺族年金", "増やす方法"].map((l, i) => <div key={i} style={{ transform: `scale(${interpolate(f - F(25.5 + i * 0.08), [0, 3, 6], [0, 1.15, 1], clamp)})` }}><div style={{ width: 160, height: 160, borderRadius: 24, background: "#fff", border: `5px solid ${RED}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...K, fontSize: 26, color: INK, boxShadow: `4px 6px 0 ${INK}` }}><span style={{ ...SER, fontSize: 58, color: RED }}>{i + 1}</span>{l}</div></div>)}</div> : null}

      {/* ① 取り消せない */}
      {t >= 26.6 && t < 30.38 ? <>
        <At at={26.6} until={30.3} x={90} y={420} mode="spring"><div style={{ position: "relative", width: 860, height: 170 }}><Bar152 x={0} y={0} label="父の年金（60歳から）年152万円" lockAt={28.96} /></div></At>
        {t >= 27.2 ? <div style={{ position: "absolute", left: 90, top: 620, display: "flex", alignItems: "baseline", gap: 16 }}><span style={{ ...SER, fontSize: 84, color: INK }}>{ageNow}歳</span><span style={{ ...K, fontSize: 34, color: INK }}>になっても</span><span style={{ ...SER, fontSize: 60, color: RED }}>−24%のまま</span></div> : null}
        <At at={29.84} until={30.3} x={110} y={820} mode="slam"><div style={{ border: `8px solid ${RED}`, borderRadius: 18, padding: "4px 30px", ...K, fontSize: 76, color: RED, background: "#FFF6F2", transform: "rotate(-6deg)" }}>取り消し不可</div></At>
        <Crack at={29.9} until={30.3} x={430} y={930} s={1} />
        <Small y={1215} at={27.2} until={30.3}>繰上げは基礎年金と厚生年金がセット（繰下げは別々に選べます）</Small>
      </> : null}
      <Swap x={780} y={730} s={230} seq={[[26.6, "kr_dad_pension_happy"], [29.84, "kr_dad_regret"]]} until={30.3} />

      {/* ② 失業手当 */}
      {t >= 30.5 && t < 35.6 ? <>
        <At at={30.5} until={35.5} x={90} y={420} mode="spring"><div style={{ position: "relative", width: 860, height: 170 }}><Bar152 x={0} y={0} label="父の年金 年152万円" stopK={stop} lockAt={34.1} /></div></At>
        {t >= 33.54 && t < 34.3 ? <div style={{ position: "absolute", left: 90, top: 620, ...K, fontSize: 34, color: INK, lineHeight: 1.5 }}><span style={{ color: KISO }}>■ 基礎 → 受け取れる</span><br /><span style={{ color: SUB }}>■ 厚生 → 止まる（約5か月・約36万円）</span></div> : null}
        <At at={34.3} until={35.5} x={90} y={640} mode="drop"><Card c={RED} w={430}><div style={{ ...K, fontSize: 30 }}>先に繰上げ（60歳0か月）</div><span style={{ ...SER, fontSize: 60, color: RED }}>−24%</span><span style={{ ...K, fontSize: 34 }}> 152万</span></Card></At>
        <At at={34.6} until={35.5} x={545} y={640} mode="drop"><Card c={GRN} w={445}><div style={{ ...K, fontSize: 30 }}>手当のあと（60歳6か月）</div><span style={{ ...SER, fontSize: 60, color: GRN }}>−21.6%</span><span style={{ ...K, fontSize: 34 }}> 156.8万</span><div style={{ ...B, fontSize: 24, color: SUB }}>その半年は年金なし</div></Card></At>
        <Small y={1215} at={31.4} until={35.5}>65歳未満で求職の申込みをすると、原則、翌月分から繰上げの老齢厚生年金が支給停止。老齢基礎年金は受け取れます</Small>
      </> : null}
      <Swap x={720} y={770} s={260} seq={[[31.36, "kr_dad_jobcenter"]]} until={34.2} />

      {/* ③ 障害年金 */}
      {t >= 35.8 && t < 40.72 ? <>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={90} x2={90 + 860 * interpolate(f, [F(35.9), F(36.6)], [0, 1], ease)} y1={520} y2={520} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <At at={36.0} until={40.6} x={70} y={440} mode="pop"><div style={{ ...K, fontSize: 36, color: INK }}>60歳</div></At>
        <At at={36.76} until={40.6} x={110} y={545} mode="drop"><Tag c={GRN} size={36}>▲ 繰上げ</Tag></At>
        <At at={37.56} until={40.6} x={460} y={545} mode="drop"><Tag c={RED} size={36}>▲ 病気・ケガ</Tag></At>
        <At at={38.38} until={40.6} x={90} y={700} mode="spring"><Card c={INK} w={600}><div style={{ ...K, fontSize: 34 }}>障害基礎年金（2級）</div><span style={{ ...SER, fontSize: 76, color: INK }}>年84.73万円</span><div style={{ ...B, fontSize: 24, color: SUB }}>令和8年度・1級は約105.9万円</div></Card></At>
        {t >= 39.6 ? <div style={{ position: "absolute", left: 300, top: 680, ...K, fontSize: 240, color: RED, lineHeight: 1, transform: `scale(${interpolate(f - F(39.6), [0, 3, 6], [2, 0.9, 1], clamp)})` }}>✕</div> : null}
        <Small y={1215} at={38.4} until={40.6}>※繰上げ請求した日以後は、事後重症などによる障害年金を請求できません（繰上げ前に初診日がある場合などは別）</Small>
      </> : null}
      <Swap x={760} y={640} s={290} seq={[[37.56, "kr_dad_cane"]]} until={40.6} />

      {/* ④ 遺族年金 */}
      {t >= 41.0 && t < 49.3 ? <>
        <At at={41.86} until={49.2} x={90} y={420} mode="spring"><div style={{ position: "relative", width: 860, height: 170 }}><Bar152 x={0} y={0} label="母の年金（例）基礎 85万 → 24%減" kisoOnly c1={MOM} lockAt={48.4} /></div></At>
        <At at={45.24} until={49.2} x={90} y={620} mode="drop"><Card c={MOM} w={270}><div style={{ ...K, fontSize: 30 }}>自分の年金</div><span style={{ ...SER, fontSize: 56, color: INK }}>64.6万</span></Card></At>
        {t >= 47.54 ? <div style={{ position: "absolute", left: 372, top: 660, ...K, fontSize: 44, color: RED }}>or</div> : null}
        <At at={46.22} until={49.2} x={440} y={620} mode="drop"><Card c={KOSEI} w={270}><div style={{ ...K, fontSize: 30 }}>遺族厚生年金</div><span style={{ ...K, fontSize: 36, color: INK }}>どちらか1つ</span></Card></At>
        <At at={47.54} until={49.2} x={90} y={770} mode="fade"><div style={{ width: 640, ...B, fontSize: 25, color: INK, lineHeight: 1.5, background: "#fff", border: `3px solid ${SUB}`, borderRadius: 14, padding: "6px 14px" }}>65歳まで＝どちらかを選ぶ<br />65歳から＝老齢基礎＋遺族厚生（老齢厚生とは調整）</div></At>
        {t >= 48.4 ? <div style={{ position: "absolute", left: 90, top: 880, transform: `scale(${interpolate(f - F(48.4), [0, 3, 7], [2, 0.9, 1], clamp)})`, transformOrigin: "0 50%" }}><Big bg={RED} fg="#fff" size={46}>選んでも 減額率は戻らない</Big><div style={{ marginTop: 8, ...K, fontSize: 36, color: RED }}>一生 −約20.4万円/年</div></div> : null}
      </> : null}
      <Swap x={730} y={560} s={290} seq={[[41.86, "kr_mom_photo"], [45.24, "kr_mom_choose"]]} until={49.2} />
      <Alarm at={48.3} until={49.3} x={880} y={240} />

      {/* ⑤ 増やす方法 */}
      {t >= 49.5 && t < 54.3 ? <>
        {[["国民年金の任意加入", "1年納めると 年約2.1万円↑", 50.24], ["保険料の追納", "払えなかった期間をあとから", 50.94], ["iDeCo（イデコ）の掛金", "積み立て済みの分はなくならない", 51.44]].map(([a, b, at], i) => (
          <At key={i} at={at as number} until={54.2} x={90} y={420 + i * 215} mode="drop"><div style={{ position: "relative" }}><Card c={INK} w={620}><div style={{ ...K, fontSize: 42 }}>{a}</div><div style={{ ...B, fontSize: 28, color: SUB }}>{b}</div></Card>
            {t >= 53.5 + i * 0.12 ? <div style={{ position: "absolute", right: -20, top: -30, ...K, fontSize: 110, color: RED, transform: `scale(${interpolate(f - F(53.5 + i * 0.12), [0, 3, 6], [2, 0.9, 1], clamp)})` }}>✕</div> : null}</div></At>
        ))}
      </> : null}
      <Swap x={740} y={640} s={280} seq={[[50.24, "kn_piggy_locked"]]} until={54.2} />

      <Tracker />
      {/* まとめ：連結図解 */}
      <Map />
      <At at={60.66} x={210} y={880} mode="spring"><Img n="kr_family_talk" s={660} /></At>
    </>
  );
};

// ── 冒頭の「？カード」を本編で1枚ずつ回収する（25.1〜54.3） ──
const TRACK: [string, number][] = [["失業手当", 33.54], ["障害年金", 39.6], ["遺族年金", 48.3], ["iDeCo", 53.5]];
const Tracker: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 25.3 || t > 54.6) return null;
  const o = interpolate(f, [F(25.3), F(25.3) + 8], [0, 1], clamp) * (1 - interpolate(f, [F(54.3), F(54.6)], [0, 1], clamp));
  return (
    <div style={{ position: "absolute", left: 90, top: 1075, width: 900, opacity: o }}>
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ ...K, fontSize: 26, color: SUB, width: 120, lineHeight: 1.2 }}>減るのは<br />年金だけ<br />じゃない</div>
        {TRACK.map(([l, at], i) => {
          const hit = t >= at;
          const k = f - F(at);
          const pop = hit ? interpolate(k, [0, 3, 7], [1.35, 0.92, 1], clamp) : 1;
          const now = hit && k < F(1.2);
          return <div key={i} style={{ position: "relative", width: 168, height: 104, borderRadius: 18, background: hit ? RED : "#fff", border: `5px solid ${hit ? INK : "#CFC7B4"}`, boxShadow: hit ? `4px 6px 0 ${INK}` : "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: hit ? "#fff" : SUB, transform: `scale(${pop * (now ? 1 + Math.sin(k / 2) * 0.04 : 1)})` }}>
            <span style={{ ...SER, fontSize: 40, lineHeight: 1, color: hit ? "#fff" : RED }}>{hit ? "✕" : "？"}</span>{l}
          </div>;
        })}
      </div>
    </div>
  );
};

// ── まとめの連結図解（繰上げ → 5つの影響） ──
const NODES: [string, number, number, number][] = [["① 取り消し", 200, 520, 0], ["② 失業手当", 880, 520, 0], ["③ 障害年金", 170, 820, 57.14], ["④ 遺族年金", 910, 820, 58.32], ["⑤ 増やす方法", 540, 1010, 0]];
const MCX = 540, MCY = 680;
const Map: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 54.3) return null;
  const dimEnd = interpolate(f, [F(60.66), F(60.66) + 8], [1, 0.35], clamp);
  const hot = t >= 59.18;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: dimEnd }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {NODES.map(([, x, y], i) => {
          const p = interpolate(f, [F(54.5 + i * 0.12), F(54.5 + i * 0.12) + 8], [0, 1], ease);
          const red = hot && f >= F(59.18 + i * 0.12);
          return <line key={i} x1={MCX} y1={MCY} x2={MCX + (x - MCX) * p} y2={MCY + (y - MCY) * p} stroke={red ? RED : INK} strokeWidth={red ? 10 : 7} strokeLinecap="round" />;
        })}
      </svg>
      {NODES.map(([l, x, y, warm], i) => {
        const s = interpolate(f - F(54.6 + i * 0.12), [0, 3, 6], [0, 1.15, 1], clamp);
        const red = (warm && t >= warm) || (hot && f >= F(59.18 + i * 0.12));
        const pulse = warm && t >= warm && t < warm + 0.6 ? 1 + Math.sin((f - F(warm)) / 2) * 0.06 : 1;
        return <div key={i} style={{ position: "absolute", left: x - 130, top: y - 50, width: 260, height: 100, transform: `scale(${s * pulse})` }}><div style={{ width: "100%", height: "100%", borderRadius: 22, background: red ? RED : "#fff", border: `5px solid ${red ? INK : RED}`, ...K, fontSize: 32, color: red ? "#fff" : INK, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `5px 7px 0 ${INK}` }}>{l}</div></div>;
      })}
      <div style={{ position: "absolute", left: MCX - 190, top: MCY - 80, width: 380, height: 160, transform: `scale(${interpolate(f - F(54.3), [0, 4, 8], [0, 1.15, 1], clamp)})` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 999, background: t >= 55.78 ? GRN : "#fff", border: `7px solid ${INK}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...K, fontSize: 40, color: t >= 55.78 ? "#fff" : INK, boxShadow: `6px 9px 0 ${INK}` }}>60歳で繰上げ<span style={{ fontSize: 28, opacity: t >= 55.78 ? 1 : 0 }}>早く受け取れる</span></div>
      </div>
      {t >= 60.16 ? <div style={{ position: "absolute", left: 90, top: 1120, transform: `scale(${interpolate(f - F(60.16), [0, 3, 7], [2, 0.9, 1], clamp)})`, transformOrigin: "50% 50%" }}><Big bg={RED} fg="#fff" size={42}>ほかの公的な保障にも影響する</Big></div> : null}
      {t >= 59.18 ? <HandCircle at={59.18} until={60.6} x={MCX} y={MCY + 150} r={440} ry={400} /> : null}
    </div>
  );
};

// 字幕（*緑* !赤!）
const SUBS: [number, string][] = [
  [0.0, "もしも父が*60歳*で"], [1.3, "年金を!繰り上げたら!"], [2.42, "まずは*メリット*"],
  [3.3, "65歳からなら年200万円が"], [5.72, "!24%!減って"], [6.88, "*152万円*に"],
  [8.22, "そのかわり65歳までの5年間で"], [10.64, "*約760万円*を受け取れます"],
  [13.02, "元気な60代のうちに"], [14.5, "*旅行*や*趣味*に使える"], [15.9, "*資産運用*に回して"], [17.12, "お金に働いてもらうこともできます"],
  [19.12, "もし64歳で亡くなっても"], [20.86, "*約600万円*は受け取っています"], [23.02, "65歳まで待っていたら"], [24.32, "0円です"],
  [25.12, "しかし!注意点!もあります"], [26.4, "1つ目"], [27.22, "24%の減額は一生続き"], [29.84, "!取り消せません!"],
  [30.38, "2つ目"], [31.36, "失業手当を申し込むと"], [32.58, "!厚生年金が止まります!"], [34.04, "減額率はそのままです"],
  [35.6, "3つ目"], [36.76, "繰り上げたあとに障害が残っても"], [38.38, "!障害年金!を請求できない場合があります"],
  [40.72, "4つ目"], [41.86, "母も繰り上げていて"], [42.86, "父が亡くなった場合"], [44.12, "65歳までは自分の年金か"], [46.22, "遺族厚生年金のどちらか"], [48.28, "!減額率も戻りません!"],
  [49.3, "5つ目"], [50.24, "任意加入や追納、iDeCoなど"], [52.2, "年金を!増やす方法!が使えなくなります"],
  [54.3, "繰上げは"], [55.04, "年金を*早く受け取れます*"], [56.66, "ただ障害年金や遺族年金など"], [59.18, "!ほかの保障にも影響します!"], [60.66, "このことは覚えておいてください"],
];
const END = 62.6;

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  sf("u05s", 1.05, 0.18), sf("u02s", 1.55), sf("u02s", 1.75), sf("u03s", 2.42, 0.18), sf("u02s", 2.9), sf("u02s", 4.96), sf("u05s", 7.0), sf("u02s", 10.0), sf("u02s", 10.26), sf("u02s", 10.52), sf("u02s", 10.78), sf("u02s", 11.04), sf("u05s", 11.2),
  sf("u02s", 14.5), sf("u02s", 15.12), sf("u02s", 15.9), sf("u03s", 19.3, 0.18), sf("u02s", 20.86), sf("u04", 24.32, 0.16),
  sf("u03s", 25.12, 0.18), sf("u02s", 25.5), sf("u03s", 26.4, 0.18), sf("u05s", 28.96), sf("u10", 29.84, 0.18),
  sf("u03s", 30.38, 0.18), sf("u02s", 31.36), sf("u05s", 33.54), sf("u02s", 34.3), sf("u02s", 34.6),
  sf("u03s", 35.6, 0.18), sf("u02s", 36.76), sf("u02s", 37.56), sf("u02s", 38.38), sf("u05s", 39.6),
  sf("u03s", 40.72, 0.18), sf("u02s", 41.86), sf("u02s", 45.24), sf("u02s", 46.22), sf("u10", 48.3, 0.18),
  sf("u03s", 49.3, 0.18), sf("u02s", 50.24), sf("u02s", 50.94), sf("u02s", 51.44), sf("u05s", 53.5),
  sf("u03s", 54.3, 0.18), sf("u02s", 54.6), sf("u04", 55.78, 0.15), sf("u10", 59.18, 0.16), sf("u02s", 60.66),
];

const CAM: [number, number][] = [[0, 1], [1.05, 1.05], [1.8, 1], [7.0, 1.04], [8.0, 1], [11.2, 1.04], [12.2, 1], [20.86, 1.03], [21.8, 1], [24.32, 1.05], [25.2, 1], [29.84, 1.05], [30.4, 1], [33.54, 1.03], [34.3, 1], [39.6, 1.04], [40.5, 1], [48.3, 1.05], [49.3, 1], [53.5, 1.03], [54.3, 1], [60.16, 1.04]];
const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let s = 1;
  for (const [t, v] of CAM) { const A = F(t); if (f < A) break; s = s + (v - s) * interpolate(f, [A, A + 8], [0, 1], { ...clamp, easing: OUTE }); }
  const shake = (f >= F(1.05) && f < F(1.05) + 10) || (f >= F(29.84) && f < F(29.84) + 12) || (f >= F(48.3) && f < F(48.3) + 12) ? Math.sin(f * 2.4) * 8 : 0;
  const sway = Math.sin(f / 40) * 6, swayY = Math.cos(f / 53) * 5, rot = Math.sin(f / 70) * 0.35;
  return <AbsoluteFill style={{ transform: `translate(${shake + sway}px, ${swayY}px) rotate(${rot}deg) scale(${s * (1 + 0.02 * f / F(END))})`, transformOrigin: "50% 48%" }}>{children}</AbsoluteFill>;
};
// 悪い話の山場：画面のふちが赤く
const RedEdge: React.FC = () => {
  const f = useCurrentFrame();
  const on = (a: number, b: number) => interpolate(f, [F(a), F(a) + 4, F(b), F(b) + 8], [0, 1, 1, 0], clamp);
  const o = Math.max(on(29.84, 30.3), on(48.3, 49.2)) * (0.75 + 0.25 * Math.sin(f / 3));
  if (o <= 0) return null;
  return <AbsoluteFill style={{ boxShadow: `inset 0 0 160px 40px rgba(232,85,59,${0.55 * o})`, pointerEvents: "none" }} />;
};
const CapBand: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: OUTE }) * (1 - interpolate(f, [F(END), F(END) + 8], [0, 1], clamp));
  return <div style={{ position: "absolute", left: 540 - 410 * w, width: 820 * w, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.72)" }} />;
};
const SAFE = 0.9, SAFE_X = 540 - 540 * 0.9, SAFE_Y = 300 - 280 * 0.9;
export const KURIAGE_FRAMES = F(END + 0.6);
export const KuriageReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }}>
    <Audio src={staticFile("kuriage-narration.wav")} />
    <SfxTrack cues={CUES} />
    <Cam><div style={{ position: "absolute", inset: 0, transform: `translate(${SAFE_X}px, ${SAFE_Y}px) scale(${SAFE})`, transformOrigin: "0 0" }}><Body /><Progress /></div></Cam>
    <RedEdge />
    <CapBand />
    <Captions subs={SUBS} end={END} maxW={760} size={0.78} kcol={{ g: GRN, r: RED }} top={1352} swap />
  </AbsoluteFill>
);
