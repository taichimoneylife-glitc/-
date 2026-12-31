import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, TypeCap, buildTiming, clamp } from "../moshi/reelKit";
import { camEase } from "../canvas/penKit";
import { lin01, oc, ez, popK, vis, ghost, squash, cnt, Pic, Boing, Pop, Chip, Big, Bill, BillRain, Note, NotePaper, DarkVeil, Hatch, Sparks, INK, RED, GOLD, K, rnd } from "./gkParts";
import { Cal3D, Cards3D } from "./Ginko3D";
import { World, CAM, TalkTaichi, CardHead, G1, OR } from "./GinkoBoard";
import { GK_MOUTH } from "./mouth";

// ════════════════════════════════════════════════════════════════════
//  2027年 お金を銀行に置いたままの家庭（利上げ3回）12/30
//  設計書 assets/ginko2027_blueprint.md（たいちさん承認「この設計で作りましょう」）
//  声：public/ginko-narration.wav（AI音声 第2版 91.2秒・-14LUFS）。時間はすべて声の秒（faster-whisperで実測）。
//  0〜4.6 冒頭の型（教育資金v12）／4.6〜12.7 3D①カレンダー／12.6〜20.1 夫婦／20.1〜 図解ノート（3D②は58〜61秒）
// ════════════════════════════════════════════════════════════════════
export const LINES: [string, string][] = [
  ["s2a", "2026年 日本は|1年で*3回*利上げをしました"], ["s2b", "1年に3回は|*バブル*の1989年以来"], ["s2c", "!37年ぶり!"],
  ["s3a", "では この利上げが|私たちの*家計*にどう影響するのか"], ["s3b", "今回は*2027年*に向けて|やっておきたい対策も"], ["s3c", "含めて解説します"],
  ["s4a", "実はバブルの時と今回では|利上げの*背景*が違います"], ["s4b", "当時は景気が良く|*株*も*土地*も上がりすぎていましたが"], ["s4c", "今回は*円安*や*原油高*などで|物価が上がり続けています"],
  ["s5a", "では 家計はどうなるのかというと"], ["s5b", "日銀が利上げをすると|*変動金利の住宅ローン*にも影響します"], ["s5c", "例えば|残高*3000万円*の住宅ローン"],
  ["s5d", "金利が*0.75%*上がると"], ["s5e", "返済額は|!年約12万円!増える計算"],
  ["s6a", "一方で大手銀行の普通預金金利は|*0.6%*に上がっていますが"], ["s6b", "物価は1年前より|!2.5%!上がっているので"], ["s6c", "預金金利が物価の上昇に|!追いついていない!んです"],
  ["s7a", "返済負担は増えるのに"], ["s7b", "お金の価値は|!目減り!していく"],
  ["s8a", "こういう時こそ|やるべきことは*基本の2つ*"], ["s8b", "1つ目が|*固定費の見直し*"], ["s8c", "スマホやサブスク|保険など"], ["s8d", "一度見直せば|*毎月ずっと*効いてきます"],
  ["s8e", "2つ目が|*お金の置き場所*"], ["s8f", "すぐ使うお金は*銀行*に残して"], ["s8g", "長く使わないお金は|*株や債券*での運用も考える"],
  ["s9a", "税金や社会保険料の|負担が増える中で"], ["s9b", "国は何もしてくれません"], ["s9c", "自分たちで|*家計を守っていく*ことが大切です"],
  ["s10a", "今の固定費は|もっと安くできるのか？"], ["s10b", "銀行にはいくら|残しておけばいいのか？"], ["s10c", "今のお金の置き場所は|うちに合っているのか？"],
  ["s10d", "ご家庭ごとに|一緒に確認できるので"], ["s10e", "プロフから|お気軽にご相談ください"],
];
export const VOICE: Record<string, number> = {
  s2a: 4.78, s2b: 8.14, s2c: 11.24, s3a: 12.5, s3b: 16.22, s3c: 19.0,
  s4a: 20.32, s4b: 23.56, s4c: 26.58, s5a: 30.74, s5b: 32.72, s5c: 36.48, s5d: 38.96, s5e: 41.36,
  s6a: 44.3, s6b: 48.82, s6c: 51.86, s7a: 54.46, s7b: 56.04,
  s8a: 58.06, s8b: 60.28, s8c: 61.98, s8d: 63.52, s8e: 65.74, s8f: 67.64, s8g: 69.68,
  s9a: 73.22, s9b: 75.8, s9c: 77.32, s10a: 80.18, s10b: 82.52, s10c: 84.54, s10d: 86.9, s10e: 89.12,
};
export const VEND = 90.86;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = VEND + 0.35;
export const GINKO_FRAMES = Math.ceil(END * 30);

