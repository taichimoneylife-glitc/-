import React from "react";
import { interpolate, useCurrentFrame, Img, staticFile } from "remotion";
import { FONT_BLACK } from "../components/font";

// ════════════════════════════════════════════════════════════════════
//  線画キャンバスの部品（参考2「ストーリー分析」25秒〜を1コマずつ測って作った 2026-12-30）
//  ・線は「光るペン先」が描いていく（ペン先は描き終わって0.13秒で消える）
//  ・カードは右上から時計回りに枠を描く → 中身が0.15秒でふわっと出る
//  ・カメラは 0.55〜0.65秒で動く。ゆっくり出て→3コマで一気に→長く減速（camEase）
//  ・ブラーは使わない（参考もコマはくっきり）
// ════════════════════════════════════════════════════════════════════

export const FPS = 30;
export const C = {
  paper: "#ECECE8", ink: "#1D1D1D", gray: "#C9C9C4", card: "#FAFAF7", yel: "#F2B12B", mono: "#8A8A86", grn: "#3FA866",
};
export const JP = FONT_BLACK;
export const MONO = "'DejaVu Sans Mono', monospace";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], cl);

// 参考のカメラ5回分を平均した速さの形（u=0.45で半分・0.6で0.8・0.8で0.95）
// 参考のカメラ5回分を1コマずつ測って平均した進み方（18コマ＝0.6秒・半分に来るのは8コマ目）
const CAM_TABLE = [0, 0.004, 0.011, 0.023, 0.046, 0.084, 0.137, 0.275, 0.5, 0.716, 0.817, 0.878, 0.918, 0.943, 0.965, 0.983, 0.992, 0.998, 1];
export const camEase = (u: number) => {
  const x = Math.min(1, Math.max(0, u)) * (CAM_TABLE.length - 1);
  const i = Math.min(CAM_TABLE.length - 2, Math.floor(x));
  return CAM_TABLE[i] + (CAM_TABLE[i + 1] - CAM_TABLE[i]) * (x - i);
};
export const CAM_DUR = 0.6; // 1回の移動の長さ（秒）。いちばん速いのは動き出しの0.27秒後
export const outCubic = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
export const outBack = (u: number, s = 1.6) => { u = Math.min(1, Math.max(0, u)); const c = s + 1; return 1 + c * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };

// カメラ：[秒, 中心x, 中心y, ズーム] の止まる位置を並べ、動く区間だけ [開始, 終了] を持つ
export type Shot = { t0: number; t1: number; x: number; y: number; z: number };
export const camAt = (t: number, shots: Shot[], start: { x: number; y: number; z: number }) => {
  let cur = start;
  for (const s of shots) {
    if (t <= s.t0) break;
    const u = camEase((t - s.t0) / (s.t1 - s.t0));
    const lz = Math.log(cur.z) + (Math.log(s.z) - Math.log(cur.z)) * u;
    cur = { x: cur.x + (s.x - cur.x) * u, y: cur.y + (s.y - cur.y) * u, z: Math.exp(lz) };
    if (t < s.t1) return cur;
    cur = { x: s.x, y: s.y, z: s.z };
  }
  return cur;
};

