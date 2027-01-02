// トーク台本「教育資金をNISAで貯めてる人」のテロップだけを、灰色の背景で流す見本。
// 見た目・出方は references/ref3/SCENE_TELOP.md（場面×テロップ対応表）の役わりで選ぶ。
// 出方の数値は参考3本を1コマずつ測ったもの（MATOME.md の D8〜D21）。
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Cracked, SOFT_SHADOW } from "./DecoTest";
import { GlyphText, TAMANEGI, ZERO_GOTHIC, useGlyphs } from "./GlyphText";
const css = `
@font-face{font-family:TdPen;src:url(${staticFile("fonts/deco/KleeOne-SemiBold.ttf")});}
@font-face{font-family:TdMarker;src:url(${staticFile("fonts/deco/YuseiMagic-Regular.ttf")});}
@font-face{font-family:TdGoth;src:url(${staticFile("fonts/noto-sans-jp-japanese-900-normal.woff2")});font-weight:900;}
@font-face{font-family:TdMin;src:url(${staticFile("fonts/noto-serif-jp-japanese-900-normal.woff2")});font-weight:900;}
`;

type Look = "gold" | "goth" | "mincho" | "small" | "tama" | "crack" | "pen" | "marker" | "box" | "italic" | "pink";
type Anim = "drop" | "pa" | "gata" | "gwan" | "poyon" | "wipe" | "yoko" | "fuwa" | "blur" | "hikari" | "kaiten";
type Seg = { t: string; look: Look; size: number };
type Telop = { lines: Seg[][]; anim: Anim; say: string; role: string; ghost?: string; dark?: boolean };

const S = (t: string, look: Look, size: number): Seg => ({ t, look, size });
const L = (...s: Seg[]) => s;

