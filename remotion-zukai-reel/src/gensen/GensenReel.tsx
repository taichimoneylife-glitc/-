import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, GRN, CREAM, TypeCap, buildTiming } from "../moshi/reelKit";
import { Pic, Note } from "../ginko/gkParts";
import { plen, pAt, pd, elbow, Tip, Defs, P } from "../canvas/penKit";
import { PaperTint } from "../kit/taichiFx";

// ════════════════════════════════════════════════════════════════════
//  2026年の源泉徴収票リール（1/1・たいちクローン v4 の声 75.3秒）
//   源泉徴収票は国税庁の本物の書式（令和8年分以降用・受給者交付用）public/gensen/form_r8.png
//   見る欄は囲って寄る。図はどれも「関係」（矢印・比べる棒・分かれ道）で見せる。読める速さ（矢印0.7秒）
//   時刻はすべて声の秒（faster-whisper 実測 assets/gensen_mock/voice_words.txt）
// ════════════════════════════════════════════════════════════════════
const LINES: [string, string][] = [
  ["g0", "2026年の|*源泉徴収票*"], ["g1", "税金を払い過ぎているかも|しれないから *ここだけは確認*して"],
  ["g2", "源泉徴収票ってもらっても|見ないでしまってる"], ["g3", "そんな人も|多いと思います"],
  ["g4", "しかも2026年は税金の|ルールが*大きく変わった*ので"], ["g5", "気づかないまま|!損してる!ことも"],
  ["g6", "でも見るところは|*3つ*だけなので"], ["g7", "源泉徴収票を手元に置いて|一緒に確認していきましょう"],
  ["g8", "1つ目は|*基礎控除の額*"], ["g9", "例えば|年収*600万円*の人なら"], ["g10", "*68万円*から|*104万円*に増えています"],
  ["g11", "ただ年収によって|金額が違うので"], ["g12", "*早見表*で自分の年収の|ところと見比べてみてください"],
  ["g13", "2つ目は|*配偶者と扶養の欄*"], ["g14", "配偶者の欄と扶養している|子どもの人数が合っているか"],
  ["g15", "*16歳未満*の子どもも|忘れずに確認してください"], ["g16", "夫婦どちらの源泉徴収票にも|記載がなければ"],
  ["g17", "申告が|!漏れている!かもしれません"], ["g18", "3つ目は|*生命保険料の控除額*"],
  ["g19", "2026年は23歳未満の子どもなどを|扶養している人は"], ["g20", "死亡保障などの|一般生命保険料控除の上限が"],
  ["g21", "*4万円*から|*6万円*に上がっています"], ["g22", "保険会社から届いた|*控除のはがき*と"], ["g23", "早見表を見ながら|確認してみてください"],
  ["g24", "おかしいなと思ったら|まずは*会社に確認*"], ["g25", "税金を払い過ぎていれば|*確定申告*で取り戻せることもあります"],
  ["g26", "忘れないように|この投稿を*保存*して"], ["g27", "次の投稿も|見逃さないように"], ["g28", "下のボタンをポチっと|*フォロー*お願いします"],
];
const VOICE: Record<string, number> = {
  g0: 0, g1: 2.3, g2: 5.5, g3: 8.18, g4: 9.64, g5: 13.52, g6: 15.12, g7: 16.88, g8: 20.22, g9: 21.72, g10: 23.92, g11: 26.92, g12: 29.3,
  g13: 32.3, g14: 34.3, g15: 37.48, g16: 40.56, g17: 43.54, g18: 45.42, g19: 47.7, g20: 51.94, g21: 55.42, g22: 57.64, g23: 60.02,
  g24: 62.12, g25: 65.04, g26: 68.8, g27: 70.9, g28: 72.68,
};
const VEND = 74.95;
const { SUBS } = buildTiming(LINES, VOICE, VEND, 8, 0.3);
const END = 75.35;
export const GENSEN_FRAMES = Math.ceil(END * 30);
const YL = "#F2B61F", YLD = "#A47A0E", GRD = "#1F6E40", GRAY = "#A8A294";
const TAB: React.CSSProperties = { fontVariantNumeric: "tabular-nums" };
const lin01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const eo = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const IO = (x: number) => Easing.inOut(Easing.cubic)(Math.max(0, Math.min(1, x)));

