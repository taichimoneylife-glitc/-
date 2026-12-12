import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { F, K } from "./components/zukaiKit";
import { FONT } from "./components/font";
import { clamp } from "./components/emphKit";
import { LINES, T, END, SA, SB, at20, NOTE, tt, ease, INOUT, rnd, man, Abs, lineAt } from "./retire/common";

// ════════════════════════════════════════════════════════════════════
//  お試し①「ゲーム」：お金＝HP。1年＝1ターン。Aは毎ターン−100、Bは米国債を装備して毎ターン+50回復。
//  形：上に年齢のカウンター／2人のステータス画面（HPバー20マス）／真ん中がバトルの場／下にRPGの会話ウィンドウ（字幕の代わり）
//  動き：ダメージ数字が跳ねる・画面がゆれる・宝箱・装備・満期でシールドがHPに変わる・コマンド選択
//  色：暗い紫のブラウン管（走査線）、A＝水色、B＝金、ダメージ＝赤、回復＝緑
// ════════════════════════════════════════════════════════════════════
const BG = "#120E24", PANEL = "#1D1636", WHITE = "#F4F1FF", DIM = "#6E6890", CA = "#5AD1FF", CB = "#FFC93C", DMG = "#FF4D6D", HEAL = "#3DFF9E";
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const PIX = (c: string, d = 5) => `${d}px ${d}px 0 ${c}`;

const ageA = (t: number) => interpolate(t, [T("a3"), T("a5") + 0.3], [65, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
const ageB = (t: number) => interpolate(t, [T("b3") + 0.3, T("b9")], [65, 85], { ...clamp, easing: Easing.inOut(Easing.sin) });
const yearAtA = (y: number) => interpolate(y, [65, 85], [T("a3"), T("a5") + 0.3]); // 近似（等速に近い所で使う）
const yearAtB = (y: number) => interpolate(y, [65, 85], [T("b3") + 0.3, T("b9")]);

// ドット絵の人（8×10マス）
const SPR = ["..XXXX..", ".XXXXXX.", ".XOXXOX.", ".XXXXXX.", "..XXXX..", ".YYYYYY.", "YYYYYYYY", "Y.YYYY.Y", "..Y..Y..", ".YY..YY."];
const Pixel: React.FC<{ c: string; size?: number; bounce?: number; hurt?: boolean }> = ({ c, size = 12, bounce = 0, hurt }) => (
  <div style={{ position: "relative", width: size * 8, height: size * 10, transform: `translateY(${bounce}px)`, filter: hurt ? "brightness(2) saturate(0)" : undefined }}>
    {SPR.flatMap((row, y) => [...row].map((ch, x) => ch === "." ? null : <div key={`${x}-${y}`} style={{ position: "absolute", left: x * size, top: y * size, width: size, height: size, background: ch === "O" ? BG : ch === "X" ? "#F6D7B8" : c }} />))}
  </div>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; c?: string; children?: React.ReactNode; dim?: number }> = ({ x, y, w, h, c = WHITE, children, dim = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: PANEL, border: `6px solid ${c}`, boxShadow: `${PIX("#000", 8)}, inset 0 0 0 4px ${BG}`, boxSizing: "border-box", opacity: dim, filter: dim < 0.9 ? "grayscale(0.8)" : undefined }}>{children}</div>
);
const Pop: React.FC<{ at: number; children: React.ReactNode; out?: number }> = ({ at, children, out }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < at || (out !== undefined && t > out + 0.2)) return null;
  const s = spring({ frame: f - F(at), fps: 30, config: { damping: 9, stiffness: 220 } });
  const o = out !== undefined ? 1 - ease(f, out, 0.2) : 1;
  return <div style={{ transform: `scale(${0.3 + 0.7 * s})`, opacity: Math.min(1, s * 2) * o }}>{children}</div>;
};
// HPバー（20マス＝100万ずつ）
const HPBar: React.FC<{ hp: number; c: string; shield?: number; blink?: boolean }> = ({ hp, c, shield = 0, blink }) => {
  const f = useCurrentFrame();
  const cells = 20;
  const lit = hp / 100;
  return <div style={{ display: "flex", gap: 3 }}>
    {Array.from({ length: cells }).map((_, i) => {
      const fill = Math.max(0, Math.min(1, lit - i));
      const sh = i >= Math.floor(lit) && i < Math.floor(lit) + shield / 100;
      const low = hp < 300 && blink && Math.floor(f / 6) % 2 === 0;
      return <div key={i} style={{ width: 15, height: 34, background: sh ? "transparent" : "#2A2244", border: sh ? `3px solid ${CB}` : "none", boxSizing: "border-box", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: `${fill * 100}%`, background: low ? DMG : c }} />
        {sh ? <div style={{ position: "absolute", inset: 3, background: `repeating-linear-gradient(45deg, ${CB}55 0 4px, transparent 4px 8px)` }} /> : null}
      </div>;
    })}
  </div>;
};
// 飛び出す数字（ダメージ・回復）
const Float: React.FC<{ at: number; x: number; y: number; text: string; c: string; size?: number }> = ({ at, x, y, text, c, size = 54 }) => {
  const f = useCurrentFrame();
  const d = tt(f) - at;
  if (d < 0 || d > 0.7) return null;
  const up = Easing.out(Easing.cubic)(Math.min(1, d / 0.5));
  return <div style={{ position: "absolute", left: x - 150, top: y - up * 90 + (d > 0.5 ? (d - 0.5) * 40 : 0), width: 300, textAlign: "center", fontFamily: MONO, fontWeight: 900, fontSize: size * (d < 0.08 ? 1.4 : 1), color: c, textShadow: PIX("#000", 4), opacity: d > 0.5 ? (0.7 - d) * 5 : 1 }}>{text}</div>;
};