// 1行＝1テロップ（say＝しゃべる言葉。長さで表示時間を決める）
const T: Telop[] = [
  { role: "つかみ", anim: "drop", say: "教育資金", lines: [L(S("教育資金", "tama", 200))] },
  { role: "前振り", anim: "pa", say: "NISAで貯めてる人", lines: [L(S("NISAで貯めてる人", "goth", 96))] },
  { role: "強い言葉", anim: "gata", say: "暴落したら戻るまで5年かかることも", lines: [L(S("暴落したら戻るまで", "goth", 84)), L(S("5年", "crack", 250), S("かかることも", "goth", 84))] },
  { role: "前振り", anim: "pa", say: "入学金や授業料は", lines: [L(S("入学金や授業料は", "small", 56))] },
  { role: "強い言葉（軽め）", anim: "gwan", say: "待ってくれないので", lines: [L(S("待ってくれないので", "goth", 118))] },
  { role: "つなぎ", anim: "poyon", say: "僕がどうしてるか含め", lines: [L(S("僕がどうしてるか含め", "pen", 80))] },
  { role: "決めぜりふ", anim: "wipe", say: "解説します", lines: [L(S("解説します", "goth", 150))] },
  { role: "つなぎ", anim: "pa", say: "まず僕の結論から言うと", ghost: "結論", lines: [L(S("まず僕の結論から言うと", "pen", 72))] },
  { role: "前振り", anim: "yoko", say: "教育資金はNISAだけじゃなくて", lines: [L(S("教育資金は", "mincho", 90)), L(S("NISAだけじゃなくて", "mincho", 90))] },
  { role: "決めぜりふ", anim: "gwan", say: "債券も一緒に持つようにしてます", lines: [L(S("債券も一緒に持つ", "goth", 130)), L(S("ようにしてます", "goth", 74))] },
  { role: "つなぎ", anim: "poyon", say: "というのも", lines: [L(S("というのも", "pen", 96))] },
  { role: "前振り", anim: "pa", say: "株は大きく下がると", lines: [L(S("株は大きく下がると", "small", 60))] },
  { role: "強い言葉", anim: "gata", say: "元に戻るまで何年もかかることがあるんです", lines: [L(S("元に戻るまで", "goth", 80)), L(S("何年もかかる", "tama", 170))] },
  { role: "キーワード（対比）", anim: "hikari", say: "リーマンショックでは約5年半", lines: [L(S("リーマンショック", "box", 80)), L(S("約5年半", "gold", 150))] },
  { role: "キーワード（対比）", anim: "yoko", say: "ITバブルでは約7年", lines: [L(S("ITバブル", "box", 80)), L(S("約7年", "gold", 150))] },
  { role: "例え話", anim: "fuwa", say: "例えば子どもが中学3年の冬に暴落したら", lines: [L(S("例えば", "small", 56)), L(S("中学3年の冬に", "mincho", 96)), L(S("暴落したら", "mincho", 96))] },
  { role: "説明", anim: "pa", say: "大学に入るまであと3年", lines: [L(S("大学に入るまで", "mincho", 80)), L(S("あと3年", "gold", 130))] },
  { role: "前振り", anim: "pa", say: "500万円あった株は", lines: [L(S("500万円", "gold", 76), S("あった株は", "small", 60))] },
  { role: "強い言葉（山場）", anim: "drop", dark: true, say: "3年たっても約460万円までしか戻ってません", lines: [L(S("3年たっても", "goth", 76)), L(S("約460万円", "gold", 190)), L(S("までしか戻ってません", "goth", 70))] },
  { role: "前振り", anim: "yoko", say: "でも進学の時期はずらせないので", lines: [L(S("でも進学の時期は", "goth", 80)), L(S("ずらせないので", "goth", 80))] },
  { role: "強い言葉", anim: "gata", say: "下がったところで売るしかないこともあります", lines: [L(S("下がったところで", "crack", 116)), L(S("売るしかない", "crack", 150)), L(S("こともあります", "small", 56))] },
  { role: "つなぎ", anim: "pa", say: "じゃあ僕はどうしてるかっていうと", ghost: "じゃあ", lines: [L(S("僕はどうしてるかっていうと", "pen", 68))] },
  { role: "説明（体験）", anim: "poyon", say: "わが家は児童手当をNISAで運用してて", lines: [L(S("わが家は", "small", 56)), L(S("児童手当をNISAで運用", "box", 80))] },
  { role: "説明", anim: "pa", say: "目的は大学のお金です", lines: [L(S("目的は", "mincho", 80)), L(S("大学のお金", "mincho", 120))] },
  { role: "本音", anim: "pa", say: "ただそれだけだと暴落が怖いので", lines: [L(S("ただ、それだけだと", "marker", 76)), L(S("暴落が怖いので", "marker", 96))] },
  { role: "説明", anim: "kaiten", say: "株が下がってる間は債券から使って", lines: [L(S("株が下がってる間は", "mincho", 80)), L(S("債券から使って", "mincho", 110))] },
  { role: "決めぜりふ", anim: "gwan", say: "株が戻るまで待てるようにしてます", lines: [L(S("株が戻るまで", "goth", 90)), L(S("待てる", "goth", 180))] },
  { role: "つなぎ", anim: "pa", say: "とはいえ", ghost: "とはいえ", lines: [] },
  { role: "本音", anim: "blur", say: "債券も一緒に下がった年はあるので", lines: [L(S("債券も一緒に", "marker", 86)), L(S("下がった年はある", "marker", 96))] },
  { role: "決めぜりふ", anim: "hikari", say: "何か1つに頼らないことが大事だと思ってます", lines: [L(S("何か1つに", "pink", 110)), L(S("頼らないことが大事", "pink", 100))] },
  { role: "つなぎ", anim: "poyon", say: "なのでまずは", lines: [L(S("なので、まずは", "pen", 90))] },
  { role: "締め（やること）", anim: "fuwa", say: "子どもが何歳でいくら使うのか", lines: [L(S("子どもが何歳で", "box", 84)), L(S("いくら使うのか", "box", 84))] },
  { role: "締め", anim: "wipe", say: "一度書き出してみてください", lines: [L(S("一度", "mincho", 80)), L(S("書き出してみてください", "mincho", 96))] },
  { role: "締め", anim: "pa", say: "使う時期が近いお金ほど値動きの小さいところに置いておくと安心です", lines: [L(S("使う時期が近いお金ほど", "mincho", 76)), L(S("値動きの小さいところに", "mincho", 90))] },
];