// ── ふわっと出る（0.35秒）──
const Soft: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; children: React.ReactNode }> = ({ t, at, x, y, rot = 0, children }) => {
  if (t < at) return null; const q = eo(lin01(t, at, at + 0.35));
  return <div style={{ position: "absolute", left: x, top: y + (1 - q) * 28, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.86 + 0.14 * q})`, opacity: q }}>{children}</div>;
};
// ── ペン先で引く線（参考4の速さの曲線）──
const REFU = [0, 0.07, 0.19, 0.37, 0.6, 0.78, 0.89, 0.96, 0.99, 1];
const refE = (u: number) => { const x = Math.min(1, Math.max(0, u)) * (REFU.length - 1); const i = Math.min(REFU.length - 2, Math.floor(x)); return REFU[i] + (REFU[i + 1] - REFU[i]) * (x - i); };
const Pen: React.FC<{ t: number; at: number; dur?: number; pts: P[]; w?: number; c?: string; under?: string; dash?: boolean }> = ({ t, at, dur = 0.7, pts, w = 14, c = INK, under, dash }) => {
  if (t < at) return null;
  const L = plen(pts), r = lin01(t, at, at + dur), u = refE(r), tp = pAt(pts, L * u), d = pd(pts), tipO = r < 1 ? 1 : 1 - lin01(t, at + dur, at + dur + 0.13);
  const da = `${L * u} ${L + 10}`, id = `m${Math.round(at * 100)}_${Math.round(pts[0][0])}_${Math.round(pts[0][1])}`;
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    <Defs />
    {under ? <path d={d} fill="none" stroke={under} strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} /> : null}
    {dash ? <><mask id={id} maskUnits="userSpaceOnUse" x={-5000} y={-5000} width={20000} height={20000}><path d={d} fill="none" stroke="#fff" strokeWidth={w + 8} strokeDasharray={da} /></mask><path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray="18 14" mask={`url(#${id})`} /></>
      : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={da} />}
    <Tip x={tp[0]} y={tp[1]} o={tipO} s={1.2} />
  </svg>;
};
const Head: React.FC<{ t: number; at: number; b: P; dir: P; c: string }> = ({ t, at, b, dir, c }) => {
  if (t < at) return null; const L = Math.hypot(dir[0], dir[1]), ux = dir[0] / L, uy = dir[1] / L;
  const tip: P = [b[0] + ux * 30, b[1] + uy * 30], l: P = [b[0] - uy * 26, b[1] + ux * 26], r: P = [b[0] + uy * 26, b[1] - ux * 26];
  return <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: lin01(t, at, at + 0.1) }}><polygon points={`${tip[0]},${tip[1]} ${l[0]},${l[1]} ${r[0]},${r[1]}`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>;
};
// 矢印（折れ線可・0.7秒で引く）＋先の三角
const Arrow: React.FC<{ t: number; at: number; pts: P[]; c?: string; dur?: number; w?: number; dash?: boolean; both?: boolean }> = ({ t, at, pts, c = INK, dur = 0.7, w = 14, dash, both }) => {
  if (t < at) return null; const n = pts.length, b = pts[n - 1], a = pts[n - 2];
  const path = n > 2 ? elbow(pts, 22) : pts;
  return <><Pen t={t} at={at} dur={dur} pts={path} w={w} c={c} under={c === INK ? undefined : INK} dash={dash} />
    <Head t={t} at={at + dur} b={b} dir={[b[0] - a[0], b[1] - a[1]]} c={c} />
    {both ? <Head t={t} at={at + dur} b={pts[0]} dir={[pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]]} c={c} /> : null}</>;
};
const Tag: React.FC<{ bg: string; c?: string; fs?: number; children: React.ReactNode }> = ({ bg, c = "#fff", fs = 44, children }) =>
  <div style={{ ...K, fontSize: fs, color: c, background: bg, border: `6px solid ${INK}`, borderRadius: 16, padding: "2px 22px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${INK}`, ...TAB }}>{children}</div>;
const Box: React.FC<{ c?: string; bg?: string; fg?: string; fs?: number; w?: number; dim?: boolean; children: React.ReactNode }> = ({ c = INK, bg = "#fff", fg = INK, fs = 42, w, dim, children }) =>
  <div style={{ width: w, boxSizing: "border-box", background: bg, border: `6px solid ${dim ? "#BDB6A6" : c}`, borderRadius: 18, padding: "12px 20px", ...K, fontSize: fs, color: dim ? GRAY : fg, textAlign: "center", lineHeight: 1.25, whiteSpace: "nowrap", boxShadow: dim ? "none" : `0 7px 0 ${c === YL ? YLD : c === GRN ? GRD : c === RED ? "#8E2A20" : INK}`, ...TAB }}>{children}</div>;
const Num: React.FC<{ n: number }> = ({ n }) => { const c = [GRN, YL, RED][n - 1];
  return <div style={{ width: 84, height: 84, borderRadius: "50%", background: c, border: `6px solid ${INK}`, boxSizing: "border-box", ...K, fontSize: 52, lineHeight: "72px", textAlign: "center", color: n === 2 ? INK : "#fff" }}>{n}</div>; };
const Title: React.FC<{ t: number; at: number; n: number; s: string }> = ({ t, at, n, s }) =>
  <Soft t={t} at={at} x={540} y={330}><div style={{ display: "flex", alignItems: "center", gap: 18 }}><Num n={n} /><div style={{ ...K, fontSize: 62, color: INK, whiteSpace: "nowrap" }}>{s}</div></div></Soft>;

// ══ 本物の源泉徴収票（1671×2448px）。欄の位置はこの画像のpx ══
const FW = 1671, FH = 2448;
type R = [number, number, number, number];
const KISO: R = [1059, 1359, 1355, 1425];      // 基礎控除の額
const ROW2: R = [5, 502, 1316, 721];            // 配偶者〜16歳未満
const HAIG: R = [5, 502, 235, 721];             // 控除対象配偶者の有無
const FUYO: R = [502, 502, 1217, 721];          // 控除対象扶養親族の数
const U16: R = [1217, 502, 1316, 721];          // 16歳未満扶養親族の数
const SEIHO: R = [709, 724, 1029, 859];         // 生命保険料の控除額
type Cam = [number, number, number, number];    // [時刻, 中心x, 中心y, 倍率]
type HL = { at: number; out?: number; r: R; c: string; n?: number };
const camAt = (t: number, cams: Cam[]) => {
  let i = 0; cams.forEach((c, k) => { if (t >= c[0]) i = k; });
  const a = cams[i], b = cams[i + 1]; if (!b) return a;
  const q = IO(lin01(t, b[0] - 0.7, b[0])); if (q <= 0) return a;
  return [t, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, a[3] * Math.pow(b[3] / a[3], q)] as Cam;
};
const Form: React.FC<{ t: number; cams: Cam[]; hls?: HL[]; sy?: number; sx?: number; rot?: number; dimOut?: R; dimAt?: number }> = ({ t, cams, hls = [], sy = 800, sx = 540, rot = 0, dimOut, dimAt = 0 }) => {
  const [, cx, cy, s] = camAt(t, cams);
  const dk = dimOut ? eo(lin01(t, dimAt, dimAt + 0.4)) * 0.45 : 0;
  return <div style={{ position: "absolute", left: sx - cx * s, top: sy - cy * s, width: FW, height: FH, transformOrigin: "0 0", transform: `scale(${s}) rotate(${rot}deg)` }}>
    <div style={{ position: "absolute", left: -40, top: -40, width: FW + 80, height: FH + 80, background: "#fff", borderRadius: 30, boxShadow: `0 ${18 / s}px 0 rgba(46,44,38,0.18)`, border: `${6 / s}px solid ${INK}`, boxSizing: "border-box" }} />
    <Img src={staticFile("gensen/form_r8.png")} style={{ position: "absolute", left: 0, top: 0, width: FW, height: FH }} />
    {dk > 0 && dimOut ? <svg width={FW} height={FH} style={{ position: "absolute", left: 0, top: 0 }}><path fillRule="evenodd" fill={`rgba(46,44,38,${dk})`} d={`M-60,-60 H${FW + 60} V${FH + 60} H-60 Z M${dimOut[0] - 14},${dimOut[1] - 14} V${dimOut[3] + 14} H${dimOut[2] + 14} V${dimOut[1] - 14} Z`} /></svg> : null}
    {hls.map((h, i) => { if (t < h.at) return null; const q = eo(lin01(t, h.at, h.at + 0.35)), o = h.out === undefined ? 1 : 1 - lin01(t, h.out - 0.2, h.out); if (o <= 0) return null;
      const bw = 9 / s, pad = 12;
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: h.r[0] - pad, top: h.r[1] - pad, width: h.r[2] - h.r[0] + pad * 2, height: h.r[3] - h.r[1] + pad * 2, border: `${bw}px solid ${h.c}`, borderRadius: 16, boxSizing: "border-box", opacity: q * o, transform: `scale(${1.08 - 0.08 * q})`, background: h.c === YL ? "rgba(242,182,31,0.12)" : h.c === GRN ? "rgba(47,166,90,0.1)" : "rgba(229,72,58,0.08)" }} />
        {h.n ? <div style={{ position: "absolute", left: h.r[2] + pad, top: h.r[1] - pad, transform: `translate(-50%,-50%) scale(${(1 / s) * (0.6 + 0.4 * q)})`, opacity: q * o }}><Num n={h.n} /></div> : null}
      </React.Fragment>; })}
  </div>;
};
// 寄る場面の窓（見出しと字幕を隠さない）
const Win: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 90, top: 420, width: 900, height: 860, overflow: "hidden", borderRadius: 28, border: `6px solid ${INK}`, background: "#EDE8DA", boxShadow: `0 10px 0 rgba(46,44,38,0.2)` }}>{children}</div>;
// 欄だけを切り抜いて見せる（本物の書式の一部）
const Crop: React.FC<{ r: R; s: number; pad?: number; hl?: string }> = ({ r, s, pad = 20, hl }) => {
  const w = (r[2] - r[0] + pad * 2) * s, h = (r[3] - r[1] + pad * 2) * s;
  return <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: "#fff", border: `6px solid ${hl ?? INK}`, borderRadius: 14, boxShadow: `0 7px 0 ${hl === GRN ? GRD : hl === YL ? YLD : hl === RED ? "#8E2A20" : INK}` }}>
    <Img src={staticFile("gensen/form_r8.png")} style={{ position: "absolute", left: -(r[0] - pad) * s, top: -(r[1] - pad) * s, width: FW * s, height: FH * s }} />
  </div>;
};

