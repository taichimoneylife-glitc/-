import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { B, GenSlot } from "../MileLifePlan";
import { SfxTrack } from "../components/sfx";
import { F } from "../components/zukaiKit";
import { FONT_ROUND } from "../components/font";
// 今回はポップに：数字も見出しも丸ゴシック（M PLUS Rounded 1c・太）
const K = { fontFamily: FONT_ROUND, fontWeight: 800 as const };
const SER = { fontFamily: FONT_ROUND, fontWeight: 800 as const, letterSpacing: "-0.01em" };
import { Captions } from "../BourakuReel";
import { Ripple } from "../components/marke";
import { clamp, OUTE, INK, RED, SUB, BND } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしも バフェットが寄付したお金を1万円札で積み上げたら（自動音声・間を詰めた55.5秒 public/buffett-narration.wav）
//  設計書：assets/moshi/buffett_blueprint.md ／ 台本：assets/moshi/script_buffett.md
//  動き＝上へ上へ。お金の塔が伸び、カメラがずっと昇る。お札は図として描く（肖像・文字なし）
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const GRN = BND, GOLD = "#E9B949";
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;

// ── 高さ（m）⇔ 世界の高さ（px） ──
const ALT: [number, number][] = [[0, 0], [333, 1500], [3776, 3000], [10000, 4500], [50000, 6000], [100000, 7500], [115000, 8000]];
const w2m = (w: number) => { for (let i = 1; i < ALT.length; i++) { const [m0, w0] = ALT[i - 1], [m1, w1] = ALT[i]; if (w <= w1) return m0 + (m1 - m0) * Math.max(0, (w - w0) / (w1 - w0)); } return 115000; };
const m2w = (m: number) => { for (let i = 1; i < ALT.length; i++) { const [m0, w0] = ALT[i - 1], [m1, w1] = ALT[i]; if (m <= m1) return w0 + (w1 - w0) * (m - m0) / (m1 - m0); } return 8000; };
// 塔のてっぺん（世界px）
const TOPK: [number, number][] = [[0, 0], [9.9, 0], [10.2, 150], [13.36, 150], [15.8, m2w(333)], [17.02, m2w(3776)], [19.04, m2w(10000)], [21.0, m2w(50000)], [23.9, m2w(100000)], [24.4, 8000]];
const topW = (f: number) => {
  const t = tt(f);
  for (let i = 1; i < TOPK.length; i++) { const [t0, w0] = TOPK[i - 1], [t1, w1] = TOPK[i]; if (t <= t1) return w0 + (w1 - w0) * Easing.inOut(Easing.quad)(Math.max(0, (t - t0) / (t1 - t0))); }
  return 8000;
};
const GROUND = 1240; // 昇る前の地面の画面y
const TOPY = 640; // 昇っている間、塔のてっぺんを置く画面y
const camW = (f: number) => {
  const w = topW(f);
  const follow = Math.max(0, w - (GROUND - TOPY)); // てっぺんが TOPY に来るまでは地面固定
  return follow;
};
const sy = (w: number, f: number) => GROUND - (w - camW(f)); // 世界px → 画面y
const yenStr = (m: number) => { const oku = m * 1; if (oku < 10000) return `約${Math.round(oku).toLocaleString("ja-JP")}億円`; const cho = Math.floor(oku / 10000), r = Math.round((oku % 10000) / 1000) * 1000; return `約${cho}兆${r ? r.toLocaleString("ja-JP") + "億" : ""}円`; };
const altStr = (m: number) => m < 1000 ? `${Math.round(m)}m` : m < 10000 ? `${(m / 1000).toFixed(1)}km` : `${Math.round(m / 1000)}km`;