// ── 点の列（線・角丸・弧）────────────────────────────
export type P = [number, number];
export const plen = (pts: P[]) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
export const pAt = (pts: P[], d: number): P => {
  for (let i = 1; i < pts.length; i++) {
    const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= s || i === pts.length - 1) { const k = s ? Math.min(1, d / s) : 1; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; }
    d -= s;
  }
  return pts[pts.length - 1];
};
export const pd = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
const arcPts = (cx: number, cy: number, r: number, a0: number, a1: number, n = 10): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
// 角を丸めた折れ線
export const elbow = (pts: P[], r = 10): P[] => {
  const out: P[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1: P = [b[0] + (a[0] - b[0]) / l1 * rr, b[1] + (a[1] - b[1]) / l1 * rr];
    const p2: P = [b[0] + (c[0] - b[0]) / l2 * rr, b[1] + (c[1] - b[1]) / l2 * rr];
    for (let k = 0; k <= 6; k++) { const u = k / 6; out.push([(1 - u) * (1 - u) * p1[0] + 2 * u * (1 - u) * b[0] + u * u * p2[0], (1 - u) * (1 - u) * p1[1] + 2 * u * (1 - u) * b[1] + u * u * p2[1]]); }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
// 角丸の四角（右上から時計回り＝参考の描き順）
export const rrect = (x: number, y: number, w: number, h: number, r: number): P[] => {
  const H = Math.PI / 2;
  return [[x + w - r, y] as P, ...arcPts(x + w - r, y + r, r, -H, 0, 6), ...arcPts(x + w - r, y + h - r, r, 0, H, 6), ...arcPts(x + r, y + h - r, r, H, 2 * H, 6), ...arcPts(x + r, y + r, r, 2 * H, 3 * H, 6), [x + w - r, y] as P];
};
export const arc = arcPts;

// ── 光るペン先 ───────────────────────────────────────
export const Tip: React.FC<{ x: number; y: number; o: number; s?: number }> = ({ x, y, o, s = 1 }) => o <= 0 ? null : (
  <g opacity={o}>
    <circle cx={x} cy={y} r={30 * s} fill="url(#penGlow)" />
    <circle cx={x} cy={y} r={5 * s} fill="#FFF6DA" />
  </g>
);
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="penGlow">
      <stop offset="0" stopColor="#FFE7A6" stopOpacity={0.95} />
      <stop offset="0.35" stopColor="#F6C25A" stopOpacity={0.45} />
      <stop offset="1" stopColor="#F2B12B" stopOpacity={0} />
    </radialGradient>
  </defs>
);

// 線を描く（at 秒から dur 秒で）。dash を渡すと点線。arrow で先に矢じり
let MID = 0;
export const Pen: React.FC<{ t: number; pts: P[]; at: number; dur: number; w?: number; color?: string; dash?: string; arrow?: boolean; tip?: boolean; fadeAt?: number; ease?: (u: number) => number }> =
  ({ t, pts, at, dur, w = 4, color = C.ink, dash, arrow, tip = true, fadeAt, ease = (u) => u }) => {
    const id = React.useMemo(() => `pm${MID++}`, []);
    if (t < at) return null;
    const L = plen(pts);
    const u = ease(lin(t, at, at + dur));
    const o = fadeAt !== undefined ? 1 - lin(t, fadeAt, fadeAt + 0.1) : 1;
    if (o <= 0) return null;
    const tp = pAt(pts, L * u);
    const tipO = tip ? (u < 1 ? 1 : 1 - lin(t, at + dur, at + dur + 0.13)) : 0;
    const d = pd(pts);
    const end = pts[pts.length - 1], pre = pAt(pts, Math.max(0, L - 2));
    const ang = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
    const ah = 15;
    return (
      <g opacity={o}>
        {dash ? (
          <>
            <mask id={id} maskUnits="userSpaceOnUse"><path d={d} fill="none" stroke="#fff" strokeWidth={w + 6} strokeDasharray={`${L * u} ${L + 10}`} strokeLinecap="round" /></mask>
            <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} mask={`url(#${id})`} />
          </>
        ) : (
          <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * u} ${L + 10}`} />
        )}
        {arrow && u >= 0.98 && <path d={`M${end[0] + Math.cos(ang + 2.5) * ah},${end[1] + Math.sin(ang + 2.5) * ah}L${end[0]},${end[1]}L${end[0] + Math.cos(ang - 2.5) * ah},${end[1] + Math.sin(ang - 2.5) * ah}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
        <Tip x={tp[0]} y={tp[1]} o={tipO} />
      </g>
    );
  };

// 文字：薄く出て3コマで濃くなる（参考の「つかみ」「クリック率UP」の出方）
export const Txt: React.FC<{ t: number; at: number; x: number; y: number; s: string; fs: number; color?: string; anchor?: "start" | "middle" | "end"; mono?: boolean; w?: number; d?: number; fadeAt?: number }> =
  ({ t, at, x, y, s, fs, color = C.ink, anchor = "start", mono, w = 900, d = 0.1, fadeAt }) => {
    if (t < at) return null;
    const u = lin(t, at, at + d);
    const o = (0.25 + 0.75 * u) * (fadeAt !== undefined ? 1 - lin(t, fadeAt, fadeAt + 0.1) : 1);
    return <text x={x} y={y} fontSize={fs} fontFamily={mono ? MONO : JP} fontWeight={mono ? 400 : w} fill={color} textAnchor={anchor} opacity={o} letterSpacing={mono ? 1 : 0}>{s}</text>;
  };

// 大きい言葉：薄い大きめ→ピタッと止まる→下に黄色マーカーが左から走る
export const Mark: React.FC<{ t: number; at: number; x: number; y: number; s: string; fs: number; wid: number; anchor?: "start" | "middle" }> = ({ t, at, x, y, s, fs, wid, anchor = "start" }) => {
  if (t < at) return null;
  const u = lin(t, at, at + 0.1), m = outCubic(lin(t, at + 0.07, at + 0.2));
  const x0 = anchor === "middle" ? x - wid / 2 : x;
  const sc = 1.08 - 0.08 * outCubic(u);
  return (
    <g transform={`translate(${x0 + wid / 2},${y}) scale(${sc}) translate(${-(x0 + wid / 2)},${-y})`}>
      <rect x={x0 - 4} y={y - fs * 0.32} width={(wid + 8) * m} height={fs * 0.36} fill={C.yel} />
      <text x={x} y={y} fontSize={fs} fontFamily={JP} fontWeight={900} fill={C.ink} textAnchor={anchor} opacity={0.3 + 0.7 * u}>{s}</text>
    </g>
  );
};

// カード（スマホ型）：枠を描く→中身が出る
export const Card: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; head: string; btn?: string; dur?: number; hl?: boolean; static?: boolean }> =
  ({ t, at, x, y, w, h, head, btn, dur = 0.28, hl, static: st }) => {
    if (t < at) return null;
    const r = 18;
    const c = st ? 1 : lin(t, at + dur * 0.8, at + dur + 0.15);
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} rx={r} fill={C.card} opacity={c} />
        <g opacity={c}>
          <rect x={x + 10} y={y + 10} width={w - 20} height={h * 0.17} rx={4} fill="#EDEDEA" />
          <text x={x + 20} y={y + 10 + h * 0.105} fontSize={w * 0.135} fontFamily={JP} fontWeight={900} fill={C.ink}>{head}</text>
          <rect x={x + 10} y={y + h * 0.3} width={w - 20} height={h * 0.34} fill={C.gray} />
          {[0.7, 0.75, 0.8].map((k, i) => <rect key={i} x={x + 14} y={y + h * k} width={(w - 28) * [0.95, 0.75, 0.55][i]} height={5} fill="#8D8D88" />)}
          {btn && <g><rect x={x + w * 0.15} y={y + h * 0.86} width={w * 0.7} height={h * 0.085} rx={h * 0.042} fill="#fff" stroke={C.ink} strokeWidth={3} />
            <text x={x + w / 2} y={y + h * 0.918} fontSize={w * 0.1} fontFamily={JP} fontWeight={900} fill={C.grn} textAnchor="middle">{btn}</text></g>}
        </g>
        {hl && <rect x={x + 6} y={y + 6} width={w - 12} height={h * 0.19} rx={6} fill="none" stroke={C.yel} strokeWidth={5} opacity={c} />}
        {st ? <path d={pd(rrect(x, y, w, h, r))} fill="none" stroke={C.ink} strokeWidth={6} /> : <Pen t={t} pts={rrect(x, y, w, h, r)} at={at} dur={dur} w={6} />}
      </g>
    );
  };