// ── 比べる棒（0.6秒で伸びる）──
const Bar: React.FC<{ t: number; at: number; x: number; y: number; w: number; c: string; label: string; val: string; big?: boolean }> = ({ t, at, x, y, w, c, label, val, big }) => {
  if (t < at) return null; const q = eo(lin01(t, at, at + 0.6)), vq = lin01(t, at + 0.45, at + 0.7);
  return <>
    <div style={{ position: "absolute", left: x - 190, top: y, width: 170, textAlign: "right", transform: "translateY(-50%)", ...K, fontSize: 38, color: big ? GRN : "#777", opacity: lin01(t, at, at + 0.2) }}>{label}</div>
    <div style={{ position: "absolute", left: x, top: y - 42, width: w * q, height: 84, background: c, border: `6px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", boxShadow: big ? `0 7px 0 ${INK}` : "none" }} />
    <div style={{ position: "absolute", left: x + w * q + 18, top: y, transform: "translateY(-50%)", ...K, fontSize: big ? 76 : 56, color: big ? RED : "#777", opacity: vq, whiteSpace: "nowrap", ...TAB }}>{val}</div>
  </>;
};
// 場面の入れかえ（下から0.4秒で入り、上へ0.2秒で抜ける）
const SC: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a || t > b + 0.25) return null;
  const ein = eo(lin01(t, a, a + 0.4)), eout = Easing.in(Easing.cubic)(lin01(t, b, b + 0.2));
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${420 * (1 - ein) - 420 * eout}px)`, opacity: Math.min(ein, 1 - eout) }}>{children}</div>;
};
const Coin: React.FC<{ s?: number }> = ({ s = 1 }) => <div style={{ width: 70 * s, height: 70 * s, borderRadius: "50%", background: "#F6C431", border: `${6 * s}px solid #8A5E0B`, boxSizing: "border-box", ...K, fontSize: 36 * s, lineHeight: `${58 * s}px`, textAlign: "center", color: "#8A5E0B" }}>円</div>;
const Check: React.FC<{ ok?: boolean; s?: number }> = ({ ok = true, s = 1 }) => <div style={{ width: 76 * s, height: 76 * s, borderRadius: "50%", background: ok ? GRN : RED, border: `5px solid ${INK}`, boxSizing: "border-box", ...K, fontSize: 48 * s, lineHeight: `${64 * s}px`, textAlign: "center", color: "#fff" }}>{ok ? "✓" : "✕"}</div>;