// ── 空の色 ──
const SKY: [number, string][] = [[0, "#D8F1FF"], [3000, "#A8DBFA"], [4500, "#79BCEE"], [6000, "#2F5BA8"], [7000, "#141E4E"], [7800, "#070B22"]];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B2 = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B2[i] - v) * k)).join(",")})`; };
const skyAt = (w: number) => { for (let i = 1; i < SKY.length; i++) { const [w0, c0] = SKY[i - 1], [w1, c1] = SKY[i]; if (w <= w1) return mix(c0, c1, (w - w0) / (w1 - w0)); } return SKY[SKY.length - 1][1]; };
const SPACE_T = 36.66; // 地球〜月の場面

const Sky: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const cw = camW(f) + 680;
  const space = t >= SPACE_T ? 1 : 0;
  const top = space ? "#05081C" : skyAt(cw + 600), bot = space ? "#0B1440" : skyAt(cw - 300);
  const starO = space ? 1 : interpolate(cw, [6600, 7600], [0, 1], clamp);
  const drift = space ? (f - F(SPACE_T)) * (t < 45.4 ? 9 : 1.5) : camW(f) * 0.15;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bot})` }}>
      {starO > 0 ? Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 157) % 1080, y = ((i * 263 + drift) % 2000) - 40, r = 2 + (i % 3);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: 99, background: "#fff", opacity: starO * (0.5 + 0.5 * Math.sin(f / 8 + i)) }} />;
      }) : null}
    </AbsoluteFill>
  );
};

// ── 1万円札の束（図。肖像・文字なし） ──
const Bundle: React.FC<{ w?: number; h?: number; glow?: boolean }> = ({ w = 300, h = 54, glow }) => (
  <div style={{ width: w, height: h, borderRadius: 8, background: glow ? "#FFE58A" : "#D9CBA0", border: `4px solid ${INK}`, boxSizing: "border-box", position: "relative", boxShadow: glow ? "0 0 24px 6px rgba(255,214,90,0.8)" : "0 4px 0 rgba(0,0,0,0.15)" }}>
    <div style={{ position: "absolute", left: 6, right: 6, top: "50%", height: 2, background: "rgba(46,44,38,0.25)" }} />
    <div style={{ position: "absolute", left: w / 2 - 22, top: -4, bottom: -4, width: 44, background: "#fff", borderLeft: `3px solid ${INK}`, borderRight: `3px solid ${INK}` }} />
  </div>
);

// ── お金の塔（3.78〜36.66） ──
const BH = 58, TX = 540;
const Tower: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 9.6 || t >= SPACE_T + 0.4) return null;
  const tw = topW(f), cw = camW(f);
  const out = interpolate(f, [F(SPACE_T), F(SPACE_T) + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const lo = Math.max(0, Math.floor((cw - 800) / BH)), hi = Math.floor(tw / BH);
  const items: React.ReactNode[] = [];
  const glowTop = t >= 29.94 && t < SPACE_T;
  for (let i = lo; i <= hi; i++) {
    const w = i * BH;
    const y = sy(w + BH, f);
    if (y < -100 || y > 1500) continue;
    const isTop = i === hi;
    const drop = isTop && t < 13.36 ? interpolate(f - F(10.0), [0, 6], [-200, 0], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
    items.push(<div key={i} style={{ position: "absolute", left: TX - 150 + (i % 2 ? 3 : -3), top: y + drop }}><Bundle glow={glowTop && w > tw - 290} /></div>);
  }
  return <div style={{ position: "absolute", inset: 0, transform: `translateY(${out * 900}px)`, opacity: 1 - out }}>{items}</div>;
};

// ── 塔のてっぺんに乗るバフェット ──
const Rider: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 10.9 || t >= SPACE_T) return null;
  const y = sy(topW(f), f);
  const land = interpolate(f - F(10.9), [0, 7, 10, 13], [-500, 0, 14, 0], clamp);
  const climbing = t >= 13.36 && t < 24.4;
  const bob = climbing ? Math.sin(f / 3) * 4 : Math.sin(f / 12) * 3;
  const space = t >= 23.9;
  const pop = space ? interpolate(f - F(23.9), [0, 3, 7], [1.15, 0.95, 1], clamp) : 1;
  return <div style={{ position: "absolute", left: TX - 150, top: y - 296 + land + bob, transform: `scale(${pop}) rotate(${Math.sin(f / 10) * 2}deg)`, transformOrigin: "50% 100%" }}><Img n={space ? "bf_rider_space" : "bf_rider_wave"} s={300} /></div>;
};

