import React from "react";
import { K, INK, RED, GRN, GOLD, SUB } from "../moshi/reelKit";
import { Pic } from "../ginko/gkParts";
import { GEN_AVAILABLE } from "../genManifest";

// ふるさと納税リールの小物（画像が届くまでの代わりの絵。届いたら fr_* の画像を優先して出す）
export const FrPic: React.FC<{ n: string; h: number; fb: React.ReactNode; style?: React.CSSProperties }> = ({ n, h, fb, style }) =>
  GEN_AVAILABLE.has(n) ? <Pic n={n} h={h} style={{ filter: "drop-shadow(0 12px 10px rgba(90,70,20,0.2))", ...style }} /> : <>{fb}</>;

const S = (w: number, h: number, vb: string, ch: React.ReactNode, st?: React.CSSProperties) =>
  <svg width={w} height={h} viewBox={vb} style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 10px 8px rgba(90,70,20,0.18))", ...st }}>{ch}</svg>;

// のし付きの返礼品の箱
export const GiftBox: React.FC<{ s?: number; open?: number }> = ({ s = 1, open = 0 }) => S(200 * s, 180 * s, "0 0 200 180", <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
  <rect x={18} y={66} width={164} height={104} rx={8} fill="#E0AE6E" />
  <rect x={18} y={66} width={164} height={22} fill="#C99555" />
  <rect x={84} y={66} width={32} height={104} fill="#fff" />
  <rect x={88} y={90} width={24} height={40} fill="#E8553B" stroke="none" />
  <g transform={`rotate(${-open * 28} 14 60)`}><rect x={10} y={42} width={180} height={30} rx={6} fill="#EBBE80" /><rect x={84} y={42} width={32} height={30} fill="#fff" /></g>
  {open > 0.3 ? <g opacity={Math.min(1, (open - 0.3) * 3)}><circle cx={60} cy={58} r={14} fill="#F08A3C" /><circle cx={140} cy={56} r={13} fill="#F9CDC3" /><rect x={92} y={38} width={20} height={28} rx={6} fill="#fff" /></g> : null}
</g>);

// 税金の封筒
export const Envelope: React.FC<{ s?: number }> = ({ s = 1 }) => S(170 * s, 116 * s, "0 0 170 116", <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
  <rect x={4} y={4} width={162} height={108} rx={10} fill="#FFF8E6" />
  <path d="M 4 8 L 85 62 L 166 8" fill="none" />
  <text x={85} y={98} textAnchor="middle" stroke="none" fill={INK} style={{ ...K, fontSize: 34 }}>税金</text>
</g>);

// 町役場（応援したい自治体）
export const TownHall: React.FC<{ s?: number }> = ({ s = 1 }) => S(220 * s, 190 * s, "0 0 220 190", <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
  <path d="M 0 150 Q 50 40 110 120 Q 160 30 220 150 Z" fill="#7CC495" />
  <rect x={40} y={78} width={140} height={96} fill="#FFF6E0" />
  <path d="M 30 82 L 110 40 L 190 82 Z" fill="#E0AE6E" />
  <rect x={95} y={120} width={30} height={54} fill="#B98A5E" />
  {[58, 140].map((x) => <rect key={x} x={x} y={96} width={24} height={24} fill="#C2DEF3" />)}
  <line x1={110} y1={40} x2={110} y2={8} /><path d="M 110 8 L 138 16 L 110 24 Z" fill={GRN} />
</g>);

// 人（あなた・会社員）：シンプルな丸の顔
export const Person: React.FC<{ s?: number; c?: string; face?: "smile" | "flat" | "sad" }> = ({ s = 1, c = "#2F4A7A", face = "smile" }) => S(140 * s, 170 * s, "0 0 140 170", <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
  <path d="M 14 168 Q 14 104 70 104 Q 126 104 126 168 Z" fill={c} />
  <circle cx={70} cy={58} r={44} fill="#FCE3C8" />
  <path d="M 28 52 Q 30 12 70 12 Q 112 12 112 52 Q 92 32 60 36 Q 40 40 28 52 Z" fill="#4A3424" />
  <circle cx={54} cy={62} r={4} fill={INK} stroke="none" /><circle cx={86} cy={62} r={4} fill={INK} stroke="none" />
  <path d={face === "smile" ? "M 56 78 Q 70 90 84 78" : face === "sad" ? "M 56 86 Q 70 76 84 86" : "M 58 82 L 82 82"} fill="none" />
</g>);

// 財布（開いて、お金が残っている）
export const Wallet: React.FC<{ s?: number }> = ({ s = 1 }) => S(300 * s, 210 * s, "0 0 300 210", <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
  <rect x={40} y={18} width={190} height={90} rx={8} fill="#9CCBE0" transform="rotate(-8 135 60)" />
  <rect x={56} y={10} width={190} height={90} rx={8} fill="#7CC495" transform="rotate(5 150 55)" />
  <circle cx={150} cy={52} r={22} fill="#fff" /><text x={150} y={64} textAnchor="middle" stroke="none" fill={INK} style={{ ...K, fontSize: 32 }}>¥</text>
  <path d="M 10 70 L 290 70 L 280 200 L 20 200 Z" fill="#B98A5E" />
  <rect x={200} y={110} width={90} height={50} rx={14} fill="#DDBB96" /><circle cx={225} cy={135} r={9} fill={GOLD} />
</g>);