// ══════════ 0〜5.45：冒頭（本物の源泉徴収票 → 税金 払い過ぎ？ → ここだけは確認）══════════
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const mv = IO(lin01(t, 2.3, 2.9)); // 紙が左へ寄って、税金の山と矢印がつながる
  const mag = eo(lin01(t, 4.36, 4.9)), mx = 300 + Math.sin(t * 2.2) * 14;
  const drop = eo(lin01(t, 0, 0.45));
  return <>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${-230 * mv}px, ${(1 - drop) * -700}px)` }}>
      <Form t={t} cams={[[0, FW / 2, FH / 2, 0.36], [2.9, FW / 2, FH / 2, 0.3]]} sy={860} rot={-3} hls={[{ at: 4.6, r: [5, 380, 1660, 1430], c: YL }]} />
    </div>
    <Soft t={t} at={0.05} x={540} y={330}><div style={{ background: GRN, border: `8px solid ${INK}`, borderRadius: 24, padding: "2px 30px", boxShadow: `0 10px 0 ${INK}`, ...K, fontSize: 84, color: "#fff", whiteSpace: "nowrap" }}>2026年の<span style={{ color: "#FFE36E" }}>源泉徴収票</span></div></Soft>
    {/* 税金 → 払い過ぎ？ */}
    <Arrow t={t} at={2.6} pts={[[560, 760], [700, 760]]} c={RED} />
    <Soft t={t} at={2.64} x={860} y={800}><div style={{ position: "relative", width: 240, height: 250 }}>
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 50 + (i % 2) * 12, top: 170 - i * 30, opacity: t >= 2.64 + i * 0.06 ? 1 : 0 }}><div style={{ width: 130, height: 44, borderRadius: "50%", background: "#F6C431", border: `6px solid #8A5E0B`, boxSizing: "border-box" }} /></div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", ...K, fontSize: 44, color: INK }}>税金</div>
    </div></Soft>
    <Soft t={t} at={2.98} x={860} y={560}><div style={{ ...K, fontSize: 70, color: RED, WebkitTextStroke: `12px #fff`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>払い過ぎ？</div></Soft>
    {/* ここだけは確認 */}
    {mag > 0 ? <div style={{ position: "absolute", left: mx, top: 900, opacity: mag, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * mag}) rotate(-12deg)` }}>
      <svg width={260} height={300} viewBox="0 0 260 300" style={{ overflow: "visible" }}><circle cx={110} cy={110} r={90} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={16} /><circle cx={110} cy={110} r={90} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="60 500" transform="rotate(200 110 110)" /><rect x={172} y={176} width={34} height={110} rx={14} fill={YL} stroke={INK} strokeWidth={8} transform="rotate(-45 189 231)" /></svg></div> : null}
    <Soft t={t} at={4.5} x={540} y={1230}><Tag bg={YL} c={INK} fs={58}>ここだけは確認！</Tag></Soft>
  </>;
};
// ══════════ 5.45〜9.6：もらっても見ないでしまう（紙 → 引き出し）══════════
const Shimau: React.FC<{ t: number }> = ({ t }) => {
  const q = IO(lin01(t, 7.3, 8.0)); // 紙が引き出しへ入る
  const dr = IO(lin01(t, 7.0, 7.4)) * (1 - IO(lin01(t, 8.0, 8.35)));
  return <>
    <Soft t={t} at={5.6} x={540} y={350}><div style={{ ...K, fontSize: 54, color: INK, whiteSpace: "nowrap" }}>もらっても…</div></Soft>
    {/* 会社 → あなた（もらう） */}
    <Soft t={t} at={5.6} x={230} y={640}><div style={{ textAlign: "center" }}><Pic n="kabe_company_building" h={230} /><div style={{ ...K, fontSize: 38, color: INK }}>会社</div></div></Soft>
    <Arrow t={t} at={6.0} pts={[[360, 640], [620, 640]]} c={GRN} />
    <Soft t={t} at={6.52} x={490} y={560}><div style={{ ...K, fontSize: 34, color: GRD }}>もらう</div></Soft>
    {t >= 6.1 ? <div style={{ position: "absolute", left: interpolate(q, [0, 1], [800, 540]), top: interpolate(q, [0, 1], [640, 1080]), transform: `translate(-50%,-50%) rotate(${-6 + q * 10}deg) scale(${(0.3 - q * 0.12) * eo(lin01(t, 6.1, 6.45))})`, transformOrigin: "50% 50%" }}>
      <div style={{ width: FW * 1, height: FH * 0.6, overflow: "hidden", background: "#fff", border: `16px solid ${INK}`, borderRadius: 30 }}><Img src={staticFile("gensen/form_r8.png")} style={{ width: FW, display: "block" }} /></div></div> : null}
    {/* 見ないで → 引き出し */}
    <Soft t={t} at={7.28} x={830} y={880}><Tag bg="#fff" c={INK} fs={40}>見ないで</Tag></Soft>
    <Arrow t={t} at={7.3} pts={[[800, 760], [800, 1000], [700, 1000]]} c={INK} />
    <Soft t={t} at={6.9} x={470} y={1120}><div style={{ position: "relative", width: 420, height: 190 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 420, height: 190, background: "#C89B6A", border: `7px solid ${INK}`, borderRadius: 16, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 30, top: 40 - dr * 60, width: 360, height: 120, background: "#DDB483", border: `7px solid ${INK}`, borderRadius: 12, boxSizing: "border-box", transform: `translateY(${dr * 70}px)` }}><div style={{ position: "absolute", left: 140, top: 44, width: 80, height: 16, borderRadius: 8, background: INK }} /></div>
    </div></Soft>
    <Soft t={t} at={7.66} x={470} y={1250}><div style={{ ...K, fontSize: 40, color: INK }}>しまってる</div></Soft>
    {/* そんな人も多い */}
    <Soft t={t} at={8.86} x={820} y={1230}><div style={{ ...K, fontSize: 44, color: RED, whiteSpace: "nowrap" }}>多い！</div></Soft>
  </>;
};
// ══════════ 9.6〜15.1：2026年はルールが変わった → 気づかないと損 ══════════
const Kawatta: React.FC<{ t: number }> = ({ t }) => <>
  <Soft t={t} at={9.7} x={250} y={450}><Box dim fs={56} w={300}>2025年</Box></Soft>
  <Arrow t={t} at={10.2} pts={[[420, 450], [640, 450]]} c={GRN} />
  <Soft t={t} at={10.5} x={830} y={450}><Box c={GRN} bg={GRN} fg="#fff" fs={56} w={300}>2026年</Box></Soft>
  <Soft t={t} at={12.3} x={540} y={330}><div style={{ ...K, fontSize: 48, color: INK, whiteSpace: "nowrap" }}>税金のルールが <span style={{ color: RED, fontSize: 60 }}>大きく変わった</span></div></Soft>
  <Arrow t={t} at={12.6} pts={[[830, 520], [830, 690]]} c={GRN} dur={0.5} />
  <Soft t={t} at={12.9} x={730} y={790}><Box c={GRN} fs={40} w={520}>基礎控除 <span style={{ color: RED }}>↑</span></Box></Soft>
  <Soft t={t} at={13.1} x={730} y={910}><Box c={GRN} fs={40} w={520}>生命保険料控除 <span style={{ color: RED }}>↑</span></Box></Soft>
  <Soft t={t} at={13.52} x={250} y={850}><div style={{ textAlign: "center" }}><Pic n="taichi_full_scratch_head" h={300} /></div></Soft>
  <Arrow t={t} at={13.9} pts={[[250, 1020], [250, 1110]]} c={RED} dur={0.45} />
  <Soft t={t} at={14.28} x={540} y={1210}><Tag bg={RED} fs={52}>気づかないまま 損してることも</Tag></Soft>
</>;
// ══════════ 15.1〜20.2：見るところは3つ（本物の書式で3か所）══════════
const Mittsu: React.FC<{ t: number }> = ({ t }) => <>
  <Form t={t} cams={[[15.1, FW / 2, FH / 2, 0.355]]} sy={835} hls={[{ at: 16.04, r: KISO, c: GRN, n: 1 }, { at: 16.5, r: ROW2, c: YL, n: 2 }, { at: 16.9, r: SEIHO, c: RED, n: 3 }]} />
  <Soft t={t} at={15.3} x={540} y={290}><div style={{ ...K, fontSize: 56, color: INK, whiteSpace: "nowrap", background: "rgba(255,255,255,0.0)" }}>見るところは <span style={{ color: RED, fontSize: 84 }}>{t >= 16.04 ? "3つ" : "　"}</span> だけ</div></Soft>
  <Soft t={t} at={18.5} x={540} y={1240}><Tag bg={GRN} fs={46}>手元に置いて 一緒に確認</Tag></Soft>
</>;
// ══════════ ① 基礎控除（20.2〜32.3）══════════
const Kiso: React.FC<{ t: number }> = ({ t }) => <>
  <SC t={t} a={20.2} b={21.7}>
    <Title t={t} at={20.3} n={1} s="基礎控除の額" />
    <Win><Form t={t} cams={[[20.2, FW / 2, FH / 2, 0.33], [21.3, 1207, 1392, 1.6]]} sx={444} sy={424} hls={[{ at: 20.86, r: KISO, c: GRN }]} dimOut={KISO} dimAt={20.9} /></Win>
  </SC>
  <SC t={t} a={21.72} b={26.9}>
    <Title t={t} at={21.72} n={1} s="基礎控除の額" />
    <Soft t={t} at={22.24} x={540} y={490}><Box c={INK} fs={48} w={560}>年収 <span style={{ color: RED, fontSize: 60 }}>600万円</span> の人</Box></Soft>
    <Arrow t={t} at={23.0} pts={[[540, 575], [540, 660]]} c={GRN} dur={0.5} />
    <Bar t={t} at={23.92} x={290} y={760} w={222} c="#E2DED2" label="2025年" val="68万円" />
    <Bar t={t} at={25.18} x={290} y={920} w={340} c="#55B97C" label="2026年" val="104万円" big />
    <Soft t={t} at={26.04} x={540} y={1100}><Tag bg={YL} c={INK} fs={50}>＋36万円 増えた</Tag></Soft>
  </SC>
  <SC t={t} a={26.92} b={32.2}>
    <Title t={t} at={26.92} n={1} s="基礎控除の額" />
    <Soft t={t} at={27.26} x={540} y={470}><div style={{ ...K, fontSize: 40, color: INK }}>年収で金額がちがう → <span style={{ color: GRN }}>早見表</span></div></Soft>
    <Soft t={t} at={27.6} x={540} y={680}><div style={{ width: 800, background: "#fff", border: `6px solid ${INK}`, borderRadius: 18, overflow: "hidden", boxShadow: `0 7px 0 ${INK}`, ...K, fontSize: 40, color: INK, ...TAB }}>
      <div style={{ display: "flex", background: INK, color: "#fff", padding: "10px 26px" }}><div style={{ flex: 1 }}>年収（給与だけ）</div><div>基礎控除</div></div>
      {[["約665万円まで", "104万円"], ["850万円まで", "67万円"], ["2,545万円まで", "62万円"]].map(([a, b], i) => <div key={i} style={{ display: "flex", padding: "14px 26px", borderTop: i ? "3px solid #ddd" : "none", background: i === 0 && t >= 29.3 ? "rgba(85,185,124,0.22)" : "#fff", opacity: lin01(t, 27.8 + i * 0.3, 28.1 + i * 0.3) }}><div style={{ flex: 1 }}>{a}</div><div style={{ color: i === 0 ? RED : INK }}>{b}</div></div>)}
    </div></Soft>
    <Arrow t={t} at={29.9} pts={[[500, 930], [500, 1040]]} c={GRN} both />
    <Soft t={t} at={30.2} x={700} y={985}><div style={{ ...K, fontSize: 42, color: GRD }}>見比べる</div></Soft>
    <Soft t={t} at={29.6} x={500} y={1150}><Crop r={KISO} s={1.35} hl={GRN} /></Soft>
    <Soft t={t} at={30.0} x={880} y={1150}><div style={{ ...K, fontSize: 34, color: INK, textAlign: "center", lineHeight: 1.2 }}>自分の<br />源泉徴収票</div></Soft>
  </SC>
</>;
// ══════════ ② 配偶者と扶養（32.3〜45.4）══════════
const RS = 0.66; // 欄の行を見せる倍率
const rowX = (x: number) => 540 + (x - (ROW2[0] + ROW2[2]) / 2) * RS;
const Fuyo: React.FC<{ t: number }> = ({ t }) => <>
  <SC t={t} a={32.3} b={34.2}>
    <Title t={t} at={32.4} n={2} s="配偶者と扶養の欄" />
    <Win><Form t={t} cams={[[32.3, FW / 2, FH / 2, 0.33], [33.4, 660, 612, 0.64]]} sx={444} sy={424} hls={[{ at: 33.0, r: ROW2, c: YL }]} dimOut={ROW2} dimAt={33.0} /></Win>
  </SC>
  <SC t={t} a={34.3} b={40.45}>
    <Title t={t} at={34.3} n={2} s="配偶者と扶養の欄" />
    <Soft t={t} at={34.4} x={540} y={560}><Crop r={ROW2} s={RS} pad={14} hl={YL} /></Soft>
    <Soft t={t} at={34.8} x={540} y={1060}><Pic n="jt_family_2y0y" h={330} /></Soft>
    {/* 妻 → 配偶者の欄 */}
    <Arrow t={t} at={34.9} pts={[[560, 920], [560, 820], [rowX(120), 820], [rowX(120), 690]]} c={GRN} />
    <Soft t={t} at={35.6} x={rowX(120)} y={760}><Check /></Soft>
    {/* 子ども → 扶養の人数 */}
    <Arrow t={t} at={36.1} pts={[[470, 960], [470, 860], [rowX(860), 860], [rowX(860), 690]]} c={GRN} />
    <Soft t={t} at={36.8} x={rowX(860) + 90} y={775}><Tag bg="#fff" c={INK} fs={36}>人数 合ってる？</Tag></Soft>
    {/* 16歳未満 */}
    <Soft t={t} at={37.48} x={rowX(1266) - 40} y={425}><Tag bg={YL} c={INK} fs={38}>16歳未満</Tag></Soft>
    <Soft t={t} at={37.7} x={rowX(1266)} y={560}><div style={{ width: (U16[2] - U16[0] + 20) * RS, height: (U16[3] - U16[1] + 20) * RS, border: `9px solid ${RED}`, borderRadius: 14, boxSizing: "border-box", opacity: 0.6 + 0.4 * Math.abs(Math.sin((t - 37.7) * 3)) }} /></Soft>
    <Arrow t={t} at={38.3} pts={[[680, 990], [rowX(1266), 990], [rowX(1266), 690]]} c={YL} />
  </SC>
  <SC t={t} a={40.56} b={45.3}>
    <Title t={t} at={40.56} n={2} s="配偶者と扶養の欄" />
    {[["夫", 290], ["妻", 790]].map(([s, x], i) => <React.Fragment key={i}>
      <Soft t={t} at={40.7 + i * 0.3} x={x as number} y={470}><Tag bg="#fff" c={INK} fs={40}>{s}の源泉徴収票</Tag></Soft>
      <Soft t={t} at={40.8 + i * 0.3} x={x as number} y={640}><Crop r={[FUYO[0], FUYO[1], U16[2], U16[3]]} s={0.42} pad={10} hl={INK} /></Soft>
      <Soft t={t} at={42.88 + i * 0.15} x={(x as number) + 120} y={640}><Check ok={false} /></Soft>
    </React.Fragment>)}
    <Soft t={t} at={41.2} x={540} y={1000}><Pic n="k3_kid6" h={270} /></Soft>
    <Arrow t={t} at={41.4} pts={[[470, 900], [300, 900], [300, 740]]} c={INK} dash />
    <Arrow t={t} at={41.7} pts={[[610, 900], [820, 900], [820, 740]]} c={INK} dash />
    <Soft t={t} at={42.54} x={540} y={810}><div style={{ ...K, fontSize: 40, color: INK }}>どちらにも記載なし</div></Soft>
    <Soft t={t} at={43.54} x={540} y={1230}><Tag bg={RED} fs={50}>申告が 漏れているかも</Tag></Soft>
  </SC>
</>;
// ══════════ ③ 生命保険料（45.4〜62.1）══════════
const Seiho: React.FC<{ t: number }> = ({ t }) => <>
  <SC t={t} a={45.42} b={47.6}>
    <Title t={t} at={45.5} n={3} s="生命保険料の控除額" />
    <Win><Form t={t} cams={[[45.42, FW / 2, FH / 2, 0.33], [46.6, 869, 792, 1.5]]} sx={444} sy={424} hls={[{ at: 46.16, r: SEIHO, c: RED }]} dimOut={SEIHO} dimAt={46.2} /></Win>
  </SC>
  <SC t={t} a={47.7} b={57.55}>
    <Title t={t} at={47.7} n={3} s="生命保険料の控除額" />
    <Soft t={t} at={47.8} x={170} y={470}><Tag bg={GRN} fs={40}>2026年</Tag></Soft>
    <Soft t={t} at={49.0} x={640} y={470}><Box c={INK} fs={40} w={620}><span style={{ color: RED }}>23歳未満</span>の子どもなどを<br />扶養している人</Box></Soft>
    <Soft t={t} at={49.2} x={170} y={640}><Pic n="iz_family" h={230} /></Soft>
    <Arrow t={t} at={51.3} pts={[[640, 560], [640, 660]]} c={GRN} dur={0.6} />
    <Soft t={t} at={53.1} x={640} y={740}><div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", lineHeight: 1.25, whiteSpace: "nowrap" }}>一般生命保険料控除の<span style={{ color: RED }}>上限</span><br /><span style={{ fontSize: 30, color: "#777" }}>（死亡保障など）</span></div></Soft>
    <Bar t={t} at={55.42} x={290} y={930} w={227} c="#E2DED2" label="これまで" val="4万円" />
    <Bar t={t} at={56.22} x={290} y={1090} w={340} c="#55B97C" label="2026年" val="6万円" big />
  </SC>
  <SC t={t} a={57.64} b={62.0}>
    <Title t={t} at={57.64} n={3} s="生命保険料の控除額" />
    {/* はがき → 早見表 → 源泉徴収票の欄 */}
    <Soft t={t} at={58.1} x={270} y={620}><div style={{ width: 380, height: 250, background: "#FFF8E8", border: `6px solid ${INK}`, borderRadius: 14, boxShadow: `0 7px 0 ${INK}`, ...K, color: INK, textAlign: "center", position: "relative" }}>
      <div style={{ fontSize: 32, marginTop: 18, lineHeight: 1.25 }}>生命保険料<br />控除証明書</div><div style={{ margin: "14px 36px", borderTop: "4px dashed #C9C1AC" }} />
      <div style={{ fontSize: 28, color: "#777" }}>払った保険料 ○○円</div>
      <div style={{ position: "absolute", right: 14, top: 12, width: 48, height: 58, border: `4px solid ${RED}`, borderRadius: 6 }} /></div></Soft>
    <Soft t={t} at={58.6} x={270} y={790}><div style={{ ...K, fontSize: 36, color: INK }}>控除のはがき</div></Soft>
    <Arrow t={t} at={59.8} pts={[[470, 620], [610, 620]]} c={GRN} />
    <Soft t={t} at={60.02} x={830} y={620}><div style={{ width: 340, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, boxShadow: `0 7px 0 ${INK}`, ...K, color: INK, overflow: "hidden" }}>
      <div style={{ background: INK, color: "#fff", fontSize: 32, textAlign: "center", padding: "6px 0" }}>早見表</div>
      <div style={{ display: "flex", fontSize: 26, padding: "10px 18px", color: "#555" }}><div style={{ flex: 1 }}>保険料</div><div>控除額</div></div>
      {[0, 1, 2].map((i) => <div key={i} style={{ display: "flex", gap: 16, padding: "10px 18px", borderTop: "3px solid #eee" }}><div style={{ flex: 1, height: 18, borderRadius: 9, background: "#E2DED2" }} /><div style={{ width: 90, height: 18, borderRadius: 9, background: i === 1 ? "#55B97C" : "#E2DED2" }} /></div>)}
    </div></Soft>
    <Arrow t={t} at={60.8} pts={[[830, 800], [830, 900], [700, 900], [700, 960]]} c={GRN} />
    <Soft t={t} at={61.04} x={540} y={1080}><Crop r={SEIHO} s={1.3} hl={RED} /></Soft>
    <Soft t={t} at={61.3} x={200} y={1080}><Tag bg={GRN} fs={40}>確認</Tag></Soft>
  </SC>
</>;
// ══════════ 62.1〜68.8：おかしい → 会社に確認 → 確定申告で取り戻せることも ══════════
const Okashii: React.FC<{ t: number }> = ({ t }) => <>
  <Soft t={t} at={62.3} x={540} y={400}><Box c={INK} fs={50} w={440}>おかしいな？</Box></Soft>
  <Arrow t={t} at={63.2} pts={[[540, 480], [540, 560]]} c={GRN} dur={0.5} />
  <Soft t={t} at={63.7} x={230} y={660}><Pic n="kabe_company_building" h={170} /></Soft>
  <Soft t={t} at={63.8} x={560} y={660}><Box c={GRN} bg={GRN} fg="#fff" fs={46} w={440}>まずは 会社に確認</Box></Soft>
  <Arrow t={t} at={65.04} pts={[[540, 745], [540, 840]]} c={YL} dur={0.6} />
  <Soft t={t} at={65.5} x={800} y={792}><div style={{ ...K, fontSize: 36, color: INK, whiteSpace: "nowrap" }}>払い過ぎていれば</div></Soft>
  <Soft t={t} at={66.62} x={540} y={930}><Box c={YL} bg={YL} fs={50} w={440}>確定申告</Box></Soft>
  {[0, 1, 2].map((i) => { const q = IO(lin01(t, 67.54 + i * 0.12, 68.2 + i * 0.12)); if (q <= 0) return null;
    return <div key={i} style={{ position: "absolute", left: 540 + (i - 1) * 90 * q, top: interpolate(q, [0, 1], [960, 1090]), transform: "translate(-50%,-50%)", opacity: Math.min(1, q * 4) }}><Coin /></div>; })}
  <Soft t={t} at={67.8} x={540} y={1215}><Tag bg={GRN} fs={48}>取り戻せることも</Tag></Soft>
</>;
// ══════════ 68.8〜：保存 → フォロー（Instagramの本物のフォローボタンを指さす）══════════
const FOL = 72.68;
const Closing: React.FC<{ t: number }> = ({ t }) => {
  const prof = eo(lin01(t, 70.9, 71.3));
  return <>
    <SC t={t} a={68.8} b={70.8}>
      <Soft t={t} at={69.0} x={540} y={620}><svg width={220} height={280} viewBox="0 0 220 280"><path d="M 30 20 Q 30 6 44 6 L 176 6 Q 190 6 190 20 L 190 266 L 110 204 L 30 266 Z" fill={YL} stroke={INK} strokeWidth={12} strokeLinejoin="round" /></svg></Soft>
      <Soft t={t} at={70.36} x={540} y={900}><Tag bg={GRN} fs={60}>保存して 見返してね</Tag></Soft>
    </SC>
    {prof > 0 ? <div style={{ position: "absolute", left: 90, top: 330, width: 900, transform: `translateY(${(1 - prof) * 120}px) rotate(-1deg)`, opacity: prof }}>
      <div style={{ width: 900, height: 330, borderRadius: 16, overflow: "hidden", background: "#fff", boxShadow: "0 14px 30px rgba(90,70,20,0.18)" }}><img src={staticFile("cta_common/igprofile.jpg")} style={{ width: 900, display: "block" }} /></div>
    </div> : null}
    {t >= FOL ? (() => { const q = eo(lin01(t, FOL, FOL + 0.4)), bob = Math.sin((t - FOL) * Math.PI * 2 * 1.2) * 16;
      return <>
        <div style={{ position: "absolute", left: 360, top: 1400 - (1 - q) * 30, transform: "translate(-50%,-50%)", opacity: q, ...K, fontSize: 54, color: "#fff", background: GRN, border: `6px solid ${INK}`, borderRadius: 20, padding: "4px 26px", whiteSpace: "nowrap", boxShadow: `0 8px 0 ${INK}` }}>ここからフォロー</div>
        <div style={{ position: "absolute", left: 660, top: 1500 + bob * 0.6 - (1 - q) * 60, opacity: q, transform: "rotate(180deg) scale(1.15)", transformOrigin: "0 0" }}>
          <svg width={90} height={120} viewBox="0 0 90 120" style={{ position: "absolute", left: -18, top: -6, overflow: "visible" }}><path d="M 18 8 Q 18 0 26 0 Q 34 0 34 8 L 34 50 L 62 54 Q 76 58 74 72 L 68 108 L 22 108 L 6 70 Q 2 60 12 58 L 18 62 Z" fill="#FCE3C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg></div>
      </>; })() : null}
  </>;
};

// ══════════ 注記（確定した事実だけ・30px）══════════
const NOTES: [number, number, string][] = [
  [21.72, 26.9, "※給与だけの場合の例（2025年分→2026年分）"],
  [26.92, 32.2, "※基礎控除は合計所得金額で決まります（2026年分）"],
  [47.7, 57.55, "※所得税の話。2026年分の措置（3つの合計の上限12万円は同じ）"],
  [65.04, 68.7, "※払い過ぎた税金を取り戻す申告は5年以内にできます"],
];

// ── 効果音（u01〜u11のみ・u04は3回まで・0秒は警告音1）──
const sf = (file: string, t: number, volume = 0.1) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  { file: "user/u11", at: 0, volume: 0.15 },
  sf("u02s", 2.6, 0.08), sf("u03s", 2.98, 0.1), sf("u02s", 4.5, 0.09),
  sf("u05s", 5.45, 0.09), sf("u02s", 6.0, 0.07), sf("u02s", 7.3, 0.07), sf("u03s", 8.86, 0.09),
  sf("u05s", 9.6, 0.09), sf("u02s", 10.2, 0.07), sf("u02s", 12.9, 0.07), sf("u02s", 13.1, 0.07), sf("u03s", 14.28, 0.1),
  sf("u05s", 15.1, 0.09), sf("u02s", 16.04, 0.08), sf("u02s", 16.5, 0.08), sf("u02s", 16.9, 0.08), sf("u02s", 18.5, 0.07),
  sf("u05s", 20.2, 0.09), sf("u02s", 20.86, 0.08), sf("u05s", 21.72, 0.08), sf("u02s", 23.92, 0.08), sf("u03s", 25.6, 0.1), sf("u04", 26.04, 0.13),
  sf("u05s", 26.92, 0.08), sf("u02s", 29.9, 0.07),
  sf("u05s", 32.3, 0.09), sf("u02s", 33.0, 0.08), sf("u05s", 34.3, 0.08), sf("u02s", 35.6, 0.07), sf("u02s", 36.8, 0.07), sf("u03s", 37.48, 0.09),
  sf("u05s", 40.56, 0.08), sf("u02s", 42.88, 0.08), sf("u02s", 43.03, 0.08), sf("u03s", 43.54, 0.1),
  sf("u05s", 45.42, 0.09), sf("u02s", 46.16, 0.08), sf("u05s", 47.7, 0.08), sf("u02s", 49.0, 0.07), sf("u02s", 55.42, 0.08), sf("u03s", 56.6, 0.1), sf("u04", 56.9, 0.13),
  sf("u05s", 57.64, 0.08), sf("u02s", 58.1, 0.07), sf("u02s", 60.02, 0.07), sf("u02s", 61.04, 0.07),
  sf("u05s", 62.12, 0.09), sf("u02s", 63.9, 0.07), sf("u02s", 66.62, 0.08), sf("u03s", 67.8, 0.1),
  sf("u05s", 68.8, 0.09), sf("u03s", 70.36, 0.1), sf("u05s", 70.9, 0.08), sf("u04", FOL + 0.3, 0.13),
];

export const GensenReel: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const capO = 1 - lin01(t, FOL - 0.15, FOL + 0.05);
  return <AbsoluteFill style={{ backgroundColor: "#FBF3C8", fontFamily: FONT, overflow: "hidden" }}>
    <Audio src={staticFile("gensen-narration.wav")} />
    <SfxTrack cues={CUES} />
    <PaperTint t={t} dots={false} steps={[[0, "yellow"]]} />
    <div style={{ position: "absolute", inset: -60, backgroundImage: "radial-gradient(rgba(176,146,60,0.2) 3px, transparent 3.6px)", backgroundSize: "40px 40px", backgroundPosition: `${t * 18}px ${t * 18}px` }} />
    <SC t={t} a={-1} b={5.45}><Hook t={t} /></SC>
    <SC t={t} a={5.5} b={9.55}><Shimau t={t} /></SC>
    <SC t={t} a={9.64} b={15.05}><Kawatta t={t} /></SC>
    <SC t={t} a={15.12} b={20.15}><Mittsu t={t} /></SC>
    {t >= 20.1 && t < 32.6 ? <Kiso t={t} /> : null}
    {t >= 32.2 && t < 45.7 ? <Fuyo t={t} /> : null}
    {t >= 45.3 && t < 62.4 ? <Seiho t={t} /> : null}
    <SC t={t} a={62.12} b={68.75}><Okashii t={t} /></SC>
    <Closing t={t} />
    {NOTES.map(([a, b, x], i) => <Note key={i} t={t} a={a} b={b}>{x}</Note>)}
    <div style={{ position: "absolute", left: 160, top: 1340, width: 760, height: 146, background: CREAM, border: `4px solid ${INK}`, borderRadius: 26, boxShadow: "0 8px 0 rgba(46,44,38,0.18)", opacity: capO }} />
    <div style={{ position: "absolute", left: 60, top: 0, width: 1050, height: 1920, transformOrigin: "100px 1356px", transform: "scale(0.89)", opacity: capO }}><TypeCap subs={SUBS} end={END} from={0} top={1356} /></div>
  </AbsoluteFill>;
};
