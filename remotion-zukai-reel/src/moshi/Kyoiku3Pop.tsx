import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, GOLD, Burst } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  教育資金3人「かわもと型・ド派手版」試作（冒頭17秒） 12/25
//  型：たいちさんのイラストが主役で下に立ち、場面ごとにポーズが変わる。
//      背景は1〜2秒ごとに色・柄が変わり、背景そのものも動く。真ん中に大きな絵1つ＋太いフチ字幕（大事な語だけ黄色）
//  参考：assets/research/ref_kawamoto_otoshidama.md ／ 声：public/kyoiku3-narration.wav の 0〜16.95秒
// ════════════════════════════════════════════════════════════════════
export const K3POP_END = 17.25;
export const K3POP_FRAMES = Math.round(K3POP_END * 30);

const YEL = "#FFD43B", PNK = "#FF5C8A", BLU = "#3D8BFF", GRN = "#2FBF71", ORG = "#FF8A2B", PUR = "#7B5CF0", TEAL = "#1FB5A8", SKY = "#5BC0FF";

const ease = (x: number) => Easing.out(Easing.cubic)(Math.max(0, Math.min(1, x)));
const sp = (t: number, at: number, d = 9, s = 180) => spring({ frame: Math.round((t - at) * 30), fps: 30, config: { damping: d, stiffness: s, mass: 0.8 } });

const Pic: React.FC<{ n: string; h: number; w?: number; style?: React.CSSProperties }> = ({ n, h, w, style }) => GEN_AVAILABLE.has(n)
  ? <Img src={staticFile(`gen/${n}.png`)} style={{ height: h, width: w ?? "auto", objectFit: "contain", display: "block", ...style }} />
  : <div style={{ height: h, width: w ?? h, border: "4px dashed #fff", borderRadius: 20 }} />;

// ── 動く背景 ──
type BgK = "sun" | "dots" | "stripe" | "check" | "rings";
const Bg: React.FC<{ k: BgK; c: string; c2: string; lt: number }> = ({ k, c, c2, lt }) => {
  if (k === "sun") {
    const n = 18, rot = lt * 22;
    const g = Array.from({ length: n }).map((_, i) => `${i % 2 ? c2 : c} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",");
    return <div style={{ position: "absolute", left: -900, top: -500, width: 2880, height: 2880, background: `conic-gradient(from ${rot}deg at 50% 50%, ${g})` }} />;
  }
  if (k === "dots") {
    const o = (lt * 60) % 80;
    return <div style={{ position: "absolute", inset: 0, background: c, backgroundImage: `radial-gradient(${c2} 9px, transparent 10px)`, backgroundSize: "80px 80px", backgroundPosition: `${o}px ${o}px` }} />;
  }
  if (k === "stripe") {
    const o = (lt * 90) % 113;
    return <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(45deg, ${c} 0 40px, ${c2} 40px 80px)`, backgroundSize: "113px 113px", backgroundPosition: `${o}px 0` }} />;
  }
  if (k === "check") {
    const o = (lt * 70) % 120;
    return <div style={{ position: "absolute", inset: 0, backgroundColor: c, backgroundImage: `linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%), linear-gradient(45deg, ${c2} 25%, transparent 25%, transparent 75%, ${c2} 75%)`, backgroundSize: "120px 120px", backgroundPosition: `${o}px ${o}px, ${o + 60}px ${o + 60}px` }} />;
  }
  // rings：中心から輪が広がり続ける
  return <div style={{ position: "absolute", inset: 0, background: c, overflow: "hidden" }}>
    {Array.from({ length: 7 }).map((_, i) => { const r = ((lt * 260 + i * 220) % 1540); return <div key={i} style={{ position: "absolute", left: 540 - r, top: 700 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `60px solid ${c2}`, opacity: 0.55 }} />; })}
  </div>;
};