// ── 横を通り過ぎる目印（世界の高さに置く） ──
const MARKS: { w: number; label: string; sub: string; img?: string; side: 1 | -1; s: number; at: number }[] = [
  { w: m2w(333), label: "東京タワー", sub: "333m", img: "bf_tokyo_tower", side: -1, s: 300, at: 15.8 },
  { w: m2w(3776), label: "富士山", sub: "3,776m", img: "bf_mt_fuji", side: 1, s: 320, at: 17.02 },
  { w: m2w(10000), label: "旅客機", sub: "約10km", side: -1, s: 280, at: 19.04 },
  { w: m2w(50000), label: "成層圏の上", sub: "約50km", img: "bf_balloon", side: 1, s: 240, at: 21.0 },
  { w: m2w(100000), label: "宇宙の入り口", sub: "100km", side: -1, s: 0, at: 23.9 },
];
const Marks: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 13.36 || t >= SPACE_T) return null;
  return (
    <>
      {MARKS.map((m, i) => {
        const y = sy(m.w, f);
        if (y < -400 || y > 1700) return null;
        const passed = t >= m.at;
        const k = interpolate(f - F(m.at), [0, 3, 7], [1.3, 0.95, 1], clamp);
        const line = m.s === 0;
        return (
          <div key={i}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={line ? 0 : m.side < 0 ? 40 : 690} x2={line ? 1080 : m.side < 0 ? 390 : 1040} y1={y} y2={y} stroke={line ? "#9FE3FF" : "rgba(255,255,255,0.85)"} strokeWidth={line ? 6 : 4} strokeDasharray="16 12" /></svg>
            {m.img ? <div style={{ position: "absolute", left: m.side < 0 ? 40 : 1040 - m.s, top: y - m.s + 20 }}><Img n={m.img} s={m.s} /></div> : null}
            <div style={{ position: "absolute", left: line ? 0 : m.side < 0 ? 40 : 690, width: line ? 1080 : 350, top: y + 10, textAlign: line ? "center" : m.side < 0 ? "left" : "right" }}>
              <span style={{ display: "inline-block", background: passed ? GRN : "rgba(255,255,255,0.92)", color: passed ? "#fff" : INK, border: `4px solid ${INK}`, borderRadius: 14, padding: "2px 14px", ...K, fontSize: 30, transform: `scale(${passed ? k : 1})`, whiteSpace: "nowrap" }}>{passed ? "✓ " : ""}{m.label} <span style={{ ...SER }}>{m.sub}</span></span>
            </div>
          </div>
        );
      })}
    </>
  );
};
// 旅客機が横切る／雲を抜ける
const Plane: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 17.4 || t > 20.2) return null;
  const x = interpolate(f, [F(17.5), F(20.0)], [1150, -400], clamp);
  const y = sy(m2w(10000), f) - 150;
  return <div style={{ position: "absolute", left: x, top: y, transform: "scaleX(-1)" }}><Img n="mile_plane" s={300} /></div>;
};
const Clouds: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 18.6 || t > 22.2) return null;
  const base = sy(m2w(25000), f);
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -80 + i * 140, y = base + (i % 3) * 70 - 60, r = 130 + (i % 2) * 50;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 1.6, height: r, borderRadius: 999, background: "rgba(255,255,255,0.92)", boxShadow: "0 8px 0 rgba(180,200,220,0.6)" }} />;
      })}
    </>
  );
};
const Satellite: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 24.0 || t >= SPACE_T) return null;
  const x = interpolate(f, [F(24.0), F(SPACE_T)], [-60, 150], clamp);
  return <div style={{ position: "absolute", left: x, top: 560 + Math.sin(f / 14) * 10, transform: `rotate(${Math.sin(f / 20) * 8}deg)` }}><Img n="bf_satellite" s={180} /></div>;
};

// ── 上の2つのメーター（積んだ金額・高さ） ──
const Meters: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 13.0 || t >= SPACE_T) return null;
  const o = interpolate(f, [F(13.0), F(13.0) + 8], [0, 1], clamp) * (1 - interpolate(f, [F(SPACE_T) - 8, F(SPACE_T)], [0, 1], clamp));
  const m = w2m(topW(Math.floor(f / 2) * 2)) * (t < 13.36 ? 0 : 1);
  const done = t >= 24.4;
  const box = (c: string): React.CSSProperties => ({ background: "rgba(255,255,255,0.95)", border: `5px solid ${c}`, borderRadius: 20, padding: "6px 18px", boxShadow: `5px 7px 0 ${INK}`, textAlign: "center", minWidth: 380 });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 250, display: "flex", justifyContent: "space-between", opacity: o }}>
      <div style={box(GOLD)}><div style={{ ...K, fontSize: 26, color: SUB }}>積んだ金額</div><div style={{ ...SER, fontSize: done ? 52 : 48, color: INK, whiteSpace: "nowrap" }}>{done ? "約11兆5,000億円" : yenStr(m)}</div></div>
      <div style={box(done ? RED : "#4A8FD6")}><div style={{ ...K, fontSize: 26, color: SUB }}>高さ</div><div style={{ ...SER, fontSize: 60, color: done ? RED : INK, whiteSpace: "nowrap" }}>{done ? "約115km" : altStr(m)}</div></div>
    </div>
  );
};