// ══════════ 動く柄の背景（黄色と緑）══════════
type BgK = "sun" | "stripe" | "dots";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "sun") { const n = 20, rot = lt * 18; const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -400, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />; }
  if (k === "dots") { const o = (lt * 60) % 80; return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 10px, transparent 11px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />; }
  const o = (lt * 90) % 113; return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(-45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />;
};
const BGS: { at: number; k: BgK; c: string; c2: string; wipe: "iris" | "slash" }[] = [
  { at: 0, k: "sun", c: "#FFD43B", c2: "#FFE36E", wipe: "iris" },
  { at: 4.6, k: "stripe", c: "#2FA65A", c2: "#3DB468", wipe: "slash" },
  { at: 12.62, k: "dots", c: "#FFD43B", c2: "#FFE98A", wipe: "iris" },
];
const PatternBg: React.FC<{ t: number }> = ({ t }) => {
  if (t > 20.5) return null;
  return <>{BGS.map((b, i) => {
    if (t < b.at) return null;
    if (i + 1 < BGS.length && t > BGS[i + 1].at + 0.25) return null;
    const lt = t - b.at, k = oc(lt / 0.22);
    const clip = i === 0 ? undefined : b.wipe === "iris" ? `circle(${k * 1500}px at 540px 760px)` : `polygon(0 0, ${k * 260}% 0, ${k * 260 - 60}% 100%, 0 100%)`;
    return <div key={i} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={b.k} c={b.c} c2={b.c2} lt={lt} /></div>;
  })}</>;
};