// スマホの枠（中身は children）
export const Phone: React.FC<{ w: number; h: number; children?: React.ReactNode }> = ({ w, h, children }) => <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.13, background: INK, padding: w * 0.045, boxSizing: "border-box", boxShadow: "0 16px 18px rgba(90,70,20,0.22)" }}>
  <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.1, background: "#FFFDF6", overflow: "hidden" }}>{children}</div>
  <div style={{ position: "absolute", left: "50%", top: w * 0.06, width: w * 0.26, height: w * 0.05, marginLeft: -w * 0.13, borderRadius: 99, background: INK }} />
</div>;

// 申請書
export const FormPaper: React.FC<{ s?: number; title?: string }> = ({ s = 1, title = "申請書" }) => <div style={{ position: "relative", width: 230 * s, height: 290 * s, background: "#fff", border: `${6 * s}px solid ${INK}`, borderRadius: 14 * s, boxShadow: "0 12px 10px rgba(90,70,20,0.2)", boxSizing: "border-box" }}>
  <div style={{ position: "absolute", left: 0, right: 0, top: 18 * s, textAlign: "center", ...K, fontSize: 38 * s, color: INK }}>{title}</div>
  {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 26 * s, top: (90 + i * 44) * s, width: (i === 3 ? 100 : 170) * s, height: 12 * s, borderRadius: 6 * s, background: "#E4DCC6" }} />)}
  <div style={{ position: "absolute", right: 20 * s, bottom: 18 * s, width: 50 * s, height: 50 * s, borderRadius: "50%", border: `${5 * s}px solid ${RED}`, boxSizing: "border-box" }} />
</div>;

// パソコン（確定申告）
export const Laptop: React.FC<{ s?: number }> = ({ s = 1 }) => S(280 * s, 200 * s, "0 0 280 200", <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
  <rect x={40} y={10} width={200} height={140} rx={10} fill="#FFFDF6" />
  {[0, 1, 2].map((i) => <rect key={i} x={64} y={36 + i * 30} width={i === 2 ? 90 : 150} height={12} rx={6} fill="#E4DCC6" stroke="none" />)}
  <path d="M 10 160 L 270 160 L 250 190 L 30 190 Z" fill="#B9B3A3" />
</g>);

// 返礼品の小さな絵（画像が届くまで）
export const ItemIcon: React.FC<{ k: "tp" | "salmon" | "tan" | "hotate"; s?: number }> = ({ k, s = 1 }) => {
  if (k === "tp") return S(130 * s, 110 * s, "0 0 130 110", <g stroke={INK} strokeWidth={5}>{[[30, 70], [65, 70], [100, 70], [47, 34], [83, 34]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={20} fill="#fff" /><circle cx={x} cy={y} r={7} fill="#E4DCC6" /></g>)}</g>);
  if (k === "salmon") return S(130 * s, 110 * s, "0 0 130 110", <g stroke={INK} strokeWidth={5} strokeLinejoin="round"><path d="M 10 40 Q 60 10 120 36 L 112 86 Q 60 100 16 84 Z" fill="#F4976A" />{[40, 62, 84].map((x) => <path key={x} d={`M ${x} 30 Q ${x - 8} 60 ${x} 90`} fill="none" stroke="#fff" strokeWidth={5} />)}</g>);
  if (k === "tan") return S(130 * s, 110 * s, "0 0 130 110", <g stroke={INK} strokeWidth={5}>{[0, 1, 2].map((i) => <ellipse key={i} cx={40 + i * 26} cy={56 + (i % 2) * 8} rx={30} ry={38} fill={["#E9A7A0", "#DC8E86", "#E9A7A0"][i]} />)}</g>);
  return S(130 * s, 110 * s, "0 0 130 110", <g stroke={INK} strokeWidth={5}>{[[36, 60], [66, 48], [96, 62], [64, 80]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y + 8} rx={22} ry={10} fill="#E8D9BE" /><ellipse cx={x} cy={y} rx={22} ry={10} fill="#FFF8EC" /></g>)}</g>);
};

// 指（タップ）＋波紋
export const Finger: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const q = t - at; if (q < -0.35 || q > 0.6) return null;
  const inK = Math.min(1, (q + 0.35) / 0.25), press = q >= 0 && q < 0.12 ? 0.9 : 1, out = q > 0.4 ? 1 - (q - 0.4) / 0.2 : 1;
  return <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(inK, out) }}>
    {q >= 0 ? <div style={{ position: "absolute", left: -10 - q * 120, top: -10 - q * 120, width: 20 + q * 240, height: 20 + q * 240, borderRadius: "50%", border: `6px solid ${GOLD}`, opacity: 1 - q / 0.6, boxSizing: "border-box" }} /> : null}
    <svg width={90} height={120} viewBox="0 0 90 120" style={{ position: "absolute", left: -18, top: -6 + (1 - inK) * 60, transform: `scale(${press})`, transformOrigin: "18px 6px", overflow: "visible" }}>
      <path d="M 18 8 Q 18 0 26 0 Q 34 0 34 8 L 34 50 L 62 54 Q 76 58 74 72 L 68 108 L 22 108 L 6 70 Q 2 60 12 58 L 18 62 Z" fill="#FCE3C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  </div>;
};
void SUB;
