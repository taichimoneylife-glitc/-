import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { GEN_AVAILABLE } from "../genManifest";
import { SfxTrack } from "../components/sfx";
import { F, K, clamp, INK, RED, SUB, GRN, GOLD, GOLDD, DEP, PINK, CREAM, tt, EXPO, spr, fadeOut, punch, Abs, Pop, Rise, Count, Note, TypeCap, Paper, buildTiming } from "./reelKit";

// ════════════════════════════════════════════════════════════════════
//  もしも 30代のママがふたり 同じ年にがんになったら（情熱大陸の声・全部図解）
//  台本：assets/moshi/script_gan_mama2.md ／ 設計書：assets/moshi/gan_mama2_blueprint.md
//  声：public/gan-moshi-narration.wav（121.02秒 → 間を54か所0.1秒に詰めて82.5秒 → 「改悪」を情熱大陸の声で「見直される」に差し替え（+0.68秒）82.52秒 → 12/29「間がなさすぎる」で間を戻した（文の区切り0.38・場面0.55・読点0.16〜0.24秒）93.22秒）
//  12/29 たいちさん「今ある絵を使うなら図解のみ」→ 昔の絵は使わない。mg_* の絵が届いたら自動で出る（届くまでは図だけ）
//  落ち着いた見せ方（ハンコ・ゆれ・赤い点滅なし）。Aさん＝青、Bさん＝緑
// ════════════════════════════════════════════════════════════════════
const CA = "#E2727F", CB = DEP, GRND = "#3F7F2A"; // Aさん＝ピンクの服・Bさん＝水色の服（絵に合わせる 12/29）

const LINES: [string, string][] = [
  ["v1", "もしも 30代のママがふたり|同じ年にがんになったら"], ["v2", "ふたりとも35歳の会社員|子どもはひとり"],
  ["v3", "ある日 SNSで|高額療養費制度があるから"], ["v4", "保険はいらない|という投稿を見ました"],
  ["v5", "Aさんは|医療保険とがん保険を解約"], ["v6", "一方 Bさんは|高額療養費制度が"], ["v7", "見直されるというニュースも|目にしました"],
  ["v8", "医療費はもちろん"], ["v9", "働けなくなったときの|収入も気になり"], ["v10", "今の保険を|見直すことにしました"],
  ["v11", "その2年後|ふたりとも乳がんに"], ["v12", "手術と抗がん剤の治療で|1年間"], ["v13", "仕事を休むことに"],
  ["v14", "高額療養費制度のおかげで|医療費の負担は抑えられました"], ["v15", "しかし 働けない間の|収入は減ってしまいます"],
  ["v16", "傷病手当金をもらっても"], ["v17", "毎月の生活費は止まりません"],
  ["v18", "Aさんは 1年間で|手取りが約!133万円!減少"], ["v19", "さらに 治療費や検査"], ["v20", "入院の食事代で|約!70万円!の出費"],
  ["v21", "合わせて 家計への影響は|約!200万円!"], ["v22", "ほかにもウィッグや|通院の交通費などのお金もかかります"], ["v23", "いつ治るかもわかりません"],
  ["v24", "足りない分は|貯金から補い"], ["v25", "続けてきたNISAの積み立ても|一旦ストップ"], ["v26", "治療に専念したいのに"], ["v27", "これからの生活にも|不安を感じるようになりました"],
  ["v28", "一方 Bさんは"], ["v29", "がんと診断されたときの|*一時金*と"], ["v30", "治療中の|*毎月の給付金*で"], ["v31", "収入の減少や治療費を|補うことができました"],
  ["v32", "NISAの積み立ても*継続*"], ["v33", "お金の不安が軽くなった分"], ["v34", "治療や子どもとの時間を|大切にすることができました"],
  ["v35", "高額療養費制度で|医療費は抑えられても"], ["v36", "働けなくなったときの収入まで|補えるわけではありません"],
  ["v37", "保険に入ることが正解でも"], ["v38", "入らないことが正解でもない"],
  ["v39", "大切なのは|今ある資産と国の保障で"], ["v40", "どこまで生活を守れるのか"], ["v41", "まずは そこから|自分ごとで考えてみてください"],
];
// 詰めた声の各行の始まり（faster-whisper の単語の時刻）
const VOICE: Record<string, number> = {
  v1: 0.0, v2: 3.14, v3: 5.88, v4: 8.64, v5: 10.95, v6: 13.7, v7: 15.76, v8: 18, v9: 19.1, v10: 21.04,
  v11: 23.21, v12: 25.65, v13: 27.55, v14: 29.01, v15: 32.52, v16: 35.36, v17: 36.8, v18: 38.89, v19: 42.55, v20: 43.91,
  v21: 46.81, v22: 49.59, v23: 53.07, v24: 54.69, v25: 56.72, v26: 58.65, v27: 60.03, v28: 62.92, v29: 64.06, v30: 65.94,
  v31: 67.72, v32: 70.54, v33: 72.2, v34: 73.86, v35: 77.21, v36: 79.77, v37: 82.67, v38: 84.33, v39: 86.32, v40: 88.96, v41: 90.98,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 93.08);
export const GM2_END = VOICE_END + 0.36;
export const GANMAMA2_FRAMES = Math.ceil(GM2_END * 30);

// 場面（始まり・終わり）
const SC = {
  cover: [0, 3.06], prem: [3.06, 5.78], sns: [5.78, 10.87], aCut: [10.87, 13.62], bRev: [13.62, 23.11], two: [23.11, 28.91],
  med: [28.91, 32.44], inc: [32.44, 38.81], aSum: [38.81, 54.61], aLine: [54.61, 62.82], bFill: [62.82, 72.12], bTime: [72.12, 77.13],
  cmp: [77.13, 82.61], bal: [82.61, 86.24], end: [86.24, 99],
} as const;
type SK = keyof typeof SC;

// 場面の出入り（下からふわっと入って、上へ抜ける）
const Scene: React.FC<{ k: SK; children: React.ReactNode }> = ({ k, children }) => {
  const f = useCurrentFrame(); const t = tt(f);
  const [a, b] = SC[k];
  if (t < a - 0.02 || t > b + 0.4) return null;
  const i = a <= 0.01 ? 1 : interpolate(t, [a, a + 0.4], [0, 1], { ...clamp, easing: EXPO });
  const o = interpolate(t, [b, b + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const z = 1 + 0.035 * Math.min(1, Math.max(0, (t - a) / Math.max(1, b - a)));
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, i * 1.6) * (1 - o), transform: `translateY(${(1 - i) * 70 - o * 90}px) scale(${z})`, transformOrigin: "50% 45%" }}>{children}</div>;
};
const now = () => tt(useCurrentFrame());