// ── 太いフチの字幕（*黄色*）。かたまりごとにポンと足されていく ──
const Cap: React.FC<{ t: number; chunks: [string, number][]; top?: number; fs?: number }> = ({ t, chunks, top = 815, fs = 80 }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", lineHeight: 1.22 }}>
    {chunks.map(([s, at], i) => {
      if (t < at) return null;
      const p = sp(t, at, 8, 260);
      const parts = s.split("*");
      return <span key={i} style={{ display: "inline-block", transform: `scale(${0.4 + 0.6 * p}) translateY(${(1 - p) * 30}px)`, transformOrigin: "50% 80%" }}>
        {parts.map((x, j) => <span key={j} style={{ ...K, fontSize: j % 2 ? fs * 1.12 : fs, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `${Math.round(fs * 0.2)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.09}px 0 ${INK}` }}>{x}</span>)}
      </span>;
    })}
  </div>
);

// ドンと落ちてくる（大きく→ちょうど）／ポンと出る（小さく→ちょうど）
const Slam: React.FC<{ t: number; at: number; x: number; y: number; children: React.ReactNode; rot?: number; from?: number }> = ({ t, at, x, y, children, rot = 0, from = 2.6 }) => {
  if (t < at) return null;
  const p = sp(t, at, 10, 260);
  const s = p < 1 ? from + (1 - from) * p : 1 - (p - 1) * 0.6; // 行き過ぎても小さくなりすぎない
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot * p}deg)`, opacity: Math.min(1, (t - at) / 0.06) }}>{children}</div>;
};
const PopIn: React.FC<{ t: number; at: number; x: number; y: number; children: React.ReactNode; rot?: number; bob?: number }> = ({ t, at, x, y, children, rot = 0, bob = 0 }) => {
  if (t < at) return null;
  const p = sp(t, at, 7, 200);
  const b = bob ? Math.sin((t - at) * 5) * bob : 0;
  return <div style={{ position: "absolute", left: x, top: y + b, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot * (1 - p) * 4 + rot * 0.25}deg)` }}>{children}</div>;
};
const Chip: React.FC<{ c: string; fs?: number; children: React.ReactNode }> = ({ c, fs = 44, children }) => (
  <div style={{ ...K, fontSize: fs, color: "#fff", background: c, border: `6px solid ${INK}`, borderRadius: 18, padding: "4px 22px", whiteSpace: "nowrap", boxShadow: `0 8px 0 ${INK}` }}>{children}</div>
);
const Stamp: React.FC<{ t: number; at: number; x: number; y: number; text: string; c?: string; fs?: number }> = ({ t, at, x, y, text, c = RED, fs = 64 }) => (
  <Slam t={t} at={at} x={x} y={y} rot={-12} from={3.2}>
    <div style={{ ...K, fontSize: fs, color: c, border: `10px solid ${c}`, borderRadius: 22, padding: "2px 24px", background: "rgba(255,255,255,0.92)", whiteSpace: "nowrap" }}>{text}</div>
  </Slam>
);
const FaceC: React.FC<{ n: string; s: number; c: string }> = ({ n, s, c }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: "#fff", border: `12px solid ${c}`, boxShadow: `0 12px 0 ${INK}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Pic n={n} h={s - 30} />
  </div>
);
// 集中線（キメの瞬間だけ）
const Speed: React.FC<{ t: number; at: number; dur?: number; c?: string }> = ({ t, at, dur = 0.5, c = "#fff" }) => {
  const d = t - at;
  if (d < 0 || d > dur) return null;
  const o = interpolate(d, [0, 0.05, dur], [0, 0.9, 0], clamp);
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {Array.from({ length: 40 }).map((_, i) => { const a = (i / 40) * Math.PI * 2 + (i % 3) * 0.05; const r0 = 430 + (i % 4) * 40; const r1 = 1400; const w = 10 + (i % 3) * 6;
      return <polygon key={i} points={`${540 + Math.cos(a) * r1},${760 + Math.sin(a) * r1} ${540 + Math.cos(a + w / r1) * r1},${760 + Math.sin(a + w / r1) * r1} ${540 + Math.cos(a) * r0},${760 + Math.sin(a) * r0}`} fill={c} />; })}
  </svg>;
};
// コインの塔（CSSの円盤を積む）
const Tower: React.FC<{ x: number; base: number; h: number; c: string }> = ({ x, base, h, c }) => {
  const n = Math.max(0, Math.floor(h / 22));
  return <>{Array.from({ length: n }).map((_, i) => (
    <div key={i} style={{ position: "absolute", left: x - 85, top: base - (i + 1) * 22, width: 170, height: 34, borderRadius: "50%", background: `linear-gradient(${GOLD}, #F7D774)`, border: `5px solid ${INK}`, boxShadow: i === n - 1 ? `inset 0 -6px 0 ${c}` : undefined }} />
  ))}</>;
};

