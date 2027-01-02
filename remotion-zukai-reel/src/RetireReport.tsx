import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { F, K } from "./components/zukaiKit";
import { FONT } from "./components/font";
import { clamp } from "./components/emphKit";
import { LINES, T, TEND, END, SA, SB, at20, NOTE, tt, ease, INOUT, OUT, rnd, lineAt } from "./retire/common";

// ════════════════════════════════════════════════════════════════════
//  お試し④「レポート」：参考⑦（買う vs 借りる）の形。2人のキャラで、章ごとに「前提 → Aさん → Bさん → 20年早送り → 結果」と
//  順番に計算していくレポート型。上に小さい章札＋白い大見出し、真ん中に図（プロフィール札・メーター・レシート・ドーナツ・カレンダー・棒グラフ）、
//  下の字幕は1〜2語ずつ出て、今の言葉に黄色の帯（カラオケ）。
//  色：紺〜紫のグラデ。Aさん＝オレンジ、Bさん＝ミント。はんこ（スタンプ）で強調。
// ════════════════════════════════════════════════════════════════════
const INK = "#FFFFFF", SUB = "#A9A6D6", CARD = "rgba(255,255,255,0.07)", BORDER = "rgba(255,255,255,0.14)";
const CA = "#FF8A4C", CB = "#3DDCC4", Y = "#FFD23F", RED = "#FF5C7A", GOLD = "#F9C74F";
const NUM = "SF Pro Display, Helvetica Neue, Arial, sans-serif";

const ageA = (t: number) => interpolate(t, [T("a3"), T("a4") + 0.2, T("a5") + 0.2], [65, 75, 85], clamp);
const ageB = (t: number) => interpolate(t, [T("b3") + 0.3, T("b9") + 1.2], [65, 85], clamp);
const yearAtB = (y: number) => interpolate(y, [65, 85], [T("b3") + 0.3, T("b9") + 1.2]);
const sp = (f: number, at: number, damping = 12, stiffness = 170) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness } });

// ── 部品 ─────────────────────────────────────────
const Win: React.FC<{ at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number; pop?: boolean }> = ({ at, out, children, style, dy = 40, pop }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.35)) return null;
  const s = sp(f, at, pop ? 9 : 14, pop ? 220 : 160);
  const o = out !== undefined ? 1 - ease(f, out, 0.3, INOUT) : 1;
  return <div style={{ position: "absolute", ...style, opacity: Math.min(1, s * 1.6) * o, transform: `${style?.transform ?? ""} translateY(${(1 - s) * dy + (1 - o) * -30}px) scale(${pop ? 0.5 + 0.5 * s : 1})` }}>{children}</div>;
};
const Card: React.FC<{ w: number; h: number; c?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, c, children, style }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 30, background: CARD, border: `3px solid ${c ?? BORDER}`, boxSizing: "border-box", boxShadow: "0 20px 50px rgba(0,0,0,0.25)", ...style }}>{children}</div>
);
const Stamp: React.FC<{ at: number; out?: number; x: number; y: number; c: string; rot?: number; children: React.ReactNode; size?: number }> = ({ at, out, x, y, c, rot = -12, children, size = 46 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.3)) return null;
  const s = sp(f, at, 10, 260);
  const o = out !== undefined ? 1 - ease(f, out, 0.3) : 1;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2) * o }}>
    <div style={{ border: `7px solid ${c}`, borderRadius: 18, padding: "6px 22px", ...K, fontSize: size, color: c, whiteSpace: "nowrap", background: "rgba(20,16,50,0.55)", boxShadow: `0 0 0 3px rgba(20,16,50,0.6)` }}>{children}</div>
  </div>;
};
// キャラ（年配の2人。Aさん＝オレンジの服、Bさん＝ミントの服）
const Avatar: React.FC<{ c: string; size?: number; sad?: boolean; happy?: boolean; phase?: number }> = ({ c, size = 160, sad, happy, phase = 0 }) => {
  const f = useCurrentFrame();
  const blink = (Math.floor(f + phase * 37) % 96) < 4;
  const bob = Math.sin(f / 12 + phase) * 4;
  return <svg width={size} height={size * 1.15} viewBox="0 0 160 184" style={{ overflow: "visible", transform: `translateY(${bob}px)` }}>
    <path d="M22,184 C22,130 50,112 80,112 C110,112 138,130 138,184 Z" fill={c} />
    <path d="M62,114 L80,140 L98,114" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={6} strokeLinejoin="round" />
    <circle cx={80} cy={66} r={44} fill="#F6D2B5" />
    <path d="M36,62 C36,24 124,24 124,62 C118,44 100,36 80,38 C60,36 42,44 36,62 Z" fill="#D9D6E8" />
    <circle cx={36} cy={70} r={8} fill="#F6D2B5" /><circle cx={124} cy={70} r={8} fill="#F6D2B5" />
    {blink ? <><line x1={58} x2={70} y1={70} y2={70} stroke="#2A2340" strokeWidth={4} strokeLinecap="round" /><line x1={90} x2={102} y1={70} y2={70} stroke="#2A2340" strokeWidth={4} strokeLinecap="round" /></> : <><circle cx={64} cy={70} r={5.5} fill="#2A2340" /><circle cx={96} cy={70} r={5.5} fill="#2A2340" /></>}
    <path d={sad ? "M66,96 Q80,86 94,96" : happy ? "M62,88 Q80,108 98,88" : "M66,90 Q80,100 94,90"} fill={happy ? "#fff" : "none"} stroke="#2A2340" strokeWidth={4} strokeLinecap="round" />
    <circle cx={52} cy={84} r={7} fill="#FF9E9E" opacity={0.5} /><circle cx={108} cy={84} r={7} fill="#FF9E9E" opacity={0.5} />
  </svg>;
};
const Num: React.FC<{ v: number; c?: string; size?: number; unit?: string }> = ({ v, c = INK, size = 80, unit = "万円" }) => (
  <span style={{ fontFamily: NUM, fontWeight: 800, fontSize: size, color: c, letterSpacing: -1 }}>{Math.round(Math.max(0, v)).toLocaleString()}<span style={{ ...K, fontSize: size * 0.42, marginLeft: 4 }}>{unit}</span></span>
);