// ── 表紙（0〜3.78）：バフェットがシュッと出て、お金がポンポン積み上がる ──
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t > 4.4) return null;
  const go = interpolate(f, [F(3.78), F(3.78) + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const l1 = "もしもバフェットが", l2 = "寄付したお金を", l3 = "1万円札で積み上げたら";
  const n = (s: string, a: number, b: number) => s.slice(0, Math.floor(interpolate(f, [F(a), F(b)], [0, s.length], clamp)));
  const swish = interpolate(f, [F(0.25), F(0.25) + 9], [900, 0], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const stackN = Math.max(0, Math.min(9, Math.floor((t - 1.0) / 0.26) + 1));
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-go * 1400}px)` }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 280, textAlign: "center", ...K, fontSize: 74, lineHeight: 1.3, color: INK, WebkitTextStroke: "0px", textShadow: "0 5px 0 #fff, 5px 0 0 #fff, -5px 0 0 #fff, 0 -5px 0 #fff" }}>
        <div>{n(l1, 0.05, 0.9)}</div><div>{n(l2, 0.9, 1.7)}</div><div style={{ color: RED }}>{n(l3, 1.8, 3.6)}</div>
      </div>
      {/* 札束がポンポン積み上がる */}
      {Array.from({ length: stackN }).map((_, i) => {
        const k = f - F(1.0 + i * 0.26);
        const d = interpolate(k, [0, 6], [-300, 0], { ...clamp, easing: Easing.in(Easing.quad) });
        const b = interpolate(k - 6, [0, 3, 6], [0, -10, 0], clamp);
        return <div key={i} style={{ position: "absolute", left: 120 + (i % 2 ? 6 : -6), top: 1210 - (i + 1) * 62 + d + b, transform: `rotate(${(i % 3 - 1) * 2}deg)` }}><Bundle w={330} h={58} /></div>;
      })}
      <div style={{ position: "absolute", left: 560 + swish, top: 760, transform: `rotate(${-swish * 0.02}deg)` }}><Img n="bf_rider_wave" s={420} /></div>
      {t >= 0.3 && t < 0.7 ? Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 980 + swish * 0.2 + i * 20, top: 860 + i * 60, width: 160 - i * 18, height: 8, borderRadius: 4, background: "rgba(46,44,38,0.35)", opacity: interpolate(f, [F(0.3), F(0.7)], [1, 0], clamp) }} />) : null}
    </div>
  );
};

// ── 地上の場面（3.78〜13.36）：金額のカード ──
const Card: React.FC<{ c?: string; children: React.ReactNode }> = ({ c = INK, children }) => (
  <div style={{ background: "#fff", border: `5px solid ${c}`, borderRadius: 22, padding: "10px 26px", boxShadow: `6px 8px 0 ${INK}`, textAlign: "center", whiteSpace: "nowrap" }}>{children}</div>
);
const rise = (f: number, at: number) => ({ transform: `translateY(${interpolate(f - F(at), [0, 8], [180, 0], { ...clamp, easing: OUTE })}px) scale(${interpolate(f - F(at), [0, 4, 8], [0.7, 1.06, 1], clamp)})`, opacity: interpolate(f - F(at), [0, 4], [0, 1], clamp) });
const Ground: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 3.5 || t > 24) return null;
  const y = sy(0, f);
  if (y > 2100) return null;
  const inP = interpolate(f, [F(3.78), F(3.78) + 14], [700, 0], { ...clamp, easing: OUTE });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y + inP, height: 900 }}>
      {[80, 200, 760, 880].map((x, i) => <div key={i} style={{ position: "absolute", left: x, bottom: 900, width: 110, height: 120 + (i % 2) * 90, background: "#BFD7E8", border: `4px solid ${INK}`, borderBottom: "none", borderRadius: "10px 10px 0 0" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 900, background: "#9CD67A", borderTop: `6px solid ${INK}` }} />
    </div>
  );
};
const Money: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 4.4 || t > 13.9) return null;
  const go = interpolate(f, [F(13.36), F(13.36) + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fs = Math.floor(f / 2) * 2;
  const cho = interpolate(fs, [F(7.9), F(9.2)], [0, 115000], { ...clamp, easing: OUTE });
  const mai = interpolate(fs, [F(11.4), F(12.9)], [0, 115000], { ...clamp, easing: OUTE });
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-go * 1300}px)` }}>
      {t >= 4.62 ? <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", ...rise(f, 4.62) }}><Card c={GOLD}><div style={{ ...K, fontSize: 32, color: SUB }}>バフェットが寄付した額</div><span style={{ ...SER, fontSize: 92, color: INK }}>720億ドル</span><span style={{ ...K, fontSize: 40 }}> 以上</span></Card></div> : null}
      {t >= 7.42 ? <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", ...rise(f, 7.42) }}><Card c={GRN}><div style={{ ...K, fontSize: 30, color: SUB }}>日本円で（1ドル＝約160円）</div><span style={{ ...SER, fontSize: 84, color: GRN }}>{t >= 9.3 ? "約11兆5,000億円" : yenStr(cho)}</span></Card></div> : null}
      {t >= 9.58 ? <div style={{ position: "absolute", left: 0, right: 0, top: 670, display: "flex", justifyContent: "center", ...rise(f, 9.58) }}><Card c={INK}><div style={{ ...K, fontSize: 30, color: SUB }}>1万円札にすると（1枚 約0.1mm）</div><span style={{ ...SER, fontSize: 78, color: INK }}>{t >= 13.0 ? "約11億5,000万" : `約${(Math.round(mai) / 10000).toFixed(1).replace(".0", "")}億`}</span><span style={{ ...K, fontSize: 38 }}>枚</span></Card></div> : null}
    </div>
  );
};