// ステータス画面
const Status: React.FC<{ who: "A" | "B"; x: number }> = ({ who, x }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < T("o2") + 0.2) return null;
  const inS = spring({ frame: f - F(T("o2") + (who === "A" ? 0.2 : 0.4)), fps: 30, config: { damping: 12, stiffness: 120 } });
  const c = who === "A" ? CA : CB;
  const aTurn = t >= T("a1") - 0.3 && t < T("b1") - 0.3, bTurn = t >= T("b1") - 0.3 && t < T("c1") - 0.3;
  const dim = who === "A" ? (bTurn ? 0.35 : 1) : (aTurn ? 0.35 : 1);
  // HP
  let hp = 2000, shield = 0;
  if (who === "A") hp = at20(SA, ageA(t));
  else {
    if (t >= T("b2") + 1.0) { hp = at20(SB, ageB(t)); shield = 1000; }
    if (t >= T("b11") + 1.2) { const k = ease(f, T("b11") + 1.2, 0.8); hp = SB[20] + 1000 * k; shield = 1000 * (1 - k); }
  }
  const hurt = (() => { if (who === "A" && aTurn) { const y = Math.floor(ageA(t)); const yt = yearAtA(y); return y > 65 && t - yt < 0.12 && t - yt > 0; } return false; })();
  const shake = who === "A" && t > T("a8") + 0.1 && t < T("a8") + 0.6 ? Math.sin(f * 2) * 10 : 0;
  const w = 430;
  return <div style={{ position: "absolute", left: x + (1 - inS) * (who === "A" ? -500 : 500) + shake, top: 300 }}>
    <Box x={0} y={0} w={w} h={360} c={c} dim={dim}>
      <div style={{ position: "absolute", left: 18, top: 12, fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: c }}>PLAYER {who}</div>
      <div style={{ position: "absolute", right: 18, top: 12, ...K, fontSize: 26, color: WHITE }}>{who}さん</div>
      <div style={{ position: "absolute", left: 24, top: 56 }}><Pixel c={c} size={11} bounce={Math.floor(f / 7 + (who === "A" ? 0 : 3)) % 2 === 0 ? 0 : -8} hurt={hurt} /></div>
      <div style={{ position: "absolute", left: 130, top: 60, fontFamily: MONO, fontSize: 18, color: DIM }}>AGE</div>
      <div style={{ position: "absolute", left: 130, top: 80, fontFamily: MONO, fontWeight: 900, fontSize: 52, color: WHITE }}>{Math.floor(who === "A" ? ageA(t) : ageB(t))}</div>
      <div style={{ position: "absolute", left: 250, top: 60, fontFamily: MONO, fontSize: 18, color: DIM }}>ITEM</div>
      <div style={{ position: "absolute", left: 250, top: 84, width: 150, height: 60, border: `3px dashed ${DIM}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 22, color: who === "B" && t >= T("b2") + 1.0 ? CB : DIM, background: who === "B" && t >= T("b2") + 1.0 ? `${CB}22` : undefined }}>{who === "B" && t >= T("b2") + 1.0 ? "米国債" : "なし"}</div>
      <div style={{ position: "absolute", left: 18, top: 190, ...K, fontSize: 24, color: DIM }}>所持金（HP）{shield > 1 ? <span style={{ color: CB }}>＋シールド</span> : null}</div>
      <div style={{ position: "absolute", left: 18, top: 226 }}><HPBar hp={hp} c={c} shield={shield} blink={who === "A"} /></div>
      <div style={{ position: "absolute", right: 18, top: 272, fontFamily: MONO, fontWeight: 900, fontSize: 48, color: hp < 300 ? DMG : WHITE }}>{man(hp)}<span style={{ fontSize: 22 }}>万</span>{shield > 1 ? <span style={{ fontSize: 24, color: CB }}> +{man(shield)}</span> : null}</div>
    </Box>
  </div>;
};

// RPGの会話ウィンドウ（字幕の代わり）
const Dialog: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const idx = lineAt(t);
  if (idx < 0) return null;
  const [k, s] = LINES[idx];
  const st = T(k);
  const n = Math.min(s.length, Math.floor((t - st) * 9.5));
  const who = k.startsWith("a") ? "A" : k.startsWith("b") ? "B" : "";
  const done = n >= s.length;
  return <div style={{ position: "absolute", left: 90, top: 1330, width: 900, height: 200, background: "#0B0818", border: `6px solid ${WHITE}`, boxShadow: PIX("#000", 8), boxSizing: "border-box", padding: "22px 30px" }}>
    {who ? <div style={{ position: "absolute", left: 24, top: -26, background: who === "A" ? CA : CB, color: BG, ...K, fontSize: 24, padding: "2px 14px", border: `4px solid ${WHITE}` }}>{who}さん</div> : null}
    <div style={{ ...K, fontSize: s.length > 19 ? 37 : 42, whiteSpace: s.length <= 23 ? "nowrap" : "normal", color: WHITE, lineHeight: 1.35 }}>{s.slice(0, n)}</div>
    {done && Math.floor(f / 8) % 2 === 0 ? <div style={{ position: "absolute", right: 26, bottom: 14, color: WHITE, fontSize: 30 }}>▼</div> : null}
  </div>;
};

// 真ん中のバトルの場
const Arena: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const AX = 540, AY = 700;
  return <>
    {/* タイトル */}
    {t < T("o2") + 0.3 ? <Abs x={0} y={380} style={{ width: 1080, textAlign: "center", opacity: 1 - ease(f, T("o2"), 0.3) }}>
      <Pop at={0.4}><div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: DIM }}>RETIREMENT QUEST</div><div style={{ ...K, fontSize: 110, color: WHITE, textShadow: PIX(CB, 8), marginTop: 10 }}>退職金</div></Pop>
      <Pop at={0.9}><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 92, color: CB, textShadow: PIX("#000", 6), marginTop: 20 }}>{man(interpolate(t, [0.9, 2.0], [0, 2000], clamp))}<span style={{ fontSize: 40 }}>万</span></div></Pop>
      {Math.floor(f / 10) % 2 === 0 ? <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: WHITE, marginTop: 40 }}>PRESS START</div> : null}
    </Abs> : null}
    {/* ルール */}
    {t >= T("o4") && t < T("a1") - 0.2 ? <Abs x={140} y={AY + 40}><Pop at={T("o4") + 0.2} out={T("a1") - 0.4}><Box x={0} y={0} w={800} h={260} c={WHITE}>
      <div style={{ position: "absolute", left: 30, top: 20, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: DIM }}>RULE</div>
      <div style={{ position: "absolute", left: 30, top: 60, ...K, fontSize: 46, color: WHITE }}>1年＝1ターン（65→85歳）</div>
      <div style={{ position: "absolute", left: 30, top: 140, ...K, fontSize: 52, color: DMG }}>毎ターン −100万</div>
      <div style={{ position: "absolute", right: 30, top: 150, fontSize: 64 }}>⚔</div>
    </Box></Pop></Abs> : null}
    {/* ターンの帯 */}
    {[["a1", "A のターン", CA], ["b1", "B のターン", CB], ["c1", "RESULT", WHITE]].map(([k, l, c], i) => { const at = T(k) - 0.1; const d = t - at; if (d < 0 || d > 1.3) return null; const x = interpolate(d, [0, 0.25, 1.0, 1.3], [-1100, 0, 0, 1100], { ...clamp, easing: INOUT }); return <div key={i} style={{ position: "absolute", left: x, top: 900, width: 1080, height: 150, background: c, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 86, color: BG, boxShadow: PIX("#000", 10), zIndex: 5 }}>{l}</div>; })}
    {/* Aのターン */}
    {t >= T("a2") && t < T("a3") ? <Abs x={140} y={AY + 40}><Pop at={T("a2")}><Box x={0} y={0} w={800} h={220} c={CA}>
      <div style={{ position: "absolute", left: 30, top: 24, ...K, fontSize: 40, color: WHITE }}>預金の利息（回復）</div>
      <div style={{ position: "absolute", left: 30, top: 90, fontFamily: MONO, fontWeight: 900, fontSize: 70, color: DIM }}>+0.4%<span style={{ ...K, fontSize: 34, marginLeft: 20 }}>ほぼゼロ</span></div>
    </Box></Pop></Abs> : null}
    {t >= T("a3") && t < T("b1") ? Array.from({ length: 20 }).map((_, i) => <Float key={i} at={yearAtA(66 + i)} x={95 + 120} y={800} text="−100" c={DMG} />) : null}
    {t >= T("a3") && t < T("a8") + 0.05 ? <Abs x={0} y={AY + 60} style={{ width: 1080, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: DIM }}>TURN {Math.max(0, Math.floor(ageA(t)) - 65)} / 20</div>
      <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 150, color: t >= T("a7") && Math.floor(f / 6) % 2 === 0 ? DMG : CA, textShadow: PIX("#000", 8) }}>{Math.floor(ageA(t))}<span style={{ ...K, fontSize: 60 }}>歳</span></div>
      {t >= T("a6") ? <Pop at={T("a6")}><div style={{ ...K, fontSize: 40, color: HEAL }}>20年の回復（利息）合計 +90万</div></Pop> : null}
      {t >= T("a7") ? <Pop at={T("a7")}><div style={{ ...K, fontSize: 50, color: DMG, marginTop: 14 }}>⚠ HP残りわずか</div></Pop> : null}
    </Abs> : null}
    {/* 底をつく */}
    {t >= T("a8") && t < T("a9") + 0.1 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,40,80,${0.35 * (1 - ease(f, T("a8") + 0.1, 0.6))})` }} /> : null}
    {t >= T("a8") && t < T("a9") ? <Abs x={0} y={AY + 120} style={{ width: 1080, textAlign: "center" }}><Pop at={T("a8") + 0.1}><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 96, color: DMG, textShadow: PIX("#000", 8), transform: `translateX(${Math.floor(f / 2) % 2 ? 4 : -4}px)` }}>HP 0</div><div style={{ ...K, fontSize: 48, color: WHITE }}>86歳で 底をつく</div></Pop></Abs> : null}
    {/* コマンド：あと何年… */}
    {t >= T("a9") && t < T("b1") - 0.2 ? <Abs x={160} y={AY + 60}><Pop at={T("a9")}><Box x={0} y={0} w={760} h={300} c={WHITE}>
      {["あと何年 生きられる？", "あと何年 お金が持つ？"].map((l, i) => { const sel = t >= T("a10") ? 1 : 0; return <div key={i} style={{ position: "absolute", left: 80, top: 50 + i * 110, ...K, fontSize: 50, color: i === sel ? WHITE : DIM, textDecoration: i === 0 && sel === 1 ? "line-through" : undefined }}>{l}</div>; })}
      <div style={{ position: "absolute", left: 26, top: 54 + (t >= T("a10") ? 110 : 0) * ease(f, T("a10"), 0.2), color: WHITE, fontSize: 44 }}>▶</div>
    </Box></Pop></Abs> : null}
    {/* Bのターン：宝箱→米国債を装備 */}
    {t >= T("b1") + 0.9 && t < T("b3") ? <Abs x={0} y={AY + 20} style={{ width: 1080, textAlign: "center" }}>
      <Pop at={T("b1") + 0.9}><div style={{ fontSize: 120, filter: t >= T("b2") ? "drop-shadow(0 0 30px #FFC93C)" : undefined }}>{t >= T("b2") ? "📜" : "🎁"}</div></Pop>
      {t >= T("b2") ? <Pop at={T("b2") + 0.1}><Box x={140} y={10} w={800} h={250} c={CB}>
        <div style={{ position: "absolute", left: 30, top: 18, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: CB }}>ITEM GET!</div>
        <div style={{ position: "absolute", left: 30, top: 56, ...K, fontSize: 56, color: WHITE }}>米国債（20年満期）</div>
        <div style={{ position: "absolute", left: 30, top: 140, ...K, fontSize: 42, color: HEAL }}>効果：毎ターン +50万（年5%）</div>
        <div style={{ position: "absolute", left: 30, top: 196, ...K, fontSize: 28, color: DIM }}>1,000万は シールドとして20年残る</div>
      </Box></Pop> : null}
    </Abs> : null}
    {t >= T("b3") && t < T("c1") ? Array.from({ length: 20 }).map((_, i) => <React.Fragment key={i}><Float at={yearAtB(65.6 + i)} x={555 + 250} y={800} text="−100" c={DMG} size={44} /><Float at={yearAtB(66 + i)} x={555 + 420} y={800} text="+50" c={HEAL} size={52} /></React.Fragment>) : null}
    {t >= T("b3") && t < T("b9") ? <Abs x={0} y={AY + 50} style={{ width: 1080, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: DIM }}>TURN {Math.max(0, Math.floor(ageB(t)) - 65)} / 20</div>
      <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 130, color: CB, textShadow: PIX("#000", 8) }}>{Math.floor(ageB(t))}<span style={{ ...K, fontSize: 56 }}>歳</span></div>
      {t >= T("b4") && t < T("b6") ? <Pop at={T("b4")}><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 64, color: WHITE }}><span style={{ color: DMG }}>−100</span> <span style={{ color: HEAL }}>+50</span> = <span style={{ color: CB }}>−50</span><span style={{ ...K, fontSize: 30 }}> /ターン</span></div></Pop> : null}
    </Abs> : null}
    {/* イベント：旅行 */}
    {([["b6", "♨", "夫婦で温泉"], ["b7", "✈", "友達と旅行"], ["b8", "👨‍👩‍👧", "家族旅行"]] as [string, string, string][]).map(([k, ic, l], i) => t >= T(k) && t < (LINES.findIndex((x) => x[0] === k) < 99 ? T("b9") : 0) ? <Abs key={i} x={120 + i * 290} y={AY + 330}><Pop at={T(k)}><Box x={0} y={0} w={260} h={200} c={CB}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", fontFamily: MONO, fontSize: 18, letterSpacing: 3, color: CB }}>EVENT</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", fontSize: 70 }}>{ic}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 136, textAlign: "center", ...K, fontSize: 30, color: WHITE }}>{l}</div>
    </Box></Pop></Abs> : null)}
    {t >= T("b9") && t < T("b13") - 0.2 ? <Abs x={0} y={AY + 40} style={{ width: 1080, textAlign: "center" }}>
      <Pop at={T("b9")}><div style={{ ...K, fontSize: 42, color: DIM }}>20ターンの回復（利息）合計</div><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 120, color: HEAL, textShadow: PIX("#000", 8) }}>+{man(interpolate(t, [T("b9") + 0.2, T("b9") + 1.6], [0, 1000], clamp))}<span style={{ ...K, fontSize: 50 }}>万</span></div></Pop>
      {t >= T("b11") ? <Pop at={T("b11") + 0.2}><div style={{ ...K, fontSize: 56, color: CB, marginTop: 10, textShadow: PIX("#000", 5) }}>満期！ シールド1,000万 → HPへ</div><div style={{ ...K, fontSize: 28, color: DIM, marginTop: 8 }}>※米国債はドルで受け取る（円に戻すと為替で増減）</div></Pop> : null}
    </Abs> : null}
    {t >= T("b11") + 1.2 && t < T("b11") + 2.2 ? Array.from({ length: 18 }).map((_, i) => { const d = t - T("b11") - 1.2; const a = (i / 18) * Math.PI * 2; return <div key={i} style={{ position: "absolute", left: 775 + Math.cos(a) * d * 500, top: 560 + Math.sin(a) * d * 400, width: 16, height: 16, background: i % 2 ? CB : WHITE, opacity: 1 - d }} />; }) : null}
    {t >= T("b13") && t < T("c1") - 0.2 ? <Abs x={0} y={AY + 60} style={{ width: 1080, height: 240 }}>
      <Pop at={T("b13")}><Box x={200} y={0} w={300} h={240} c={CB}><div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontSize: 90 }}>💝</div><div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", ...K, fontSize: 34, color: WHITE }}>妻に残せる</div></Box></Pop>
      <Pop at={T("b14")}><div><Box x={580} y={0} w={300} h={240} c={CB}><div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontSize: 90 }}>🧧</div><div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", ...K, fontSize: 34, color: WHITE }}>孫にお年玉</div></Box></div></Pop>
    </Abs> : null}
    {t >= T("b15") && t < T("c1") - 0.2 ? <Abs x={0} y={AY + 340} style={{ width: 1080, textAlign: "center" }}><Pop at={T("b15")}><div style={{ ...K, fontSize: 70, color: HEAL, textShadow: PIX("#000", 6) }}>STATUS：余裕あり</div></Pop></Abs> : null}
    {/* RESULT */}
    {t >= T("c1") + 0.9 && t < T("c3") - 0.1 ? <Abs x={0} y={AY + 40} style={{ width: 1080, textAlign: "center" }}>
      <Pop at={T("c1") + 0.9}><div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: DIM }}>AGE 85 — RESULT</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 60, marginTop: 20 }}>
          <div><div style={{ ...K, fontSize: 36, color: CA }}>Aさん</div><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 90, color: DMG }}>90<span style={{ fontSize: 36 }}>万</span></div></div>
          <div style={{ fontFamily: MONO, fontSize: 80, color: DIM, marginTop: 40 }}>vs</div>
          <div><div style={{ ...K, fontSize: 36, color: CB }}>Bさん</div><div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 90, color: HEAL }}>1,040<span style={{ fontSize: 36 }}>万</span></div></div>
        </div></Pop>
      {t >= T("c2") ? <Pop at={T("c2") + 0.2}><div style={{ marginTop: 30, ...K, fontSize: 96, color: CB, textShadow: PIX("#000", 8) }}>差 約960万</div></Pop> : null}
    </Abs> : null}
    {t >= T("c3") - 0.1 ? <Abs x={140} y={AY - 30}><Pop at={T("c3") - 0.1}><Box x={0} y={0} w={800} h={330} c={WHITE}>
      <div style={{ position: "absolute", left: 30, top: 20, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: DIM }}>COMMAND — どっちで暮らす？</div>
      {["減っていくお金", "入ってくるお金"].map((l, i) => <div key={i} style={{ position: "absolute", left: 100, top: 90 + i * 110, ...K, fontSize: 60, color: i === 0 ? DIM : CB }}>{l}</div>)}
      <div style={{ position: "absolute", left: 34, top: 94 + 110 * ease(f, T("c4"), 0.25), color: WHITE, fontSize: 54 }}>▶</div>
    </Box></Pop>
      {t >= T("c5") ? <Pop at={T("c5")}><div style={{ marginTop: 360, width: 800, textAlign: "center", ...K, fontSize: 52, color: WHITE, lineHeight: 1.3 }}>お金の置き場所ひとつで<br /><span style={{ color: CB, fontSize: 72 }}>老後が変わる</span></div></Pop> : null}
    </Abs> : null}
  </>;
};

