import React from "react";
import { Img, staticFile, Easing } from "remotion";
import { rrect } from "../canvas/penKit";
import {
  lin01, oc, ez, popK, vis, ghost, squash, cnt, Pic, PenPath, Panel, Pop, Boing, Chip, Stamp2D, Slam, Marker, DashBox, Sparks, Dust, Arrow, Hatch, Bill, ImgIn,
  INK, RED, SUB, GOLD, K, rnd,
} from "./gkParts";

// ════════════════════════════════════════════════════════════════════
//  図解ノート（20.1秒〜最後）。ワールドに場面のカードを縦に並べ、カメラが0.6秒（参考2の実測）で渡る。
//  各場面は「画面座標」で書く（TOP＝その場面がカメラに映る時のワールドの上端）。
// ════════════════════════════════════════════════════════════════════
export const G1 = "#3FA866", G1S = "#26794A", Y1 = "#F4BE3E", OR = "#F08A3C", BL = "#4F9BDB";
export const TOPS = { p4: 0, p5: 1400, p6: 2800, p8a: 4200, p8b: 5600, p9: 7000, p10: 8400 };

// 見出しの帯（色の帯がのびて、文字が打たれる）
const Band: React.FC<{ t: number; at: number; label: string; title: string; c: string }> = ({ t, at, label, title, c }) => {
  const k = popK(t, at, 12, 170); if (k <= 0) return null;
  const n = Math.max(0, Math.floor((t - at - 0.12) * 20));
  return <div style={{ position: "absolute", left: 70, top: 266, width: 940, height: 112, borderRadius: 24, background: c, border: `5px solid ${INK}`, boxShadow: "0 9px 0 rgba(46,44,38,0.85)", display: "flex", alignItems: "center", gap: 18, padding: "0 24px", boxSizing: "border-box", transform: `translateY(${(1 - k) * -60}px) scaleY(${0.4 + 0.6 * k})`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
    <div style={{ background: "#fff", color: c, ...K, fontSize: 38, padding: "2px 16px", borderRadius: 12, border: `4px solid ${INK}`, whiteSpace: "nowrap" }}>{label}</div>
    <div style={{ ...K, fontSize: 56, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{title.slice(0, n)}</div>
  </div>;
};
// 縦の棒（下から伸びる・行きすぎて戻る）
const Bar: React.FC<{ t: number; at: number; x: number; base: number; w: number; h: number; c: string; cs: string; over?: number }> = ({ t, at, x, base, w, h, c, cs, over = 0 }) => {
  if (t < at) return null;
  const k = popK(t, at, 13, 120);
  const hh = Math.max(0, h * k + over * ez(t, at + 0.3, at + 0.8, 0, 1));
  return <div style={{ position: "absolute", left: x - w / 2, top: base - hh, width: w, height: hh, background: `linear-gradient(90deg, ${c} 0 72%, ${cs} 72%)`, border: `5px solid ${INK}`, borderBottom: "none", borderRadius: "14px 14px 0 0", boxSizing: "border-box", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 12, background: "rgba(255,255,255,0.35)" }} />
  </div>;
};
const UpArrow: React.FC<{ t: number; at: number; x: number; y: number; c?: string; s?: number }> = ({ t, at, x, y, c = RED, s = 1 }) => {
  const k = popK(t, at, 10, 200); if (k <= 0) return null;
  const bob = Math.sin((t - at) * 7) * 6;
  return <svg width={90 * s} height={110 * s} viewBox="0 0 90 110" style={{ position: "absolute", left: x - 45 * s, top: y - 55 * s + bob, transform: `scale(${k})`, overflow: "visible" }}>
    <polygon points="45,4 86,52 62,52 62,106 28,106 28,52 4,52" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>;
};
const Coin: React.FC<{ s?: number }> = ({ s = 60 }) => <div style={{ width: s, height: s, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFE79A, #F0BC3E 60%, #C8921A)", border: `${Math.max(3, s * 0.07)}px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: s * 0.5, color: "#9A6A0C" }}>¥</div>;

// ══ 場面4：バブルの時と今回 背景が違う（20.32〜30.42）══
const P4: React.FC<{ t: number }> = ({ t }) => {
  const LX = 70, RX = 555, CY = 430, CW = 455, CH = 840;
  return <>
    <Band t={t} at={20.32} label="実は" title="利上げの背景がちがう" c={G1} />
    <Panel t={t} at={20.74} x={LX} y={CY} w={CW} h={CH} tag="1989年 バブル" tc="#E8A21A" />
    <Panel t={t} at={21.38} x={RX} y={CY} w={CW} h={CH} tag="2026年 いま" tc={G1} />
    {/* ≠ */}
    <Boing t={t} at={22.94} x={540} y={CY + 250}><div style={{ width: 96, height: 96, borderRadius: "50%", background: RED, border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 70, color: "#fff", lineHeight: 1 }}>≠</div></Boing>
    {/* 左：当時は景気が良く、株も土地も上がりすぎ */}
    <ImgIn t={t} at={21.0} x={LX + CW / 2} y={CY + 40} n="gk_bubble_city" h={225} />
    <Pop t={t} at={24.04} x={LX + CW / 2} y={CY + 300}><Chip bg={GOLD} c={INK} fs={42}>景気 ◎</Chip></Pop>
    {[{ at: 24.82, x: LX + 130, lab: "株", c: "#E8553B", cs: "#B83A24" }, { at: 25.08, x: LX + 320, lab: "土地", c: "#9C6B3E", cs: "#6F4A28" }].map((b, i) => <React.Fragment key={i}>
      <Bar t={t} at={b.at} x={b.x} base={CY + 780} w={120} h={170} c={b.c} cs={b.cs} over={110} />
      <Pop t={t} at={b.at} x={b.x} y={CY + 810}><div style={{ ...K, fontSize: 40, color: INK }}>{b.lab}</div></Pop>
      <UpArrow t={t} at={25.5 + i * 0.12} x={b.x} y={CY + 780 - 280 - 50} s={0.7} />
    </React.Fragment>)}
    <Slam t={t} at={25.62} x={LX + CW / 2} y={CY + 650} rot={-8}><Stamp2D fs={50}>上がりすぎ</Stamp2D></Slam>
    {/* 右：円安・原油高 → 物価が上がり続ける */}
    <ImgIn t={t} at={27.28} x={RX + CW / 2} y={CY + 50} n="gk_yen_oil" h={200} />
    <Pop t={t} at={27.5} x={RX + CW / 2} y={CY + 285}><Chip bg="#fff" c={INK} fs={38}>円安・原油高</Chip></Pop>
    <Arrow t={t} at={28.4} pts={[[RX + CW / 2, CY + 330], [RX + CW / 2, CY + 410]]} w={10} />
    <ImgIn t={t} at={28.98} x={RX + CW / 2} y={CY + 450} n="gk_price_basket" h={210} />
    <Pop t={t} at={29.16} x={RX + CW / 2} y={CY + 715}><Chip bg={RED} fs={42}>物価 ↑</Chip></Pop>
    {[0, 1, 2].map((i) => <UpArrow key={i} t={t} at={29.68 + i * 0.12} x={RX + 70 + i * 60} y={CY + 560 - i * 40} s={0.55} />)}
  </>;
};

// 金利メーター（横の目盛り・針が0.5→1.25%）
const RateMeter: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const k = popK(t, at, 12, 160); if (k <= 0) return null;
  const v = ez(t, 39.36, 40.5, 0.5, 1.25, Easing.inOut(Easing.cubic));
  const W_ = 560, px = (r: number) => (r / 1.5) * W_;
  return <div style={{ position: "absolute", left: x, top: y, width: W_, height: 150, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 50%", opacity: Math.min(1, k * 2) }}>
    <div style={{ position: "absolute", left: 0, top: 40, width: W_, height: 50, borderRadius: 25, background: "#fff", border: `5px solid ${INK}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: px(0.5), background: "#9BD77A" }} />
      <div style={{ position: "absolute", left: px(0.5), top: 0, bottom: 0, width: Math.max(0, px(v) - px(0.5)), background: `repeating-linear-gradient(-45deg, #E8553B 0 12px, #F2826B 12px 24px)` }} />
    </div>
    {[0, 0.5, 1.0, 1.5].map((r) => <div key={r} style={{ position: "absolute", left: px(r) - 40, top: 98, width: 80, textAlign: "center", ...K, fontSize: 26, color: SUB }}>{r}%</div>)}
    <div style={{ position: "absolute", left: px(v) - 70, top: -34, width: 140, textAlign: "center", ...K, fontSize: 44, color: v > 0.55 ? RED : INK }}>{v.toFixed(2)}%</div>
    <div style={{ position: "absolute", left: px(v) - 4, top: 22, width: 8, height: 86, background: INK, borderRadius: 4 }} />
  </div>;
};
// ══ 場面5：日銀 → 変動金利の住宅ローン → 残高3000万円 → 金利+0.75% → 返済額（30.74〜44.16）══
const P5: React.FC<{ t: number }> = ({ t }) => {
  return <>
    <Band t={t} at={30.74} label="では" title="家計はどうなる？" c={OR} />
    <ImgIn t={t} at={32.72} x={240} y={430} n="rl_central_bank" h={230} />
    <Pop t={t} at={32.9} x={240} y={690}><Chip bg={INK} fs={40}>日銀</Chip></Pop>
    <Arrow t={t} at={33.12} pts={[[380, 560], [520, 560], [610, 560]]} w={12} c={RED} dur={0.35} />
    <Pop t={t} at={33.3} x={495} y={515}><div style={{ ...K, fontSize: 38, color: RED, background: "#FBF6D8" }}>利上げ</div></Pop>
    <ImgIn t={t} at={34.16} x={810} y={405} n="gk_house_loan" h={300} wob={35.7} />
    <Pop t={t} at={34.5} x={810} y={740}><Chip bg={OR} fs={36}>変動金利の住宅ローン</Chip></Pop>
    {/* 影響の波紋 */}
    {t >= 35.66 && t < 36.5 ? [0, 0.12].map((d, i) => { const q = lin01(t, 35.66 + d, 36.3 + d); return <div key={i} style={{ position: "absolute", left: 810 - 60 - q * 140, top: 555 - 60 - q * 140, width: 120 + q * 280, height: 120 + q * 280, borderRadius: "50%", border: `${8 * (1 - q) + 1}px solid ${RED}`, opacity: 1 - q }} />; }) : null}
    <Slam t={t} at={37.22} x={810} y={830} rot={-5}><div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 18, padding: "6px 22px", ...K, fontSize: 40, color: INK, boxShadow: "0 8px 0 rgba(46,44,38,0.85)" }}>残高 <span style={{ color: RED, fontSize: 56 }}>3,000</span>万円</div></Slam>
    {/* 金利メーター */}
    <Pop t={t} at={38.96} x={250} y={830}><Chip bg={G1} fs={40}>金利</Chip></Pop>
    <RateMeter t={t} at={39.0} x={110} y={890} />
    <Boing t={t} at={40.08} x={800} y={975} rot={-6}><div style={{ ...K, fontSize: 64, color: "#fff", background: RED, border: `6px solid ${INK}`, borderRadius: 20, padding: "0 22px", boxShadow: "0 8px 0 rgba(46,44,38,0.85)" }}>+0.75%</div></Boing>
    {/* 返済額 月約9万 → 約10万 */}
    <Panel t={t} at={41.2} x={110} y={1080} w={860} h={200}>
      <div style={{ position: "absolute", left: 24, top: 18, ...K, fontSize: 34, color: SUB }}>毎月の返済額（約）</div>
      {t >= 41.44 ? <div style={{ position: "absolute", left: 40, top: 70, ...K, fontSize: 70, color: INK, opacity: ghost(t, 41.44).o }}>9<span style={{ fontSize: 40 }}>万円</span></div> : null}
      {t >= 41.62 ? <svg width={200} height={80} style={{ position: "absolute", left: 300, top: 85 }}><line x1={10} y1={40} x2={10 + 150 * oc(lin01(t, 41.62, 41.85))} y2={40} stroke={INK} strokeWidth={10} strokeLinecap="round" />{t >= 41.8 ? <polygon points="150,14 190,40 150,66" fill={INK} /> : null}</svg> : null}
      {t >= 41.8 ? <div style={{ position: "absolute", left: 540, top: 58, ...K, fontSize: 86, color: RED, opacity: ghost(t, 41.8).o, transform: `scale(${ghost(t, 41.8).s})` }}>10<span style={{ fontSize: 44 }}>万円</span></div> : null}
    </Panel>
  </>;
};

// ══ 場面6：預金金利0.6% vs 物価2.5% → 追いついていない（44.30〜54.46）══
const P6: React.FC<{ t: number }> = ({ t }) => {
  const BASE = 1200, PX = 230; // 1%＝230px
  const LXc = 380, RXc = 760;
  const lv = 0.6 * PX * popK(t, 46.76, 13, 120), rv = 2.5 * PX * popK(t, 49.92, 13, 120);
  return <>
    <Band t={t} at={44.3} label="一方で" title="預金の金利 と 物価" c={BL} />
    {/* 床の線 */}
    <PenPath t={t} at={44.6} dur={0.35} pts={[[120, BASE], [960, BASE]]} w={7} />
    {/* 左：大手銀行の普通預金金利 */}
    <ImgIn t={t} at={45.0} x={170} y={BASE - 165} n="gk_piggy_bank" h={160} wob={53.6} />
    <Pop t={t} at={45.4} x={LXc} y={BASE + 50}><Chip bg="#fff" c={INK} fs={34}>大手銀行の普通預金</Chip></Pop>
    <Bar t={t} at={46.76} x={LXc} base={BASE} w={170} h={0.6 * PX} c="#9CCBE0" cs="#5E96AF" />
    {t >= 46.9 ? <div style={{ position: "absolute", left: LXc - 140, top: BASE - lv - 92, width: 280, textAlign: "center", ...K, fontSize: 72, color: "#2F6FA8", WebkitTextStroke: "10px #fff", paintOrder: "stroke fill" }}>{cnt(t, 46.9, 0.45, 0, 0.6, 1)}%</div> : null}
    {/* 右：物価 */}
    <ImgIn t={t} at={48.82} x={RXc} y={BASE - 2.5 * PX - 220} n="gk_price_basket" h={180} />
    <Pop t={t} at={49.2} x={RXc} y={BASE + 50}><Chip bg="#fff" c={INK} fs={34}>物価（1年前より）</Chip></Pop>
    <Bar t={t} at={49.92} x={RXc} base={BASE} w={170} h={2.5 * PX} c="#F2826B" cs="#C8604B" />
    {t >= 50.05 ? <div style={{ position: "absolute", left: RXc - 140, top: BASE - rv + 14, width: 280, textAlign: "center", ...K, fontSize: 64, color: "#fff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{cnt(t, 50.05, 0.55, 0, 2.5, 1)}%</div> : null}
    {/* 差：赤い斜線 → 追いついていない */}
    {t >= 51.86 ? <PenPath t={t} at={51.86} dur={0.4} pts={[[RXc - 85, BASE - 2.5 * PX], [LXc - 85, BASE - 2.5 * PX]]} w={6} c={RED} dash="16 10" /> : null}
    <Hatch t={t} at={52.3} x={LXc - 85} y={BASE - 2.5 * PX} w={170} h={(2.5 - 0.6) * PX - 90} />
    <Slam t={t} at={53.58} x={LXc + 40} y={BASE - 1.6 * PX} rot={-7}><Stamp2D fs={52}>追いついていない</Stamp2D></Slam>
  </>;
};

// ══ 場面8a：① 固定費の見直し（3Dのカードが上に来た位置と同じ所に2Dのカード）══
export const CardHead: React.FC<{ n: string; w: string; c: string; o?: number }> = ({ n, w, c, o = 1 }) =>
  <div style={{ position: "absolute", left: 540 - 360, top: 430 - 104, width: 720, height: 208, opacity: o }}>
    <div style={{ position: "absolute", inset: 0, background: "#fff", border: `11px solid ${INK}`, borderRadius: 28, boxShadow: "0 12px 0 rgba(46,44,38,0.3)" }} />
    <div style={{ position: "absolute", left: 40, top: 37, width: 134, height: 134, borderRadius: "50%", background: c, border: `9px solid ${INK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>{n}</div>
    <div style={{ position: "absolute", left: 194, top: 0, height: 208, display: "flex", alignItems: "center", ...K, fontSize: 70, color: INK, whiteSpace: "nowrap" }}>{w}</div>
  </div>;
const P8a: React.FC<{ t: number }> = ({ t }) => {
  const MON = 12, mx = (i: number) => 130 + i * 68.5, MY = 1120;
  return <>
    {t >= 60.85 ? <CardHead n="1" w="固定費の見直し" c={OR} /> : null}
    <ImgIn t={t} at={61.98} x={540} y={580} n="gk_smartphone_bill" h={230} />
    {[["スマホ", 61.98, 260], ["サブスク", 62.34, 540], ["保険など", 62.92, 820]].map(([s, at, x], i) => <React.Fragment key={i}>
      <Boing t={t} at={at as number} x={x as number} y={880}><Chip bg="#fff" c={INK} fs={42}>{s as string}</Chip></Boing>
    </React.Fragment>)}
    <Slam t={t} at={63.74} x={540} y={960} rot={-6}><Stamp2D c={G1} fs={50}>一度 見直す</Stamp2D></Slam>
    {/* 毎月ずっと効く：12か月の箱にコインが1枚ずつ */}
    <Pop t={t} at={64.3} x={540} y={1040}><div style={{ ...K, fontSize: 40, color: INK }}><Marker t={t} at={64.4}>毎月ずっと効く</Marker></div></Pop>
    {Array.from({ length: MON }, (_, i) => {
      const at = 64.3 + i * 0.075; const k = popK(t, at, 12, 200); if (k <= 0) return null;
      const ca = 64.55 + i * 0.075, cq = lin01(t, ca, ca + 0.18);
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: mx(i) - 30, top: MY, width: 60, height: 70, borderRadius: 10, background: "#fff", border: `4px solid ${INK}`, transform: `scale(${k})`, ...K, fontSize: 22, color: SUB, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4, boxSizing: "border-box" }}>{i + 1}月</div>
        {t >= ca ? <div style={{ position: "absolute", left: mx(i) - 22, top: MY - 60 + 52 * cq * cq + (cq >= 1 ? squash(t, ca + 0.18, 0.1) * -20 : 0) }}><Coin s={44} /></div> : null}
      </React.Fragment>;
    })}
  </>;
};
// ══ 場面8b：② お金の置き場所（65.74〜72.92）══
const P8b: React.FC<{ t: number }> = ({ t }) => {
  const by = 760, LB = 300, RB = 780;
  return <>
    <CardHead n="2" w="お金の置き場所" c={BL} />
    {/* 家計のお金（真ん中）→ 左右に分ける */}
    <Boing t={t} at={66.3} x={540} y={630}><div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>{[0, 1, 2].map((i) => <div key={i} style={{ marginBottom: i === 1 ? 14 : 0 }}><Bill s={0.62} ci={i} /></div>)}</div></Boing>
    <Arrow t={t} at={67.64} pts={[[470, 700], [LB + 40, by + 30]]} w={10} c={G1} />
    <Arrow t={t} at={69.68} pts={[[610, 700], [RB - 40, by + 30]]} w={10} c={BL} />
    <Panel t={t} at={67.7} x={LB - 210} y={by + 60} w={420} h={480} tag="すぐ使うお金" tc={G1}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, display: "flex", justifyContent: "center" }}><Pic n="gk_bank" h={230} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", ...K, fontSize: 50, color: G1S }}>銀行に残す</div>
    </Panel>
    <Panel t={t} at={69.75} x={RB - 210} y={by + 60} w={420} h={480} tag="長く使わないお金" tc={BL}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", justifyContent: "center" }}><Pic n="gk_stock_bond" w={370} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 46, color: "#2F6FA8", lineHeight: 1.2 }}>株・債券での<br />運用も考える</div>
    </Panel>
    <DashBox t={t} at={71.9} out={72.95} x={RB - 225} y={by + 40} w={450} h={520} />
  </>;
};

// ══ 場面9：税金・社会保険料の負担 → 自分たちで家計を守る（73.22〜79.80）══
const Weight: React.FC<{ t: number; at: number; x: number; y: number; s: string; c: string }> = ({ t, at, x, y, s, c }) => {
  if (t < at) return null;
  const p = (t - at) / 0.28, dy = p >= 1 ? 0 : -520 * (1 - p * p), sq = squash(t, at + 0.28, 0.18);
  const press = t >= 75.8 ? ez(t, 75.8, 76.2, 0, 18) : 0;
  return <div style={{ position: "absolute", left: x, top: y + dy + press, transform: `translate(-50%,-50%) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "relative", background: c, border: `6px solid ${INK}`, borderRadius: "40px 40px 16px 16px", padding: "18px 34px 12px", ...K, fontSize: 52, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(46,44,38,0.85)" }}>
      <div style={{ position: "absolute", left: "50%", top: -40, width: 70, height: 46, marginLeft: -35, border: `8px solid ${INK}`, borderBottom: "none", borderRadius: "40px 40px 0 0", boxSizing: "border-box" }} />{s}
    </div>
  </div>;
};
const P9: React.FC<{ t: number }> = ({ t }) => {
  const sw = ez(t, 77.25, 77.55, 0, 1);
  return <>
    <Band t={t} at={73.22} label="さらに" title="税金・社会保険料の負担" c="#8C6BC8" />
    {/* 夫婦（負担）→ 夫婦（守る） */}
    {sw < 1 ? <div style={{ opacity: 1 - sw }}><ImgIn t={t} at={73.3} x={540} y={640} n="gk_couple_burden" h={560} /></div> : null}
    {t >= 73.22 && sw < 1 ? <div style={{ opacity: 1 - sw }}>
      <Weight t={t} at={73.3} x={330} y={560} s="税金" c="#8C6BC8" />
      <Weight t={t} at={73.75} x={740} y={560} s="社会保険料" c="#8C6BC8" />
      <Dust t={t} at={73.58} x={330} y={610} w={200} />
      <Dust t={t} at={74.03} x={740} y={610} w={300} />
      <UpArrow t={t} at={74.96} x={540} y={470} s={0.9} />
    </div> : null}
    {t >= 77.3 ? <>
      {/* 家族を守る：盾の線を描く */}
      <PenPath t={t} at={77.5} dur={0.5} pts={(() => { const pts: [number, number][] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (1.05 + 0.9 * (i / 40)); pts.push([540 + Math.cos(a) * 420, 1010 + Math.sin(a) * 560]); } return pts; })()} w={14} c={G1} under={INK} uw={24} />
      <ImgIn t={t} at={77.32} x={540} y={470} n="gk_couple_protect" h={640} />
      <Boing t={t} at={78.3} x={540} y={1190}><Chip bg={G1} fs={56}>自分たちで 家計を守る</Chip></Boing>
      <Sparks t={t} at={78.35} x={540} y={1190} c={GOLD} n={12} r={260} />
    </> : null}
  </>;
};

// ══ 場面10：3つの問い（80.18〜）＋喋るたいちが1つずつ指さす ══
const ROWS: [string, string, number][] = [["今の固定費は", "もっと安くできる？", 80.18], ["銀行には", "いくら残せばいい？", 82.52], ["お金の置き場所は", "うちに合ってる？", 84.54]];
const RY = (i: number) => 470 + i * 220;
const P10: React.FC<{ t: number }> = ({ t }) => {
  const chk = [87.66, 87.86, 88.06];
  return <>
    <Band t={t} at={80.1} label="チェック" title="うちはどう？ 3つの問い" c={G1} />
    {ROWS.map(([a, b, at], i) => {
      if (t < at) return null;
      const g = ghost(t, at), k = popK(t, at, 11, 170);
      const on = t >= at && (i === 2 ? t < 86.9 : t < ROWS[i + 1][2]);
      return <div key={i} style={{ position: "absolute", left: 330, top: RY(i) - 90, width: 680, height: 180, transform: `translateX(${(1 - k) * 120}px) scale(${g.s})`, opacity: g.o }}>
        <div style={{ position: "absolute", inset: 0, background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, boxShadow: on ? `0 10px 0 ${G1S}, 0 0 0 8px rgba(244,190,62,0.8)` : "0 10px 0 rgba(46,44,38,0.25)" }} />
        <div style={{ position: "absolute", left: 22, top: 45, width: 90, height: 90, borderRadius: 18, border: `6px solid ${INK}`, background: t >= chk[i] ? "#E9F7EE" : "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 72, color: t >= chk[i] ? G1 : SUB, lineHeight: 1 }}>{t >= chk[i] ? <span style={{ transform: `scale(${popK(t, chk[i], 9, 220)})`, display: "inline-block" }}>✓</span> : "?"}</div>
        <div style={{ position: "absolute", left: 134, top: 26, ...K, fontSize: 40, color: SUB, whiteSpace: "nowrap" }}>{a}</div>
        <div style={{ position: "absolute", left: 134, top: 78, ...K, fontSize: 54, color: INK, whiteSpace: "nowrap" }}>{b}</div>
      </div>;
    })}
    <Boing t={t} at={89.12} x={640} y={1170}><div style={{ background: G1, border: `6px solid ${INK}`, borderRadius: 999, padding: "10px 40px", ...K, fontSize: 56, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill", boxShadow: "0 9px 0 rgba(46,44,38,0.85)", whiteSpace: "nowrap" }}>プロフから相談</div></Boing>
    <Sparks t={t} at={89.15} x={640} y={1170} c={GOLD} n={12} r={250} />
  </>;
};

// ── 喋るたいち（最後）：声の大きさで口パク・問いごとに指さし ──
const MOUTH = (typeof window === "undefined" ? "" : "");
export const TalkTaichi: React.FC<{ t: number; a: number; b: number; mouth: string }> = ({ t, a, b, mouth }) => {
  if (t < a - 0.1 || t > b + 0.4) return null;
  const f = Math.round(t * 30);
  const lv = f < mouth.length ? mouth.charCodeAt(f) - 48 : 0;
  const blink = f % 84 >= 80 && lv === 0;
  const POSE: [number, number, string][] = [[80.18, 81.2, "taichi_point_up"], [82.52, 83.5, "taichi_point_upright"], [84.54, 85.6, "taichi_point_right"], [89.12, 90.9, "taichi_ok_circle"]];
  const pz = POSE.find(([p0, p1]) => t >= p0 && t < p1);
  let img = blink ? "taichi_blink" : lv >= 2 ? (Math.floor(f / 2) % 3 === 0 ? "taichi_talk_mid" : "taichi_talk_open") : lv === 1 ? "taichi_talk_mid" : "taichi_talk_closed";
  if (pz) img = pz[2];
  const lastSw = [80.18, 81.2, 82.52, 83.5, 84.54, 85.6, 89.12].filter((x) => t >= x).pop();
  const hop = lastSw === undefined ? 0 : Math.sin(Math.min(1, (t - lastSw) / 0.22) * Math.PI) * 18;
  const inP = oc(lin01(t, a, a + 0.25)), outP = lin01(t, b, b + 0.3);
  const S = 300;
  return <div style={{ position: "absolute", left: 40, top: 1040 - hop + (1 - inP) * 260 + outP * 260, width: S, height: S, opacity: Math.min(inP * 3, 1) * (1 - outP) }}>
    <Img src={staticFile(`gen/${img}.png`)} style={{ width: S, height: S, objectFit: "contain", objectPosition: "50% 100%" }} />
  </div>;
};
void MOUTH;

export const World: React.FC<{ t: number }> = ({ t }) => {
  const at = (k: keyof typeof TOPS, a: number, b: number, el: React.ReactNode) => (t >= a && t <= b ? <div key={k} style={{ position: "absolute", left: 0, top: TOPS[k], width: 1080, height: 1400 }}>{el}</div> : null);
  return <>
    {at("p4", 20.0, 31.4, <P4 t={t} />)}
    {at("p5", 30.3, 45.0, <P5 t={t} />)}
    {at("p6", 43.9, 58.8, <P6 t={t} />)}
    {at("p8a", 60.5, 66.4, <P8a t={t} />)}
    {at("p8b", 65.2, 73.8, <P8b t={t} />)}
    {at("p9", 72.6, 80.8, <P9 t={t} />)}
    {at("p10", 79.6, 99, <P10 t={t} />)}
  </>;
};
// カメラ（[時刻, 中心x, 中心y, 倍率]）。動きは参考2の実測 camEase（0.6秒）。ズームは1か所だけ（返済額の所）
export const CAM: [number, number, number, number][] = [
  [0, 540, 960, 1], [30.45, 540, 960, 1], [31.05, 540, TOPS.p5 + 960, 1], [38.75, 540, TOPS.p5 + 960, 1], [39.35, 540, TOPS.p5 + 1080, 1.12], [44.0, 540, TOPS.p5 + 1080, 1.12],
  [44.6, 540, TOPS.p6 + 960, 1], [57.6, 540, TOPS.p6 + 960, 1], [58.2, 540, TOPS.p8a + 960, 1], [65.45, 540, TOPS.p8a + 960, 1], [66.05, 540, TOPS.p8b + 960, 1],
  [72.95, 540, TOPS.p8b + 960, 1], [73.55, 540, TOPS.p9 + 960, 1], [79.85, 540, TOPS.p9 + 960, 1], [80.45, 540, TOPS.p10 + 960, 1], [99, 540, TOPS.p10 + 960, 1],
];
export { rrect, Pop, vis, rnd };
