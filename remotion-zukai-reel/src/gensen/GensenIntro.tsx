import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { F, K, clamp, INK, RED, GRN, GOLD, spr, rnd } from "../moshi/reelKit";
import { Pic } from "../ginko/gkParts";
import { hanko } from "../kit/taichiFx";
import { GS_MOUTH } from "./mouth";

// ════════════════════════════════════════════════════════════════════
//  源泉徴収票リールの冒頭（0〜20.2秒）＝育休・教育資金v12・ふるさと納税の型
//   黄・緑の動く柄の背景＋全身たいちがポーズを変えて口パクで話す＋上に大きな字幕＋真ん中に大きな絵
//   「一緒に確認していきましょう」のあと「ピッピッ」で図解へ
// ════════════════════════════════════════════════════════════════════
export const TR = 20.2;
export const WH0 = TR - 0.12, WHD = 0.3;
const YEL = "#FFD43B";
const IO = Easing.inOut(Easing.cubic);
export const whip = (t: number) => IO(Math.max(0, Math.min(1, (t - WH0) / WHD)));
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ez = (t: number, a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
const popK = (t: number, at: number, d = 11, s = 150) => (t < at ? 0 : spr(F(t), at, d, s));
const squash = (t: number, at: number, amp = 0.16) => { if (t < at) return 0; const q = t - at; return amp * Math.exp(-q * 9) * Math.cos(q * 26); };

// ── 動く柄の背景 ──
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
  [0, "sun", "#FFD43B", "#FFE36E", "iris"], [2.3, "stripe", "#2FA65A", "#3DB468", "slash"], [5.5, "dots", "#FFD43B", "#FFE98A", "up"],
  [9.64, "grid", "#FFE14D", "#F5C518", "iris"], [13.52, "check", "#2FA65A", "#45B866", "slash"], [15.12, "sun", "#1E8C4E", "#2FA65A", "iris"],
  [16.88, "coins", "#FFD43B", "#F2BC1B", "up"],
];
const IntroBg: React.FC<{ t: number }> = ({ t }) => {
  let bi = 0; IB.forEach((b, j) => { if (t >= b[0]) bi = j; });
  const layer = (j: number) => { const [at, k, c1, c2, w] = IB[j]; const lt = t - at, q = eo(lt / 0.2);
    const clip = j === 0 ? undefined : w === "iris" ? `circle(${q * 1500}px at 540px 760px)` : w === "slash" ? `polygon(0 0, ${q * 260}% 0, ${q * 260 - 60}% 100%, 0 100%)` : `inset(${(1 - q) * 100}% 0 0 0)`;
    return <div key={j} style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}><Bg k={k} c={c1} c2={c2} lt={lt} /></div>; };
  return <>{bi > 0 && t - IB[bi][0] < 0.22 ? layer(bi - 1) : null}{layer(bi)}</>;
};
// ── 上の字幕（太フチ・言葉ごとにぽん）。声の言葉のまま ──
const ICAP: [number, [string, number][], number?][] = [
  [2.3, [["税金を", 2.3], ["*払い過ぎて*", 2.98], ["いるかも", 3.56]], 76],
  [4.14, [["しれないから", 4.14], ["*ここだけは*", 4.36], ["確認して", 4.92]], 74],
  [5.5, [["源泉徴収票って", 5.5], ["もらっても", 6.74], ["*見ないで*しまってる", 7.28]], 70],
  [8.18, [["そんな人も", 8.18], ["*多い*と思います", 8.86]], 80],
  [9.64, [["しかも", 9.64], ["*2026年*は", 10.14]], 84],
  [11.38, [["税金のルールが", 11.38], ["*大きく変わった*", 12.3]], 72],
  [13.52, [["気づかないまま", 13.52], ["*損*してることも", 14.28]], 78],
  [15.12, [["でも見るところは", 15.12], ["*3つだけ*", 16.04]], 80],
  [16.88, [["源泉徴収票を", 16.88], ["手元に置いて", 18.12], ["*一緒に確認*", 18.8]], 72],
];
const Cap: React.FC<{ t: number }> = ({ t }) => {
  let ci = -1; ICAP.forEach((c, j) => { if (t >= c[0]) ci = j; });
  if (ci < 0) return null;
  const [, chunks, fs0] = ICAP[ci], fs = fs0 ?? 76;
  const out = ci + 1 < ICAP.length ? interpolate(t, [ICAP[ci + 1][0] - 0.08, ICAP[ci + 1][0]], [1, 0], clamp) : interpolate(t, [TR - 0.2, TR], [1, 0], clamp);
  return <div style={{ position: "absolute", left: 80, right: 80, top: 275, textAlign: "center", lineHeight: 1.22, opacity: out }}>
    {chunks.map(([s, at], i) => {
      if (t < at) return null;
      const p = spr(F(t), at, 8, 260);
      return <span key={i} style={{ display: "inline-block", transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: "50% 80%" }}>
        {s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: j % 2 ? fs * 1.12 : fs, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `${Math.round(fs * 0.2)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.09}px 0 ${INK}` }}>{x}</span>)}
      </span>;
    })}
  </div>;
};
// ── 全身たいち（ポーズを次々に変えて話す）──
const FG: [number, string][] = [
  [0, "explain_both"], [2.98, "eye_pop"], [4.36, "one_finger"], [5.5, "scratch_head"], [8.18, "think_chin"],
  [9.64, "point_upright"], [13.52, "head_hold"], [15.12, "idea_clap"], [16.04, "three_fingers"], [18.8, "present"], [19.7, "thumbs_up"],
];
const TB = 1450;
const IntroTaichi: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.4) return null;
  let k = 0; FG.forEach(([at], j) => { if (t >= at) k = j; });
  const [at0, want] = FG[k];
  const next = k + 1 < FG.length ? FG[k + 1][0] : TR;
  const f = Math.round(t * 30), lv = f < GS_MOUTH.length ? GS_MOUTH.charCodeAt(f) - 48 : 0;
  const talkOK = next - at0 > 1.4 && t > at0 + 0.9 && !["eye_pop", "idea_clap", "thumbs_up", "head_hold"].includes(want);
  const pose = talkOK ? (lv >= 2 ? "full_talk_open" : lv === 1 ? "full_talk_mid" : "full_talk_closed") : `full_${want}`;
  const p = spr(F(t), talkOK ? at0 + 0.9 : at0, 7, 260);
  const enter = (1 - eo(t / 0.25)) * 500;
  const fear = t >= 2.98 && t < 3.6 ? Math.sin((t - 2.98) * 50) * 5 : 0;
  return <div style={{ position: "absolute", left: 720, top: TB + enter - lv * 6, transform: `translate(-50%,-100%) rotate(${Math.sin(t * 2.3) * 2.5 + fear}deg) scaleY(${0.82 + 0.18 * p}) scaleX(${1.12 - 0.12 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 200, height: 30, marginLeft: -100, borderRadius: "50%", background: "rgba(0,0,0,0.2)" }} />
    <Pic n={`taichi_${pose}`} h={360} style={{ position: "relative" }} />
  </div>;
};
// ── 真ん中の大きな絵の台（クリームの丸）──
const Disc: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; y?: number }> = ({ t, a, b, children, y = 790 }) => {
  if (t < a || t > b + 0.3) return null;
  const k = popK(t, a, 12, 130), o = 1 - ez(t, b, b + 0.2, 0, 1);
  return <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * k) * (1 - 0.15 * (1 - o))})`, opacity: Math.min(1, k * 2) * o }}>
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 640, height: 640, marginLeft: -320, marginTop: -320, borderRadius: "50%", background: "#FFFBEA", border: `7px solid ${INK}`, boxSizing: "border-box" }} />
    <div style={{ position: "relative" }}>{children}</div>
  </div>;
};
const FormImg: React.FC<{ w: number; rot?: number }> = ({ w, rot = -4 }) => <div style={{ width: w, height: w * 1.465, background: "#fff", border: `6px solid ${INK}`, borderRadius: 10, boxShadow: `0 10px 0 ${INK}`, transform: `rotate(${rot}deg)`, overflow: "hidden" }}><Img src={staticFile("gensen/form_r8.png")} style={{ width: "100%", display: "block" }} /></div>;
const Out: React.FC<{ fs: number; c?: string; children: React.ReactNode }> = ({ fs, c = "#fff", children }) => <div style={{ ...K, fontSize: fs, color: c, WebkitTextStroke: `${Math.round(fs * 0.17)}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.08, whiteSpace: "nowrap" }}>{children}</div>;
const Stamp: React.FC<{ c?: string; fs?: number; children: React.ReactNode }> = ({ c = RED, fs = 60, children }) => <div style={{ border: `9px solid ${c}`, borderRadius: 18, padding: "4px 26px", background: "rgba(255,255,255,0.92)", ...K, fontSize: fs, color: c, whiteSpace: "nowrap" }}>{children}</div>;
const HankoAt: React.FC<{ t: number; at: number; out?: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, out, x, y, rot = 0, children }) => {
  if (t < at || (out !== undefined && t > out)) return null; const h = hanko(t, at), o = out === undefined ? 1 : 1 - lin01(t, out - 0.2, out);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + h.r}deg) scale(${h.s * h.sx}, ${h.s * h.sy})`, opacity: h.o * o, whiteSpace: "nowrap" }}>{children}</div>;
};
const CoinC: React.FC<{ s?: number }> = ({ s = 1 }) => <div style={{ width: 80 * s, height: 80 * s, borderRadius: "50%", background: "#F6C431", border: `${7 * s}px solid #8A5E0B`, boxSizing: "border-box", ...K, fontSize: 40 * s, lineHeight: `${66 * s}px`, textAlign: "center", color: "#8A5E0B" }}>円</div>;