// ── 章札と見出し ─────────────────────────────────────
const HEADS: [string, string, string][] = [
  ["o1", "前提", "退職金 2,000万円"], ["o2", "前提", "置き場所が ちがう2人"], ["o3", "前提", "条件は 同じ"],
  ["a1", "1・Aさん　預金", "全部 銀行の預金"], ["a2", "1・Aさん　預金", "利息は？"], ["a3", "1・Aさん　預金", "毎年 −100万円"], ["a4", "1・Aさん　預金", "残高は？"], ["a6", "1・Aさん　預金", "20年の利息"], ["a7", "1・Aさん　預金", "86歳で"], ["a9", "1・Aさん　預金", "気になること"],
  ["b1", "2・Bさん　米国債", "半分を米国債へ"], ["b3", "2・Bさん　米国債", "毎年 利息が入る"], ["b4", "2・Bさん　米国債", "使う100万円の中身"], ["b6", "2・Bさん　米国債", "利息で 楽しむ"],
  ["b9", "20年早送り", "65歳 → 85歳"], ["b11", "85歳", "満期"], ["b13", "85歳", "残ったお金で"],
  ["c1", "結果", "85歳の手元"], ["c3", "結果", "どっちで暮らす？"],
];
const Head: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  let i = -1;
  HEADS.forEach(([k], j) => { if (t >= T(k) - 0.15) i = j; });
  if (i < 0 || t >= T("c5") - 0.2) return null;
  const [k, tag, h] = HEADS[i];
  const tagStart = HEADS.findIndex(([, tg]) => tg === tag);
  const tk = sp(f, T(HEADS[tagStart][0]) - 0.15, 14, 200);
  const hk = ease(f, T(k) - 0.15, 0.35);
  const tagC = tag.includes("Aさん") ? CA : tag.includes("Bさん") ? CB : tag === "結果" ? Y : SUB;
  return <div style={{ position: "absolute", left: 80, right: 80, top: 170, textAlign: "center" }}>
    <div style={{ display: "inline-block", transform: `scale(${0.6 + 0.4 * tk})`, opacity: tk, border: `3px solid ${tagC}`, color: tagC, borderRadius: 40, padding: "6px 26px", ...K, fontSize: 30, letterSpacing: 2 }}>{tag}</div>
    <div key={k} style={{ ...K, fontSize: 70, color: INK, marginTop: 18, opacity: hk, transform: `translateY(${(1 - hk) * 26}px)`, filter: hk < 0.95 ? `blur(${(1 - hk) * 8}px)` : undefined }}>{h}</div>
  </div>;
};