// ── 宇宙で：寄付した分だけ／2週間前／99% ──
const Space1: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 25.82 || t >= SPACE_T) return null;
  const pct = interpolate(f, [F(32.9), F(34.2)], [0, 99], { ...clamp, easing: OUTE });
  const fade = 1 - interpolate(f, [F(SPACE_T) - 8, F(SPACE_T)], [0, 1], clamp);
  const R = 92, C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1160, display: "flex", justifyContent: "center", ...rise(f, 25.82) }}><span style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 999, padding: "6px 28px", ...K, fontSize: 42, color: INK }}>これは <span style={{ color: RED }}>寄付した分だけ</span></span></div>
      {t >= 29.94 && t < 32.0 ? <div style={{ position: "absolute", left: 640, top: 760, ...rise(f, 29.94) }}><Card c={GOLD}><div style={{ ...K, fontSize: 26, color: SUB }}>亡くなる2週間前にも</div><span style={{ ...SER, fontSize: 60, color: INK }}>約55億ドル</span><div style={{ ...B, fontSize: 20, color: SUB }}>2026年11月16日（約8.8km分）</div></Card></div> : null}
      {t >= 32.06 ? <div style={{ position: "absolute", left: 640, top: 700, width: 360, ...rise(f, 32.06), display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width={230} height={230} viewBox="0 0 230 230"><circle cx={115} cy={115} r={R} fill="#fff" stroke="#E6E0D0" strokeWidth={34} /><circle cx={115} cy={115} r={R} fill="none" stroke={GOLD} strokeWidth={34} strokeDasharray={`${C * pct / 100} ${C}`} transform="rotate(-90 115 115)" /><text x={115} y={130} textAnchor="middle" style={{ ...SER, fontSize: 52 } as React.CSSProperties} fill={INK}>{Math.round(pct)}%</text></svg>
        <div style={{ marginTop: 8, background: "#fff", border: `4px solid ${INK}`, borderRadius: 14, padding: "4px 14px", ...K, fontSize: 28, color: INK, textAlign: "center", whiteSpace: "nowrap" }}>資産の<span style={{ color: RED }}>99%以上</span>を寄付<div style={{ ...B, fontSize: 20, color: SUB }}>2010年に約束</div></div>
      </div> : null}
    </div>
  );
};