// 0〜2.3：題＋本物の源泉徴収票（0秒で何の話か分かる）
const Opening: React.FC<{ t: number }> = ({ t }) => {
  if (t > 2.6) return null;
  const out = ez(t, 2.2, 2.45, 0, 1);
  const bk = t < 0.05 ? 1.25 : 1 + squash(t, 0.0, 0.12) + squash(t, 1.2, 0.08);
  return <AbsoluteFill style={{ transform: `translateY(${-out * 1500}px)` }}>
    <div style={{ position: "absolute", left: 540 - 320, top: 800 - 320, width: 640, height: 640, borderRadius: "50%", background: "#FFFBEA", border: `8px solid ${INK}`, boxSizing: "border-box" }} />
    <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,-50%) scale(${bk})` }}><FormImg w={330} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ transform: `scale(${1 + (t < 0.12 ? 0.25 * (1 - t / 0.12) : 0)})`, marginBottom: 8 }}><Out fs={92}>2026年の</Out></div>
      <div style={{ transform: `scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(t - 1.25) / 0.14)}) rotate(-3deg)`, background: GRN, border: `7px solid ${INK}`, borderRadius: 22, padding: "0 30px", boxShadow: "0 10px 0 rgba(46,44,38,0.9)" }}><Out fs={110}>源泉徴収票</Out></div>
    </div>
  </AbsoluteFill>;
};
// 2.3〜5.5：払い過ぎ（紙から税金が飛び出す）→ ここだけは確認
const Sugi: React.FC<{ t: number }> = ({ t }) => <>
  <Disc t={t} a={2.3} b={5.4}>
    <div style={{ position: "relative", width: 420, height: 520 }}>
      <div style={{ position: "absolute", left: 60, top: 20, transform: `scale(${1 + squash(t, 2.98, 0.1)})` }}><FormImg w={300} rot={-5} /></div>
      {/* 払い過ぎた税金がこぼれる */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const q = t - 2.98 - i * 0.07; if (q < 0) return null; const a = -Math.PI / 2 + (i - 3) * 0.42, sp = 700;
        const x = 210 + Math.cos(a) * sp * Math.min(q, 0.5), y = 240 + Math.sin(a) * sp * Math.min(q, 0.5) + 900 * Math.min(q, 0.5) ** 2;
        return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${(i - 3) * 90 * q}deg)`, opacity: 1 - lin01(t, 4.2, 4.4) }}><CoinC s={0.9} /></div>; })}
      {/* ここだけは確認：虫めがね */}
      {t >= 4.36 ? <div style={{ position: "absolute", left: 250 + Math.sin(t * 2.2) * 12, top: 300, opacity: eo((t - 4.36) / 0.3), transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * eo((t - 4.36) / 0.3)}) rotate(-12deg)` }}>
        <svg width={260} height={300} viewBox="0 0 260 300" style={{ overflow: "visible" }}><circle cx={110} cy={110} r={90} fill="rgba(255,255,255,0.4)" stroke={INK} strokeWidth={16} /><rect x={172} y={176} width={34} height={110} rx={14} fill={YEL} stroke={INK} strokeWidth={8} transform="rotate(-45 189 231)" /></svg></div> : null}
    </div>
  </Disc>
  <HankoAt t={t} at={3.12} out={4.3} x={360} y={1030} rot={-8}><Stamp fs={84}>払い過ぎ？</Stamp></HankoAt>
  <HankoAt t={t} at={4.92} out={5.4} x={360} y={1040} rot={-6}><Stamp c={GRN} fs={70}>ここだけ確認</Stamp></HankoAt>
</>;
// 5.5〜9.6：もらっても見ないで引き出しへ
const Shimau: React.FC<{ t: number }> = ({ t }) => {
  const q = IO(lin01(t, 7.3, 8.0)), dr = IO(lin01(t, 6.9, 7.3)) * (1 - IO(lin01(t, 8.0, 8.3)));
  return <Disc t={t} a={5.5} b={9.5}>
    <div style={{ position: "relative", width: 480, height: 520 }}>
      <div style={{ position: "absolute", left: 240, top: interpolate(q, [0, 1], [150, 360]), transform: `translate(-50%,-50%) scale(${1 - q * 0.45}) rotate(${-6 + q * 12}deg)`, opacity: 1 - lin01(t, 7.9, 8.05) }}><FormImg w={220} rot={0} /></div>
      <div style={{ position: "absolute", left: 40, top: 330, width: 400, height: 180 }}>
        <div style={{ position: "absolute", inset: 0, background: "#C89B6A", border: `7px solid ${INK}`, borderRadius: 16 }} />
        <div style={{ position: "absolute", left: 30, top: 34, width: 340, height: 116, background: "#DDB483", border: `7px solid ${INK}`, borderRadius: 12, boxSizing: "border-box", transform: `translateY(${dr * 80}px)` }}><div style={{ position: "absolute", left: 130, top: 42, width: 80, height: 16, borderRadius: 8, background: INK }} /></div>
      </div>
      {t >= 8.86 ? [0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 60 + i * 180, top: 60 + Math.sin(t * 4 + i) * 8, transform: `scale(${popK(t, 8.86 + i * 0.12, 10, 180)}) rotate(${(i - 1) * 12}deg)`, ...K, fontSize: 100, color: "#fff", WebkitTextStroke: `13px ${INK}`, paintOrder: "stroke fill" }}>？</div>) : null}
    </div>
  </Disc>;
};
// 9.6〜15.1：2026年はルールが大きく変わった → 気づかないと損
const Kawatta: React.FC<{ t: number }> = ({ t }) => {
  const gray = ez(t, 14.28, 14.6, 0, 1);
  return <>
    <Disc t={t} a={9.64} b={15.0}>
      <div style={{ position: "relative", width: 520, height: 480, filter: gray ? `grayscale(${gray * 0.8})` : undefined }}>
        <div style={{ position: "absolute", left: 20, top: 40, transform: `scale(${popK(t, 9.9, 10, 170)})`, ...K, fontSize: 56, color: "#8E8A80", background: "#fff", border: `6px solid #BDB6A6`, borderRadius: 16, padding: "4px 20px", whiteSpace: "nowrap" }}>2025年</div>
        <div style={{ position: "absolute", left: 230, top: 44, ...K, fontSize: 64, color: INK, opacity: t >= 10.14 ? 1 : 0 }}>→</div>
        <div style={{ position: "absolute", left: 300, top: 30, transform: `scale(${popK(t, 10.14, 10, 170) * (1 + squash(t, 10.3, 0.1))})`, ...K, fontSize: 64, color: "#fff", background: GRN, border: `7px solid ${INK}`, borderRadius: 18, padding: "4px 22px", boxShadow: `0 8px 0 ${INK}`, whiteSpace: "nowrap" }}>2026年</div>
        {[["基礎控除", 12.3], ["生命保険料控除", 12.72]].map(([s, at], i) => <div key={i} style={{ position: "absolute", left: 50, top: 210 + i * 120, whiteSpace: "nowrap", transform: `scale(${popK(t, at as number, 10, 190)})`, transformOrigin: "0 50%", display: "flex", alignItems: "center", gap: 14, ...K, fontSize: 48, color: INK, background: "#fff", border: `6px solid ${INK}`, borderRadius: 16, padding: "6px 24px", boxShadow: `0 7px 0 ${INK}` }}>{s}<span style={{ color: RED }}>↑</span></div>)}
      </div>
    </Disc>
    <HankoAt t={t} at={14.28} out={15.0} x={300} y={1050} rot={-12}><Stamp fs={130}>損</Stamp></HankoAt>
  </>;
};
// 15.1〜20.2：見るところは3つだけ（カード）→ 手元に置いて一緒に確認
const Mittsu: React.FC<{ t: number }> = ({ t }) => {
  if (t < 15.12 || t > TR + 0.4) return null;
  const k = popK(t, 15.3, 11, 160);
  return <>
    <div style={{ position: "absolute", left: 250, top: 500, width: 580, height: 540, transform: `scale(${0.4 + 0.6 * k}) rotate(${-2 + Math.sin(t * 2) * 1}deg)`, transformOrigin: "50% 0%", opacity: Math.min(1, k * 2) }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `7px solid ${INK}`, borderRadius: 34, boxShadow: `0 12px 0 ${INK}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", ...K, fontSize: 50, color: GRN }}>見るところ</div>
      {["基礎控除の額", "配偶者と扶養の欄", "生命保険料の控除額"].map((s, i) => { const at = 16.04 + i * 0.24, kk = popK(t, at, 10, 200); const c = [GRN, "#F2B61F", RED][i]; return kk > 0 ? <div key={i} style={{ position: "absolute", left: 36, top: 120 + i * 130, display: "flex", alignItems: "center", gap: 16, transform: `scale(${kk})`, transformOrigin: "0 50%" }}>
        <div style={{ width: 84, height: 84, borderRadius: "50%", border: `6px solid ${INK}`, background: c, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 50, color: i === 1 ? INK : "#fff" }}>{i + 1}</div>
        <div style={{ ...K, fontSize: 44, color: INK, whiteSpace: "nowrap" }}>{s}</div>
      </div> : null; })}
    </div>
    <HankoAt t={t} at={16.44} x={240} y={1090} rot={-8}><Stamp c={GRN} fs={66}>3つだけ</Stamp></HankoAt>
    {t >= 18.12 ? <div style={{ position: "absolute", left: 150, top: 640, transform: `translate(-50%,-50%) scale(${popK(t, 18.12, 11, 150)}) rotate(-10deg)` }}><FormImg w={115} rot={0} /></div> : null}
  </>;
};
// 「ピッピッ」→ 図解へ
export const Speed: React.FC<{ t: number }> = ({ t }) => {
  const el: React.ReactNode[] = [];
  [WH0 - 0.3, WH0 - 0.15, WH0, WH0 + 0.13].forEach((at, b) => {
    for (let j = 0; j < 4; j++) {
      const d = t - at - j * 0.025; if (d < 0 || d > 0.2) continue;
      const y = 300 + rnd(b * 9 + j) * 1150, L = 300 + rnd(b * 5 + j + 40) * 500;
      const x = 1180 - (d / 0.2) * (1180 + L + 200);
      el.push(<div key={`${b}${j}`} style={{ position: "absolute", left: x, top: y, width: L, height: 8 + (j % 2) * 6, borderRadius: 8, background: "#fff", boxShadow: `0 0 0 4px ${INK}` }} />);
    }
  });
  const rq = t - (WH0 + WHD);
  return <>{el}{rq > 0 && rq < 0.4 ? <div style={{ position: "absolute", left: 540 - 60 - rq * 700, top: 700 - 60 - rq * 700, width: 120 + rq * 1400, height: 120 + rq * 1400, borderRadius: "50%", border: `${14 * (1 - rq / 0.4)}px solid ${GOLD}`, boxSizing: "border-box", opacity: 1 - rq / 0.4 }} /> : null}</>;
};
export const GensenIntro: React.FC<{ t: number }> = ({ t }) => {
  if (t > TR + 0.5) return null;
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1920 * whip(t)}px)` }}>
    <IntroBg t={t} />
    <Opening t={t} />
    <Sugi t={t} />
    <Shimau t={t} />
    <Kawatta t={t} />
    <Mittsu t={t} />
    <Cap t={t} />
    <IntroTaichi t={t} />
  </div>;
};
// 冒頭の効果音（0秒は警告音1のみ。最初の1秒は他の音なし）
export const INTRO_CUES: [string, number, number][] = [
  ["u02s", 1.2, 0.08], ["u05s", 2.3, 0.1], ["u02s", 2.98, 0.09], ["u03s", 3.12, 0.13], ["u02s", 4.36, 0.08], ["u03s", 4.92, 0.11],
  ["u05s", 5.5, 0.1], ["u02s", 7.3, 0.08], ["u02s", 8.86, 0.08], ["u02s", 8.98, 0.08], ["u02s", 9.1, 0.08],
  ["u05s", 9.64, 0.1], ["u02s", 9.9, 0.08], ["u02s", 10.14, 0.09], ["u02s", 12.3, 0.08], ["u02s", 12.72, 0.08],
  ["u05s", 13.52, 0.1], ["u03s", 14.28, 0.13],
  ["u05s", 15.12, 0.1], ["u02s", 16.04, 0.08], ["u02s", 16.28, 0.08], ["u02s", 16.52, 0.08], ["u03s", 16.44, 0.11], ["u02s", 18.12, 0.08],
  ["u03", WH0 + WHD, 0.12],
];