// 絵（届いていれば出す。届くまでは何も出さない＝図解のみ）
const Pic: React.FC<{ n: string; s?: number; w?: number; h?: number }> = ({ n, s, w, h }) => GEN_AVAILABLE.has(n) ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: w ?? s, height: h ?? (w ? "auto" : s), objectFit: "contain", filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.2))", display: "block" }} /> : null;
// 人物の絵＋名前の札
const Person: React.FC<{ p: "A" | "B"; n: string; w?: number; h?: number; tag?: boolean }> = ({ p, n, w, h, tag = true }) => (
  <div style={{ position: "relative", display: "inline-block" }}>
    <Pic n={n} w={w} h={h} />
    {tag ? <div style={{ position: "absolute", left: 0, right: 0, bottom: -18, textAlign: "center" }}><span style={{ background: p === "A" ? CA : CB, color: "#fff", borderRadius: 14, padding: "3px 18px", ...K, fontSize: 34, whiteSpace: "nowrap", boxShadow: "0 5px 0 rgba(0,0,0,0.12)" }}>{p}さん</span></div> : null}
  </div>
);
const has = (n: string) => GEN_AVAILABLE.has(n);

// Aさん・Bさんの丸札（絵が届いたら顔の絵に変わる）
const Who: React.FC<{ p: "A" | "B"; s: number; img?: string; ribbon?: boolean }> = ({ p, s, img, ribbon }) => {
  const c = p === "A" ? CA : CB;
  const n = img ?? (p === "A" ? "mg_a_basic" : "mg_b_basic");
  return <div style={{ position: "relative", width: s, height: s }}>
    <div style={{ width: s, height: s, borderRadius: "50%", background: "#fff", border: `${Math.max(5, s * 0.05)}px solid ${c}`, boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(90,70,20,0.16)" }}>
      {has(n) ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 12%" }} /> : <div style={{ ...K, fontSize: s * 0.46, color: c, lineHeight: 1 }}>{p}</div>}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: -s * 0.1, textAlign: "center" }}><span style={{ background: c, color: "#fff", borderRadius: 12, padding: "2px 14px", ...K, fontSize: Math.max(26, s * 0.17), whiteSpace: "nowrap" }}>{p}さん</span></div>
    {ribbon ? <div style={{ position: "absolute", right: -s * 0.08, top: -s * 0.06 }}><Ribbon s={s * 0.36} /></div> : null}
  </div>;
};
// ピンクリボン（線で描く）
const Ribbon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M50 18 C30 18 30 48 50 60 L24 94 L38 96 L55 70 L72 96 L86 94 L58 60 C76 46 72 18 50 18 Z M50 30 C60 30 62 44 54 52 C46 44 40 30 50 30Z" fill={PINK} stroke={INK} strokeWidth={5} strokeLinejoin="round" fillRule="evenodd" /></svg>
);
const Chip: React.FC<{ c?: string; bg?: string; fs?: number; children: React.ReactNode; dash?: boolean }> = ({ c = INK, bg = "#fff", fs = 40, children, dash }) => (
  <div style={{ display: "inline-block", background: bg, color: c, border: `5px ${dash ? "dashed" : "solid"} ${c === "#fff" ? INK : c}`, borderRadius: 20, padding: "6px 22px", ...K, fontSize: fs, whiteSpace: "nowrap", boxShadow: "0 7px 0 rgba(0,0,0,0.12)" }}>{children}</div>
);
const Head: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 272 }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: y, textAlign: "center", ...K, fontSize: 52, color: INK }}>{children}</div>
);
const Check: React.FC<{ s?: number; c?: string; at: number }> = ({ s = 70, c = GRN, at }) => {
  const f = useCurrentFrame(); const t = tt(f); if (t < at) return null;
  const p = interpolate(t, [at, at + 0.3], [0, 1], { ...clamp, easing: EXPO });
  return <svg width={s} height={s} viewBox="0 0 100 100"><circle cx={50} cy={50} r={44} fill="#fff" stroke={c} strokeWidth={8} /><path d="M28 52 L44 68 L74 34" fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - p)} /></svg>;
};
const XMark: React.FC<{ s?: number; at: number }> = ({ s = 70, at }) => {
  const f = useCurrentFrame(); const t = tt(f); if (t < at) return null;
  const p = interpolate(t, [at, at + 0.3], [0, 1], { ...clamp, easing: EXPO });
  return <svg width={s} height={s} viewBox="0 0 100 100"><circle cx={50} cy={50} r={44} fill="#fff" stroke={RED} strokeWidth={8} /><path d="M32 32 L68 68 M68 32 L32 68" fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - p)} /></svg>;
};
// 下から伸びる棒
const grow = (t: number, at: number, d = 0.5) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: EXPO });
// 書類カード（盾マーク）
const Doc: React.FC<{ w: number; label: string; c?: string }> = ({ w, label, c = SUB }) => (
  <div style={{ width: w, height: 150, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", boxSizing: "border-box", boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
    <svg width={78} height={88} viewBox="0 0 80 90"><path d="M40 4 L74 16 V44 C74 66 58 80 40 86 C22 80 6 66 6 44 V16 Z" fill={c} stroke={INK} strokeWidth={5} /></svg>
    <div style={{ ...K, fontSize: 50, color: INK }}>{label}</div>
  </div>
);

// ════════ 0) 表紙 ════════
const Cover: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  return <Scene k="cover">
    <div style={{ position: "absolute", left: 0, right: 0, top: 292, textAlign: "center", ...K, fontSize: 60, color: SUB }}>もしも</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 368, textAlign: "center" }}><Rise at={0.3} text="30代のママが ふたり" style={{ ...K, fontSize: 84, color: INK }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 478, textAlign: "center", transform: `scale(${punch(f, 1.5, 0.06)})` }}><Rise at={1.4} text="同じ年に がんになったら" style={{ ...K, fontSize: 84, color: INK }} /></div>
    <Abs x={110} y={600}><Pop at={0.55} from={0.85}><Pic n="mg_cover" w={860} /></Pop></Abs>
    {t > 2.1 ? <><Abs x={330} y={600}><Pop at={2.1}><Ribbon s={80} /></Pop></Abs><Abs x={700} y={600}><Pop at={2.2}><Ribbon s={80} /></Pop></Abs></> : null}
  </Scene>;
};