// ── 場面（背景が切り替わる単位）──
type Sc = { at: number; bg: [BgK, string, string]; pose: string; wipe: "iris" | "slash" };
const SC: Sc[] = [
  { at: 0.0, bg: ["sun", RED, "#FF7A5C"], pose: "", wipe: "iris" },
  { at: 0.78, bg: ["dots", BLU, "#6FA9FF"], pose: "taichi_full_present", wipe: "slash" },
  { at: 2.56, bg: ["stripe", PNK, "#FF86A8"], pose: "taichi_full_point_right", wipe: "iris" },
  { at: 4.44, bg: ["check", GRN, "#5AD691"], pose: "taichi_full_stand", wipe: "slash" },
  { at: 5.40, bg: ["sun", PUR, "#9479FF"], pose: "taichi_full_point_right", wipe: "iris" },
  { at: 7.04, bg: ["rings", "#2E7BD6", "#4F9BEF"], pose: "taichi_full_present", wipe: "slash" },
  { at: 8.48, bg: ["stripe", "#22A35E", "#3CC47A"], pose: "taichi_full_present", wipe: "iris" },
  { at: 9.98, bg: ["dots", ORG, "#FFB070"], pose: "taichi_full_point_right", wipe: "slash" },
  { at: 11.66, bg: ["sun", YEL, "#FFE680"], pose: "taichi_full_stand", wipe: "iris" },
  { at: 13.38, bg: ["check", TEAL, "#4FD3C7"], pose: "taichi_full_walk_right", wipe: "slash" },
  { at: 14.88, bg: ["sun", SKY, "#8AD4FF"], pose: "taichi_full_present", wipe: "iris" },
];
const WIPE = 0.2;

const Scene: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const lt = t - SC[i].at;
  const S = SC[i];
  const k = ease(lt / WIPE);
  const clip = i === 0 ? undefined : S.wipe === "iris" ? `circle(${k * 1300}px at 540px 760px)` : `polygon(0 0, ${k * 260}% 0, ${k * 260 - 60}% 100%, 0 100%)`;
  return <div style={{ position: "absolute", inset: 0, clipPath: clip, overflow: "hidden" }}>
    <Bg k={S.bg[0]} c={S.bg[1]} c2={S.bg[2]} lt={lt} />
    <Content i={i} t={t} />
  </div>;
};