export const RETIRE_GAME_FRAMES = F(END + 0.4);
export const RetireGame: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const shake = t > T("a8") + 0.1 && t < T("a8") + 0.6 ? Math.sin(f * 2.3) * 14 : 0;
  return <AbsoluteFill style={{ background: BG, fontFamily: FONT, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "40px 40px", backgroundPosition: `0 ${(f * 1.5) % 40}px` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: ((f * 9) % 2400) - 500, height: 420, background: "linear-gradient(transparent, rgba(150,120,255,0.10), transparent)" }} />
    {Array.from({ length: 24 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * 1080, top: rnd(i + 9) * 1300, width: 6, height: 6, background: WHITE, opacity: Math.floor(f / (6 + (i % 5)) + i) % 4 === 0 ? 0.7 : 0.15 }} />)}
    <AbsoluteFill style={{ transform: `translate(${shake + Math.sin(f / 23) * 5}px, ${shake * 0.5 + Math.sin(f / 17) * 7}px) scale(${1 + Math.sin(f / 41) * 0.006})` }}>
      {/* 上：ステージ */}
      {t >= T("o2") ? <Abs x={110} y={170} style={{ width: 860, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: DIM, opacity: ease(f, T("o2"), 0.3) }}><span>STAGE 65 ▶ 85</span><span>HP = 所持金（万円）</span></Abs> : null}
      <Status who="A" x={95} />
      <Status who="B" x={555} />
      <Arena />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1226, textAlign: "center" }}><span style={{ display: "inline-block", ...K, fontSize: 30, lineHeight: 1.3, color: "#B9B3D9", background: "#0B0818", border: `3px solid ${DIM}`, padding: "4px 18px", whiteSpace: "pre-line" }}>{NOTE}</span></div>
    <Dialog />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(rgba(0,0,0,0.18) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55))", pointerEvents: "none" }} />
  </AbsoluteFill>;
};