// ════════ 1) 前提 ════════
const Prem: React.FC = () => {
  const t = now();
  const coins = t > 5.6 ? [0, 1, 2].map((i) => { const d = (t - 5.6 - i * 0.3) % 0.9; return d < 0 ? null : <div key={i} style={{ position: "absolute", left: 60 + i * 22, top: -50 + d * 110, width: 38, height: 38, borderRadius: "50%", background: GOLD, border: `4px solid ${GOLDD}`, opacity: d < 0.55 ? 1 : Math.max(0, 1 - (d - 0.55) / 0.25) }} />; }) : null;
  return <Scene k="prem">
    <Head>ふたりの<span style={{ color: GOLDD }}>前提</span></Head>
    <Abs x={110} y={350}><Pop at={3.14} from={0.8}><Person p="A" n="mg_a_basic" h={430} /></Pop></Abs>
    <Abs x={780} y={350}><Pop at={3.29} from={0.8}><Person p="B" n="mg_b_basic" h={430} /></Pop></Abs>
    <Abs x={0} y={370} style={{ width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <Pop at={3.54}><Chip fs={46}>35歳</Chip></Pop>
      <Pop at={4.28}><Chip fs={46}>会社員</Chip></Pop>
      <Pop at={4.84}><Chip fs={46}>子ども1人</Chip></Pop>
    </Abs>
    <Abs x={370} y={700}><Pop at={5.6}><div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: 150, height: 200 }}>{coins}<div style={{ position: "absolute", left: 0, top: 30 }}><Pic n="mg_obj_nisa_jar" h={170} /></div></div>
      <div style={{ ...K, fontSize: 40, color: GOLDD, lineHeight: 1.25 }}>毎月<br />NISAで<br />積み立て</div>
    </div></Pop></Abs>
  </Scene>;
};