// ── 前提 ────────────────────────────────────────
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t >= T("a1")) return null;
  const out = T("a1") - 0.3;
  const Prof: React.FC<{ who: "A" | "B"; x: number; at: number }> = ({ who, x, at }) => {
    const c = who === "A" ? CA : CB;
    const rows: [number, string, React.ReactNode][] = [[T("o2"), "置き場所", <span style={{ fontFamily: NUM, fontWeight: 800, fontSize: 44, color: c }}>？</span>], [T("o3"), "年齢", <span style={{ ...K, fontSize: 40 }}>65歳</span>], [T("o4"), "使うお金", <span style={{ ...K, fontSize: 38, color: RED }}>毎年 −100万</span>]];
    return <Win at={at} out={out} style={{ left: x, top: 450 }}>
      <Card w={400} h={700} c={c}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, display: "flex", justifyContent: "center" }}><Avatar c={c} size={150} phase={who === "A" ? 0 : 2} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", ...K, fontSize: 46, color: c }}>{who}さん</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 276, textAlign: "center" }}><Num v={2000 * ease(f, at + 0.2, 1.0, Easing.out(Easing.cubic))} size={64} /></div>
        {rows.map(([rt, l, v], i) => t >= rt ? <div key={l} style={{ position: "absolute", left: 30, right: 30, top: 390 + i * 96, height: 80, borderTop: `2px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: ease(f, rt, 0.3), transform: `translateX(${(1 - ease(f, rt, 0.4)) * 40}px)` }}>
          <span style={{ ...K, fontSize: 28, color: SUB }}>{l}</span><span style={{ color: INK }}>{v}</span>
        </div> : null)}
      </Card>
    </Win>;
  };
  return <>
    <Prof who="A" x={90} at={T("o1") + 0.1} />
    <Prof who="B" x={590} at={T("o1") + 0.3} />
    <Win at={T("o1") + 0.6} out={out} pop style={{ left: 490, top: 740 }}><div style={{ width: 100, height: 100, borderRadius: 50, background: "#2B2466", border: `3px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 60, color: Y }}>{t >= T("o2") ? "≠" : "＝"}</div></Win>
  </>;
};

// ── 1・Aさん ─────────────────────────────────────
const ChapterA: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("a1") - 0.3 || t >= T("b1")) return null;
  const out = T("b1") - 0.35;
  const age = t < T("a3") ? 65 : ageA(t);
  let bal = t < T("a3") ? 2000 : at20(SA, age);
  if (t >= T("a8")) bal = 88 * (1 - ease(f, T("a8") + 0.2, 0.8, INOUT));
  const showGauge = t < T("a3") - 0.1;
  const showRcpt = t >= T("a3") - 0.1 && t < T("a7") - 0.1;
  const showBat = t >= T("a7") - 0.1 && t < T("a9") - 0.1;
  const showThink = t >= T("a9") - 0.1;
  const needle = interpolate(t, [T("a2"), T("a2") + 1.0], [0, 0.4 / 5], { ...clamp, easing: Easing.out(Easing.back(2)) }) + Math.sin(f / 5) * 0.004 * (t > T("a2") ? 1 : 0);
  // レシートの行
  const done = Math.floor(age) - 65;
  const rows = Array.from({ length: done }, (_, i) => i + 1).slice(-7);
  return <>
    {/* 上：Aさんと残高 */}
    {!showThink ? <Win at={T("a1") - 0.1} out={T("a9") - 0.3} style={{ left: 90, top: 400 }}>
      <Card w={900} h={200} c={CA}>
        <div style={{ position: "absolute", left: 20, top: 14 }}><Avatar c={CA} size={140} sad={bal < 300} /></div>
        <div style={{ position: "absolute", left: 190, top: 34, ...K, fontSize: 30, color: SUB }}>Aさん　{Math.floor(age)}歳　<span style={{ color: CA }}>預金のみ</span></div>
        <div style={{ position: "absolute", left: 190, top: 76 }}><Num v={bal} size={86} c={bal < 300 ? RED : INK} /></div>
      </Card>
    </Win> : null}
    {/* 利息メーター */}
    {showGauge ? <Win at={T("a1") + 0.4} out={T("a3") - 0.4} style={{ left: 140, top: 640 }}>
      <svg width={800} height={460} viewBox="0 0 800 460">
        <path d="M100,400 A300,300 0 0 1 700,400" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={56} strokeLinecap="round" />
        <path d="M100,400 A300,300 0 0 1 700,400" fill="none" stroke={CA} strokeWidth={56} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.004, needle)} 1`} />
        {[0, 1, 2, 3, 4, 5].map((v) => { const a = Math.PI * (1 - v / 5); return <text key={v} x={400 + Math.cos(a) * 225} y={400 - Math.sin(a) * 225 + 12} fill={SUB} fontSize={30} fontWeight={800} textAnchor="middle" fontFamily={NUM}>{v}%</text>; })}
        <line x1={400} y1={400} x2={400 + Math.cos(Math.PI * (1 - needle)) * 270} y2={400 - Math.sin(Math.PI * (1 - needle)) * 270} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <circle cx={400} cy={400} r={22} fill={INK} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center", opacity: ease(f, T("a2"), 0.4) }}>
        <div style={{ ...K, fontSize: 30, color: SUB }}>預金の金利</div>
        <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 96, color: CA }}>0.4<span style={{ fontSize: 50 }}>%</span></div>
      </div>
    </Win> : null}
    {showGauge ? <Stamp at={T("a2") + 1.0} out={T("a3") - 0.4} x={740} y={720} c={RED} rot={10}>ほとんど つかない</Stamp> : null}
    {/* レシート */}
    {showRcpt ? <Win at={T("a3") - 0.1} out={T("a7") - 0.4} style={{ left: 190, top: 650 }}>
      <div style={{ width: 700, background: "#FBFAF5", borderRadius: "10px 10px 0 0", padding: "26px 34px 20px", boxSizing: "border-box", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", color: "#2A2340", position: "relative" }}>
        <div style={{ ...K, fontSize: 30, textAlign: "center", letterSpacing: 6 }}>預金の明細</div>
        <div style={{ borderTop: "3px dashed #C9C5B8", margin: "14px 0 6px" }} />
        <div style={{ height: 7 * 50, overflow: "hidden" }}>
          {rows.map((y) => { const hl = (y === 10 && t >= T("a4")) || (y === 20 && t >= T("a5")); return <div key={y} style={{ display: "flex", justifyContent: "space-between", height: 50, alignItems: "center", fontFamily: NUM, fontWeight: 700, fontSize: 28, background: hl ? (y === 20 ? "#FFE0E6" : "#FFF3C4") : undefined, padding: "0 8px", borderRadius: 8 }}>
            <span style={{ ...K, fontSize: 26 }}>{65 + y}歳</span><span style={{ color: "#D6304F" }}>−100万</span><span style={{ color: "#2E9E6B" }}>+{(SA[y - 1] * 0.004).toFixed(1)}万</span><span>残 {Math.round(SA[y]).toLocaleString()}万</span>
          </div>; })}
        </div>
        <div style={{ borderTop: "3px dashed #C9C5B8", margin: "10px 0 10px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", ...K, fontSize: 32, opacity: t >= T("a6") ? 1 : 0.25 }}><span>利息の合計</span><span style={{ color: "#2E9E6B" }}>約{t >= T("a6") ? Math.round(interpolate(t, [T("a6") + 0.1, T("a6") + 0.9], [0, 88], clamp)) : "??"}万円</span></div>
        <svg width={700} height={24} style={{ position: "absolute", left: 0, bottom: -23 }}><path d={`M0,0 ${Array.from({ length: 29 }, (_, i) => `L${i * 25 + 12},${i % 2 ? 0 : 22}`).join(" ")} L700,0 Z`} fill="#FBFAF5" /></svg>
      </div>
    </Win> : null}
    {showRcpt ? <><Stamp at={T("a4")} out={T("a5") - 0.1} x={790} y={640} c={Y}>75歳 約1,060万</Stamp><Stamp at={T("a5")} out={T("a7") - 0.4} x={790} y={640} c={RED}>85歳 約90万</Stamp><Stamp at={T("a6") + 0.8} out={T("a7") - 0.4} x={330} y={1225} c={RED} rot={-8}>たった</Stamp></> : null}
    {/* 残高メーター（電池） */}
    {showBat ? <Win at={T("a7") - 0.1} out={T("a9") - 0.4} style={{ left: 140, top: 760 }}>
      <div style={{ width: 760, height: 220, borderRadius: 36, border: `8px solid ${INK}`, boxSizing: "border-box", padding: 16, display: "flex", gap: 8, position: "relative" }}>
        {Array.from({ length: 20 }).map((_, i) => { const lit = bal / 100 > i; const blink = bal < 300 && Math.floor(f / 6) % 2 === 0; return <div key={i} style={{ flex: 1, borderRadius: 8, background: lit ? (blink ? "#7A2236" : RED) : "rgba(255,255,255,0.08)" }} />; })}
        <div style={{ position: "absolute", right: -40, top: 60, width: 26, height: 84, borderRadius: 8, background: INK }} />
      </div>
      <div style={{ textAlign: "center", marginTop: 26, ...K, fontSize: 44, color: SUB }}>まだ元気なのに <span style={{ color: RED }}>残りわずか</span></div>
    </Win> : null}
    {showBat ? <Stamp at={T("a8") + 0.6} out={T("a9") - 0.4} x={540} y={870} c={RED} rot={-8} size={60}>86歳で 底をつく</Stamp> : null}
    {/* 考える */}
    {showThink ? <>
      <Win at={T("a9") - 0.1} out={out} style={{ left: 140, top: 820 }}><Avatar c={CA} size={260} sad /></Win>
      <Win at={T("a9") + 0.1} out={out} pop style={{ left: 380, top: 470 }}>
        <div style={{ width: 600, borderRadius: 50, background: INK, padding: "34px 30px", boxSizing: "border-box", textAlign: "center", color: "#2A2340", position: "relative" }}>
          <div style={{ position: "relative", display: "inline-block", ...K, fontSize: 44, opacity: t >= T("a10") ? 0.4 : 1 }}>あと何年 生きられる？
            <div style={{ position: "absolute", left: -6, top: "50%", height: 7, background: RED, width: `${104 * interpolate(t, [TEND("a9") - 0.5, TEND("a9") - 0.1], [0, 1], clamp)}%` }} />
          </div>
          {t >= T("a10") ? <div style={{ ...K, fontSize: 64, color: "#D6304F", marginTop: 16, opacity: ease(f, T("a10"), 0.3), transform: `scale(${0.8 + 0.2 * sp(f, T("a10"), 9, 220)})` }}>あと何年<br />お金が持つ？</div> : null}
          <div style={{ position: "absolute", left: 40, bottom: -40, width: 60, height: 60, borderRadius: 30, background: INK }} />
          <div style={{ position: "absolute", left: 10, bottom: -84, width: 30, height: 30, borderRadius: 15, background: INK }} />
        </div>
      </Win>
    </> : null}
  </>;
};

// ── 2・Bさん ─────────────────────────────────────
const ChapterB: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("b1") - 0.3 || t >= T("c1")) return null;
  const out = T("c1") - 0.35;
  const ff = t >= T("b9") - 0.1 && t < T("b11") - 0.1;
  const age = t < T("b3") ? 65 : ageB(t);
  const split = ease(f, T("b1") + 0.3, 0.8, INOUT);
  const mat = ease(f, T("b11") + 0.6, 0.9, INOUT);
  const dep = (t < T("b3") ? 2000 - 1000 * split : at20(SB, age)) + 1000 * mat;
  const bond = 1000 * split * (1 - mat);
  const recv = Math.min(1000, Math.max(0, Math.floor(age - 65 + 0.001)) * 50);
  const showBlocks = (t < T("b4") - 0.1) || (t >= T("b11") - 0.1 && t < T("b13") - 0.1);
  const showDonut = t >= T("b4") - 0.1 && t < T("b6") - 0.1;
  const showTrips = t >= T("b6") - 0.1 && t < T("b9") - 0.1;
  const showFam = t >= T("b13") - 0.1;
  return <>
    {!ff ? <Win at={T("b1") - 0.1} out={out} style={{ left: 90, top: 400 }}>
      <Card w={900} h={200} c={CB}>
        <div style={{ position: "absolute", left: 20, top: 14 }}><Avatar c={CB} size={140} happy={t >= T("b6")} phase={2} /></div>
        <div style={{ position: "absolute", left: 190, top: 34, ...K, fontSize: 30, color: SUB }}>Bさん　{Math.floor(age)}歳　<span style={{ color: CB }}>預金</span></div>
        <div style={{ position: "absolute", left: 190, top: 76 }}><Num v={dep} size={86} /></div>
        {bond > 1 ? <div style={{ position: "absolute", right: 30, top: 40, textAlign: "right" }}><div style={{ ...K, fontSize: 26, color: GOLD }}>＋米国債</div><Num v={bond} size={52} c={GOLD} /></div> : null}
      </Card>
    </Win> : null}
    {/* 預金と米国債のブロック */}
    {showBlocks ? <>
      <div style={{ position: "absolute", left: 540 - 170 - 190 * split + 190 * mat, top: 700, opacity: ease(f, T("b1"), 0.3) }}>
        <Card w={340} h={300} c={CB} style={{ background: "rgba(61,220,196,0.10)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", ...K, fontSize: 34, color: CB }}>預金</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center" }}><Num v={dep} size={64} /></div>
          {t >= T("b11") ? <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", ...K, fontSize: 30, color: SUB }}>{t >= T("b12") ? "まだ 約1,040万円" : ""}</div> : null}
        </Card>
      </div>
      {split > 0.05 && mat < 0.98 ? <div style={{ position: "absolute", left: 540 - 170 + 190 * split - 190 * mat, top: 700, opacity: Math.min(1, split * 3) * (1 - mat) }}>
        <Card w={340} h={300} c={t >= T("b2") ? GOLD : CB} style={{ background: t >= T("b2") ? "rgba(249,199,79,0.12)" : "rgba(61,220,196,0.10)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 40, textAlign: "center", ...K, fontSize: 34, color: t >= T("b2") ? GOLD : CB }}>{t >= T("b2") ? "米国債" : "預金"}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center" }}><Num v={1000} size={64} /></div>
          {t >= T("b2") ? <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", gap: 12, opacity: ease(f, T("b2") + 0.2, 0.3) }}>
            <span style={{ background: GOLD, color: "#2A2340", borderRadius: 14, padding: "4px 14px", ...K, fontSize: 28 }}>年5%</span>
            <span style={{ background: GOLD, color: "#2A2340", borderRadius: 14, padding: "4px 14px", ...K, fontSize: 28 }}>20年満期</span>
          </div> : null}
        </Card>
      </div> : null}
      {/* 利息のコインが跳ぶ */}
      {t >= T("b3") && t < T("b4") ? Array.from({ length: 20 }).map((_, i) => { const at = yearAtB(65.4 + i); const d = (t - at) / 0.6; if (d < 0 || d > 1) return null; return <div key={i} style={{ position: "absolute", left: 730 - 380 * d - 30, top: 760 - Math.sin(d * Math.PI) * 180, width: 60, height: 60, borderRadius: 30, background: GOLD, border: "4px solid #E0A82E", ...K, fontSize: 30, color: "#7A4E00", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>$</div>; }) : null}
      {t >= T("b3") && t < T("b4") ? <Win at={T("b3") + 0.2} out={T("b4") - 0.3} style={{ left: 0, right: 0, top: 1060, textAlign: "center" }}><span style={{ ...K, fontSize: 40, color: SUB }}>受け取った利息 </span><Num v={recv} size={70} c={GOLD} /></Win> : null}
      {t >= T("b11") ? <Stamp at={T("b11") + 0.2} out={T("b11") + 1.2} x={730} y={850} c={GOLD} rot={12} size={56}>満期</Stamp> : null}
      {t >= T("b11") ? <Win at={T("b11") + 1.0} out={T("b13") - 0.3} style={{ left: 120, right: 120, top: 1050, textAlign: "center" }}><span style={{ display: "inline-block", ...K, fontSize: 30, color: INK, background: "rgba(0,0,0,0.3)", border: `2px solid ${BORDER}`, borderRadius: 16, padding: "8px 20px", lineHeight: 1.35 }}>※米国債はドルで受け取ります<br />円に戻すと為替で増減します</span></Win> : null}
    </> : null}
    {/* ドーナツ */}
    {showDonut ? <Win at={T("b4") - 0.1} out={T("b6") - 0.4} style={{ left: 290, top: 660 }}>
      <svg width={500} height={500} viewBox="0 0 500 500" style={{ transform: "rotate(-90deg)" }}>
        <circle cx={250} cy={250} r={190} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={70} />
        <circle cx={250} cy={250} r={190} fill="none" stroke={GOLD} strokeWidth={70} pathLength={1} strokeDasharray={`${0.5 * ease(f, T("b4") + 0.3, 0.8, INOUT)} 1`} />
        <circle cx={250} cy={250} r={190} fill="none" stroke={CB} strokeWidth={t >= T("b5") ? 86 : 70} pathLength={1} strokeDasharray={`${0.5 * ease(f, T("b5"), 0.8, INOUT)} 1`} strokeDashoffset={-0.5} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center" }}><div style={{ ...K, fontSize: 30, color: SUB }}>毎年使う</div><Num v={100} size={78} /></div>
    </Win> : null}
    {showDonut ? <><Win at={T("b4") + 0.8} out={T("b6") - 0.4} style={{ left: 90, top: 680 }}><div style={{ ...K, fontSize: 34, color: GOLD }}>利息から</div><Num v={50} size={64} c={GOLD} /></Win>
      {t >= T("b5") ? <Win at={T("b5") + 0.4} out={T("b6") - 0.4} style={{ left: 770, top: 1040 }}><div style={{ ...K, fontSize: 34, color: CB }}>預金から</div><Num v={50} size={64} c={CB} /><div style={{ ...K, fontSize: 32, color: INK }}>だけ</div></Win> : null}</> : null}
    {/* 旅の写真 */}
    {showTrips ? ([["b6", "♨️", "夫婦で温泉", 100, -6], ["b7", "✈️", "友達と旅行", 410, 4], ["b8", "👨‍👩‍👧‍👦", "家族旅行", 720, -3]] as const).map(([k, e, l, x, r]) =>
      <Win key={k} at={T(k)} out={T("b9") - 0.4} pop style={{ left: x, top: 720, transform: `rotate(${r + Math.sin(f / 18 + x) * 1.5}deg)` }}>
        <div style={{ width: 260, background: "#FBFAF5", padding: "14px 14px 18px", borderRadius: 10, boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>
          <div style={{ height: 230, borderRadius: 6, background: "linear-gradient(160deg, #FFE3C2, #C8F1EA)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120 }}>{e}</div>
          <div style={{ ...K, fontSize: 32, color: "#2A2340", textAlign: "center", marginTop: 12 }}>{l}</div>
          <div style={{ textAlign: "center", marginTop: 6 }}><span style={{ background: GOLD, color: "#2A2340", borderRadius: 12, padding: "2px 14px", ...K, fontSize: 24 }}>利息から</span></div>
        </div>
      </Win>) : null}
    {/* 20年早送り */}
    {ff ? <>
      <Win at={T("b9") - 0.1} out={T("b11") - 0.4} style={{ left: 290, top: 470 }}>
        <div style={{ width: 500, height: 430, borderRadius: 34, background: "#FBFAF5", overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", position: "relative" }}>
          <div style={{ height: 100, background: CB, ...K, fontSize: 40, color: "#14323A", display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 4 }}>{t < T("b10") ? "▶▶ 早送り" : "そして"}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: NUM, fontWeight: 800, fontSize: 200, color: "#2A2340", lineHeight: 1, transform: `translateY(${t < T("b10") ? -((age % 1) * 30) : 0}px)` }}>{Math.floor(age)}<span style={{ ...K, fontSize: 70 }}>歳</span></div>
        </div>
      </Win>
      <Win at={T("b9") + 0.2} out={T("b11") - 0.4} style={{ left: 0, right: 0, top: 960, textAlign: "center" }}><div style={{ ...K, fontSize: 36, color: SUB }}>20年で受け取った利息</div><Num v={interpolate(t, [T("b9") + 0.2, T("b9") + 1.3], [recv * 0, 1000], { ...clamp, easing: Easing.out(Easing.cubic) })} size={110} c={GOLD} /></Win>
    </> : null}
    {/* 家族へ */}
    {showFam ? <>
      <Win at={T("b13")} out={out} pop style={{ left: 130, top: 700 }}><Card w={380} h={340} c={CB}><div style={{ textAlign: "center", fontSize: 130, marginTop: 30 }}>💝</div><div style={{ textAlign: "center", ...K, fontSize: 38, color: INK }}>妻に残せる</div></Card></Win>
      {t >= T("b14") ? <Win at={T("b14")} pop out={out} style={{ left: 570, top: 700 }}><Card w={380} h={340} c={GOLD}><div style={{ textAlign: "center", fontSize: 130, marginTop: 30 }}>🧧</div><div style={{ textAlign: "center", ...K, fontSize: 38, color: INK }}>孫にお年玉</div></Card></Win> : null}
      <Stamp at={T("b15")} out={out} x={540} y={1110} c={CB} rot={-6} size={64}>余裕あり</Stamp>
    </> : null}
  </>;
};

// ── 結果 ────────────────────────────────────────
const Result: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("c1") - 0.3) return null;
  const end = ease(f, T("c5") - 0.2, 0.6, INOUT);
  const fall = ease(f, T("c1") + 1.2, 1.0, INOUT);
  const base = 1180, PXM = 0.36;
  const hA = (2000 - (2000 - 90) * fall) * PXM, hB = (2000 - (2000 - 1040) * fall) * PXM;
  const bars: [string, number, number, string, number][] = [["A", 230, hA, CA, 2000 - 1910 * fall], ["B", 650, hB, CB, 2000 - 960 * fall]];
  return <div style={{ position: "absolute", inset: 0, opacity: 1 - end }}>
    {bars.map(([w, x, h, c, v], i) => <React.Fragment key={w}>
      <Win at={T("c1") + i * 0.15} style={{ left: x, top: base - h }}>
        <div style={{ width: 200, height: h, borderRadius: "22px 22px 0 0", background: `linear-gradient(${c}, ${c}AA)`, boxShadow: `0 0 40px ${c}55` }} />
      </Win>
      <div style={{ position: "absolute", left: x - 60, width: 320, top: base - h - 100, textAlign: "center", opacity: ease(f, T("c1") + 0.3, 0.3) }}><Num v={v} size={64} c={w === "A" ? (fall > 0.5 ? RED : INK) : INK} /></div>
      <div style={{ position: "absolute", left: x, width: 200, top: base + 16, textAlign: "center", ...K, fontSize: 40, color: c, opacity: ease(f, T("c1"), 0.3) }}>{w}さん</div>
    </React.Fragment>)}
    <div style={{ position: "absolute", left: 140, width: 800, top: base, height: 4, background: BORDER }} />
    {/* 差 */}
    {t >= T("c2") ? <>
      <div style={{ position: "absolute", left: 330, width: 420 * ease(f, T("c2"), 0.5), top: base - hB, borderTop: `4px dashed ${Y}` }} />
      <div style={{ position: "absolute", left: 535, top: base - hB, width: 4, height: (hB - hA) * ease(f, T("c2") + 0.2, 0.5), background: Y }} />
      <Win at={T("c2") + 0.3} pop style={{ left: 300, top: base - hB + 70 }}><div style={{ background: Y, color: "#2A2340", borderRadius: 24, padding: "10px 28px", ...K, fontSize: 40, whiteSpace: "nowrap" }}>差 <span style={{ fontSize: 66 }}>約960万円</span></div></Win>
    </> : null}
    {t >= T("c3") ? <Win at={T("c3")} style={{ left: 160, top: 470 }}><div style={{ ...K, fontSize: 40, color: CA, textAlign: "center", width: 340 }}>減っていく<br />お金 <span style={{ display: "inline-block", transform: `translateY(${Math.sin(f / 5) * 6}px)` }}>↓</span></div></Win> : null}
    {t >= T("c4") ? <Win at={T("c4")} style={{ left: 580, top: 470 }}><div style={{ ...K, fontSize: 40, color: CB, textAlign: "center", width: 340 }}>入ってくる<br />お金 <span style={{ display: "inline-block", transform: `translateY(${-Math.sin(f / 5) * 6}px)` }}>↑</span></div></Win> : null}
    {t >= T("c4") ? Array.from({ length: 5 }).map((_, i) => { const d = ((t - T("c4")) * 0.9 + i / 5) % 1; return <div key={i} style={{ position: "absolute", left: 690 + (i % 3) * 50, top: base - hB - 150 - d * 170, width: 44, height: 44, borderRadius: 22, background: GOLD, opacity: Math.sin(d * Math.PI), ...K, fontSize: 24, color: "#7A4E00", display: "flex", alignItems: "center", justifyContent: "center" }}>$</div>; }) : null}
  </div>;
};
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("c5") - 0.1) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
    <div style={{ display: "flex", justifyContent: "center", gap: 60, marginBottom: 40, opacity: ease(f, T("c5"), 0.5) }}><Avatar c={CA} size={170} /><Avatar c={CB} size={170} happy phase={2} /></div>
    <div style={{ ...K, fontSize: 56, color: SUB, opacity: ease(f, T("c5"), 0.4), transform: `translateY(${(1 - ease(f, T("c5"), 0.4)) * 20}px)` }}>お金の置き場所ひとつで</div>
    {t >= T("c6") ? <div style={{ ...K, fontSize: 84, color: INK, marginTop: 16, lineHeight: 1.25, opacity: ease(f, T("c6"), 0.4), transform: `scale(${0.85 + 0.15 * sp(f, T("c6"), 10, 180)})` }}>老後の暮らし方が<br /><span style={{ color: Y }}>変わります</span></div> : null}
  </div>;
};

// ── カラオケ字幕（1〜2語ずつ。今の言葉に黄色の帯）────────────────
const CH: Record<string, string> = {"o1": "もしも|退職金|2,000万円を", "o2": "2人が|別々の|場所に|置いたら", "o3": "2人とも|65歳", "o4": "旅行や|暮らしに|毎年|100万円|使います", "a1": "Aさんは|2,000万円を|全部|銀行の|預金に", "a2": "預金の|利息は|ほとんど|つきません", "a3": "旅行に|行くたびに|退職金が|減っていきます", "a4": "75歳で|約1,060万円", "a5": "85歳で|約90万円", "a6": "20年で|ついた利息は|たった|約90万円", "a7": "まだ|元気なのに|退職金は|残りわずか", "a8": "翌年には|底をつきます", "a9": "あと何年|生きられるか|ではなく", "a10": "あと何年|お金が|持つのかが|気になり始めます", "b1": "Bさんは|半分の|1,000万円を", "b2": "年5％の|利息がつく|20年満期の|米国債に", "b3": "毎年|50万円の|利息が|20年間|入ってきます", "b4": "使う|100万円の|うち半分は|利息から", "b5": "預金から|出すのは|残りの|50万円だけ", "b6": "夫婦で|温泉に", "b7": "学生時代の|友達と|旅行に", "b8": "息子夫婦と|孫を連れて|家族旅行に", "b9": "20年で|受け取った|利息は|合計|1,000万円", "b10": "そして|85歳", "b11": "米国債が|満期を迎え|1,000万円が|そのまま|戻ってきます", "b12": "手元には|まだ|約1,040万円", "b13": "もしものときは|妻に|お金を|残せる", "b14": "孫への|プレゼントや|お年玉にも", "b15": "お金を|使う|余裕が|あります", "c1": "同じ|2,000万円から|同じ|2,000万円を|使ったのに", "c2": "残ったお金の|差は|約960万円", "c3": "減っていく|お金で|暮らすか", "c4": "入ってくる|お金で|暮らすか", "c5": "お金の|置き場所|ひとつで", "c6": "老後の|暮らし方が|変わります"};
const chunk = (k: string, s: string): string[] => (CH[k] ?? s).split("|");
const Karaoke: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const idx = lineAt(t);
  if (idx < 0 || t >= T("c5") - 0.1) return null;
  const [k, s] = LINES[idx];
  const st = T(k), en = TEND(k) - 0.25;
  const cs = chunk(k, s);
  const total = cs.reduce((a, c) => a + c.length, 0);
  let acc = 0, ci = 0;
  const p = (t - st) / Math.max(0.3, en - st);
  cs.forEach((c, i) => { if (p * total >= acc) ci = i; acc += c.length; });
  const g = Math.floor(ci / 2);
  const show = cs.slice(g * 2, g * 2 + 2);
  const gStart = st + cs.slice(0, g * 2).reduce((a, c) => a + c.length, 0) / total * (en - st);
  const gk = ease(f, gStart, 0.15);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1330, textAlign: "center", transform: `translateY(${(1 - gk) * 14}px)`, opacity: Math.max(0.3, gk) }}>
    {show.map((c, i) => { const on = g * 2 + i === ci; return <span key={i} style={{ display: "inline-block", ...K, fontSize: 68, color: on ? "#1B1640" : INK, background: on ? Y : "transparent", borderRadius: 14, padding: "0 12px", margin: "0 4px", transform: on ? `scale(${1.04})` : undefined }}>{c}</span>; })}
  </div>;
};

export const RETIRE_REPORT_FRAMES = F(END + 0.4);
export const RetireReport: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const hue = Math.sin(f / 90) * 14;
  return <AbsoluteFill style={{ background: `linear-gradient(${165 + hue}deg, #14183F 0%, #23185A 55%, #3A1A63 100%)`, fontFamily: FONT, overflow: "hidden" }}>
    {/* うすい光と粒 */}
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 60) * 260 - 500, top: 760 + Math.cos(f / 70) * 160 - 500, width: 1000, height: 1000, borderRadius: 500, background: "radial-gradient(circle, rgba(120,110,255,0.22), transparent 65%)" }} />
    {Array.from({ length: 30 }).map((_, i) => { const d = ((f / (240 + i * 7)) + rnd(i)) % 1; return <div key={i} style={{ position: "absolute", left: rnd(i + 5) * 1080, top: 1900 - d * 1950, width: 5, height: 5, borderRadius: 3, background: "#fff", opacity: 0.08 + 0.2 * Math.sin(d * Math.PI) }} />; })}
    <Head />
    <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 45%", transform: `translate(${Math.sin(f / 37) * 8}px, ${Math.sin(f / 29) * 12}px) scale(${1 + Math.sin(f / 43) * 0.018})` }}>
    <Intro />
    <ChapterA />
    <ChapterB />
    <Result />
    <Outro />
    </div>
    <Karaoke />
    {t >= T("o4") && t < T("c5") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: SUB, background: "rgba(10,8,30,0.6)", border: `2px solid ${BORDER}`, borderRadius: 16, padding: "6px 20px", whiteSpace: "pre-line" }}>{NOTE}</span></div> : null}
  </AbsoluteFill>;
};