const Content: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  switch (i) {
    case 0: // もしも
      return <>
        <Speed t={t} at={0.06} dur={0.7} />
        <Slam t={t} at={0.05} x={540} y={520} from={3.4} rot={-4}>
          <div style={{ ...K, fontSize: 250, color: YEL, WebkitTextStroke: `40px ${INK}`, paintOrder: "stroke fill", textShadow: `0 22px 0 ${INK}`, whiteSpace: "nowrap" }}>もしも</div>
        </Slam>
        <PopIn t={t} at={0.18} x={540} y={1130}>
          <div style={{ width: 560, height: 560, borderRadius: "50%", background: "#fff", border: `14px solid ${INK}`, overflow: "hidden", display: "flex", alignItems: "flex-end", justifyContent: "center" }}><Pic n="taichi_point_viewer" h={540} /></div>
        </PopIn>
      </>;
    case 1: // 子どもの教育資金 500万円を
      return <>
        <PopIn t={t} at={0.82} x={540} y={430} bob={8}><Pic n="ed_obj_sprout_coin" h={340} /></PopIn>
        <Speed t={t} at={1.78} dur={0.45} />
        <Slam t={t} at={1.76} x={540} y={690} from={2.8} rot={-3}>
          <div style={{ ...K, fontSize: 190, color: YEL, WebkitTextStroke: `34px ${INK}`, paintOrder: "stroke fill", textShadow: `0 18px 0 ${INK}`, whiteSpace: "nowrap" }}>500<span style={{ fontSize: 110 }}>万円</span></div>
        </Slam>
        <Burst at={1.8} x={540} y={690} c={YEL} n={20} r={330} />
        <Cap t={t} chunks={[["子どもの", 0.82], ["*教育資金*", 1.26]]} />
      </>;
    case 2: // 3人が別々の場所に置いたら
      return <>
        <Slam t={t} at={2.62} x={540} y={400} from={2.2}><Pic n="ed_cover" h={270} /></Slam>
        {([["銀行", BLU, 220, "bk_bank_building_rate"], ["株", "#22A35E", 540, "bouraku_stock_box"], ["米国債", ORG, 860, "bouraku_bond"]] as const).map(([lab, c, x, n], j) => (
          <React.Fragment key={lab}>
            {t > 3.14 + j * 0.12 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><line x1={540} y1={520} x2={540 + (x - 540) * ease((t - 3.14 - j * 0.12) / 0.2)} y2={520 + 60 * ease((t - 3.14 - j * 0.12) / 0.2)} stroke={INK} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 22" /></svg> : null}
            <PopIn t={t} at={3.2 + j * 0.12} x={x} y={650} rot={j - 1}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: 200, height: 170, background: "#fff", border: `7px solid ${INK}`, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 0 ${INK}` }}><Pic n={n} h={140} /></div>
                <Chip c={c} fs={40}>{lab}</Chip>
              </div>
            </PopIn>
          </React.Fragment>
        ))}
        <Cap t={t} chunks={[["3人が", 2.62], ["*別々の場所*に", 3.14], ["置いたら", 3.88]]} fs={74} />
      </>;
    case 3: // 子どもは6歳
      return <>
        <PopIn t={t} at={4.54} x={380} y={520} bob={6}><Pic n="kn_kid_elementary" h={500} /></PopIn>
        <Speed t={t} at={4.94} dur={0.4} />
        <Slam t={t} at={4.92} x={730} y={520} from={3} rot={8}>
          <div style={{ width: 330, height: 330, borderRadius: "50%", background: YEL, border: `14px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 150, color: INK }}>6<span style={{ fontSize: 80 }}>歳</span></div>
        </Slam>
        <Burst at={4.96} x={730} y={520} c="#fff" n={16} r={240} />
        <Cap t={t} chunks={[["子どもは", 4.54], ["*6歳*", 4.94]]} />
      </>;
    case 4: { // 大学まで、あと12年
      const n = t < 6.1 ? 0 : Math.min(12, Math.floor(((t - 6.1) / 0.34) * 12));
      return <>
        <PopIn t={t} at={5.46} x={540} y={500} rot={-2}><Pic n="ed_obj_calendar" h={460} /></PopIn>
        {t > 6.1 ? <div style={{ position: "absolute", left: 345, top: 480, width: 360, textAlign: "center", ...K, fontSize: 170, color: RED, lineHeight: 1, transform: `scale(${t > 6.44 ? 1 + 0.25 * Math.max(0, 1 - (t - 6.44) / 0.2) : 1})` }}>{n}<span style={{ fontSize: 70, color: INK }}>年</span></div> : null}
        <Speed t={t} at={6.44} dur={0.45} c={YEL} />
        <Burst at={6.46} x={540} y={590} c={YEL} n={18} r={300} />
        <Cap t={t} chunks={[["大学まで、", 5.46], ["あと*12年*", 6.14]]} />
      </>;
    }
    case 5: case 6: { // Aさん全部銀行 / Bさん全部株
      const A = i === 5;
      const at0 = A ? 7.12 : 8.56, atAll = A ? 7.66 : 9.12, atKey = A ? 7.9 : 9.4;
      return <>
        <Slam t={t} at={at0} x={280} y={430} from={2.4} rot={-6}><FaceC n={A ? "ed_face_a" : "ed_face_b"} s={300} c={A ? BLU : "#22A35E"} /></Slam>
        <PopIn t={t} at={at0 + 0.1} x={280} y={610}><Chip c={A ? BLU : "#22A35E"} fs={50}>{A ? "Aさん" : "Bさん"}</Chip></PopIn>
        <PopIn t={t} at={atAll} x={740} y={470} rot={3} bob={6}>
          <div style={{ width: 440, height: 370, background: "#fff", border: `9px solid ${INK}`, borderRadius: 36, boxShadow: `0 14px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Pic n={A ? "ed_a_bank" : "ed_b_stock"} h={360} /></div>
        </PopIn>
        <Stamp t={t} at={atKey} x={740} y={715} text={A ? "全部 銀行" : "全部 株"} c={A ? "#1F5FB8" : "#178347"} />
        <Burst at={atKey + 0.02} x={740} y={715} c="#fff" n={14} r={220} />
        <Cap t={t} chunks={[[A ? "Aさんは" : "Bさんは", at0], [A ? "全部*銀行*に" : "全部*株*に", atAll]]} />
      </>;
    }
    case 7: // Cさんは半分を株に、
      return <>
        <Slam t={t} at={10.04} x={280} y={430} from={2.4} rot={-6}><FaceC n="ed_face_c" s={300} c={ORG} /></Slam>
        <PopIn t={t} at={10.14} x={280} y={610}><Chip c={ORG} fs={50}>Cさん</Chip></PopIn>
        <PopIn t={t} at={10.44} x={740} y={470} rot={3} bob={6}>
          <div style={{ width: 440, height: 380, background: "#fff", border: `9px solid ${INK}`, borderRadius: 36, boxShadow: `0 14px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Pic n="ed_c_split" h={340} /></div>
        </PopIn>
        <Stamp t={t} at={11.24} x={740} y={715} text="半分 株" c="#178347" fs={58} />
        <Cap t={t} chunks={[["Cさんは", 10.04], ["半分を*株*に、", 10.74]]} />
      </>;
    case 8: { // 半分は米国債に分けました：コインの山が左右に分かれる
      const sp1 = ease((t - 11.9) / 0.35);
      return <>
        {t < 11.9 + 0.35 ? <PopIn t={t} at={11.72} x={540} y={520}><Pic n="kn_coin_stack" h={300} /></PopIn> : null}
        {t >= 11.9 ? [[-1, "#22A35E", "株", "bouraku_stock_box"], [1, ORG, "米国債", "bouraku_bond"]].map(([d, c, lab, n]) => (
          <div key={lab as string} style={{ position: "absolute", left: 540 + (d as number) * 245 * sp1, top: 520, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * sp1}) rotate(${(d as number) * 6 * (1 - sp1)}deg)` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ width: 330, height: 310, background: "#fff", border: `9px solid ${INK}`, borderRadius: 34, boxShadow: `0 14px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Pic n={n as string} h={250} /></div>
              <Chip c={c as string} fs={46}>半分 {lab as string}</Chip>
            </div>
          </div>
        )) : null}
        {t > 12.0 ? <div style={{ position: "absolute", left: 540, top: 520, transform: `translate(-50%,-50%) scale(${sp(t, 12.0, 8, 240)})`, ...K, fontSize: 120, color: "#fff", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill" }}>÷</div> : null}
        <Speed t={t} at={12.24} dur={0.4} />
        <Burst at={12.26} x={810} y={520} c={ORG} n={18} r={260} />
        {t > 12.86 ? <Slam t={t} at={12.86} x={540} y={330} from={1.8} rot={-8}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: GRN, border: `10px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 100, color: "#fff" }}>✓</div>
        </Slam> : null}
        <Cap t={t} chunks={[["半分は", 11.74], ["*米国債*に", 12.24], ["分けました", 12.86]]} fs={76} />
      </>;
    }
    case 9: { // 子どもが大きくなるにつれて
      const steps: [number, string, string][] = [[13.44, "kn_kid_elementary", "小学生"], [13.94, "bk_kid_jhs3", "中学生"], [14.36, "bk_kid_hs", "高校生"]];
      let cur = 0; steps.forEach((s, j) => { if (t >= s[0]) cur = j; });
      const s = steps[cur];
      const p = sp(t, s[0], 8, 260);
      return <>
        <div style={{ position: "absolute", left: 540, top: 790, transform: `translate(-50%,-100%) scaleY(${0.7 + 0.3 * p}) scaleX(${1.2 - 0.2 * p})`, transformOrigin: "50% 100%" }}><Pic n={s[1]} h={440 + cur * 60} style={{ maxWidth: 520 }} /></div>
        <div style={{ position: "absolute", left: 850, top: 380 - cur * 40, transform: `translate(-50%,-50%) scale(${p})` }}><Chip c={PNK} fs={46}>{s[2]}</Chip></div>
        {/* 身長が伸びる矢印 */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={250} y1={780} x2={250} y2={780 - (340 + cur * 70) * ease((t - 13.44) / 0.3)} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
          <polygon points={`${222},${780 - (340 + cur * 70) * ease((t - 13.44) / 0.3) + 10} 278,${780 - (340 + cur * 70) * ease((t - 13.44) / 0.3) + 10} 250,${780 - (340 + cur * 70) * ease((t - 13.44) / 0.3) - 34}`} fill="#fff" stroke={INK} strokeWidth={6} />
        </svg>
        <Cap t={t} chunks={[["子どもが", 13.44], ["*大きく*なるにつれて", 13.94]]} fs={76} />
      </>;
    }
    case 10: { // BさんもCさんも資産が増えていき
      const g = ease((t - 15.9) / 1.0);
      const base = 790;
      const hB = 60 + 280 * g, hC = 60 + 240 * g;
      return <>
        <Tower x={360} base={base} h={hB} c="#22A35E" />
        <Tower x={720} base={base} h={hC} c={ORG} />
        <div style={{ position: "absolute", left: 360, top: base - Math.floor(hB / 22) * 22 - 10, transform: `translate(-50%,-100%) scale(${sp(t, 14.94, 8, 240)})` }}><FaceC n="ed_face_b" s={170} c="#22A35E" /></div>
        <div style={{ position: "absolute", left: 720, top: base - Math.floor(hC / 22) * 22 - 10, transform: `translate(-50%,-100%) scale(${sp(t, 15.5, 8, 240)})` }}><FaceC n="ed_face_c" s={170} c={ORG} /></div>
        {t > 16.3 ? [0, 1, 2].map((j) => { const d = t - 16.3 - j * 0.12; if (d < 0) return null; const y = 560 - d * 380; return <div key={j} style={{ position: "absolute", left: 540 + (j - 1) * 50, top: y, ...K, fontSize: 90, color: YEL, WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", opacity: interpolate(d, [0, 0.1, 0.7, 0.9], [0, 1, 1, 0], clamp) }}>↑</div>; }) : null}
        <Burst at={16.36} x={360} y={base - hB} c={YEL} n={14} r={180} />
        <Burst at={16.5} x={720} y={base - hC} c={YEL} n={14} r={180} seed={4} />
        <Cap t={t} chunks={[["Bさんも", 14.94], ["Cさんも", 15.5], ["資産が*増えて*いき", 15.98]]} fs={74} />
        <div style={{ position: "absolute", left: 640, top: 262, ...K, fontSize: 30, color: INK, background: "rgba(255,255,255,0.9)", borderRadius: 12, padding: "4px 14px" }}>※増え方はイメージです</div>
      </>;
    }
  }
  return null;
};

// ── たいちさん（下の真ん中にずっと立っている。場面ごとにポーズが変わる）──
const Taichi: React.FC<{ t: number }> = ({ t }) => {
  let i = 0; SC.forEach((s, j) => { if (t >= s.at) i = j; });
  const s = SC[i];
  if (!s.pose) return null;
  const lt = t - s.at;
  const p = sp(t, s.at, 7, 260);
  const jump = i === 10 && t > 16.34 ? Math.abs(Math.sin((t - 16.34) * 7)) * 50 * Math.max(0, 1 - (t - 16.34) / 0.9) : 0;
  const bob = Math.sin(t * 6.5) * 6;
  const pose = i === 10 && t > 16.34 ? "taichi_full_jump" : s.pose;
  const first = i === 1;
  const y0 = first ? (1 - ease(lt / 0.25)) * 500 : 0; // 最初は下から飛び出す
  return <div style={{ position: "absolute", left: 540, top: 1500 + y0 - jump + bob * 0.5, transform: `translate(-50%,-100%) scaleY(${0.8 + 0.2 * p}) scaleX(${1.15 - 0.15 * p})`, transformOrigin: "50% 100%" }}>
    <div style={{ position: "absolute", left: "50%", bottom: -14, width: 220, height: 34, marginLeft: -110, borderRadius: "50%", background: "rgba(0,0,0,0.18)" }} />
    <Pic n={pose} h={430} style={{ position: "relative" }} />
  </div>;
};

export const Kyoiku3Pop: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  let cur = 0; SC.forEach((s, j) => { if (t >= s.at) cur = j; });
  const showPrev = cur > 0 && t - SC[cur].at < WIPE + 0.02;
  // キメの瞬間だけ小さく揺らす
  const hits = [0.05, 1.76, 4.92, 6.44, 7.9, 9.4, 12.24, 16.34];
  let shake = 0; hits.forEach((h) => { const d = t - h; if (d > 0 && d < 0.3) shake += Math.sin(d * 60) * 16 * (1 - d / 0.3); });
  const sf = (file: string, at: number, volume = 0.14) => ({ file, at: Math.round(at * 30), volume });
  const cues = [
    { file: "user/u11", at: 0, volume: 0.15 },
    sf("user/u04", 1.78, 0.16), sf("user/u02s", 2.62), sf("user/u05s", 3.2, 0.1), sf("user/u02s", 4.92, 0.16),
    ...Array.from({ length: 6 }).map((_, j) => sf("user/u06", 6.1 + j * 0.06, 0.05)), sf("user/u04", 6.44, 0.15),
    sf("user/u02s", 7.9, 0.15), sf("user/u02s", 9.4, 0.15), sf("user/u02s", 11.24, 0.13),
    sf("user/u03s", 11.9, 0.12), sf("user/u05s", 12.24, 0.13), sf("user/u08", 12.86, 0.14),
    sf("user/u02s", 13.44, 0.1), sf("user/u02s", 13.94, 0.1), sf("user/u02s", 14.36, 0.1),
    sf("user/u09", 16.3, 0.12),
  ];
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px)` }}>
      {showPrev ? <Scene i={cur - 1} t={t} /> : null}
      <Scene i={cur} t={t} />
      <Taichi t={t} />
    </div>
    <Sequence durationInFrames={Math.round(16.95 * 30)}><Audio src={staticFile("kyoiku3-narration.wav")} volume={(fr) => interpolate(fr, [Math.round(16.8 * 30), Math.round(16.95 * 30)], [1, 0], clamp)} /></Sequence>
    <SfxTrack cues={cues} />
  </AbsoluteFill>;
};
