import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { F, K } from "./components/zukaiKit";
import { FONT } from "./components/font";
import { clamp } from "./components/emphKit";
import { LINES, T, TEND, END, SA, SB, at20, NOTE, tt, ease, INOUT, OUT, rnd, Abs, lineAt } from "./retire/common";

// ════════════════════════════════════════════════════════════════════
//  お試し②「スマホ」：AさんとBさんのスマホの銀行アプリをのぞく形。
//  形：明るい部屋の中にスマホ1台 → 2台に分かれる → Aのスマホに寄る → Bのスマホに寄る → 2台を並べて比べる
//  動き：通知が上から落ちる・明細が流れる・残高が数字で動く・残高不足の警告・検索窓に打って消す・スライドで振替・写真が貼られる
//  色：明るいグレーの部屋、A＝青、B＝緑、文字は濃い紺。字幕は画面下に普通の太字
// ════════════════════════════════════════════════════════════════════
const BG = "#ECEEF3", INK = "#141A33", SUB = "#7A8199", LINE = "#E3E6EE", CA = "#2F6BFF", CB = "#12B886", RED = "#F03E3E", GOLD = "#F59F00";
const NUM = "SF Pro Display, Helvetica Neue, Arial, sans-serif";
const PW = 560, PH = 1140, SW = 524, SH = 1104;
const yen = (man: number) => `${Math.round(Math.max(0, man) * 10000).toLocaleString()}`;

const ageA = (t: number) => interpolate(t, [T("a3"), T("a4") + 0.2, T("a5") + 0.2], [65, 75, 85], clamp);
const ageB = (t: number) => interpolate(t, [T("b3") + 0.3, T("b9")], [65, 85], clamp);
const yearAtA = (y: number) => interpolate(y, [65, 75, 85], [T("a3"), T("a4") + 0.2, T("a5") + 0.2]);
const yearAtB = (y: number) => interpolate(y, [65, 85], [T("b3") + 0.3, T("b9")]);

// ── カメラ（2台のスマホの位置）────────────────────────────
type Pos = { ax: number; ay: number; as: number; bx: number; by: number; bs: number };
const ONE: Pos = { ax: 540, ay: 690, as: 1, bx: 540, by: 690, bs: 1 };
const DUO: Pos = { ax: 285, ay: 700, as: 0.72, bx: 795, by: 700, bs: 0.72 };
const FA: Pos = { ax: 540, ay: 660, as: 0.94, bx: 1560, by: 700, bs: 0.72 };
const FB: Pos = { ax: -480, ay: 700, as: 0.72, bx: 540, by: 660, bs: 0.94 };
const FIN: Pos = { ax: 330, ay: 560, as: 0.55, bx: 750, by: 560, bs: 0.55 };
const KEYS: [number, Pos][] = [[0, ONE], [T("o2"), DUO], [T("a1") - 0.35, FA], [T("b1") - 0.45, FB], [T("c1") - 0.4, DUO], [T("c5") - 0.1, FIN]];
const cam = (t: number): Pos => {
  let p = KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) {
    const [kt, q] = KEYS[i];
    const k = interpolate(t, [kt, kt + 0.75], [0, 1], { ...clamp, easing: INOUT });
    if (k <= 0) break;
    p = { ax: p.ax + (q.ax - p.ax) * k, ay: p.ay + (q.ay - p.ay) * k, as: p.as + (q.as - p.as) * k, bx: p.bx + (q.bx - p.bx) * k, by: p.by + (q.by - p.by) * k, bs: p.bs + (q.bs - p.bs) * k };
  }
  return p;
};

