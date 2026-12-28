import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, CREAM, tt, EXPO, spr, punch, TypeCap, Paper, buildTiming } from "../moshi/reelKit";

// ════════════════════════════════════════════════════════════════════
//  夫が亡くなったら妻の年金はどうなる（たいちクローン v4 の声・12/28）
//  台本：assets/script_nenkin_tsuma.md ／ 設計：assets/nenkin_tsuma_blueprint.md ／ 画像：public/gen/nk_* ＋ iz_wife_65
//  型：年金の「積み木」を最後まで使う＋1枚の縦長ノートをカメラが下へ渡る。
//  声：public/nenkin-tsuma-narration.wav（長い間だけ詰めて 65.55 秒）
// ════════════════════════════════════════════════════════════════════
const LINES: [string, string][] = [
  ["o1", "夫の年金は|全部そのまま妻が引き継げる"], ["o2", "実はそうではなくて"], ["o3", "夫の年金が!半分も残らない!|家もあるので解説します"],
  ["b1", "まず 奥さんがずっと*専業主婦*の場合"], ["b2", "奥さんの国民年金は|*そのまま*受け取れます"], ["b3", "なくなるのは|夫の国民年金の!全部!と"], ["b4", "夫の厚生年金の!4分の1!"],
  ["b5", "残るのは|夫の厚生年金の*4分の3*だけです"],
  ["c1", "だから 夫の厚生年金が|月5万円違うだけで"], ["c2", "妻の年金は|月約*3万7千円*"], ["c3", "年間で約*45万円*変わります"],
  ["d1", "次に 共働きで|奥さんにも*厚生年金*がある場合"], ["d2", "奥さんは まず|自分の厚生年金を受け取って"], ["d3", "夫の厚生年金の4分の3か"], ["d4", "夫婦の厚生年金を|半分ずつ足した額"],
  ["d5", "その*多い方*から"], ["d6", "自分の厚生年金を引いた分だけが|上乗せされます"], ["d7", "例えば 夫の厚生年金が10万円|奥さんが6万円なら"], ["d8", "上乗せは|月!2万円!だけです"],
  ["d9", "夫の年金17万円がなくなっても|増えるのは2万円なんです"], ["d10", "つまり 奥さんの厚生年金が多いほど|上乗せは!少なく!なります"],
  ["e1", "まずは ねんきん定期便で"], ["e2", "夫と自分の厚生年金がいくらか|*確認*してみてください"],
];
const VOICE: Record<string, number> = {
  o1: 2.4, o2: 5.36, o3: 6.52, b1: 9.74, b2: 12.39, b3: 14.77, b4: 17.47, b5: 19.53, c1: 22.97, c2: 26.25, c3: 28.77,
  d1: 31.25, d2: 34.63, d3: 37.51, d4: 39.87, d5: 42.59, d6: 43.75, d7: 46.69, d8: 50.81, d9: 52.82, d10: 56.56, e1: 60.44, e2: 62.15,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 65.45, 8, 0.3);
export const NT_END = VOICE_END + 0.35;
export const NENKIN_TSUMA_FRAMES = Math.ceil(NT_END * 30);

const W = 1080, CY = 790;
const A0 = 0, B0 = 1300, C0 = 2560, D0 = 3760, E0 = 5060;
const BASE = 880; // 各段の積み木の床（画面では y1130＝いいね列より上）
const KOK = "#5CB87F", KOU = GOLD, ADD = "#1F8A55";