// 右側のかっこ（上下に短いツメ・真ん中から短い線）＋ラベル
export const Bracket: React.FC<{ t: number; at: number; x: number; y0: number; y1: number; label?: string; fs?: number; dur?: number }> = ({ t, at, x, y0, y1, label, fs = 30, dur = 0.14 }) => {
  if (t < at) return null;
  const pts: P[] = [[x - 12, y0], [x, y0], [x, y1], [x - 12, y1]];
  const my = (y0 + y1) / 2;
  return (
    <g>
      <Pen t={t} pts={pts} at={at} dur={dur} w={4} />
      {label && <Pen t={t} pts={[[x, my], [x + 14, my]]} at={at + dur * 0.7} dur={0.05} w={4} tip={false} />}
      {label && <Txt t={t} at={at + dur * 0.75} x={x + 22} y={my + fs * 0.36} s={label} fs={fs} d={0.1} />}
    </g>
  );
};

// メーター：弧を描く→目盛り→黄色い点が順に光る→針が振れて黄色に
export const Gauge: React.FC<{ t: number; at: number; swing: number; cx: number; cy: number; r: number }> = ({ t, at, swing, cx, cy, r }) => {
  if (t < at) return null;
  const A0 = Math.PI, A1 = 2 * Math.PI;
  const ap = arc(cx, cy, r, A0, A1, 40);
  const pts: P[] = [[cx - r - 22, cy], ...ap, [cx + r + 22, cy]];
  const sw = outBack(lin(t, swing, swing + 0.23), 1.2);
  const ang = A0 + Math.PI * (0.16 + 0.62 * sw);
  const yel = lin(t, swing + 0.05, swing + 0.15);
  const ticks = [0.17, 0.33, 0.5, 0.67, 0.83];
  return (
    <g>
      <Pen t={t} pts={pts} at={at} dur={0.27} w={6} />
      {ticks.map((k, i) => {
        const a = A0 + Math.PI * k, ti = at + 0.1 + i * 0.04;
        if (t < ti) return null;
        const o = lin(t, ti, ti + 0.05);
        const on = lin(t, swing + i * 0.035, swing + i * 0.035 + 0.06);
        return <g key={i} opacity={o}>
          <line x1={cx + Math.cos(a) * (r - 4)} y1={cy + Math.sin(a) * (r - 4)} x2={cx + Math.cos(a) * (r - 24)} y2={cy + Math.sin(a) * (r - 24)} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          {on > 0 && <circle cx={cx + Math.cos(a) * (r + 26)} cy={cy + Math.sin(a) * (r + 26)} r={9 * on} fill={C.yel} />}
          <Tip x={cx + Math.cos(a) * (r + 6)} y={cy + Math.sin(a) * (r + 6)} o={1 - lin(t, ti + 0.05, ti + 0.25)} s={0.7} />
        </g>;
      })}
      {t >= at + 0.1 && <g opacity={lin(t, at + 0.1, at + 0.15)}>
        <line x1={cx} y1={cy} x2={cx + Math.cos(ang) * r * 0.82} y2={cy + Math.sin(ang) * r * 0.82} stroke={yel > 0.5 ? C.yel : C.ink} strokeWidth={7} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={11} fill={C.ink} />
      </g>}
    </g>
  );
};

// 紙（薄いグレー＋四隅が暗い＋ざらつき）
export const Paper: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: C.paper }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.10) 100%)" }} />
  </div>
);
export const Pic: React.FC<{ src: string; x: number; y: number; w: number }> = ({ src, x, y, w }) => <image href={staticFile(src)} x={x} y={y} width={w} height={w} />;
export { Img };