// ════════ 2) SNSの投稿 ════════
const Sns: React.FC = () => {
  const fr = useCurrentFrame(); const t = tt(fr);
  return <Scene k="sns">
    <Abs x={500} y={290}><div style={{ width: 460, height: 680, borderRadius: 56, background: INK, padding: 18, boxSizing: "border-box", boxShadow: "0 16px 30px rgba(90,70,20,0.2)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 40, background: "#F6F7FB", position: "relative", overflow: "hidden" }}>
        <div style={{ height: 70, background: "#fff", borderBottom: "3px solid #E3E5EE" }} />
        <div style={{ position: "absolute", left: 20, top: 96, right: 20 }}><Pop at={6.2} from={0.7}>
          <div style={{ background: "#fff", borderRadius: 26, padding: "22px 22px 18px", boxShadow: "0 6px 14px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 58, height: 58, borderRadius: "50%", background: "#C9CED9" }} /><div style={{ width: 150, height: 18, borderRadius: 9, background: "#D9DCE5" }} /></div>
            <div style={{ marginTop: 18, ...K, fontSize: 38, color: INK, lineHeight: 1.35 }}>高額療養費が<br />あるから</div>
            <div style={{ marginTop: 6, ...K, fontSize: 44, color: RED, lineHeight: 1.3, opacity: t > 8.64 ? 1 : 0, transform: `scale(${t > 8.64 ? punch(fr, 8.64, 0.08) : 1})`, transformOrigin: "0% 50%" }}>保険はいらない</div>
            <div style={{ marginTop: 16, display: "flex", gap: 24, alignItems: "center", ...K, fontSize: 30, color: PINK }}>
              <span>♥ <Count at={8.9} to={12480} dur={1.3} style={{ fontSize: 30, color: PINK }} /></span>
              <span style={{ color: SUB }}>↻ <Count at={9.1} to={3210} dur={1.2} style={{ fontSize: 30, color: SUB }} /></span>
            </div>
          </div>
        </Pop></div>
        {[0, 1, 2, 3, 4].map((i) => { const d = t - 9.0 - i * 0.25; if (d < 0) return null; return <div key={i} style={{ position: "absolute", left: 60 + i * 60, top: 560 - d * 160, ...K, fontSize: 40, color: PINK, opacity: Math.max(0, 1 - d / 1.4) }}>♥</div>; })}
      </div>
    </div></Abs>
    <Abs x={40} y={330}><Pop at={5.9} from={0.8}><Person p="A" n="mg_a_sns" w={440} /></Pop></Abs>
    <Abs x={150} y={760}><Pop at={7.0} from={0.8}><div style={{ background: CREAM, border: `4px solid ${SUB}`, borderRadius: 18, padding: "6px 18px", ...K, fontSize: 36, color: INK }}>ふたりとも 見た投稿</div></Pop></Abs>
  </Scene>;
};

// ════════ 3) Aさん 解約 ════════
const ACut: React.FC = () => {
  const t = now();
  const go = interpolate(t, [12.91, 13.6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <Scene k="aCut">
    <Abs x={70} y={330}><Pop at={10.95} from={0.8}><Person p="A" n="mg_a_cancel" h={560} /></Pop></Abs>
    <Abs x={470} y={360} style={{ transform: `translate(${-go * 200}px, ${go * 140}px) scale(${1 - go * 0.6})`, opacity: 1 - go }}><Pop at={11.55}><Doc w={500} label="医療保険" c="#A8C8E8" /></Pop></Abs>
    <Abs x={470} y={560} style={{ transform: `translate(${-go * 200}px, ${go * 20}px) scale(${1 - go * 0.6})`, opacity: 1 - go }}><Pop at={12.27}><Doc w={500} label="がん保険" c="#F2B8C6" /></Pop></Abs>
    <Abs x={500} y={790}><Pop at={12.89}><Chip fs={64} c={CA}>2つとも 解約</Chip></Pop></Abs>
  </Scene>;
};

// ════════ 4) Bさん ニュース → 医療費と収入 → 見直し ════════
const BRev: React.FC = () => {
  const t = now();
  const ph2 = t >= 17.9, ph3 = t >= 20.96;
  const tilt = interpolate(t, [20.14, 20.76], [0, -6], { ...clamp, easing: EXPO });
  const o1 = ph2 ? Math.max(0, 1 - (t - 17.9) / 0.3) : 1;
  return <Scene k="bRev">
    {/* ① ニュース */}
    {o1 > 0 ? <div style={{ opacity: o1 }}>
      <Abs x={40} y={330}><Pop at={13.7} from={0.8}><Person p="B" n="mg_b_news" w={480} /></Pop></Abs>
      <Abs x={540} y={380}><Pop at={14.6}>
        <div style={{ width: 460, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, overflow: "hidden", boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
          <div style={{ background: RED, color: "#fff", ...K, fontSize: 32, padding: "4px 20px" }}>NEWS</div>
          <div style={{ ...K, fontSize: 46, color: INK, padding: "16px 22px 20px", lineHeight: 1.3 }}>高額療養費制度<br /><span style={{ color: RED }}>見直し</span>へ</div>
        </div>
      </Pop></Abs>
    </div> : null}
    {/* ② てんびん：医療費と収入 */}
    {ph2 && !ph3 ? <>
      <Abs x={200} y={330} style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 40%" }}><Pop at={17.9} from={0.8}><Pic n="mg_obj_scale" w={680} /></Pop></Abs>
      <Abs x={190} y={560 + tilt * 6}><Pop at={17.41}><Chip fs={52} c={SUB}>医療費</Chip></Pop></Abs>
      <Abs x={700} y={560 - tilt * 6}><Pop at={20.14}><Chip fs={52} c={CB}>収入</Chip></Pop></Abs>
      <Abs x={0} y={870} style={{ width: 1080, textAlign: "center" }}><Pop at={20.22}><span style={{ ...K, fontSize: 40, color: INK, background: CREAM, borderRadius: 12, padding: "2px 14px" }}>働けなくなったときの収入も</span></Pop></Abs>
    </> : null}
    {/* ③ 見直し */}
    {ph3 ? <>
      <Abs x={20} y={340}><Pop at={20.96} from={0.8}><Person p="B" n="mg_b_review" w={540} /></Pop></Abs>
      <Abs x={590} y={400}><Pop at={21.06}><Doc w={400} label="医療保険" c="#A8C8E8" /></Pop></Abs>
      <Abs x={590} y={580}><Pop at={21.26}><Doc w={400} label="がん保険" c="#F2B8C6" /></Pop></Abs>
      <Abs x={920} y={380}><Check s={80} at={21.78} /></Abs>
      <Abs x={920} y={560}><Check s={80} at={21.96} /></Abs>
      <Abs x={660} y={780}><Pop at={21.86}><Chip fs={48} c={CB}>見直し</Chip></Pop></Abs>
    </> : null}
  </Scene>;
};

// ════════ 5) 2年後 乳がん → 1年休む ════════
const Two: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const flip = interpolate(t, [23.41, 24.15], [0, 2], clamp);
  return <Scene k="two">
    {/* めくれるカレンダー */}
    <Abs x={390} y={282}><div style={{ position: "relative", width: 300, height: 180, perspective: 700 }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, overflow: "hidden" }}>
        <div style={{ height: 44, background: PINK }} />
        <div style={{ ...K, fontSize: 84, color: INK, textAlign: "center", lineHeight: "126px" }}>{flip >= 1.99 ? "2年後" : flip >= 1 ? "1年後" : "今"}</div>
      </div>
      {flip < 1.99 ? <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${(flip % 1) * 170}deg)`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, opacity: flip % 1 > 0.5 ? 0 : 1 }}><div style={{ height: 44, background: PINK }} /></div> : null}
    </div></Abs>
    <Abs x={70} y={490}><Pop at={24.17} from={0.8}><Person p="A" n="mg_a_bed" h={330} /></Pop></Abs>
    <Abs x={660} y={490}><Pop at={24.37} from={0.8}><Person p="B" n="mg_b_bed" h={330} /></Pop></Abs>
    <Abs x={0} y={520} style={{ width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Pop at={24.71}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><Ribbon s={60} /><Chip fs={44} c={PINK}>乳がん</Chip></div></Pop>
      <Pop at={25.65}><Chip fs={38}>手術</Chip></Pop>
      <Pop at={26.15}><Chip fs={38}>抗がん剤</Chip></Pop>
    </Abs>
    {/* 12か月の帯 */}
    <Abs x={140} y={905}><div style={{ display: "flex", gap: 6 }}>{Array.from({ length: 12 }, (_, i) => {
      const at = 27.09 + i * 0.07; const s = t < at ? 0 : spr(f, at, 12, 200);
      return <div key={i} style={{ width: 61, height: 66, borderRadius: 10, background: i % 2 ? "#F7C9D4" : "#F2B3C2", border: `3px solid ${INK}`, transform: `scaleY(${s})`, opacity: s > 0 ? 1 : 0, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: INK }}>{i + 1}</div>;
    })}</div></Abs>
    <Abs x={0} y={848} style={{ width: 1080, textAlign: "center" }}><Pop at={27.55}><span style={{ ...K, fontSize: 42, color: INK, background: CREAM, padding: "0 16px", borderRadius: 12 }}>1年間 仕事を休む</span></Pop></Abs>
  </Scene>;
};

// ════════ 6) 医療費は上限で止まる ════════
const Med: React.FC = () => {
  const t = now();
  const g = grow(t, 29.06, 0.7);
  const cap = t >= 29.69;
  const H = 560, CAPH = 150, B0 = 950;
  const paidH = cap ? Math.min(H * g, CAPH) : H * g;
  const over = cap ? interpolate(t, [29.81, 30.47], [0, 1], { ...clamp, easing: EXPO }) : 0;
  return <Scene k="med">
    <Head>医療費（1か月）</Head>
    <Abs x={40} y={380}><Pop at={29.06}><Pic n="mg_obj_bills" w={230} /></Pop></Abs>
    <Abs x={300} y={B0 - H * g} style={{ width: 300, height: H * g, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: "#E8E2CF", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", ...K, fontSize: 36, color: SUB }}>かかった<br />医療費</div>
    </Abs>
    {/* 上限より上：払わなくていい部分 */}
    {cap ? <Abs x={300} y={B0 - H} style={{ width: 300, height: H - CAPH, opacity: over, background: "repeating-linear-gradient(45deg, rgba(91,170,62,0.18) 0 16px, rgba(255,255,255,0.4) 16px 32px)", borderRadius: "16px 16px 0 0" }} /> : null}
    <Abs x={300} y={B0 - paidH} style={{ width: 300, height: paidH, background: RED, opacity: 0.85, border: `5px solid ${INK}`, boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 34, color: "#fff", textAlign: "center", paddingTop: 34 }}>払う額</div>
    </Abs>
    <Abs x={120} y={B0} style={{ width: 760, height: 8, background: INK, borderRadius: 4 }} />
    {cap ? <>
      <Abs x={220} y={B0 - CAPH - 4} style={{ width: 600, borderTop: `6px dashed ${GRND}`, opacity: grow(t, 29.69, 0.3) }} />
      <Abs x={620} y={B0 - CAPH - 80}><Pop at={29.81}><Chip fs={34} c={GRND}>高額療養費の上限</Chip></Pop></Abs>
      <Abs x={620} y={470}><Pop at={30.47}><Chip fs={34} c={GRND} dash>払わなくていい</Chip></Pop></Abs>
      <Abs x={620} y={580}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Check s={80} at={31.37} /><Pop at={31.37}><span style={{ ...K, fontSize: 44, color: GRND }}>負担は上限まで</span></Pop></div></Abs>
    </> : null}
  </Scene>;
};

// ════════ 7) 収入は減る・生活費は止まらない ════════
const Inc: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const B0 = 925, FULL = 500;
  const shrink = interpolate(t, [34.36, 35.16], [1, 0.62], { ...clamp, easing: EXPO });
  const showExp = t >= 36.8;
  return <Scene k="inc">
    <Head>1か月のお金</Head>
    <Abs x={495} y={330} style={{ opacity: t >= 36.8 ? Math.max(0, 1 - (t - 36.8) / 0.3) : 1 }}><Pop at={32.62}><Pic n="mg_obj_salary_envelope" w={110} /></Pop></Abs>
    {/* 左：働いていた時 → 生活費に入れかわる */}
    <Abs x={150} y={B0 - FULL} style={{ width: 300, height: FULL, opacity: showExp ? 1 - grow(t, 36.8, 0.3) : 1, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", paddingTop: 30 }}>給料</div>
    </Abs>
    <Abs x={150} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>{showExp ? "毎月の出費" : "働いていた時"}</Abs>
    {showExp ? [["生活費", 300, "#F2D28A", 37.02], ["社会保険料", 110, "#F4B9A0", 37.32], ["住民税", 70, "#E8A9C0", 37.62]].reduce<{ y: number; els: React.ReactNode[] }>((acc, [l, h, c, at]) => {
      const y = acc.y - (h as number);
      const s = t < (at as number) ? 0 : spr(f, at as number, 12, 160);
      acc.els.push(<Abs key={l as string} x={150} y={y - (1 - s) * 200} style={{ width: 300, height: h as number, opacity: Math.min(1, s * 2), background: c as string, border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 36, color: INK }}>{l as string}</Abs>);
      return { y, els: acc.els };
    }, { y: B0, els: [] }).els : null}
    {/* 右：休んでいる間 */}
    {t >= 33.92 ? <Abs x={600} y={B0 - FULL * shrink} style={{ width: 300, height: FULL * shrink, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: t >= 35.36 ? "#9CC6EA" : "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 36, color: INK, textAlign: "center", paddingTop: 24, lineHeight: 1.25 }}>{t >= 35.36 ? <>傷病<br />手当金</> : "収入"}</div>
    </Abs> : null}
    {t >= 33.92 ? <Abs x={600} y={B0 - FULL} style={{ width: 300, height: FULL * (1 - shrink), border: `5px dashed ${RED}`, borderBottom: "none", borderRadius: "16px 16px 0 0", boxSizing: "border-box", opacity: shrink < 0.99 ? 1 : 0, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ ...K, fontSize: 40, color: RED }}>減る</span></Abs> : null}
    <Abs x={600} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>休んでいる間</Abs>
    <Abs x={598} y={770}><Pop at={35.46}><Chip fs={32} c={DEP}>給料の約3分の2</Chip></Pop></Abs>
    <Abs x={110} y={B0} style={{ width: 830, height: 8, background: INK, borderRadius: 4 }} />
    <Abs x={195} y={360}><Pop at={33.32}><div style={{ ...K, fontSize: 40, color: RED, background: CREAM, border: `4px solid ${RED}`, borderRadius: 14, padding: "4px 14px", textAlign: "center", lineHeight: 1.2 }}>止まらない</div></Pop></Abs>
  </Scene>;
};

// ════════ 8) Aさん 1年間の家計への影響 ════════
const ASum: React.FC = () => {
  const t = now(); const f = useCurrentFrame();
  const B0 = 960, PX = 2.2; // 1万円＝2.2px
  const h1 = 133 * PX, h2 = 70 * PX;
  const s1 = t < 40.61 ? 0 : spr(f, 40.61, 12, 150), s2 = t < 45.17 ? 0 : spr(f, 45.17, 12, 150);
  return <Scene k="aSum">
    <Abs x={90} y={262}><Pop at={38.89}><Who p="A" s={120} img="mg_a_basic" /></Pop></Abs>
    <Abs x={240} y={290}><Pop at={39.41}><span style={{ ...K, fontSize: 50, color: INK }}>1年間の 家計への影響</span></Pop></Abs>
    {/* 手取りの減少 */}
    <Abs x={200} y={B0 - h1 - (1 - s1) * 300} style={{ width: 380, height: h1, opacity: Math.min(1, s1 * 2), background: "#9CC6EA", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 36, color: INK }}>手取りの減少</div>
      <div style={{ ...K, fontSize: 60, color: INK }}>約<Count at={40.85} to={133} dur={0.8} style={{ fontSize: 76, color: RED }} />万円</div>
    </Abs>
    {/* 治療費など */}
    <Abs x={200} y={B0 - h1 - h2 - (1 - s2) * 300} style={{ width: 380, height: h2, opacity: Math.min(1, s2 * 2), background: "#F4B9A0", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 26, color: INK }}>治療費・検査・入院の食事代</div>
      <div style={{ ...K, fontSize: 54, color: INK }}>約<Count at={45.33} to={70} dur={0.6} style={{ fontSize: 66, color: RED }} />万円</div>
    </Abs>
    <Abs x={150} y={B0} style={{ width: 480, height: 8, background: INK, borderRadius: 4 }} />
    {/* 小物：治療費・検査・食事 */}
    <Abs x={640} y={B0 - h1 - h2 + 10} style={{ opacity: t > 48.11 ? Math.max(0, 1 - (t - 48.11) / 0.25) : 1 }}><div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Pop at={42.99}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Pic n="mg_obj_bills" w={86} /><Chip fs={32}>治療費</Chip></div></Pop>
      <Pop at={43.61}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Pic n="mg_obj_exam" w={86} /><Chip fs={32}>検査</Chip></div></Pop>
      <Pop at={44.45}><Chip fs={32}>入院の食事代</Chip></Pop>
    </div></Abs>
    {/* 合わせて 約200万円 */}
    {t >= 48.31 ? <>
      <Abs x={600} y={B0 - h1 - h2} style={{ width: 30, height: h1 + h2, borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 16px 16px 0", opacity: grow(t, 48.31, 0.3) }} />
      <Abs x={650} y={B0 - (h1 + h2) / 2 - 70}><Pop at={48.55}><div style={{ background: CREAM, border: `5px solid ${RED}`, borderRadius: 20, padding: "6px 20px", textAlign: "center" }}><div style={{ ...K, fontSize: 34, color: INK }}>合わせて</div><div style={{ ...K, fontSize: 70, color: RED, lineHeight: 1.1 }}>約200<span style={{ fontSize: 44 }}>万円</span></div></div></Pop></Abs>
    </> : null}
    {/* ほかにも（点線の箱が上に積まれる） */}
    {t >= 50.05 ? <Abs x={200} y={B0 - h1 - h2 - 130 - 12}><Pop at={50.05} from={0.6}><div style={{ width: 380, height: 130, border: `5px dashed ${SUB}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, background: "rgba(255,255,255,0.5)" }}>
      <Pop at={50.09}><Chip fs={30}>ウィッグ</Chip></Pop><Pop at={50.63}><Chip fs={30}>通院の交通費</Chip></Pop>
    </div></Pop></Abs> : null}
    {t >= 53.07 ? <Abs x={610} y={B0 - h1 - h2 - 120}><Pop at={53.07}><div style={{ textAlign: "left" }}><span style={{ ...K, fontSize: 40, color: RED, background: CREAM, borderRadius: 12, padding: "2px 14px" }}>いつまで？ <span style={{ fontSize: 50 }}>？</span></span></div></Pop></Abs> : null}
  </Scene>;
};

// ════════ 9) Aさん 貯金が減る・NISAが止まる ════════
const X0 = 170, X1 = 930, YT = 380, YB = 900;
const ALine: React.FC = () => {
  const t = now();
  const sav = interpolate(t, [55.39, 57.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nisaRun = interpolate(t, [54.91, 57.79], [0, 1], clamp);
  const nisaFlat = interpolate(t, [57.79, 60.77], [0, 1], clamp);
  // 貯金：高い所から下がる ／ NISA：右上がり → 横ばい
  const savPts = Array.from({ length: 21 }, (_, i) => i / 20).filter((u) => u <= sav).map((u) => [X0 + u * (X1 - X0), YT + 30 + u * 230]);
  const nx = (u: number) => X0 + u * (X1 - X0);
  const nisaPts: number[][] = [];
  for (let u = 0; u <= 0.45 * nisaRun + 1e-6; u += 0.025) nisaPts.push([nx(u), YB - 80 - u * 260]);
  if (nisaFlat > 0) nisaPts.push([nx(0.45 + 0.55 * nisaFlat), YB - 80 - 0.45 * 260]);
  const path = (p: number[][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const last = (p: number[][]) => p[p.length - 1];
  return <Scene k="aLine">
    <Head>Aさんの お金</Head>
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1000}>
      <line x1={X0} y1={YB} x2={X1} y2={YB} stroke={INK} strokeWidth={6} /><line x1={X0} y1={YT} x2={X0} y2={YB} stroke={INK} strokeWidth={6} />
      {savPts.length > 1 ? <path d={path(savPts)} fill="none" stroke={GOLDD} strokeWidth={12} strokeLinecap="round" /> : null}
      {nisaPts.length > 1 ? <path d={path(nisaPts)} fill="none" stroke={CA} strokeWidth={12} strokeLinecap="round" /> : null}
    </svg>
    {savPts.length > 1 ? <Abs x={last(savPts)[0] - 60} y={last(savPts)[1] - 76}><Chip fs={34} c={GOLDD}>貯金</Chip></Abs> : null}
    {nisaPts.length > 1 ? <Abs x={Math.min(800, last(nisaPts)[0] - 50)} y={last(nisaPts)[1] + 18}><Chip fs={34} c={CA}>NISA</Chip></Abs> : null}
    <Abs x={420} y={760}><Pop at={57.85}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Pic n="mg_obj_nisa_jar" w={80} /><Chip fs={40} c={RED}>積み立てストップ</Chip></div></Pop></Abs>
    <Abs x={X1 - 20} y={YB + 10} style={{ ...K, fontSize: 30, color: SUB }}>→</Abs>
    <Abs x={250} y={360}><Pop at={55.39}><Pic n="mg_obj_passbook_down" w={170} /></Pop></Abs>
    <Abs x={640} y={300} style={{ opacity: t > 59.92 ? 1 : 0 }}><Pop at={59.92} from={0.8}><Person p="A" n="mg_a_worry" w={360} /></Pop></Abs>
  </Scene>;
};

// ════════ 10) Bさん 穴を一時金と毎月の給付金で埋める ════════
const BFill: React.FC = () => {
  const t = now(); const f = useCurrentFrame();
  const B0 = 960, H = 203 * 2.2, W = 360, L = 130;
  const lump = 0.45 * H, mon = (H - lump) / 6;
  const s1 = t < 65.32 ? 0 : spr(f, 65.32, 12, 150);
  return <Scene k="bFill">
    <Abs x={80} y={262}><Pop at={62.92}><Who p="B" s={120} img="mg_b_basic" /></Pop></Abs>
    <Abs x={620} y={360}><Pop at={65.52} from={0.8}><Person p="B" n="mg_b_relief" h={300} tag={false} /></Pop></Abs>
    <Abs x={230} y={290}><Pop at={63.32}><span style={{ ...K, fontSize: 50, color: INK }}>同じ 約200万円の影響</span></Pop></Abs>
    {/* 点線の穴 */}
    <Abs x={L} y={B0 - H} style={{ width: W, height: H, border: `5px dashed ${RED}`, borderRadius: 14, boxSizing: "border-box", background: "rgba(232,93,74,0.06)" }} />
    {/* 一時金 */}
    <Abs x={L} y={B0 - lump - (1 - s1) * 360} style={{ width: W, height: lump, opacity: Math.min(1, s1 * 2), background: "#A8D49A", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 30, color: INK }}>がんと診断されたとき</div><div style={{ ...K, fontSize: 52, color: GRND }}>一時金</div>
    </Abs>
    {/* 毎月の給付金 */}
    {Array.from({ length: 6 }, (_, i) => {
      const at = 67.04 + i * 0.22; const s = t < at ? 0 : spr(f, at, 13, 170);
      return <Abs key={i} x={L} y={B0 - lump - (i + 1) * mon - (1 - s) * 300} style={{ width: W, height: mon, opacity: Math.min(1, s * 2), background: i % 2 ? "#C6E5B8" : "#B5DCA4", border: `4px solid ${INK}`, borderRadius: 10, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: INK }}>{i === 2 ? "毎月の給付金" : ""}</Abs>;
    })}
    <Abs x={L - 40} y={B0} style={{ width: W + 80, height: 8, background: INK, borderRadius: 4 }} />
    <Abs x={L + W / 2 - 50} y={B0 - H - 115}><Check s={100} at={69.42} /></Abs>
    {/* NISA 継続（右の小さなグラフ） */}
    {t >= 70.34 ? <Abs x={560} y={640} style={{ transform: "scale(0.85)", transformOrigin: "0% 0%" }}><Pop at={70.34} from={0.7}><div style={{ width: 460, height: 380, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, position: "relative", boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", ...K, fontSize: 36, color: INK }}>NISAの積み立て</div>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={400} height={380}>
        <path d={`M40 320 L190 250 L${190 + 160 * grow(t, 70.74, 1)} ${250 - 150 * grow(t, 70.74, 1)}`} fill="none" stroke={CB} strokeWidth={11} strokeLinecap="round" />
        <path d="M40 320 L190 250 L350 250" fill="none" stroke={CA} strokeWidth={9} strokeDasharray="14 12" opacity={0.6} />
      </svg>
      <div style={{ position: "absolute", right: 16, top: 70 }}><Pop at={71.54}><Chip fs={32} c={CB}>Bさん 継続</Chip></Pop></div>
      <div style={{ position: "absolute", right: 16, top: 262, ...K, fontSize: 28, color: CA }}>Aさん</div>
    </div></Pop></Abs> : null}
  </Scene>;
};

// ════════ 11) Bさん 不安が軽くなった分 ════════
const BTime: React.FC = () => {
  const t = now();
  const w = interpolate(t, [73.02, 73.76], [1, 0.3], { ...clamp, easing: EXPO });
  return <Scene k="bTime">
    <Head>Bさん</Head>
    <Abs x={160} y={380}><Pop at={72.22}><div>
      <div style={{ ...K, fontSize: 40, color: INK, marginBottom: 10 }}>お金の不安</div>
      <div style={{ width: 760, height: 70, borderRadius: 35, border: `5px solid ${INK}`, background: "#fff", overflow: "hidden" }}><div style={{ width: `${w * 100}%`, height: "100%", background: "#F4B9A0" }} /></div>
    </div></Pop></Abs>
    <Abs x={640} y={360}><Pop at={73.12}><Chip fs={40} c={CB}>軽くなった</Chip></Pop></Abs>
    <Abs x={480} y={500}><Pop at={73.92} from={0.8}><Pic n="mg_b_child" w={480} /></Pop></Abs>
    <Abs x={170} y={620}><Pop at={73.86}><Chip fs={52} c={CB}>治療</Chip></Pop></Abs>
    <Abs x={170} y={770}><Pop at={74.38}><Chip fs={52} c={PINK}>子どもとの時間</Chip></Pop></Abs>
    {[0, 1, 2].map((i) => <Abs key={i} x={560 + i * 140} y={480 + (i % 2) * 70 - Math.max(0, t - 75.06 - i * 0.2) * 40}><Pop at={75.06 + i * 0.2}><span style={{ ...K, fontSize: 60, color: PINK }}>♥</span></Pop></Abs>)}
  </Scene>;
};

// ════════ 12) 医療費は抑えられる／収入は補えない ════════
const Cmp: React.FC = () => (
  <Scene k="cmp">
    <Head>高額療養費制度で</Head>
    {[[110, "医療費", "抑えられる", 78.51, GRND, true], [570, "働けない間の収入", "補えない", 80.79, RED, false]].map(([x, a, b, at, c, ok]) => (
      <Abs key={a as string} x={x as number} y={380}><Pop at={at as number}><div style={{ width: 400, height: 520, background: "#fff", border: `5px solid ${c}`, borderRadius: 26, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
        <div style={{ ...K, fontSize: (a as string).length > 4 ? 42 : 56, color: INK, textAlign: "center", lineHeight: 1.2, padding: "0 16px" }}>{a as string}</div>
        <div style={{ ...K, fontSize: 50, color: SUB }}>↓</div>
        {ok ? <Check s={110} at={(at as number) + 0.5} /> : <XMark s={110} at={81.27} />}
        <div style={{ ...K, fontSize: 52, color: c as string }}>{b as string}</div>
      </div></Pop></Abs>
    ))}
  </Scene>
);

// ════════ 13) 入る／入らない どちらも正解とは限らない ════════
const Bal: React.FC = () => {
  const t = now();
  const sway = Math.sin((t - 82.63) * 2.2) * 3 * Math.exp(-(t - 82.63) * 0.4);
  return <Scene k="bal">
    <Abs x={340} y={560} style={{ transform: `rotate(${sway * 0.6}deg)` }}><Pic n="mg_obj_scale" w={400} /></Abs>
    <Abs x={140} y={330}><div style={{ position: "relative", width: 800, height: 600 }}>
      <div style={{ position: "absolute", left: 392, top: 90, width: 16, height: 420, background: GOLDD, borderRadius: 8, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 290, top: 500, width: 220, height: 28, background: GOLDD, borderRadius: 14, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 370, top: 64, width: 60, height: 60, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}`, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 40, top: 86, width: 720, transform: `rotate(${sway}deg)` }}>
        <div style={{ width: 720, height: 18, background: GOLD, border: `4px solid ${GOLDD}`, borderRadius: 9, opacity: has("mg_obj_scale") ? 0 : 1 }} />
        {[[0, "入る", 83.11], [720, "入らない", 84.53]].map(([x, l, at]) => (
          <div key={l as string} style={{ position: "absolute", left: (x as number) - 150, top: 18, width: 300, textAlign: "center", transform: `rotate(${-sway}deg)`, transformOrigin: "50% 0%" }}>
            <div style={{ width: 4, height: 110, background: GOLDD, margin: "0 auto", opacity: has("mg_obj_scale") ? 0 : 1 }} />
            <Pop at={at as number}><div style={{ display: "inline-block", width: 240, padding: "16px 0", background: "#fff", border: `5px solid ${INK}`, borderRadius: 20, ...K, fontSize: 52, color: INK }}>{l as string}</div></Pop>
            <Pop at={(at as number) + 0.6}><div style={{ ...K, fontSize: 36, color: SUB, marginTop: 10 }}>だけが正解<br />ではない</div></Pop>
          </div>
        ))}
      </div>
    </div></Abs>
  </Scene>;
};

// ════════ 14) 今ある資産＋国の保障で どこまで守れる？ ════════
const End: React.FC = () => {
  const t = now(); const f = useCurrentFrame();
  const B0 = 960, W = 380, L = 150;
  const sa = t < 87.58 ? 0 : spr(f, 87.58, 12, 150), sk = t < 88.12 ? 0 : spr(f, 88.12, 12, 150);
  const fin = t >= 90.98;
  return <Scene k="end">
    <Head>生活を守るお金</Head>
    {/* 必要なお金（点線） */}
    <Abs x={L} y={B0 - 600} style={{ width: W, height: 600, border: `5px dashed ${SUB}`, borderRadius: 16, boxSizing: "border-box", opacity: grow(t, 86.62, 0.4) }}>
      <div style={{ ...K, fontSize: 34, color: SUB, textAlign: "center", paddingTop: 16 }}>治療中の生活に<br />必要なお金</div>
    </Abs>
    {/* 国の保障（下） */}
    <Abs x={L} y={B0 - 190 - (1 - sk) * 300} style={{ width: W, height: 190, opacity: Math.min(1, sk * 2), background: "#A8D49A", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 44, color: INK }}>国の保障</div><div style={{ ...K, fontSize: 26, color: INK }}>高額療養費・傷病手当金</div>
    </Abs>
    {/* 今ある資産（上） */}
    <Abs x={L} y={B0 - 190 - 170 - (1 - sa) * 300} style={{ width: W, height: 170, opacity: Math.min(1, sa * 2), background: "#F2D28A", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 44, color: INK }}>今ある資産</div><div style={{ ...K, fontSize: 28, color: INK }}>貯金・NISA など</div>
    </Abs>
    <Abs x={L - 40} y={B0} style={{ width: W + 80, height: 8, background: INK, borderRadius: 4 }} />
    {/* どこまで？ */}
    <Abs x={L + W + 20} y={B0 - 600} style={{ width: 24, height: 600 - 360, borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 14px 14px 0", opacity: grow(t, 89.32, 0.3) }} />
    <Abs x={L + W + 70} y={B0 - 600 + 70} style={{ opacity: fin ? Math.max(0, 1 - (t - 90.98) / 0.25) : 1 }}><Pop at={89.44}><div style={{ ...K, fontSize: 50, color: RED, lineHeight: 1.25 }}>どこまで<br />守れる？</div></Pop></Abs>
    {fin ? <Abs x={630} y={420}><Pop at={91.1}><div style={{ background: CREAM, border: `5px solid ${GOLDD}`, borderRadius: 22, padding: "10px 24px", ...K, fontSize: 46, color: INK, textAlign: "center", lineHeight: 1.3 }}>まずは<br /><span style={{ color: GOLDD }}>そこから</span></div></Pop></Abs> : null}
    {fin ? <Abs x={575} y={640}><Pop at={91.22} from={0.8}><Pic n="mg_cover" w={420} /></Pop></Abs> : null}
  </Scene>;
};

// ════════ 注記（30px以上・背景つき・左下の安全な所） ════════
const NOTES: [number, number, React.ReactNode][] = [
  [3.24, 10.85, <>※年収350万円（月給27万円＋賞与26万円）・<br />協会けんぽの会社員の例</>],
  [29.01, 32.42, <>※高額療養費は2026年8月から見直し、<br />2027年8月にも変更予定（厚生労働省）</>],
  [32.52, 38.32, <>※傷病手当金は給料の約3分の2・<br />最長1年6か月（全国健康保険協会）</>],
  [39.07, 54.51, <>※金額は1つの試算例。手取りの減少は<br />傷病手当金を受け取ったうえでの減り方</>],
  [63.22, 72.02, <>※がん保険の給付の内容・金額は<br />商品によって異なる</>],
];
const Notes: React.FC = () => {
  const t = now();
  return <>{NOTES.map(([a, b, n], i) => t >= a && t <= b + 0.3 ? <Abs key={i} x={80} y={1172} style={{ opacity: Math.min(1, (t - a) / 0.25) * (t > b ? 1 - (t - b) / 0.3 : 1) }}><Note>{n}</Note></Abs> : null)}</>;
};

// ════════ 効果音（u01〜u11 だけ・落ち着いた鳴らし方） ════════
const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const pops = [0.7, 0.95, 3.14, 3.54, 4.28, 4.84, 5.6, 6.2, 10.95, 11.55, 12.27, 14.6, 18, 20.14, 21.06, 21.26, 24.17, 24.71, 25.65, 26.15, 29.81, 33.92, 35.46, 37.02, 37.32, 37.62, 42.99, 43.61, 44.45, 50.09, 50.63, 65.32, 67.04, 73.86, 74.38, 78.51, 80.79, 83.11, 84.53, 87.58, 88.12];
  const c = [
    { file: "user/u11", at: 0, volume: 0.15 }, // 冒頭の警告音1（0秒から声と重ねる）
    ...pops.map((t) => sf("u02s", t)),
    ...[21.78, 21.96, 31.37, 69.42, 79.01].map((t) => sf("u03s", t, 0.14)),
    ...[SC.prem[0], SC.sns[0], SC.aCut[0], SC.bRev[0], SC.two[0], SC.med[0], SC.inc[0], SC.aSum[0], SC.aLine[0], SC.bFill[0], SC.bTime[0], SC.cmp[0], SC.bal[0], SC.end[0]].map((t) => sf("u05s", t, 0.1)),
    sf("u03s", 40.85, 0.14), sf("u03s", 45.33, 0.14), sf("u04", 48.55, 0.14), sf("u10s", 57.85, 0.12), sf("u10s", 81.27, 0.12), sf("u03s", 91.1, 0.14),
  ];
  return c.filter((x) => x.at === 0 || x.at >= 30);
};

export const GanMama2Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("gan-moshi-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <Cover /><Prem /><Sns /><ACut /><BRev /><Two /><Med /><Inc /><ASum /><ALine /><BFill /><BTime /><Cmp /><Bal /><End />
    {/* 字幕の箱 y1000–1146（いいね列・下の帯に入らない） */}
    <div style={{ position: "absolute", left: 90, width: 900, top: 1000, height: 146, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <TypeCap subs={SUBS} end={GM2_END} top={1013} />
    <Notes />
  </AbsoluteFill>
);