// ══════════ 冒頭（0〜4.6）：全身たいち＋大きな銀行＋タイトル。3.92秒「大損」で暗く重く ══════════
const FG: [number, string][] = [[0, "full_open_arms"], [1.2, "full_introduce_right"], [2.18, "full_explain_both"], [3.28, "full_surprise"], [3.9, "full_head_hold"]];
export const DAI = 3.92; // 「大損」
export const OpenTaichi: React.FC<{ t: number }> = ({ t }) => {
  if (t > 4.9) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, pose] = FG[k];
  const p = popK(t, at0, 7, 260);
  const enter = (1 - oc(t / 0.3)) * 600 + oc((t - 4.4) / 0.26) * 700;
  const fear = t >= DAI ? Math.sin((t - DAI) * 50) * 5 * Math.exp(-(t - DAI) * 4) : 0;
  const lean = Math.sin(t * 2.3) * 2.5 + fear;
  return <div style={{ position: "absolute", left: 255, top: 1500 + enter, transform: `translate(-50%,-100%) rotate(${lean}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={470} style={{ position: "relative" }} />
  </div>;
};
const TITLE: [string, number, number][] = [["2027年", 0.0, 0.42], ["お金を銀行に", 1.2, 2.0], ["置いたままの家庭", 2.18, 2.76]];
export const Opening: React.FC<{ t: number; bank?: string; bankH?: number }> = ({ t, bank = "gk_bank", bankH = 420 }) => {
  if (t > 4.9) return null;
  const out = ez(t, 4.4, 4.66, 0, 1, Easing.in(Easing.cubic));
  const dark = t >= DAI;
  const shake = t >= DAI && t < DAI + 0.5 ? Math.sin((t - DAI) * 70) * 16 * (1 - (t - DAI) / 0.5) : 0;
  // 銀行：0秒からドン。1.62秒「銀行」でぷるっ。大損で揺れて札が抜けていく
  const bk = t < 0.05 ? 1.25 : 1 + squash(t, 0.0, 0.12) + squash(t, 1.62, 0.09);
  const bankShake = t >= DAI ? Math.sin((t - DAI) * 40) * 8 * Math.exp(-(t - DAI) * 3) : 0;
  return <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5 - out * 1400}px)` }}>
    {/* 銀行の後ろの白い円（0秒から目に入る） */}
    <div style={{ position: "absolute", left: 610 - 300, top: 950 - 300, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, #FFFBEA 0 62%, rgba(255,251,234,0) 63%)", border: `8px solid ${INK}`, boxSizing: "border-box", opacity: dark ? 0.25 : 1 }} />
    <div style={{ position: "absolute", left: 610, top: 1150, transform: `translate(-50%,-100%) scale(${bk}) rotate(${bankShake}deg)`, transformOrigin: "50% 100%", filter: dark ? "saturate(0.45) brightness(0.8)" : undefined }}><Pic n={bank} h={bankH} /></div>
    {/* 札が銀行から抜けて飛んでいく（大損） */}
    {t >= DAI ? Array.from({ length: 26 }, (_, i) => {
      const q = t - DAI - (i % 9) * 0.03; if (q < 0) return null;
      const ang = -Math.PI / 2 + (rnd(i * 3.1) - 0.5) * 2.6, sp = 900 + rnd(i * 1.7) * 900;
      const x = 610 + Math.cos(ang) * sp * q, y = 950 + Math.sin(ang) * sp * q + 900 * q * q;
      return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${(rnd(i) - 0.5) * 720 * q}deg) rotateY(${q * 500 + i * 40}deg)`, opacity: 1 - lin01(q, 0.6, 0.9) }}><Bill s={0.55 + rnd(i * 2) * 0.35} ci={i} dim={0.3} /></div>;
    }) : null}
    {/* タイトル（0秒から全部見える。話した所がぽんと弾む） */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 268, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, opacity: dark ? 1 - ez(t, DAI, DAI + 0.15, 0, 0.85) : 1 }}>
      {TITLE.map(([s, a], i) => {
        const pb = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - a - 0.1) / 0.14) + (t < 0.12 ? 0.25 * (1 - t / 0.12) : 0);
        const said = t >= a;
        return i === 0
          ? <div key={i} style={{ transform: `scale(${pb}) rotate(-3deg)`, background: RED, border: `7px solid ${INK}`, borderRadius: 22, padding: "0 30px", boxShadow: "0 10px 0 rgba(46,44,38,0.9)", marginBottom: 10 }}><div style={{ ...K, fontSize: 112, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.15 }}>2027年</div></div>
          : <div key={i} style={{ transform: `scale(${pb})`, ...K, fontSize: 92, color: said ? "#fff" : "#FFF6D0", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.12, whiteSpace: "nowrap", filter: "drop-shadow(0 8px 0 rgba(46,44,38,0.35))" }}>{s}</div>;
      })}
    </div>
  </AbsoluteFill>;
};
// 大損：暗くして文字が重く落ちる（光・放射線なし）
export const Daison: React.FC<{ t: number }> = ({ t }) => {
  const a = DAI, b = 4.5;
  if (t < 3.25 || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.16, 0, 1);
  const ch = ["大", "損"];
  return <AbsoluteFill style={{ opacity: o }}>
    <DarkVeil t={t} a={a - 0.02} b={b + 0.1} o={0.9} />
    {/* 知らないうちに（3.28） */}
    <Pop t={t} at={3.28} x={540} y={t >= a ? 420 : 520}><div style={{ ...K, fontSize: 78, color: "#fff", WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill" }}>知らないうちに</div></Pop>
    <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 10 }}>
      {ch.map((c, i) => { const at = a + i * 0.1; if (t < at) return <div key={i} style={{ width: 330 }} />;
        const dy = -620 * Math.max(0, 1 - (t - at) / 0.12) ** 2, sq = squash(t, at + 0.12, 0.22);
        return <div key={i} style={{ ...K, fontSize: 330, lineHeight: 1, color: "#FF5A44", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 18px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
    <Pop t={t} at={4.18} x={540} y={930}><div style={{ ...K, fontSize: 90, color: "#fff", WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill" }}>します</div></Pop>
  </AbsoluteFill>;
};

// ══════════ 3D①の上に乗せる文字（37年ぶり）══════════
const CalOverlay: React.FC<{ t: number }> = ({ t }) => {
  if (t < 9.6 || t > 12.95) return null;
  const out = ez(t, 12.5, 12.8, 0, 1);
  const k37 = popK(t, 11.24, 10, 160);
  return <AbsoluteFill style={{ opacity: 1 - out }}>
    <Pop t={t} at={9.95} x={286} y={1005}><Chip bg="#E8A21A" c="#fff" fs={40}>バブルの頃</Chip></Pop>
    <Pop t={t} at={10.2} x={794} y={1005}><Chip bg={G1} fs={40}>いま</Chip></Pop>
    {/* 1989 → 2026 の弧（ペン先で描く） */}
    {t >= 11.0 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d="M 286 470 C 380 300, 700 300, 794 470" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${oc(lin01(t, 11.0, 11.4))} 2`} />
      <path d="M 286 470 C 380 300, 700 300, 794 470" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${oc(lin01(t, 11.0, 11.4))} 2`} />
      {t >= 11.38 ? <polygon points="794,476 770,436 812,442" fill={INK} /> : null}
    </svg> : null}
    {k37 > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * k37})` }}>
      <div style={{ ...K, fontSize: 170, color: "#fff", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", lineHeight: 1, filter: "drop-shadow(0 12px 0 rgba(46,44,38,0.5))" }}>
        <span style={{ color: GOLD }}>{cnt(t, 11.24, 0.62, 1, 37)}</span>年ぶり
      </div>
    </div> : null}
    <Sparks t={t} at={11.9} x={540} y={1170} c="#fff" n={14} r={330} />
  </AbsoluteFill>;
};

// ══════════ 場面3（12.6〜20.1）：困った夫婦＋家計簿 → 対策も含めて解説 ══════════
const Couple: React.FC<{ t: number }> = ({ t }) => {
  if (t < 12.6 || t > 20.4) return null;
  const k = popK(t, 12.7, 11, 140);
  const shrink = ez(t, 16.22, 16.6, 0, 1);
  const out = ez(t, 19.9, 20.2, 0, 1, Easing.in(Easing.cubic));
  return <AbsoluteFill style={{ transform: `translateY(${-out * 1600}px)` }}>
    <div style={{ position: "absolute", left: 540 - 300 * shrink, top: 1180 - 260 * shrink, transform: `translate(-50%,-100%) scale(${(0.5 + 0.5 * k) * (1 - 0.42 * shrink)})`, transformOrigin: "50% 100%", opacity: Math.min(1, k * 2) }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 760, height: 760, marginLeft: -380, marginTop: -380, borderRadius: "50%", background: "radial-gradient(circle, #FFFBEA 0 60%, rgba(255,251,234,0) 61%)" }} />
      <div style={{ position: "relative", transform: `translateY(${Math.sin(t * 2.4) * 6}px)` }}><Pic n="gk_couple_worry" h={560} /></div>
    </div>
    {/* はてな（家計にどう影響？） */}
    {[[300, 470, 14.68], [770, 430, 14.86], [540, 360, 15.14]].map(([x, y, at], i) => <Boing key={i} t={t} at={at} out={16.4} x={x} y={y + Math.sin(t * 4 + i) * 10} rot={(i - 1) * 12}><div style={{ ...K, fontSize: 130, color: "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>？</div></Boing>)}
    <Boing t={t} at={13.64} out={16.4} x={540} y={300}><div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "6px 30px", ...K, fontSize: 64, color: INK, boxShadow: "0 9px 0 rgba(46,44,38,0.85)" }}>家計に <span style={{ color: RED }}>どう影響？</span></div></Boing>
    {/* 2027年に向けた対策 */}
    {t >= 16.3 ? <div style={{ position: "absolute", left: 445, top: 420, width: 525, height: 640, transform: `scale(${popK(t, 16.3, 11, 160)})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: "0 14px 0 rgba(46,44,38,0.85)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", ...K, fontSize: 50, color: INK }}><span style={{ color: G1 }}>2027年</span>に向けた</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center", ...K, fontSize: 78, color: RED }}>対策</div>
      {[0, 1, 2].map((i) => { const at = 16.75 + i * 0.25, kk = popK(t, at, 10, 200); return kk > 0 ? <div key={i} style={{ position: "absolute", left: 50, top: 230 + i * 120, display: "flex", alignItems: "center", gap: 20, transform: `scale(${kk})`, transformOrigin: "0 50%" }}>
        <div style={{ width: 76, height: 76, borderRadius: 16, border: `6px solid ${INK}`, background: "#FFF8E6", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, color: G1 }}>{t >= 19.5 + i * 0.1 ? "✓" : ""}</div>
        <div style={{ width: 300 - i * 50, height: 22, borderRadius: 11, background: "#E4DCC6" }} />
      </div> : null; })}
    </div> : null}
    <Boing t={t} at={19.48} x={540} y={1180}><div style={{ background: G1, border: `7px solid ${INK}`, borderRadius: 999, padding: "4px 44px", ...K, fontSize: 76, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill", boxShadow: "0 9px 0 rgba(46,44,38,0.85)" }}>解説します</div></Boing>
  </AbsoluteFill>;
};
// 「ピッピッ」白いスピード線（教育資金v12と同じ）→ ノートが下から来る
const NB_AT = 19.92;
const Speed: React.FC<{ t: number }> = ({ t }) => {
  const el: React.ReactNode[] = [];
  [NB_AT - 0.34, NB_AT - 0.17, NB_AT, NB_AT + 0.14].forEach((at, b) => {
    for (let j = 0; j < 4; j++) {
      const d = t - at - j * 0.025; if (d < 0 || d > 0.2) continue;
      const y = 300 + rnd(b * 9 + j) * 1150, L = 300 + rnd(b * 5 + j + 40) * 500;
      const x = 1180 - (d / 0.2) * (1180 + L + 200);
      el.push(<div key={`${b}${j}`} style={{ position: "absolute", left: x, top: y, width: L, height: 8 + (j % 2) * 6, borderRadius: 8, background: "#fff", boxShadow: `0 0 0 4px ${INK}` }} />);
    }
  });
  const r = t - (NB_AT + 0.5);
  if (r > 0 && r < 0.45) { const q = oc(r / 0.45); el.push(<div key="ring" style={{ position: "absolute", left: 540 - 520 * q, top: 760 - 520 * q, width: 1040 * q, height: 1040 * q, borderRadius: "50%", border: `${18 * (1 - q) + 2}px solid ${GOLD}`, opacity: 1 - q }} />); }
  return <>{el}</>;
};

// ══════════ ノート（カメラつき）══════════
const camAt = (t: number) => {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const [a, x0, y0, z0] = CAM[i], [b, x1, y1, z1] = CAM[i + 1];
  const D = Math.min(0.6, b - a);
  const k = camEase((t - a) / D);
  const z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * k);
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z };
};
const Notebook: React.FC<{ t: number }> = ({ t }) => {
  const w0 = NB_AT + 0.2;
  if (t < w0) return null;
  const w = Easing.inOut(Easing.cubic)(lin01(t, w0, w0 + 0.3));
  const cam = camAt(t);
  return <AbsoluteFill style={{ transform: `translateY(${1920 * (1 - w)}px)` }}>
    <NotePaper camY={cam.y * cam.z} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 10000, transformOrigin: "0 0", transform: `translate(${540 - cam.x * cam.z}px, ${960 - cam.y * cam.z}px) scale(${cam.z})` }}>
      <World t={t} />
    </div>
    {/* 3D②（58〜61秒）と、その後の2Dのカードへの切り替え */}
    <Cards3D t={t} o={1 - lin01(t, 60.85, 61.0)} />
    {t >= 60.7 && t < 61.0 ? <div style={{ position: "absolute", inset: 0, opacity: lin01(t, 60.7, 60.85) }}><CardHead n="1" w="固定費の見直し" c={OR} /></div> : null}
  </AbsoluteFill>;
};

// ══════════ 見せ場②：年約12万円（42.12〜43.95）暗く・重く・赤い斜線 ══════════
export const Heavy12: React.FC<{ t: number }> = ({ t }) => {
  const a = 42.08, b = 43.95; if (t < a || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.28, 0, 1);
  const chars = ["年", "約", "1", "2", "万", "円"];
  const small = (c: string) => c === "年" || c === "約" || c === "万" || c === "円";
  const sh = t < a + 0.6 ? Math.sin((t - a) * 60) * 10 * (1 - (t - a) / 0.6) : 0;
  return <AbsoluteFill style={{ opacity: o, transform: `translate(${sh}px, ${sh * 0.4}px)` }}>
    <DarkVeil t={t} a={a} b={b} />
    <BillRain t={t} a={a + 0.15} b={b} n={30} dim={0.45} />
    <Pop t={t} at={a} x={540} y={520}><div style={{ ...K, fontSize: 70, color: "#fff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>返済額が</div></Pop>
    <div style={{ position: "absolute", left: 90, top: 640, width: 900, height: 290 }}><Hatch t={t} at={a + 0.5} x={0} y={0} w={900} h={290} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
      {chars.map((c, i) => { const at = a + 0.05 + i * 0.1; if (t < at) return <div key={i} style={{ width: small(c) ? 110 : 150 }} />;
        const dy = -520 * Math.max(0, 1 - (t - at) / 0.13) ** 2, sq = squash(t, at + 0.13, 0.2);
        return <div key={i} style={{ ...K, fontSize: small(c) ? 110 : 250, lineHeight: 1, color: small(c) ? "#fff" : "#FF5A44", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
    <Pop t={t} at={43.18} x={540} y={1010}><div style={{ ...K, fontSize: 96, color: "#fff", WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill" }}>増える</div></Pop>
  </AbsoluteFill>;
};
// ══════════ 見せ場③：返済負担は増えるのに お金の価値は目減り（54.46〜57.85）══════════
export const Memeri: React.FC<{ t: number }> = ({ t }) => {
  const a = 54.4, b = 57.8; if (t < a || t > b + 0.3) return null;
  const o = 1 - ez(t, b, b + 0.3, 0, 1);
  const N = 9;
  const shrink = ez(t, 56.04, 57.3, 0, 1, Easing.inOut(Easing.cubic));
  return <AbsoluteFill style={{ opacity: o }}>
    <DarkVeil t={t} a={a} b={b} />
    {/* 左：返済の札が重く積み上がる */}
    <Pop t={t} at={54.5} x={290} y={330}><div style={{ ...K, fontSize: 60, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>返済負担</div></Pop>
    {Array.from({ length: N }, (_, i) => {
      const at = 54.55 + i * 0.11; if (t < at) return null;
      const p = (t - at) / 0.16, dy = p >= 1 ? 0 : -500 * (1 - p * p), sq = squash(t, at + 0.16, 0.12);
      return <div key={i} style={{ position: "absolute", left: 290, top: 1180 - i * 62 + dy, transform: `translate(-50%,-100%) scale(${1 + sq}, ${1 - sq}) rotate(${(rnd(i) - 0.5) * 6}deg)`, transformOrigin: "50% 100%" }}><Bill s={1.15} ci={1} dim={0.2} /></div>;
    })}
    {t >= 55.44 ? <div style={{ position: "absolute", left: 290 - 45, top: 500 + Math.sin(t * 8) * 8, transform: `scale(${popK(t, 55.44, 9, 200)})` }}><svg width={90} height={110} viewBox="0 0 90 110"><polygon points="45,4 86,52 62,52 62,106 28,106 28,52 4,52" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg></div> : null}
    {/* 右：お金の価値（無地の札）がしぼむ */}
    <Pop t={t} at={56.04} x={790} y={330}><div style={{ ...K, fontSize: 60, color: "#fff", WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill" }}>お金の価値</div></Pop>
    {t >= 54.6 ? <div style={{ position: "absolute", left: 790, top: 800, transform: `translate(-50%,-50%) scale(${(1.55 - 0.85 * shrink) * popK(t, 54.6, 12, 160)}) rotate(${-6 + shrink * 8}deg)` }}>
      <Bill s={1} ci={0} dim={shrink} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", ...K, fontSize: 40, color: "#fff", opacity: 1 - shrink * 0.4 }}>1万円</div>
    </div> : null}
    {t >= 56.3 ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 790 - 45 + (i - 1) * 70, top: 900 + ((t - 56.3) * 120 + i * 30) % 90, opacity: 0.9 }}><svg width={90} height={110} viewBox="0 0 90 110" style={{ transform: "rotate(180deg) scale(0.6)" }}><polygon points="45,4 86,52 62,52 62,106 28,106 28,52 4,52" fill="#5E96AF" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg></div>) : null}
    {/* 目減り（ドスン） */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
      {["目", "減", "り"].map((c, i) => { const at = 56.68 + i * 0.09; if (t < at) return <div key={i} style={{ width: 200 }} />;
        const dy = -520 * Math.max(0, 1 - (t - at) / 0.12) ** 2, sq = squash(t, at + 0.12, 0.2);
        return <div key={i} style={{ ...K, fontSize: 200, lineHeight: 1, color: "#FF5A44", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", transform: `translateY(${dy}px) scale(${1 + sq}, ${1 - sq})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 0 rgba(0,0,0,0.6))" }}>{c}</div>; })}
    </div>
  </AbsoluteFill>;
};

// ══════════ 注記 ══════════
export const NOTES: [number, number, string][] = [
  [37.0, 42.0, "※残高3,000万円・残り30年・金利0.5%→1.25%で試算"],
  [43.95, 44.3, "※返済額の見直しの時期は銀行ごとに違います（5年ルール等）"],
  [45.6, 48.8, "※3メガバンク 2027年2月1日から年0.6%"],
  [48.82, 54.4, "※総務省 消費者物価指数（2026年11月・総合）"],
  [69.68, 72.95, "※運用は元本割れすることもあります"],
];

const sf = (file: string, t: number, volume = 0.12) => ({ file: `user/${file}`, at: F(t), volume });
export const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 1.62, 0.1), sf("u11", DAI, 0.2),
  sf("u05s", 4.62), sf("u02s", 5.03, 0.1), sf("u03s", 6.33, 0.14), sf("u03s", 6.83, 0.14), sf("u03s", 7.33, 0.14),
  sf("u02s", 9.9, 0.1), sf("u03s", 10.0, 0.08), sf("u04", 11.9, 0.15),
  sf("u05s", 12.62), sf("u02s", 13.64, 0.1), sf("u02s", 16.3, 0.1), sf("u02s", 19.48, 0.1), sf("u03", NB_AT, 0.12),
  sf("u02s", 20.4, 0.1), sf("u02s", 20.8, 0.09), sf("u02s", 21.42, 0.09), sf("u03s", 22.94, 0.12), sf("u02s", 24.85, 0.09), sf("u03s", 25.62, 0.13),
  sf("u02s", 27.3, 0.1), sf("u02s", 29.0, 0.1),
  sf("u05s", 30.45), sf("u02s", 32.72, 0.1), sf("u02s", 34.16, 0.1), sf("u03s", 37.22, 0.13), sf("u02s", 39.0, 0.09), sf("u03s", 40.08, 0.13), sf("u02s", 41.8, 0.1),
  sf("u11", 42.1, 0.2),
  sf("u05s", 44.0), sf("u02s", 45.0, 0.1), sf("u02s", 46.8, 0.1), sf("u02s", 48.85, 0.1), sf("u02s", 49.95, 0.1), sf("u03s", 53.58, 0.13),
  sf("u03s", 54.71, 0.1), sf("u11", 56.68, 0.2),
  sf("u03s", 58.22, 0.12), sf("u02s", 59.27, 0.1), sf("u04", 59.8, 0.15), sf("u05s", 60.3, 0.1),
  sf("u02s", 61.98, 0.1), sf("u02s", 62.34, 0.1), sf("u02s", 62.92, 0.1), sf("u03s", 63.74, 0.13), sf("u02s", 64.55, 0.08),
  sf("u05s", 65.45), sf("u02s", 67.7, 0.1), sf("u02s", 69.75, 0.1),
  sf("u05s", 72.95), sf("u03s", 73.58, 0.13), sf("u03s", 74.03, 0.13), sf("u02s", 77.32, 0.1), sf("u02s", 78.3, 0.1),
  sf("u05s", 79.85), sf("u02s", 80.2, 0.1), sf("u02s", 82.54, 0.1), sf("u02s", 84.56, 0.1), sf("u02s", 87.66, 0.09), sf("u08", 89.12, 0.1),
];

export const GinkoReel: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const capOn = t >= 4.7;
  return <AbsoluteFill style={{ backgroundColor: "#FFD43B", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("ginko-narration.wav")} />
    <SfxTrack cues={CUES} />
    <PatternBg t={t} />
    <Opening t={t} />
    <OpenTaichi t={t} />
    <Daison t={t} />
    <Cal3D t={t} />
    <CalOverlay t={t} />
    <Couple t={t} />
    <Notebook t={t} />
    <Speed t={t} />
    <Heavy12 t={t} />
    <Memeri t={t} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    <TalkTaichi t={t} a={79.95} b={END - 0.05} mouth={GK_MOUTH} />
    {capOn ? <>
      <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: "rgba(255,253,246,0.97)", border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)", opacity: interpolate(t, [4.7, 4.85], [0, 1], clamp) }} />
      <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)" }}><TypeCap subs={SUBS} end={END} top={1356} /></div>
    </> : null}
  </AbsoluteFill>;
};
void vis; void ghost; void Chip; void Big; void popK;