// ── 小物 ─────────────────────────────────────────
const sp = (f: number, at: number, damping = 13, stiffness = 170) => spring({ frame: f - F(at), fps: 30, config: { damping, stiffness } });
const Pop: React.FC<{ at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; from?: number }> = ({ at, out, children, style, from = 0.6 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.25)) return null;
  const s = sp(f, at, 11, 200);
  const o = out !== undefined ? 1 - ease(f, out, 0.25) : 1;
  return <div style={{ ...style, transform: `${style?.transform ?? ""} scale(${from + (1 - from) * s})`, opacity: Math.min(1, s * 2.5) * o }}>{children}</div>;
};
// 通知（画面の上から落ちてくる）
const Notif: React.FC<{ at: number; dur?: number; icon: string; title: string; body: string; c: string; slot?: number }> = ({ at, dur = 1.6, icon, title, body, c, slot = 0 }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || t > at + dur + 0.4) return null;
  const s = sp(f, at, 14, 190);
  const o = 1 - ease(f, at + dur, 0.35, INOUT);
  return <div style={{ position: "absolute", left: 16, top: 70 + slot * 128 - (1 - s) * 170 - (1 - o) * 60, width: SW - 32, height: 116, borderRadius: 30, background: "rgba(255,255,255,0.96)", boxShadow: "0 18px 40px rgba(20,26,51,0.22)", display: "flex", alignItems: "center", gap: 16, padding: "0 20px", boxSizing: "border-box", opacity: Math.min(1, s * 2) * o, zIndex: 20 }}>
    <div style={{ width: 66, height: 66, borderRadius: 18, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#fff", flexShrink: 0 }}>{icon}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ ...K, fontSize: 24, color: INK }}>{title}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: INK, marginTop: 2, whiteSpace: "nowrap" }}>{body}</div>
    </div>
    <div style={{ position: "absolute", right: 22, top: 14, fontFamily: FONT, fontSize: 18, color: SUB }}>今</div>
  </div>;
};
// 外に貼るふせん
const Sticker: React.FC<{ at: number; out?: number; x: number; y: number; rot?: number; bg?: string; c?: string; children: React.ReactNode; w?: number }> = ({ at, out, x, y, rot = -4, bg = "#FFF", c = INK, children, w }) => {
  const f = useCurrentFrame();
  return <Pop at={at} out={out} from={0.3} style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot + Math.sin(f / 19 + x) * 1.2}deg)`, transformOrigin: "50% 50%" }}>
    <div style={{ width: w, background: bg, color: c, borderRadius: 26, padding: "18px 28px", boxShadow: "0 16px 36px rgba(20,26,51,0.18)", ...K, textAlign: "center" }}>{children}</div>
  </Pop>;
};

// ── 銀行アプリの画面 ──────────────────────────────────
const Row: React.FC<{ icon: string; title: string; sub: string; amt: string; c: string; y: number; hl?: number }> = ({ icon, title, sub, amt, c, y, hl = 0 }) => (
  <div style={{ position: "relative", flexShrink: 0, width: SW, height: 104, display: "flex", alignItems: "center", gap: 18, padding: "0 28px", boxSizing: "border-box", borderBottom: `2px solid ${LINE}`, background: hl ? `rgba(255,236,153,${0.7 * hl})` : undefined }}>
    <div style={{ width: 60, height: 60, borderRadius: 30, background: "#F1F3F8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{icon}</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: INK }}>{title}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 20, color: SUB }}>{sub}</div>
    </div>
    <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 28, color: c }}>{amt}</div>
  </div>
);
const Header: React.FC<{ c: string; c2: string; label: string; bal: string; tone?: string; sub?: React.ReactNode; pulse?: number }> = ({ c, c2, label, bal, tone = "#fff", sub, pulse = 0 }) => (
  <div style={{ position: "absolute", left: 22, top: 120, width: SW - 44, height: 300, borderRadius: 36, background: `linear-gradient(135deg, ${c}, ${c2})`, boxShadow: `0 20px 40px ${c}55`, color: "#fff", padding: "30px 34px", boxSizing: "border-box", transform: `scale(${1 + pulse * 0.04})` }}>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, opacity: 0.85 }}>{label}</div>
    <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 70, marginTop: 18, color: tone, letterSpacing: -1, whiteSpace: "nowrap" }}>{bal}<span style={{ fontFamily: FONT, fontSize: 34, marginLeft: 6 }}>円</span></div>
    <div style={{ marginTop: 18 }}>{sub}</div>
  </div>
);
const StatusBar: React.FC<{ age: number; dark?: boolean }> = ({ age, dark }) => (
  <>
    <div style={{ position: "absolute", left: 50, top: 26, fontFamily: NUM, fontWeight: 800, fontSize: 28, color: dark ? "#fff" : INK }}>{Math.floor(age)}<span style={{ fontFamily: FONT, fontSize: 20 }}>歳</span></div>
    <div style={{ position: "absolute", left: SW / 2 - 70, top: 18, width: 140, height: 40, borderRadius: 20, background: "#000" }} />
    <div style={{ position: "absolute", right: 46, top: 32, width: 46, height: 22, borderRadius: 7, border: `3px solid ${dark ? "#fff" : INK}`, boxSizing: "border-box" }}><div style={{ margin: 2, height: 12, width: 30, background: dark ? "#fff" : INK, borderRadius: 3 }} /></div>
  </>
);

// ── スマホの外側 ───────────────────────────────────
const Phone: React.FC<{ x: number; y: number; s: number; tilt: number; phase: number; label?: string; lc: string; lo: number; children: React.ReactNode; op?: number }> = ({ x, y, s, tilt, phase, label, lc, lo, children, op = 1 }) => {
  const f = useCurrentFrame();
  const fy = Math.sin(f / 22 + phase) * 8, rz = Math.sin(f / 31 + phase) * 0.8;
  return <div style={{ position: "absolute", left: x - PW / 2, top: y - PH / 2 + fy, width: PW, height: PH, transform: `perspective(2200px) scale(${s}) rotateY(${tilt}deg) rotateZ(${rz}deg)`, opacity: op }}>
    <div style={{ position: "absolute", left: 30, top: 60, width: PW - 60, height: PH - 40, borderRadius: 90, background: "rgba(20,26,51,0.25)", filter: "blur(34px)", transform: "translateY(30px)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 82, background: "linear-gradient(145deg, #2B3045, #0E1120)", boxShadow: "inset 0 0 0 3px #4A5070" }} />
    <div style={{ position: "absolute", left: 18, top: 18, width: SW, height: SH, borderRadius: 66, overflow: "hidden", background: "#F7F8FC" }}>{children}</div>
    {label ? <div style={{ position: "absolute", left: 0, right: 0, top: -96, textAlign: "center", opacity: lo }}><span style={{ display: "inline-block", ...K, fontSize: 46, color: "#fff", background: lc, borderRadius: 40, padding: "6px 34px" }}>{label}</span></div> : null}
  </div>;
};

// ── Aさんの画面 ───────────────────────────────────
const ScreenA: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const age = t < T("a3") ? 65 : ageA(t);
  let bal = 2000;
  if (t < T("o1") + 0.6) bal = 2000 * ease(f, T("o1") + 0.2, 1.0, Easing.out(Easing.cubic));
  if (t >= T("a3")) bal = at20(SA, age);
  const low = bal < 300;
  // a9〜a10：検索画面
  if (t >= T("a9") - 0.1 && t < T("b1")) {
    const q1 = "あと何年 生きられる", q2 = "あと何年 お金が持つ？";
    const t1 = T("a9") + 0.2, bs = TEND("a9") - 0.5, t2 = T("a10") + 0.1;
    let q = "";
    if (t < bs) q = q1.slice(0, Math.floor((t - t1) * 9));
    else if (t < t2) q = q1.slice(0, Math.max(5, q1.length - Math.floor((t - bs) * 14)));
    else q = q1.slice(0, 5) + q2.slice(5, 5 + Math.floor((t - t2) * 9));
    const strike = t >= bs - 0.25 && t < bs;
    const sugg = t >= t2 + 0.8 ? ["あと何年 お金が持つ 計算", "あと何年 お金が持つ 85歳", "老後 お金 足りない"] : [];
    return <div style={{ position: "absolute", inset: 0, background: "#fff" }}>
      <StatusBar age={85} />
      <div style={{ position: "absolute", left: 28, top: 120, width: SW - 56, height: 90, borderRadius: 45, background: "#F1F3F8", display: "flex", alignItems: "center", padding: "0 30px", boxSizing: "border-box", gap: 14 }}>
        <span style={{ fontSize: 34, color: SUB }}>⌕</span>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: INK, textDecoration: strike ? "line-through" : undefined, textDecorationColor: RED, textDecorationThickness: 4 }}>{q}</span>
        <span style={{ width: 3, height: 40, background: CA, opacity: Math.floor(f / 8) % 2 ? 1 : 0 }} />
      </div>
      {sugg.map((s, i) => <Pop key={s} at={t2 + 0.8 + i * 0.15} style={{ position: "absolute", left: 40, top: 250 + i * 90 }}><div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: INK }}><span style={{ color: SUB, marginRight: 16 }}>⌕</span>{s}</div></Pop>)}
      {/* キーボード */}
      <div style={{ position: "absolute", left: 0, bottom: 0, width: SW, height: 420, background: "#D5D9E2", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, padding: 16, boxSizing: "border-box" }}>
        {"あかさたなはまやらわ、゛⌫空⏎".split("").map((ch, i) => {
          const press = Math.floor(f / 3 + i * 7) % 11 === 0 && t < T("b1") - 0.3;
          return <div key={i} style={{ background: press ? "#AEB4C2" : "#fff", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK, boxShadow: "0 2px 0 #9AA0AE" }}>{ch}</div>;
        })}
      </div>
    </div>;
  }
  // 明細（年ごと）
  const yearsDone = Math.floor(age) - 65;
  const rows: React.ReactNode[] = [];
  for (let y = Math.max(1, yearsDone - 6); y <= yearsDone; y++) {
    rows.push(<React.Fragment key={y}>
      <Row icon="✈️" title="旅行・暮らし" sub={`${65 + y}歳`} amt="−1,000,000" c={RED} y={0} />
      <Row icon="🏦" title="利息" sub={`${65 + y}歳`} amt={`+${Math.round(SA[y - 1] * 0.004 * 10000).toLocaleString()}`} c={CB} y={0} />
    </React.Fragment>);
  }
  const frac = t >= T("a3") ? (age - Math.floor(age)) : 0;
  const listShift = t < T("a3") ? 0 : interpolate(frac, [0, 0.25], [-208, 0], { ...clamp, easing: OUT });
  const rate = ease(f, T("a2"), 0.5);
  const pay = t >= T("a7") && t < T("a9") - 0.1;
  const alertS = sp(f, T("a8"), 10, 260);
  return <div style={{ position: "absolute", inset: 0 }}>
    <StatusBar age={age} />
    <Header c={low ? "#E03131" : CA} c2={low ? "#F76707" : "#7048E8"} label="普通預金　Aさん" bal={yen(bal)} pulse={t > T("a5") && t < T("a5") + 0.5 ? Math.sin((t - T("a5")) * 12) : 0}
      sub={<div style={{ display: "inline-block", background: "rgba(255,255,255,0.22)", borderRadius: 20, padding: "6px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 26, transform: `scale(${1 + rate * 0.12 * Math.max(0, Math.sin(Math.min(1, (t - T("a2")) / 0.6) * Math.PI))})`, transformOrigin: "0 50%" }}>金利 年0.4%</div>} />
    <div style={{ position: "absolute", left: 28, top: 450, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: SUB }}>入出金明細</div>
    <div style={{ position: "absolute", left: 0, top: 500, width: SW, height: SH - 500, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: listShift, width: SW, display: "flex", flexDirection: "column-reverse" }}>
        {t < T("a3") ? <>
          <Row icon="🏦" title="利息" sub="65歳" amt="+80,000" c={CB} y={0} hl={t >= T("a2") ? Math.max(0, Math.sin((t - T("a2")) * 4)) : 0} />
          <Row icon="🎉" title="退職金" sub="65歳" amt="+20,000,000" c={CB} y={0} />
        </> : rows.map((r) => r)}
      </div>
    </div>
    {/* 支払いボタン → 残高不足 */}
    {pay ? <div style={{ position: "absolute", left: 28, bottom: 40, width: SW - 56, height: 110, borderRadius: 55, background: INK, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 32, transform: `scale(${t > T("a8") - 0.15 && t < T("a8") ? 0.93 : 1})`, opacity: ease(f, T("a7"), 0.3) }}>旅行代金 1,000,000円を払う</div> : null}
    {t >= T("a8") && t < T("a9") - 0.1 ? <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(20,26,51,${0.45 * Math.min(1, alertS)})` }} />
      <div style={{ position: "absolute", left: 50, top: 380, width: SW - 100, borderRadius: 34, background: "#fff", padding: "36px 30px", boxSizing: "border-box", textAlign: "center", transform: `scale(${0.6 + 0.4 * alertS}) translateX(${t < T("a8") + 0.5 ? Math.sin(f * 2.2) * 12 * (1 - (t - T("a8")) / 0.5) : 0}px)`, opacity: Math.min(1, alertS * 2) }}>
        <div style={{ fontSize: 70 }}>⚠️</div>
        <div style={{ ...K, fontSize: 40, color: RED, marginTop: 6 }}>残高が足りません</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: SUB, marginTop: 10 }}>お支払いできませんでした</div>
      </div>
    </> : null}
    <Notif at={T("o1") + 0.25} dur={1.5} icon="¥" title="入金のお知らせ" body="退職金 +20,000,000円" c={CB} />
    <Notif at={T("a2") + 0.1} dur={2.0} icon="%" title="利息のお知らせ" body="1年分の利息 +80,000円" c={SUB} />
  </div>;
};