// ── 地球から月まで（36.66〜46） ──
const EY = 1060, MY = 330;
const Moon: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < SPACE_T || t > 50.6) return null;
  const inP = interpolate(f, [F(SPACE_T), F(SPACE_T) + 16], [600, 0], { ...clamp, easing: OUTE });
  const band = interpolate(f, [F(41.0), F(45.34)], [0, 1], ease);
  const moonIn = interpolate(f, [F(43.8), F(44.7)], [-500, 0], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
  const reach = t >= 45.34;
  const topY = EY - 60 - (EY - 60 - MY - 120) * band;
  const fs = Math.floor(f / 2) * 2;
  const km = interpolate(fs, [F(41.0), F(45.34)], [0, 404000], ease);
  const out = interpolate(f, [F(48.0), F(48.6)], [0, 1], clamp);
  const walkY = EY - 60 - (EY - 60 - topY) * 0.6;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${inP}px)`, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", ...rise(f, 37.56), opacity: Math.min(interpolate(f - F(37.56), [0, 4], [0, 1], clamp), 1 - interpolate(f, [F(43.2), F(43.7)], [0, 1], clamp)) }}><Card c={GOLD}><div style={{ ...K, fontSize: 28, color: SUB }}>バフェットの資産</div><span style={{ ...SER, fontSize: 70, color: INK }}>約1,580億ドル</span><div style={{ ...B, fontSize: 22, color: SUB }}>＝約25兆円・1万円札 約25億枚</div></Card></div>
      {band > 0 ? <div style={{ position: "absolute", left: 540 - 16, top: topY, width: 32, height: EY - 60 - topY, background: `repeating-linear-gradient(${GOLD} 0 18px, #D9CBA0 18px 22px)`, border: `4px solid ${INK}`, borderRadius: 8, boxShadow: "0 0 30px 8px rgba(233,185,73,0.5)" }} /> : null}
      <div style={{ position: "absolute", left: 540 - 220, top: EY - 160 }}><Img n="bf_earth" s={440} /></div>
      {t >= 43.8 ? <div style={{ position: "absolute", left: 540 - 140, top: MY - 140 + moonIn }}><Img n="bf_moon" s={280} /></div> : null}
      {t >= 41.2 && t < 48.6 ? <div style={{ position: "absolute", left: 560, top: walkY - 120 + Math.abs(Math.sin(f / 4)) * -8 }}><Img n="bf_rider_walk" s={200} /></div> : null}
      {t >= 41.0 ? <div style={{ position: "absolute", left: 80, top: 640, ...rise(f, 41.0) }}><Card c={reach ? RED : INK}><div style={{ ...K, fontSize: 24, color: SUB }}>横に並べると</div><span style={{ ...SER, fontSize: reach ? 64 : 56, color: reach ? RED : INK }}>約{Math.round(km / 10000)}万km</span><div style={{ ...B, fontSize: 20, color: SUB }}>1枚の長さ 16cm</div></Card></div> : null}
      {reach ? <div style={{ position: "absolute", left: 700, top: 560, ...rise(f, 45.34) }}><Card c={GRN}><div style={{ ...K, fontSize: 24, color: SUB }}>地球から月まで</div><span style={{ ...SER, fontSize: 48, color: GRN }}>約38.4万km</span></Card></div> : null}
    </div>
  );
};

// ── 締め（46.04〜） ──
const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 46.04) return null;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", ...rise(f, 46.04) }}><span style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 999, padding: "6px 28px", ...K, fontSize: 42, color: INK }}>投資で <span style={{ color: GRN }}>世界一の富</span></span></div>
      {t >= 48.28 ? <div style={{ position: "absolute", left: 540 - 260, top: 420, ...rise(f, 48.28) }}><div style={{ transform: `translateY(${Math.sin(f / 12) * 6}px)` }}><Img n="bf_world_gift" s={520} /></div></div> : null}
      {t >= 51.18 ? <div style={{ position: "absolute", left: 110, top: 990, ...rise(f, 51.18) }}><Card c={GRN}><span style={{ ...K, fontSize: 48, color: GRN }}>増やし方</span></Card></div> : null}
      {t >= 51.92 ? <div style={{ position: "absolute", left: 600, top: 990, ...rise(f, 51.92) }}><Card c={GOLD}><span style={{ ...K, fontSize: 48, color: "#B9861C" }}>使い方</span></Card></div> : null}
    </div>
  );
};