const AN: Record<Anim, string> = { drop: "巨大から飛び込む", pa: "パッ", gata: "ガタガタ揺れ", gwan: "グワーン", poyon: "下からポヨン", wipe: "光ワイプ", yoko: "横から", fuwa: "上からふわっと", blur: "ぼかしイン", hikari: "光って出る", kaiten: "回転" };
const FPS = 30;
const durOf = (t: Telop) => Math.max(24, Math.round((t.say.length / 6.5) * FPS));
export const STARTS = T.reduce<number[]>((a, t, i) => (a.push(i ? a[i - 1] + durOf(T[i - 1]) : 0), a), []);
export const TALK_DEMO_FRAMES = STARTS[T.length - 1] + durOf(T[T.length - 1]) + 15;

// ---- 出方（k＝出始めから何コマ目）----
const at = (arr: number[], k: number) => arr[Math.min(k, arr.length - 1)];
const anim = (a: Anim, k: number): { transform: string; opacity: number; filter: string; clip?: string } => {
  let x = 0, y = 0, sc = 1, rot = 0, op = 1, blur = 0, sx = 1; let clip: string | undefined;
  switch (a) {
    case "drop": sc = at([3, 2, 1.4, 1.06, 0.79, 0.99, 1], k); blur = at([18, 12, 6, 2, 0], k); op = at([0.5, 0.75, 0.95, 1], k); break; // D12 ドン
    case "gata": { const o = [[-30, 45], [30, -34], [0, 40], [-30, 0], [30, 0], [0, 0]]; [x, y] = o[Math.min(k, 5)]; break; } // D21
    case "gwan": sc = at([1.35, 1.22, 1.12, 1.06, 1.02, 1], k); op = at([0.3, 0.55, 0.75, 0.9, 1], k); break; // D4 グワーン
    case "poyon": y = at([46, -3, -52, -29, 0], k); op = at([0.6, 1], k); break; // D8 下からポヨン
    case "wipe": clip = `inset(0 ${Math.max(0, 100 - k * 12)}% 0 0)`; blur = at([6, 4, 2, 1, 0], k); break; // D17 光ワイプ
    case "yoko": x = k > 12 ? 0 : 320 * Math.pow(0.55, k); op = at([0.4, 0.7, 0.9, 1], k); blur = at([8, 5, 2, 0], k); break; // D14
    case "fuwa": y = at([-62, -54, -42, -30, -20, -12, -6, -3, 0], k); op = at([0.02, 0.05, 0.11, 0.22, 0.33, 0.54, 0.75, 0.89, 1], k); break; // D10
    case "blur": blur = Math.max(0, 14 - k * 1.4); op = Math.min(1, 0.2 + k * 0.08); break; // D16
    case "hikari": blur = at([25, 20, 6, 4, 2, 0], k); op = at([0.6, 0.8, 1], k); break; // D6 光って出る
    case "kaiten": rot = at([16, -3, -6, -3, -3, 0], k); sc = at([0.8, 1.02, 1], k); break; // D19
    default: break;
  }
  return { transform: `translate(${x}px,${y}px) scale(${sc * sx}) rotate(${rot}deg)`, opacity: op, filter: blur ? `blur(${blur}px)` : "", clip };
};