// ── 部品 ──
const Pic: React.FC<{ n: string; h?: number; w?: number; style?: React.CSSProperties }> = ({ n, h, w, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h ?? "auto", width: w ?? "auto", display: "block", ...style }} />
  : <div style={{ width: w ?? 200, height: h ?? 200, border: `3px dashed ${SUB}`, ...K, fontSize: 24, color: SUB, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>;
const useT = () => tt(useCurrentFrame());
const popK = (t: number, at: number) => (t < at ? 0 : spr(F(t), at, 11, 150));
const fade = (t: number, at: number, out?: number) => (t < at ? 0 : out !== undefined ? interpolate(t, [out - 0.25, out], [1, 0], clamp) : 1);
const P: React.FC<{ t: number; at: number; out?: number; x: number; y: number; children: React.ReactNode; origin?: string; rot?: number }> = ({ t, at, out, x, y, children, origin = "50% 100%", rot = 0 }) => {
  const k = popK(t, at), o = fade(t, at, out);
  if (k <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${0.35 + 0.65 * k}) rotate(${(1 - k) * rot}deg)`, transformOrigin: origin, opacity: Math.min(1, k * 2) * o }}>{children}</div>;
};
const chip = (bg: string, fs: number, extra?: React.CSSProperties): React.CSSProperties => ({ display: "inline-block", background: bg, color: "#fff", borderRadius: 18, padding: "6px 24px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 7px 0 rgba(0,0,0,0.13)", ...extra });
const Sticky: React.FC<{ text: string; c?: string }> = ({ text, c = "#FFE36E" }) => (
  <div style={{ background: c, padding: "12px 30px", ...K, fontSize: 56, color: INK, transform: "rotate(-2deg)", boxShadow: "0 10px 14px rgba(90,70,20,0.18)", whiteSpace: "nowrap" }}>{text}</div>
);
const Ring: React.FC<{ t: number; at: number; x: number; y: number; rx: number; ry: number; c?: string; out?: number }> = ({ t, at, x, y, rx, ry, c = RED, out }) => {
  const p = interpolate(t, [at, at + 0.4], [0, 1], { ...clamp, easing: EXPO }), o = fade(t, at, out);
  if (p <= 0 || o <= 0) return null;
  return <svg width={rx * 2 + 40} height={ry * 2 + 40} style={{ position: "absolute", left: x - rx - 20, top: y - ry - 20, overflow: "visible", opacity: o }}>
    <ellipse cx={rx + 20} cy={ry + 20} rx={rx} ry={ry} fill="none" stroke={c} strokeWidth={10} pathLength={1} strokeDasharray="1.08 1" strokeDashoffset={1.08 - 1.08 * p} transform={`rotate(-6 ${rx + 20} ${ry + 20})`} strokeLinecap="round" />
  </svg>;
};
// 積み木1つ（bottom の位置で置く）
const Blk: React.FC<{ x: number; bottom: number; w: number; h: number; c: string; label?: string; amt?: string; showAmt?: boolean; style?: React.CSSProperties; dim?: number; txt?: string; fs?: number }> = ({ x, bottom, w, h, c, label, amt, showAmt = true, style, dim = 0, txt = "#fff", fs = 38 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: bottom - h, width: w, height: h, background: c, borderRadius: 14, border: "5px solid rgba(46,44,38,0.85)", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", opacity: 1 - dim * 0.65, ...style }}>
    {label ? <div style={{ ...K, fontSize: fs, color: txt, lineHeight: 1.1, whiteSpace: "nowrap" }}>{label}</div> : null}
    {amt && showAmt ? <div style={{ ...K, fontSize: fs * 1.2, whiteSpace: "nowrap", color: txt, lineHeight: 1.15 }}>{amt}</div> : null}
  </div>
);
const Note: React.FC<{ t: number; at: number; out: number; children: React.ReactNode }> = ({ t, at, out, children }) => {
  const o = interpolate(t, [at, at + 0.3, out - 0.3, out], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: 80, width: 770, bottom: 1920 - 1345, display: "flex", justifyContent: "flex-start", opacity: o }}>
    <div style={{ background: "rgba(255,255,255,0.94)", border: `3px solid ${INK}`, borderRadius: 14, padding: "4px 16px", fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: INK }}>{children}</div>
  </div>;
};

// ══ カメラ（場面の頭でスッと下へ。ゆっくり寄り続けない）══
type Pose = [number, number, number];
const CAM = (): [number, Pose, number][] => [
  [0, [540, A0 + 540, 1], 0.01],
  [T("b1") - 0.25, [540, B0 + 540, 1], 0.7],
  [T("c1") + 0.1, [540, C0 + 540, 1], 0.65],
  [T("d1") - 0.25, [540, D0 + 540, 1], 0.7],
  [T("e1") - 0.2, [540, E0 + 540, 1], 0.65],
];
const camAt = (t: number): Pose => {
  const ks = CAM(); let p: Pose = ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [at, q, d] = ks[i]; if (t < at) break;
    const k = EXPO(Math.min(1, (t - at) / d));
    p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  }
  return p;
};

// ══ A：冒頭（質問 → 全部？ → ✕ → 半分も残らない）══
// Qカード（伸びた冒頭の型：緑の枠＋Qコイン＋声に合わせて1語ずつ＋最後に赤い？）
const QW: [string, number, "g" | "y" | null][] = [["夫", 0.0, "g"], ["が亡くなったら", 0.32, null], ["妻の年金", 1.06, "y"], ["は", 1.74, null], ["どうなる", 1.92, null]];
const QCard: React.FC<{ t: number }> = ({ t }) => {
  const k = popK(t, 0);
  const q = popK(t, 2.3);
  const tag = (s: string, c: "g" | "y" | null, at: number, i: number) => {
    const a = popK(t, at); if (a <= 0) return null;
    const st: React.CSSProperties = c ? { background: c === "g" ? "#BFE8C8" : "#FFD96A", border: `5px solid ${c === "g" ? GRN : GOLDD}`, borderRadius: 14, padding: "0 12px", margin: "0 4px" } : {};
    return <span key={i} style={{ display: "inline-block", ...st, transform: `scale(${0.5 + 0.5 * a}) translateY(${(1 - a) * 18}px)`, opacity: Math.min(1, a * 2) }}>{s}</span>;
  };
  return <div style={{ position: "absolute", left: 90, top: A0 + 60, width: 900, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
    <div style={{ position: "relative", background: "#FFFBEA", border: `14px solid #3E9A4E`, borderRadius: 34, padding: "70px 30px 40px", boxShadow: "0 14px 0 #2C7A3A, 0 24px 30px rgba(60,50,20,0.18)",
      backgroundImage: "radial-gradient(rgba(62,154,78,0.10) 2px, transparent 2.5px)", backgroundSize: "22px 22px" }}>
      <div style={{ ...K, fontSize: 78, color: INK, lineHeight: 1.45, textAlign: "center", whiteSpace: "nowrap" }}>
        <div>{QW.slice(0, 2).map(([w, at, c], i) => tag(w, c, at, i))}</div>
        <div>{QW.slice(2).map(([w, at, c], i) => tag(w, c, at, i + 2))}
          {q > 0 ? <span style={{ display: "inline-block", color: RED, fontSize: 104, marginLeft: 4, transform: `scale(${q}) rotate(${(1 - q) * -40 + 8}deg)`, lineHeight: 0.8 }}>？</span> : null}
        </div>
      </div>
      {/* Qコイン */}
      <div style={{ position: "absolute", left: "50%", top: -62, transform: `translateX(-50%) scale(${popK(t, 0.15)})`, width: 112, height: 112, borderRadius: "50%", background: GOLD, border: "8px solid #3E9A4E", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 64, color: "#2C7A3A" }}>Q
        <div style={{ position: "absolute", right: -26, bottom: -4, width: 36, height: 36, borderRadius: "50%", background: GOLD, border: "6px solid #3E9A4E" }} />
      </div>
    </div>
  </div>;
};
const Opening: React.FC<{ t: number }> = ({ t }) => {
  const qOut = T("o3");
  const qo = interpolate(t, [qOut - 0.1, qOut + 0.25], [1, 0], clamp);
  const arrow = interpolate(t, [T("o1") + 0.3, T("o1") + 0.9], [0, 1], { ...clamp, easing: EXPO });
  const bar = interpolate(t, [T("o3") + 1.0, T("o3") + 1.6], [1, 0.48], { ...clamp, easing: EXPO });
  return <>
    {qo > 0 ? <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1200, opacity: qo }}><QCard t={t} /></div> : null}
    <P t={t} at={0.9} x={540} y={A0 + 570}><Pic n="nk_couple_65" h={500} style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.18))", transform: `translateY(${Math.sin(t * 2.4) * 4}px)` }} /></P>
    {arrow > 0 && t < T("o3") + 0.2 ? <svg width={W} height={1200} style={{ position: "absolute", left: 0, top: A0, overflow: "visible", opacity: interpolate(t, [T("o3"), T("o3") + 0.2], [1, 0], clamp) }}>
      <path d="M 400 585 C 440 505, 640 505, 680 585" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
      {arrow > 0.95 ? <path d="M 660 556 L 686 594 L 640 592 Z" fill={GRN} /> : null}
    </svg> : null}
    <P t={t} at={T("o1") + 0.8} out={T("o3") + 0.2} x={540} y={A0 + 455}><div style={chip(GRN, 48)}>全部そのまま？</div></P>
    <P t={t} at={T("o2") + 0.1} out={T("o3") + 0.2} x={540} y={A0 + 450} origin="50% 50%" rot={-20}>
      <div style={{ ...K, fontSize: 260, color: RED, lineHeight: 1, transform: `scale(${punch(F(t), T("o2") + 0.1, 0.15)})` }}>✕</div>
    </P>
    {t > T("o3") ? <div style={{ position: "absolute", left: 140, top: A0 + 120, width: 800, opacity: popK(t, T("o3")) }}>
      <div style={{ ...K, fontSize: 50, color: INK, marginBottom: 14 }}>夫の年金</div>
      <div style={{ position: "relative", height: 120, borderRadius: 18, border: `6px solid ${INK}`, overflow: "hidden", background: "rgba(232,88,74,0.12)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${bar * 100}%`, background: KOU }} />
        {bar < 0.99 ? <div style={{ position: "absolute", left: `${bar * 100}%`, right: 0, top: 0, bottom: 0, background: "repeating-linear-gradient(45deg, rgba(232,88,74,0.55) 0 16px, rgba(232,88,74,0.25) 16px 32px)" }} /> : null}
      </div>
      <P t={t} at={T("o3") + 1.4} x={400} y={170}><div style={{ ...K, fontSize: 86, color: RED, WebkitTextStroke: "12px #fff", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>半分も残らない</div></P>
    </div> : null}
  </>;
};

// ══ B：専業主婦 ══
const U = 25;
const Sengyo: React.FC<{ t: number }> = ({ t }) => {
  const b1 = T("b1"), out = T("c1") + 0.5;
  const o = fade(t, b1 - 0.3, out);
  if (o <= 0) return null;
  const base = B0 + BASE, hx = 290, wx = 760, bw = 240;
  const hK = 6.9 * U, hW = 13.2 * U, q = hW / 4;
  const fallAt = 16.85, cutAt = 18.8, flyAt = 20.3;
  const fall = interpolate(t, [fallAt, fallAt + 0.5], [0, 1], { ...clamp, easing: EXPO });
  const drop = interpolate(t, [fallAt + 0.35, fallAt + 0.75], [0, hK], { ...clamp, easing: EXPO }); // 厚生が床へ降りる
  const cutFall = interpolate(t, [cutAt + 0.45, cutAt + 0.95], [0, 1], { ...clamp, easing: EXPO });
  const fly = interpolate(t, [flyAt, flyAt + 0.7], [0, 1], { ...clamp, easing: EXPO });
  const hBottom = base - hK + drop;
  const fx = hx + (wx - hx) * fly, fyb = hBottom + ((base - 6.9 * U) - hBottom) * fly - Math.sin(fly * Math.PI) * 160;
  const lit = t > T("b2") + 0.3 && t < T("b3") + 0.5;
  const isPhoto = t > fallAt;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6400, opacity: o }}>
    <P t={t} at={b1} x={540} y={B0 + 10}><Sticky text="専業主婦の場合" /></P>
    {/* 人 */}
    <P t={t} at={b1 + 0.3} x={hx} y={B0 + 110}>{isPhoto ? <Pic n="nk_photo_frame" h={210} /> : <Pic n="nk_husband_65" h={220} />}</P>
    <P t={t} at={b1 + 0.45} x={wx} y={B0 + 110}><Pic n="iz_wife_65" h={220} /></P>
    {/* 妻：国民年金 */}
    {t > b1 + 0.6 ? <Blk x={wx} bottom={base} w={bw} h={6.9 * U * popK(t, b1 + 0.6)} c={KOK} label="国民年金" amt="約7万円" style={{ boxShadow: lit ? "0 0 0 10px rgba(92,184,127,0.35)" : undefined }} /> : null}
    <P t={t} at={T("b2") + 0.5} x={wx + 150} y={base - 180} origin="50% 50%"><div style={{ width: 84, height: 84, borderRadius: "50%", background: GRN, color: "#fff", ...K, fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center", border: "6px solid #fff" }}>✓</div></P>
    {/* 夫：国民年金（落ちる） */}
    {t > b1 + 0.6 && fall < 1 ? <Blk x={hx} bottom={base + fall * 420} w={bw} h={hK * popK(t, b1 + 0.6)} c={KOK} label="国民年金" amt="約7万円" style={{ transform: `rotate(${fall * 24}deg)`, opacity: 1 - fall }} /> : null}
    {t > fallAt - 0.2 && t < fallAt + 0.6 ? <div style={{ position: "absolute", left: hx - 60, top: base - hK / 2 - 70, ...K, fontSize: 130, color: RED, opacity: interpolate(t, [fallAt - 0.2, fallAt, fallAt + 0.4, fallAt + 0.6], [0, 1, 1, 0], clamp) }}>✕</div> : null}
    {/* 夫：厚生年金（4つに分ける→上の1つを切る→残り3つが妻へ） */}
    {t > b1 + 0.9 ? <>
      {cutFall < 1 ? <Blk x={hx} bottom={hBottom - 3 * q + cutFall * 300} w={bw} h={q * popK(t, b1 + 0.9)} c={KOU} txt={INK} label={t > cutAt ? "4分の1" : undefined} style={{ transform: `rotate(${-cutFall * 30}deg) translateX(${-cutFall * 60}px)`, opacity: 1 - cutFall, borderStyle: t > cutAt - 0.4 ? "dashed" : "solid", borderColor: t > cutAt - 0.4 ? RED : undefined }} /> : null}
      <Blk x={fx} bottom={fyb} w={bw} h={3 * q * popK(t, b1 + 0.9)} c={KOU} txt={INK} label={t > cutAt ? (fly > 0.5 ? "夫の¾" : "4分の3") : "厚生年金"} amt={fly > 0.5 ? "約10万円" : t > cutAt ? undefined : "約13万円"} style={{ boxShadow: fly >= 1 ? "0 0 0 10px rgba(240,188,62,0.35)" : undefined }} />
      {t < cutAt + 0.5 && t > cutAt - 0.4 ? <div style={{ position: "absolute", left: hx - bw / 2 - 30, width: bw + 60, top: hBottom - 3 * q - 4, borderTop: `7px dashed ${RED}` }} /> : null}
      {t > T("b4") ? <div style={{ position: "absolute", left: hx - bw / 2, width: bw, top: hBottom - 3 * q - (cutFall > 0 ? 0 : 0), height: 3 * q, opacity: interpolate(t, [T("b4"), T("b4") + 0.3, flyAt, flyAt + 0.2], [0, 1, 1, 0], clamp), pointerEvents: "none" }}>
        {[1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 6, right: 6, top: q * i - 2, borderTop: "4px dashed rgba(46,44,38,0.55)" }} />)}
      </div> : null}
    </> : null}
    {/* ハサミ */}
    {t > cutAt - 0.5 && t < cutAt + 0.9 ? <div style={{ position: "absolute", left: interpolate(t, [cutAt - 0.5, cutAt + 0.3], [hx + 230, hx - 170], { ...clamp, easing: EXPO }), top: hBottom - 3 * q - 80, transform: `rotate(-90deg) scaleX(${1 + 0.12 * Math.sin(t * 30)})`, opacity: interpolate(t, [cutAt - 0.5, cutAt - 0.3, cutAt + 0.6, cutAt + 0.9], [0, 1, 1, 0], clamp) }}><Pic n="nk_scissors" h={170} /></div> : null}
    {/* 合計 */}
    <P t={t} at={flyAt + 0.8} x={wx} y={base - 6.9 * U - 3 * q - 92}><div style={{ ...K, fontSize: 64, color: INK, background: "#fff", borderRadius: 16, padding: "2px 18px", transform: `scale(${punch(F(t), flyAt + 0.75, 0.16)})`, whiteSpace: "nowrap" }}>約17万円</div></P>
    <P t={t} at={flyAt + 1.5} x={310} y={base - 300}><div style={{ textAlign: "center", ...K, fontSize: 36, whiteSpace: "nowrap", color: INK, lineHeight: 1.35, background: "rgba(255,255,255,0.9)", borderRadius: 16, padding: "10px 20px" }}>夫の年金 約20万円<br />→ 残るのは <span style={{ color: RED, fontSize: 54 }}>約10万円</span></div></P>
  </div>;
};

// ══ C：月5万円違うと ══
const Diff5: React.FC<{ t: number }> = ({ t }) => {
  const c1 = T("c1"), out = T("d1") + 0.3;
  const o = fade(t, c1 - 0.2, out);
  if (o <= 0) return null;
  const base = C0 + BASE, V = 30;
  const pair = (cx: number, hv: number, at: number) => {
    const g = popK(t, at), r = interpolate(t, [at + 0.5, at + 1.0], [0, 1], { ...clamp, easing: EXPO });
    return <>
      <Blk x={cx - 85} bottom={base} w={150} h={hv * V * g} c={KOU} txt={INK} amt={`${hv}万`} />
      {r > 0 ? <Blk x={cx + 85} bottom={base} w={150} h={hv * 0.75 * V * r} c={GRN} label="妻へ" fs={32} amt={hv === 10 ? "7.5万" : "11.25万"} /> : null}
      <div style={{ position: "absolute", left: cx - 200, width: 400, top: base + 14, textAlign: "center", ...K, fontSize: 32, color: INK, opacity: g, whiteSpace: "nowrap" }}>夫の厚生年金 {hv}万円</div>
    </>;
  };
  const yA = base - 7.5 * V, yB = base - 11.25 * V;
  const dp = interpolate(t, [T("c2") + 0.3, T("c2") + 0.8], [0, 1], { ...clamp, easing: EXPO });
  const yr = interpolate(t, [T("c3") + 0.4, T("c3") + 1.3], [0, 45], { ...clamp, easing: EXPO });
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6400, opacity: o }}>
    <P t={t} at={c1} x={540} y={C0 + 10}><Sticky text="夫の厚生年金が 月5万円違うと" /></P>
    <div style={{ position: "absolute", left: 100, width: 880, top: base, height: 6, background: INK }} />
    {pair(290, 10, c1 + 0.6)}
    {pair(770, 15, c1 + 1.5)}
    {dp > 0 ? <svg width={W} height={base + 10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <line x1={450} y1={yA} x2={450 + 320 * dp} y2={yA} stroke={RED} strokeWidth={6} strokeDasharray="16 10" />
      <path d={`M 770 ${yA} L 770 ${yA - (yA - yB) * dp}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg> : null}
    <P t={t} at={T("c2") + 0.7} x={520} y={base - 590}><div style={{ ...K, fontSize: 70, color: RED, WebkitTextStroke: "12px #fff", paintOrder: "stroke fill", whiteSpace: "nowrap", transform: `scale(${punch(F(t), T("c2") + 0.7, 0.14)})` }}>月 約3.7万円</div></P>
    {yr > 0 ? <div style={{ position: "absolute", left: 0, width: W, top: C0 + 130, textAlign: "center", ...K, fontSize: 92, color: INK, opacity: Math.min(1, yr / 8) }}>
      年間 約<span style={{ color: RED, fontSize: 124 }}>{Math.round(yr)}</span>万円の差
    </div> : null}
  </div>;
};

// ══ D：共働き ══
const Tomo: React.FC<{ t: number }> = ({ t }) => {
  const d1 = T("d1"), out = T("e1") + 0.3;
  const o = fade(t, d1 - 0.3, out);
  if (o <= 0) return null;
  const base = D0 + BASE, hx = 190, wx = 750, bw = 190, ax = 395, bx = 565;
  const showAmt = t > T("d7") + 0.2;
  // つまり：妻の厚生年金が 6→8→10 と伸びる
  const grow = interpolate(t, [T("d10") + 0.6, T("d10") + 1.6, T("d10") + 2.2, T("d10") + 3.2], [6, 8, 8, 10], clamp);
  const wk = grow;
  const bVal = Math.max(7.5, 5 + wk / 2), add = Math.max(0, bVal - wk);
  const fall = interpolate(t, [T("d9") + 0.3, T("d9") + 0.9], [0, 1], { ...clamp, easing: EXPO });
  const bFly = interpolate(t, [T("d6") + 0.5, T("d6") + 1.2], [0, 1], { ...clamp, easing: EXPO });
  const wTop = base - 6.9 * U; // 妻の厚生の床
  const bxN = bx + (wx - bx) * bFly, bBottom = base + (wTop - base) * bFly - Math.sin(bFly * Math.PI) * 140;
  const landed = bFly >= 1;
  const crownAt = T("d5") + 0.2;
  const aDim = t > crownAt ? 1 : 0;
  const wifeImg = t > T("d8") ? "nk_wife_65_surprised" : "nk_wife_65_work";
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6400, opacity: o }}>
    <P t={t} at={d1} x={540} y={D0 + 10}><Sticky text="共働きの場合" c="#BFE8C8" /></P>
    <P t={t} at={d1 + 0.3} x={hx} y={D0 + 110}>{t > T("d9") + 0.3 ? <Pic n="nk_photo_frame" h={200} /> : <Pic n="nk_husband_65" h={210} />}</P>
    <P t={t} at={d1 + 0.45} x={wx} y={D0 + 110}><Pic n={wifeImg} h={215} /></P>
    {/* 夫の積み木 */}
    {t > d1 + 0.6 && fall < 1 ? <div style={{ position: "absolute", left: 0, top: fall * 380, opacity: 1 - fall, transform: `rotate(${fall * 8}deg)`, transformOrigin: `${hx}px ${base}px` }}>
      <Blk x={hx} bottom={base} w={bw} h={6.9 * U * popK(t, d1 + 0.6)} c={KOK} label="国民年金" amt="7万円" showAmt={showAmt} />
      <Blk x={hx} bottom={base - 6.9 * U} w={bw} h={10 * U * popK(t, d1 + 0.8)} c={KOU} txt={INK} label="厚生年金" amt="10万円" showAmt={showAmt} />
    </div> : null}
    <P t={t} at={T("d9") + 0.1} out={T("d10")} x={300} y={base - 17 * U - 90}><div style={{ ...K, fontSize: 56, color: RED, background: "#fff", borderRadius: 14, padding: "0 14px", whiteSpace: "nowrap" }}>17万円 なくなる</div></P>
    {/* 妻の積み木 */}
    {t > d1 + 0.6 ? <>
      <Blk x={wx} bottom={base} w={bw} h={6.9 * U * popK(t, d1 + 0.6)} c={KOK} label="国民年金" amt="7万円" showAmt={showAmt} />
      <Blk x={wx} bottom={wTop} w={bw} h={wk * U * popK(t, d1 + 0.9)} c={KOU} txt={INK} label="厚生年金" amt={`${Math.round(wk)}万円`} showAmt={showAmt}
        style={{ boxShadow: t > T("d2") + 0.4 && t < T("d3") + 0.4 ? "0 0 0 12px rgba(240,188,62,0.45)" : undefined }} />
    </> : null}
    <P t={t} at={T("d2") + 0.6} out={T("d3") + 0.4} x={wx - 20} y={wTop - 6 * U - 70}><div style={chip(GOLDD, 40)}>まず自分の分</div></P>
    {/* 候補A：夫×3/4 */}
    {t > T("d3") + 0.2 && !landed ? <>
      <Blk x={ax} bottom={base} w={150} h={7.5 * U * popK(t, T("d3") + 0.2)} c={KOU} txt={INK} label="夫×¾" fs={30} amt="7.5万" showAmt={showAmt} dim={aDim} />
    </> : null}
    {t > T("d3") + 0.2 && landed ? <Blk x={ax} bottom={base} w={150} h={7.5 * U} c={KOU} txt={INK} label="夫×¾" fs={30} amt="7.5万" showAmt={showAmt} dim={1} /> : null}
    {/* 候補B：半分ずつ（妻へ飛んで重なる） */}
    {t > T("d4") + 0.2 ? (() => {
      const h = bVal * U * popK(t, T("d4") + 0.2);
      if (!landed) return <Blk x={bxN} bottom={bBottom} w={150} h={h} c="#9ED9A8" txt={INK} label="半分ずつ" fs={30} amt="8万" showAmt={showAmt} style={{ background: "linear-gradient(#F6D27A 0 62%, #9ED9A8 62%)" }} />;
      // 重なった後：自分の厚生の分は枠だけ、はみ出た上の分（上乗せ）だけ濃い緑
      return <>
        <div style={{ position: "absolute", left: wx - bw / 2 - 8, width: bw + 16, top: wTop - bVal * U, height: bVal * U, border: `5px dashed ${ADD}`, borderRadius: 16, boxSizing: "border-box" }} />
        {add > 0.02 ? <Blk x={wx} bottom={wTop - wk * U} w={bw} h={add * U} c={ADD} label={add * U > 50 ? "上乗せ" : undefined} style={{ transform: `scale(${t > T("d8") ? punch(F(t), T("d8") + 0.2, 0.12) : 1})` }} /> : null}
      </>;
    })() : null}
    {t > crownAt && !landed ? <div style={{ position: "absolute", left: bx - 45, top: base - 8 * U - 95, ...K, fontSize: 76, transform: `scale(${popK(t, crownAt)})`, color: GOLDD }}>♛</div> : null}
    <P t={t} at={crownAt + 0.1} out={T("d6") + 0.5} x={bx} y={base - 8 * U - 160}><div style={chip(GRN, 36)}>多い方</div></P>
    {/* 上乗せ 2万円 */}
    <P t={t} at={T("d8") + 0.2} out={T("d10")} x={455} y={D0 + 430} origin="50% 50%"><div style={{ ...K, fontSize: 92, textAlign: "center", lineHeight: 1.05, color: ADD, WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", transform: `scale(${punch(F(t), T("d8") + 0.2, 0.18)})` }}>月2万円<br />だけ</div></P>
    {/* つまり */}
    {t > T("d10") + 0.4 ? <div style={{ position: "absolute", left: 370, width: 260, top: wTop - 10 * U - 40, textAlign: "center", opacity: popK(t, T("d10") + 0.4) }}>
      <div style={{ ...K, fontSize: 38, color: INK }}>上乗せ</div>
      <div style={{ ...K, fontSize: 88, color: add > 0.5 ? ADD : RED }}>{Math.round(add)}万円</div>
      <div style={{ ...K, fontSize: 32, color: SUB }}>自分の厚生 {Math.round(wk)}万円なら</div>
    </div> : null}
  </div>;
};

// ══ E：ねんきん定期便で確認 ══
const Check: React.FC<{ t: number }> = ({ t }) => {
  const e1 = T("e1");
  if (t < e1 - 0.3) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6400 }}>
    <P t={t} at={e1} x={540} y={E0 + 10}><Sticky text="ねんきん定期便で確認" /></P>
    <P t={t} at={e1 + 0.3} x={540} y={E0 + 120}><Pic n="nk_teikibin" w={700} style={{ filter: "drop-shadow(0 14px 12px rgba(90,70,20,0.18))" }} /></P>
    <Ring t={t} at={T("e2") + 0.3} x={330} y={E0 + 120 + 240} rx={150} ry={80} />
    <Ring t={t} at={T("e2") + 0.9} x={760} y={E0 + 120 + 270} rx={150} ry={90} />
    <P t={t} at={T("e2") + 0.4} x={300} y={E0 + 660}><div style={chip(GOLDD, 44)}>夫の厚生年金</div></P>
    <P t={t} at={T("e2") + 1.0} x={780} y={E0 + 660}><div style={chip(GOLDD, 44)}>自分の厚生年金</div></P>
    <P t={t} at={T("e2") + 1.4} x={540} y={E0 + 750}><Pic n="nk_wife_65_relief" h={250} /></P>
  </div>;
};

const World: React.FC = () => {
  const t = useT();
  const [cx, cy, s] = camAt(t);
  const link = (y1: number, y2: number, at: number) => {
    const p = interpolate(t, [at, at + 0.6], [0, 1], { ...clamp, easing: EXPO });
    if (p <= 0) return null;
    return <div style={{ position: "absolute", left: 537, top: y1, width: 0, height: (y2 - y1) * p, borderLeft: `7px dashed ${GRN}`, opacity: 0.55 }} />;
  };
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 6400, transformOrigin: "0 0", transform: `translate(${540 - cx * s}px, ${CY - cy * s}px) scale(${s})` }}>
    {link(A0 + 1060, B0 - 10, T("b1") - 0.35)}
    {link(B0 + 1000, C0 - 10, T("c1") - 0.3)}
    {link(C0 + 1000, D0 - 10, T("d1") - 0.35)}
    {link(D0 + 1000, E0 - 10, T("e1") - 0.3)}
    {t < T("b1") + 0.6 ? <div style={{ opacity: interpolate(t, [T("b1") + 0.1, T("b1") + 0.5], [1, 0], clamp) }}><Opening t={t} /></div> : null}
    <Sengyo t={t} />
    <Diff5 t={t} />
    <Tomo t={t} />
    <Check t={t} />
  </div>;
};

const Notes: React.FC = () => {
  const t = useT();
  return <>
    <Note t={t} at={T("b1") + 0.6} out={T("b5")}>※夫婦とも65歳以上<br />国民年金は満額（約7万円）で計算した例</Note>
    <Note t={t} at={T("b5")} out={T("c1")}>※夫の加入25年以上<br />妻が夫の収入で生活していた場合</Note>
    <Note t={t} at={T("c1") + 0.3} out={T("d1")}>※夫の厚生年金＝ねんきん定期便の<br />老齢厚生年金（加給年金は除く）</Note>
    <Note t={t} at={T("d7")} out={T("e1")}>※金額は例です</Note>
    <Note t={t} at={T("e2")} out={NT_END}>※50歳未満の定期便は<br />これまでの加入実績の額</Note>
  </>;
};

const CapBox: React.FC = () => { const t = useT(); const o = interpolate(t, [T("o1") - 0.2, T("o1")], [0, 1], clamp); return o > 0 ? <div style={{ position: "absolute", left: 80, width: 770, top: 1360, height: 140, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)", opacity: o }} /> : null; };
const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const c = [
    sf("u02s", 2.3, 0.14), sf("u05s", T("o1") + 0.3, 0.12), sf("u03s", T("o2") + 0.1, 0.16), sf("u03s", T("o3") + 1.0, 0.14),
    sf("u05s", T("b1") - 0.2, 0.12), sf("u02s", T("b1") + 0.6, 0.12), sf("u02s", T("b2") + 0.5, 0.12),
    sf("u03s", 16.85, 0.15), sf("u03s", 19.25, 0.15), sf("u05s", 21.6, 0.13), sf("u04", 22.35, 0.2),
    sf("u05s", T("c1") - 0.2, 0.12), sf("u02s", T("c1") + 0.4, 0.12), sf("u02s", T("c1") + 1.3, 0.12), sf("u02s", T("c2") + 0.7, 0.14), sf("u10s", T("c3") + 0.4, 0.1),
    sf("u05s", T("d1") - 0.2, 0.12), sf("u02s", T("d3") + 0.2, 0.12), sf("u02s", T("d4") + 0.2, 0.12), sf("u03s", T("d5") + 0.2, 0.13), sf("u05s", T("d6") + 0.5, 0.12),
    sf("u04", T("d8") + 0.2, 0.2), sf("u03s", T("d9") + 0.3, 0.15),
    sf("u05s", T("e1") - 0.2, 0.12), sf("u02s", T("e2") + 0.3, 0.12), sf("u02s", T("e2") + 0.9, 0.12),
  ];
  return [{ file: "user/u11", at: 0, volume: 0.15 }, ...c.filter((x) => x.at >= 30)];
};

export const NenkinTsumaReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("nenkin-tsuma-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <World />
    <Notes />
    <CapBox />
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "80px 1372px", transform: "scale(0.82)" }}><TypeCap subs={SUBS} end={NT_END} top={1372} /></div>
  </AbsoluteFill>
);