const Foot: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 4.6) return null;
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1290, textAlign: "center", ...B, fontSize: 21, color: "#fff", textShadow: "0 0 6px rgba(0,0,0,0.6)" }}>※寄付額・資産はForbes推計。1ドル＝約160円、1万円札の厚さ約0.1mm・長さ16cmで計算したイメージ</div>;
};

// 字幕（*緑* !赤!）
const SUBS: [number, string][] = [
  [0.0, "もしもバフェットが寄付したお金を"], [1.82, "1万円札で積み上げたら"], [3.78, "寄付した額は*720億ドル*以上"], [6.44, "日本円で、約11兆5,000億円"],
  [9.58, "1万円札にすると"], [11.04, "約11億5,000万枚"], [13.36, "積み始めると、すぐに"], [14.92, "*東京タワー*を超えます"],
  [16.36, "*富士山*を超え"], [17.5, "*旅客機*が飛ぶ高さを超え"], [19.6, "雲の上の成層圏も抜けて"], [21.24, "高さ!約115km!"], [24.0, "*宇宙の入り口*に届きます"],
  [25.82, "しかも、これは寄付した分だけ"], [27.88, "亡くなる2週間前にも"], [29.48, "約55億ドルを寄付していました"], [32.06, "資産の*99%以上*を寄付すると"], [35.0, "生前に約束していました"],
  [36.66, "その資産、約1,580億ドルを"], [39.84, "1万円札で横に並べると"], [41.92, "!約40万km!"], [43.82, "地球から*月*まで届きます"],
  [46.04, "投資で世界一の富を築き"], [48.28, "その多くを、世界に返そうとした"], [50.52, "お金の*増やし方*でも、*使い方*でも"], [52.98, "世界中に影響を与えた人でした"],
];
const END = 55.5;

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  ...Array.from({ length: 9 }).map((_, i) => sf("u02s", 1.0 + i * 0.26 + 0.2, 0.13)),
  sf("u03s", 3.78, 0.17), sf("u02s", 4.62), sf("u02s", 7.42), sf("u05s", 9.3), sf("u02s", 9.58), sf("u02s", 10.1), sf("u05s", 11.0),
  sf("u03s", 13.36, 0.17), sf("u02s", 15.8), sf("u02s", 17.02), sf("u02s", 19.04), sf("u02s", 21.0), sf("u04", 24.4, 0.16),
  sf("u02s", 25.82), sf("u02s", 29.94), sf("u02s", 32.06), sf("u03s", 36.66, 0.17), sf("u02s", 37.56), sf("u02s", 41.0), sf("u04", 45.34, 0.16),
  sf("u02s", 46.04), sf("u02s", 48.28), sf("u02s", 51.18), sf("u02s", 51.92),
];

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  const punch = (a: number, v: number) => interpolate(f, [F(a), F(a) + 6, F(a) + 24], [1, v, 1], clamp);
  const s = punch(24.4, 1.05) * punch(45.34, 1.05) * punch(11.0, 1.03);
  const sway = Math.sin(f / 40) * 5, rot = t >= 13.36 && t < 24.4 ? Math.sin(f / 9) * 0.4 : Math.sin(f / 70) * 0.3;
  return <AbsoluteFill style={{ transform: `translateX(${sway}px) rotate(${rot}deg) scale(${s * (1 + 0.02 * f / F(END))})`, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>;
};
const CapBand: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: OUTE }) * (1 - interpolate(f, [F(END), F(END) + 8], [0, 1], clamp));
  return <div style={{ position: "absolute", left: 540 - 410 * w, width: 820 * w, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.85)" }} />;
};
export const BUFFETT_FRAMES = F(END + 0.6);
export const BuffettReel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Audio src={staticFile("buffett-narration.wav")} />
      <SfxTrack cues={CUES} />
      <Sky />
      <Cam>
        <Ground />
        <Clouds />
        <Marks />
        <Plane />
        <Tower />
        <Rider />
        <Satellite />
        <Moon />
        <Space1 />
        <Money />
        <Meters />
        <Cover />
        <Ending />
        <Ripple at={24.4} x={540} y={TOPY - 120} c={GOLD} />
        <Ripple at={45.34} x={540} y={MY} c={GOLD} />
      </Cam>
      <Foot />
      <CapBand />
      <Captions subs={SUBS} end={END} maxW={760} size={0.78} kcol={{ g: GRN, r: RED }} top={1352} swap />
      {f < 0 ? null : null}
    </AbsoluteFill>
  );
};