// ---- 見た目 ----
const SegView: React.FC<{ s: Seg; zero: ReturnType<typeof useGlyphs> }> = ({ s, zero }) => {
  const base: React.CSSProperties = { color: "#fff", fontSize: s.size, lineHeight: 1.15, whiteSpace: "nowrap", display: "inline-block" };
  switch (s.look) {
    case "tama": return <span style={{ display: "inline-block", filter: SOFT_SHADOW }}><GlyphText font={TAMANEGI} text={s.t} size={s.size} spacing={s.size * 0.08} /></span>;
    case "crack": return <span style={{ display: "inline-block" }}><Cracked text={s.t} w={s.t.length * s.size * 1.02} h={s.size * 1.12} font="TdGoth" size={s.size} seed={s.t.length * 7} lines={s.t.length * 2} shift={Math.max(3, s.size / 40)} spacing={s.size * 0.02} glyphs={zero} /></span>;
    case "mincho": return <span style={{ ...base, fontFamily: "TdMin", fontWeight: 900, filter: SOFT_SHADOW }}>{s.t}</span>;
    case "pen": return <span style={{ ...base, fontFamily: "TdPen", letterSpacing: "0.12em", filter: SOFT_SHADOW }}>{s.t}</span>;
    case "marker": return <span style={{ ...base, fontFamily: "TdMarker", filter: SOFT_SHADOW }}>{s.t}</span>;
    case "box": return <span style={{ ...base, fontFamily: "TdGoth", fontWeight: 900, color: "#111", background: "rgba(255,255,255,0.93)", padding: "0 18px", boxShadow: "0 8px 22px rgba(0,0,0,0.45)" }}>{s.t}</span>;
    case "italic": return <span style={{ ...base, fontFamily: "TdGoth", fontWeight: 900, transform: "skewX(-10deg)", filter: SOFT_SHADOW }}>{s.t}</span>;
    case "pink": return <span style={{ ...base, fontFamily: "TdMin", fontWeight: 900, WebkitTextStroke: "3px #C0156B", paintOrder: "stroke", filter: "drop-shadow(0 0 10px rgba(255,80,170,0.9)) drop-shadow(0 0 28px rgba(255,60,150,0.6))" }}>{s.t}</span>;
    case "gold": return <span style={{ ...base, fontFamily: "TdGoth", fontWeight: 900, color: "#FFD600", WebkitTextStroke: "2px #6B4300", paintOrder: "stroke", filter: SOFT_SHADOW }}>{s.t}</span>;
    case "small": return <span style={{ ...base, fontFamily: "TdGoth", fontWeight: 900, filter: SOFT_SHADOW }}>{s.t}</span>;
    default: return <span style={{ ...base, fontFamily: "TdGoth", fontWeight: 900, filter: SOFT_SHADOW }}>{s.t}</span>;
  }
};

export const TalkTelopDemo: React.FC<{ showLabel?: boolean }> = ({ showLabel = true }) => {
  const f = useCurrentFrame();
  const zero = useGlyphs(ZERO_GOTHIC);
  useGlyphs(TAMANEGI);
  let i = STARTS.findIndex((s, j) => f >= s && (j === T.length - 1 || f < STARTS[j + 1]));
  if (i < 0) i = T.length - 1;
  const t = T[i], k = f - STARTS[i], A = anim(t.anim, k);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #5a5a5e 0%, #3a3a3e 55%, #242427 100%)" }}>
      <style>{css}</style>
      {t.dark && <AbsoluteFill style={{ background: `rgba(0,0,0,${Math.min(0.45, k * 0.09)})` }} />}
      {t.ghost && <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: "TdMin", fontWeight: 900, fontSize: 330, color: "rgba(255,255,255,0.28)", whiteSpace: "nowrap", lineHeight: 1 }}>{t.ghost}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 160, gap: 6, transform: A.transform, opacity: A.opacity, filter: A.filter, clipPath: A.clip }}>
        {t.lines.map((ln, li) => (
          <div key={li} style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            {ln.map((s, si) => <SegView key={si} s={s} zero={zero} />)}
          </div>
        ))}
      </div>
      {showLabel && <div style={{ position: "absolute", left: 40, top: 60, fontFamily: "TdGoth", fontWeight: 900, fontSize: 34, color: "rgba(255,255,255,0.55)" }}>#{i + 1} {t.role}｜{AN[t.anim]}</div>}
    </AbsoluteFill>
  );
};