// ── Bさんの画面 ───────────────────────────────────
const ScreenB: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const age = t < T("b3") ? 65 : ageB(t);
  const moved = ease(f, T("b1") + 0.9, 0.8, INOUT); // 1,000万を米国債へ
  let dep = 2000 - 1000 * moved;
  if (t >= T("b3")) dep = at20(SB, age);
  const matured = ease(f, T("b11") + 0.9, 1.0, INOUT);
  const bond = 1000 * (1 - matured);
  dep += 1000 * matured;
  const recv = Math.min(1000, Math.max(0, Math.floor(age - 65 + 0.001)) * 50);
  // 85歳のロック画面
  if (t >= T("b10") - 0.1 && t < T("b11") + 0.8) {
    const s = sp(f, T("b10"), 12, 160);
    return <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #0B7285, #12B886 60%, #FAB005)" }}>
      <StatusBar age={85} dark />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", color: "#fff" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, opacity: 0.9 }}>20年後</div>
        <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 190, lineHeight: 1, transform: `scale(${0.7 + 0.3 * s})` }}>85<span style={{ fontFamily: FONT, fontSize: 70 }}>歳</span></div>
      </div>
      <Notif at={T("b11") + 0.05} dur={1.3} icon="🎉" title="米国債が満期になりました" body="1,000万円が戻ってきます" c={GOLD} slot={2.8} />
    </div>;
  }
  // 家族とのやりとり（b13〜b14）
  if (t >= T("b13") - 0.1 && t < T("b15") - 0.1) {
    const Bub: React.FC<{ at: number; me?: boolean; children: React.ReactNode; y: number }> = ({ at, me, children, y }) => <Pop at={at} from={0.4} style={{ position: "absolute", top: y, left: me ? undefined : 28, right: me ? 28 : undefined, transformOrigin: me ? "100% 50%" : "0 50%" }}>
      <div style={{ maxWidth: 380, background: me ? CB : "#fff", color: me ? "#fff" : INK, borderRadius: 34, padding: "20px 28px", fontFamily: FONT, fontWeight: 800, fontSize: 30, boxShadow: "0 6px 16px rgba(20,26,51,0.10)", lineHeight: 1.35 }}>{children}</div>
    </Pop>;
    return <div style={{ position: "absolute", inset: 0, background: "#EEF2F7" }}>
      <StatusBar age={85} />
      <div style={{ position: "absolute", left: 0, top: 76, width: SW, height: 90, borderBottom: `2px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 30, color: INK, background: "#fff" }}>家族</div>
      <Bub at={T("b13") + 0.1} me y={210}>もしものときの<br />お金、残してあるよ</Bub>
      <Bub at={T("b13") + 0.7} y={400}>💝 ありがとう<br />安心した</Bub>
      <Bub at={T("b14") + 0.1} me y={590}>🧧 お年玉 送ったよ</Bub>
      <Bub at={T("b14") + 0.6} y={720}>おじいちゃん<br />ありがとう！🎁</Bub>
    </div>;
  }
  // 明細
  const yearsDone = Math.max(0, Math.floor(age) - 65);
  const trips: Record<number, [string, string]> = {};
  const tripAt = (k: string) => Math.min(20, Math.max(1, Math.floor(ageB(T(k) + 0.2)) - 65));
  trips[tripAt("b6")] = ["♨️", "夫婦で温泉"]; trips[tripAt("b7")] = ["✈️", "友達と旅行"]; trips[tripAt("b8")] = ["👨‍👩‍👧", "家族旅行"];
  const rows: React.ReactNode[] = [];
  for (let y = Math.max(1, yearsDone - 5); y <= yearsDone; y++) {
    const tr = trips[y] ?? ["🧾", "暮らし・旅行"];
    rows.push(<React.Fragment key={y}>
      <Row icon={tr[0]} title={tr[1]} sub={`${65 + y}歳`} amt="−1,000,000" c={RED} y={0} />
      <Row icon="💵" title="米国債の利息" sub={`${65 + y}歳`} amt="+500,000" c={CB} y={0} hl={trips[y] ? 0 : 0} />
    </React.Fragment>);
  }
  const frac = t >= T("b3") ? (age - Math.floor(age)) : 0;
  const listShift = t < T("b3") ? 0 : interpolate(frac, [0, 0.25], [-208, 0], { ...clamp, easing: OUT });
  const swipe = interpolate(t, [T("b1") + 0.2, T("b1") + 0.9], [0, 1], { ...clamp, easing: INOUT });
  const showSwipe = t >= T("b1") - 0.1 && t < T("b2") + 0.1;
  const split = t >= T("b4") && t < T("b6") - 0.1;
  const total = t >= T("b9") && t < T("b10") - 0.1;
  return <div style={{ position: "absolute", inset: 0 }}>
    <StatusBar age={age} />
    <Header c={CB} c2="#1098AD" label="預金　Bさん" bal={yen(dep)}
      sub={moved > 0.5 && matured < 0.5 ? <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.22)", borderRadius: 20, padding: "6px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 24 }}>＋米国債 {yen(bond)}円</div> : <div style={{ display: "inline-block", background: "rgba(255,255,255,0.22)", borderRadius: 20, padding: "6px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 26 }}>金利 年0.4%</div>} />
    {/* 米国債カード */}
    {t >= T("b2") ? <Pop at={T("b2")} from={0.5} style={{ position: "absolute", left: 22, top: 440 }}>
      <div style={{ width: SW - 44, height: 150, borderRadius: 30, background: "#fff", border: `3px solid ${GOLD}`, boxSizing: "border-box", padding: "18px 26px", boxShadow: "0 10px 24px rgba(245,159,0,0.18)", position: "relative" }}>
        <div style={{ ...K, fontSize: 30, color: INK }}>米国債 <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: SUB }}>ドル建て</span></div>
        <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
          <span style={{ background: "#FFF3BF", color: "#B35C00", borderRadius: 14, padding: "4px 14px", ...K, fontSize: 26 }}>年5%</span>
          <span style={{ background: "#FFF3BF", color: "#B35C00", borderRadius: 14, padding: "4px 14px", ...K, fontSize: 26 }}>20年満期</span>
        </div>
        <div style={{ position: "absolute", right: 24, top: 20, textAlign: "right" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: SUB }}>受け取った利息</div>
          <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 34, color: CB }}>{recv.toLocaleString()}<span style={{ fontFamily: FONT, fontSize: 20 }}>万円</span></div>
        </div>
      </div>
    </Pop> : null}
    <div style={{ position: "absolute", left: 0, top: 610, width: SW, height: SH - 610, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: listShift, width: SW, display: "flex", flexDirection: "column-reverse" }}>
        {t < T("b3") ? <Row icon="🎉" title="退職金" sub="65歳" amt="+20,000,000" c={CB} y={0} /> : rows}
      </div>
    </div>
    {/* 1,000万を米国債へ：スライドで振替 */}
    {showSwipe ? <div style={{ position: "absolute", left: 0, bottom: 0, width: SW, height: 360, background: "#fff", borderRadius: "40px 40px 0 0", boxShadow: "0 -14px 40px rgba(20,26,51,0.15)", transform: `translateY(${(1 - sp(f, T("b1") - 0.1, 15, 180)) * 360 + ease(f, T("b2") - 0.1, 0.3) * 360}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 26, color: SUB }}>振替</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", ...K, fontSize: 40, color: INK }}>1,000万円 → 米国債</div>
      <div style={{ position: "absolute", left: 40, top: 180, width: SW - 80, height: 100, borderRadius: 50, background: "#E6FCF5", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 100, width: 100 + swipe * (SW - 180), background: CB, borderRadius: 50 }} />
        <div style={{ position: "absolute", left: 8 + swipe * (SW - 180), top: 8, width: 84, height: 84, borderRadius: 42, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, color: CB }}>›</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 28, color: swipe > 0.5 ? "#fff" : CB }}>{swipe >= 1 ? "完了 ✓" : "スライドで振替"}</div>
      </div>
    </div> : null}
    {/* 今年の支出の内訳 */}
    {split ? <div style={{ position: "absolute", left: 0, bottom: 0, width: SW, height: 430, background: "#fff", borderRadius: "40px 40px 0 0", boxShadow: "0 -14px 40px rgba(20,26,51,0.15)", transform: `translateY(${(1 - sp(f, T("b4"), 15, 180)) * 430 + ease(f, T("b6") - 0.4, 0.3) * 430}px)`, padding: "34px 34px", boxSizing: "border-box" }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: SUB }}>今年使うお金</div>
      <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 60, color: INK }}>1,000,000<span style={{ fontFamily: FONT, fontSize: 30 }}>円</span></div>
      <div style={{ display: "flex", height: 70, borderRadius: 20, overflow: "hidden", marginTop: 20 }}>
        <div style={{ width: `${50 * ease(f, T("b4") + 0.4, 0.6)}%`, background: CB }} />
        <div style={{ width: `${50 * ease(f, T("b5"), 0.6)}%`, background: CA, opacity: 0.85 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        <div style={{ opacity: ease(f, T("b4") + 0.6, 0.3) }}><div style={{ ...K, fontSize: 28, color: CB }}>利息から</div><div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 34, color: INK }}>500,000</div></div>
        <div style={{ opacity: ease(f, T("b5"), 0.3), textAlign: "right" }}><div style={{ ...K, fontSize: 28, color: CA }}>預金から</div><div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 34, color: INK }}>500,000<span style={{ fontFamily: FONT, fontSize: 22 }}>だけ</span></div></div>
      </div>
    </div> : null}
    {/* 20年の利息合計 */}
    {total ? <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(20,26,51,${0.4 * ease(f, T("b9"), 0.3)})` }} />
      <Pop at={T("b9")} style={{ position: "absolute", left: 40, top: 330 }}>
        <div style={{ width: SW - 80, borderRadius: 36, background: "#fff", padding: "40px 20px", boxSizing: "border-box", textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: SUB }}>20年で受け取った利息</div>
          <div style={{ fontFamily: NUM, fontWeight: 800, fontSize: 76, color: CB, marginTop: 8 }}>{Math.round(interpolate(t, [T("b9") + 0.2, T("b9") + 1.4], [0, 10000000], { ...clamp, easing: Easing.out(Easing.cubic) })).toLocaleString()}</div>
          <div style={{ ...K, fontSize: 32, color: INK }}>円（＝1,000万円）</div>
        </div>
      </Pop>
    </> : null}
    {/* 余裕あり */}
    {t >= T("b15") - 0.1 && t < T("c1") ? <Pop at={T("b15")} from={2.2} style={{ position: "absolute", left: 92, top: 640, transform: "rotate(-10deg)" }}>
      <div style={{ border: `8px solid ${CB}`, borderRadius: 30, padding: "14px 34px", ...K, fontSize: 64, color: CB, background: "rgba(255,255,255,0.9)" }}>余裕あり ✓</div>
    </Pop> : null}
    {/* 利息の通知が年ごとに落ちてくる */}
    {Array.from({ length: 20 }).map((_, i) => { const at = yearAtB(66 + i) - 0.05; return t >= at && t < at + 1.0 && t > T("b3") ? <Notif key={i} at={at} dur={0.65} icon="$" title="利息が入金されました" body={`米国債の利息 +500,000円（${66 + i}歳）`} c={GOLD} slot={0} /> : null; })}
  </div>;
};

// ── 字幕（画面下・普通の太字。数字は色つき）──────────────────
const HL = /(\d[\d,]*万円|\d+歳|\d+%|\d+年|約\d[\d,]*万円|半分|ほとんど|たった|底をつきます|余裕|そのまま)/g;
// 長い行は真ん中に近い「助詞のあと」で2行に分ける（数字の途中では切らない）
const BR: Record<string, string> = { "あと何年お金が持つのかが気になり始めます": "あと何年お金が持つのかが", "年5％の利息がつく20年満期の米国債に": "年5％の利息がつく", "使う100万円のうち半分は利息から": "使う100万円のうち", "米国債が満期を迎え1,000万円がそのまま戻ってきます": "米国債が満期を迎え" };
const splitTwo = (s: string): string[] => {
  if (BR[s]) return [BR[s], s.slice(BR[s].length)];
  if (s.length <= 16) return [s];
  let best = -1, bd = 99;
  for (let i = 4; i < s.length - 3; i++) {
    if (!"はをにでがのてらもや".includes(s[i - 1])) continue;
    if (/[0-9,万円%]/.test(s[i])) { /* 数字の前でもOK */ }
    const d = Math.abs(i - s.length / 2);
    if (d < bd) { bd = d; best = i; }
  }
  return best < 0 ? [s] : [s.slice(0, best), s.slice(best)];
};
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const idx = lineAt(t);
  if (idx < 0 || t > END - 0.3) return null;
  const [k, s] = LINES[idx];
  const st = T(k);
  const k2 = ease(f, st, 0.22);
  const c = k.startsWith("a") ? CA : k.startsWith("b") ? CB : INK;
  const parts = splitTwo(s).flatMap((ln, li) => [...(li ? ["\n"] : []), ...ln.split(HL)]);
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1250, textAlign: "center", opacity: k2, transform: `translateY(${(1 - k2) * 16}px)` }}>
    <span style={{ ...K, fontSize: s.length > 18 ? 52 : 58, lineHeight: 1.3, color: INK }}>{parts.map((p, i) => p === "\n" ? <br key={i} /> : HL.test(p) ? <span key={i} style={{ color: c === INK ? CA : c }}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>)}</span>
  </div>;
};

export const RETIRE_PHONE_FRAMES = F(END + 0.4);
export const RetirePhone: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const p = cam(t), p2 = cam(t + 0.05);
  const tiltA = Math.max(-28, Math.min(28, (p2.ax - p.ax) * 0.5)), tiltB = Math.max(-28, Math.min(28, (p2.bx - p.bx) * 0.5));
  const duoLabel = (t >= T("o2") + 0.3 && t < T("a1") - 0.3) || t >= T("c1") - 0.1 ? 1 : 0;
  const lo = ease(f, t >= T("c1") - 0.1 ? T("c1") : T("o2") + 0.3, 0.3) * duoLabel;
  const showB = t >= T("o2") - 0.05;
  const endK = ease(f, T("c5") - 0.1, 0.8, INOUT);
  // c3/c4：流れる矢印
  const flowA = t >= T("c3") && t < T("c5"), flowB = t >= T("c4") && t < T("c5") + 0.5;
  return <AbsoluteFill style={{ background: BG, fontFamily: FONT, overflow: "hidden" }}>
    {/* 背景：ゆっくり動く光 */}
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 300 - 600, top: 300 + Math.cos(f / 90) * 200 - 600, width: 1200, height: 1200, borderRadius: 600, background: `radial-gradient(circle, ${t >= T("b1") - 0.4 && t < T("c1") ? "#C3FAE8" : "#DBE4FF"} 0%, transparent 65%)` }} />
    <div style={{ position: "absolute", left: 540 + Math.cos(f / 80) * 320 - 500, top: 1200 + Math.sin(f / 60) * 160 - 500, width: 1000, height: 1000, borderRadius: 500, background: "radial-gradient(circle, #FFF3BF 0%, transparent 65%)", opacity: 0.8 }} />
    {/* A・Bのスマホ */}
    {showB ? <Phone x={p.bx} y={p.by} s={p.bs} tilt={tiltB} phase={2} label="Bさん" lc={CB} lo={lo} op={ease(f, T("o2") - 0.05, 0.2)}><ScreenB /></Phone> : null}
    <Phone x={p.ax} y={p.ay} s={p.as} tilt={tiltA} phase={0} label="Aさん" lc={CA} lo={lo}><ScreenA /></Phone>
    {/* はじめ：2人とも65歳・毎年100万 */}
    <Sticker at={T("o3")} out={T("a1") - 0.5} x={100} y={1118} rot={-3} bg={INK} c="#fff"><span style={{ fontSize: 40 }}>2人とも 65歳</span></Sticker>
    <Sticker at={T("o4")} out={T("a1") - 0.5} x={480} y={1118} rot={2} w={520}><span style={{ fontSize: 38 }}>毎年 <span style={{ color: RED }}>−100万円</span><span style={{ fontSize: 28, color: SUB }}>（旅行・暮らし）</span></span></Sticker>
    {/* Aのふせん */}
    <Sticker at={T("a2") + 0.5} out={T("a3")} x={720} y={420} rot={5} w={260}><span style={{ fontSize: 30, color: SUB }}>1年で</span><br /><span style={{ fontSize: 44 }}>たった<br />8万円</span></Sticker>
    <Sticker at={T("a4")} out={T("a6") - 0.1} x={80} y={300} rot={-6} w={240} bg={CA} c="#fff"><span style={{ fontSize: 34 }}>75歳</span><br /><span style={{ fontSize: 38 }}>約1,060<br />万円</span></Sticker>
    <Sticker at={T("a5")} out={T("a6") - 0.1} x={740} y={540} rot={6} w={240} bg={RED} c="#fff"><span style={{ fontSize: 34 }}>85歳</span><br /><span style={{ fontSize: 50 }}>約90<br />万円</span></Sticker>
    {t >= T("a6") - 0.1 && t < T("a7") ? <Pop at={T("a6")} style={{ position: "absolute", left: 200, top: 520 }}><div style={{ width: 680, borderRadius: 40, background: "#fff", boxShadow: "0 30px 60px rgba(20,26,51,0.25)", padding: "40px 20px", textAlign: "center" }}>
      <div style={{ ...K, fontSize: 36, color: SUB }}>20年でついた利息</div>
      <div style={{ ...K, fontSize: 40, color: INK, marginTop: 10 }}>たった <span style={{ fontFamily: NUM, fontWeight: 800, fontSize: 110, color: RED }}>{Math.round(interpolate(t, [T("a6") + 0.2, T("a6") + 1.1], [0, 90], clamp))}</span>万円</div>
      <div style={{ ...K, fontSize: 28, color: SUB }}>（約88万円）</div>
    </div></Pop> : null}
    <Sticker at={T("a7") + 0.1} out={T("a9") - 0.3} x={80} y={820} rot={-4} w={250}><span style={{ fontSize: 34 }}>まだ元気 💪</span></Sticker>
    <Sticker at={T("a8") + 0.4} out={T("a9") - 0.3} x={720} y={900} rot={5} w={260} bg={RED} c="#fff"><span style={{ fontSize: 40 }}>86歳で<br />底をつく</span></Sticker>
    {/* Bのふせん：旅の写真 */}
    {([["b6", "♨️", "夫婦で温泉", 80, 380, -8, "#FFE8CC"], ["b7", "✈️", "友達と旅行", 712, 560, 7, "#D0EBFF"], ["b8", "👨‍👩‍👧‍👦", "家族旅行", 80, 830, -5, "#D3F9D8"]] as const).map(([k, e, l, x, y, r, bg]) =>
      <Pop key={k} at={T(k)} out={T("b9") - 0.3} from={0.2} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r + Math.sin(f / 20 + x) * 1.5}deg)` }}>
        <div style={{ width: 250, background: "#fff", padding: "16px 16px 20px", boxShadow: "0 18px 40px rgba(20,26,51,0.22)", borderRadius: 8 }}>
          <div style={{ height: 200, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 110 }}>{e}</div>
          <div style={{ ...K, fontSize: 30, color: INK, textAlign: "center", marginTop: 12 }}>{l}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: CB, textAlign: "center" }}>利息で払える</div>
        </div>
      </Pop>)}
    <Sticker at={T("b11") + 0.9} out={T("b13") - 0.2} x={250} y={1070} rot={-2} w={580} bg="#FFF9DB"><span style={{ fontSize: 30 }}>※米国債はドルで受け取ります</span><br /><span style={{ fontSize: 30, color: SUB }}>円に戻すと為替で増減します</span></Sticker>
    <Sticker at={T("b12")} out={T("b13") - 0.2} x={80} y={560} rot={-6} w={240} bg={CB} c="#fff"><span style={{ fontSize: 32 }}>手元に</span><br /><span style={{ fontSize: 44 }}>約1,040<br />万円</span></Sticker>
    {/* 比べる */}
    {t >= T("c2") && t < T("c5") ? <Pop at={T("c2")} style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center" }}>
      <span style={{ display: "inline-block", background: INK, color: "#fff", borderRadius: 50, padding: "14px 50px", ...K, fontSize: 64 }}>差 <span style={{ color: "#FFD43B" }}>約960万円</span></span>
    </Pop> : null}
    {flowA ? Array.from({ length: 6 }).map((_, i) => { const d = ((t - T("c3")) * 1.2 + i / 6) % 1; return <div key={i} style={{ position: "absolute", left: 255, top: 420 + d * 560, ...K, fontSize: 64, color: RED, opacity: Math.sin(d * Math.PI) * ease(f, T("c3"), 0.3) }}>↓</div>; }) : null}
    {flowB ? Array.from({ length: 6 }).map((_, i) => { const d = ((t - T("c4")) * 1.2 + i / 6) % 1; return <div key={i} style={{ position: "absolute", left: 720 + (i % 2) * 70, top: 300 + d * 420, fontSize: 56, opacity: Math.sin(d * Math.PI) * ease(f, T("c4"), 0.3) * (1 - endK) }}>💵</div>; }) : null}
    {t >= T("c3") && t < T("c5") ? <Abs x={0} y={820} style={{ width: 1080 }}>
      <Pop at={T("c3")} style={{ position: "absolute", left: 125 }}><span style={{ ...K, fontSize: 40, color: RED, background: "#fff", borderRadius: 30, padding: "8px 24px" }}>減っていくお金</span></Pop>
      {t >= T("c4") ? <Pop at={T("c4")} style={{ position: "absolute", left: 635 }}><span style={{ ...K, fontSize: 40, color: CB, background: "#fff", borderRadius: 30, padding: "8px 24px" }}>入ってくるお金</span></Pop> : null}
    </Abs> : null}
    {/* しめ */}
    {t >= T("c5") - 0.1 ? <Abs x={0} y={960} style={{ width: 1080, textAlign: "center" }}>
      <Pop at={T("c5")}><div style={{ ...K, fontSize: 56, color: SUB }}>お金の置き場所ひとつで</div></Pop>
      {t >= T("c6") ? <Pop at={T("c6")}><div style={{ ...K, fontSize: 80, color: INK, marginTop: 14 }}>老後の暮らし方が<br /><span style={{ color: CB }}>変わります</span></div></Pop> : null}
    </Abs> : null}
    {t < T("c5") - 0.1 ? <Caption /> : null}
    {t >= T("o4") && t < T("c5") ? <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: SUB, background: "rgba(255,255,255,0.85)", borderRadius: 16, padding: "6px 20px", whiteSpace: "pre-line" }}>{NOTE}</span></div> : null}
  </AbsoluteFill>;
};
