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
//  声：public/gan-moshi-narration.wav（120.19秒 → 間を54か所0.1秒に詰めて82.5秒 → 「改悪」を情熱大陸の声で「見直される」に差し替え（+0.68秒）81.69秒 → 12/29「間がなさすぎる」で間を戻した（文の区切り0.38・場面0.55・読点0.16〜0.24秒）92.39秒）
//  12/29 たいちさん「今ある絵を使うなら図解のみ」→ 昔の絵は使わない。mg_* の絵が届いたら自動で出る（届くまでは図だけ）
//  落ち着いた見せ方（ハンコ・ゆれ・赤い点滅なし）。Aさん＝ピンク、Bさん＝水色。真ん中は家計を水槽で見せる
// ════════════════════════════════════════════════════════════════════
const CA = "#E2727F", CB = DEP, GRND = "#3F7F2A"; // Aさん＝ピンクの服・Bさん＝水色の服（絵に合わせる 12/29）

const LINES: [string, string][] = [
  ["v1", "もしも 30代のママが|がんになったら"], ["v2", "ふたりとも35歳の会社員|子どもはひとり"],
  ["v3", "ある日 SNSで|高額療養費制度があるから"], ["v4", "~保険はいらない~|という投稿を見ました"],
  ["v5", "Aさんは|医療保険とがん保険を~解約~"], ["v6", "一方 Bさんは|高額療養費制度が"], ["v7", "見直されるというニュースも|目にしました"],
  ["v8", "医療費はもちろん"], ["v9", "働けなくなったときの|収入も気になり"], ["v10", "今の保険を|~見直す~ことにしました"],
  ["v11", "その2年後|ふたりとも乳がんに"], ["v12", "手術と抗がん剤の治療で|1年間"], ["v13", "~仕事を休む~ことに"],
  ["v14", "高額療養費制度のおかげで|医療費の負担は抑えられました"], ["v15", "しかし 働けない間の|~収入は減って~しまいます"],
  ["v16", "傷病手当金をもらっても"], ["v17", "毎月の生活費は~止まりません~"],
  ["v18", "Aさんは 1年間で|手取りが約!133万円!減少"], ["v19", "さらに 治療費や検査"], ["v20", "入院の食事代で|約!70万円!の出費"],
  ["v21", "合わせて 家計への影響は|約!200万円!"], ["v22", "ほかにもウィッグや|通院の交通費などのお金もかかります"], ["v23", "~いつ治るか~もわかりません"],
  ["v24", "足りない分は|貯金から補い"], ["v25", "続けてきたNISAの積み立ても|~一旦ストップ~"], ["v26", "治療に専念したいのに"], ["v27", "これからの生活にも|~不安~を感じるようになりました"],
  ["v28", "一方 Bさんは"], ["v29", "がんと診断されたときの|*一時金*と"], ["v30", "治療中の|*毎月の給付金*で"], ["v31", "収入の減少や治療費を|補うことができました"],
  ["v32", "NISAの積み立ても*継続*"], ["v33", "~お金の不安が軽くなった~分"], ["v34", "治療や子どもとの時間を|大切にすることができました"],
  ["v35", "高額療養費制度で|医療費は抑えられても"], ["v36", "働けなくなったときの収入まで|~補えるわけではありません~"],
  ["v37", "保険に入ることが正解でも"], ["v38", "入らないことが正解でもない"],
  ["v39", "大切なのは|今ある資産と国の保障で"], ["v40", "~どこまで生活を守れるのか~"], ["v41", "まずは そこから|~自分ごと~で考えてみてください"],
];
// 詰めた声の各行の始まり（faster-whisper の単語の時刻）
const VOICE: Record<string, number> = {
  v1: 0.0, v2: 2.2, v3: 5.05, v4: 7.81, v5: 10.12, v6: 12.87, v7: 14.93, v8: 17.16, v9: 18.27, v10: 20.21,
  v11: 22.38, v12: 24.82, v13: 26.71, v14: 28.18, v15: 31.68, v16: 34.52, v17: 35.96, v18: 38.05, v19: 41.71, v20: 43.07,
  v21: 45.97, v22: 48.75, v23: 52.23, v24: 53.85, v25: 55.88, v26: 57.81, v27: 59.2, v28: 62.08, v29: 63.22, v30: 65.1,
  v31: 66.89, v32: 69.7, v33: 71.37, v34: 73.03, v35: 76.38, v36: 78.94, v37: 81.84, v38: 83.5, v39: 85.48, v40: 88.12, v41: 90.15,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 92.25);
export const GM2_END = VOICE_END + 0.36;
export const GANMAMA2_FRAMES = Math.ceil(GM2_END * 30);

// 場面（始まり・終わり）
const SC = {
  cover: [0, 2.12], prem: [2.12, 4.95], sns: [4.95, 10.04], aCut: [10.04, 12.79], bRev: [12.79, 22.28], two: [22.28, 28.07],
  med: [28.07, 31.61], inc: [31.61, 37.97], aSum: [37.97, 53.77], aLine: [53.77, 61.98], bFill: [61.98, 71.29], bTime: [71.29, 76.3],
  cmp: [76.3, 81.78], bal: [81.78, 85.41], end: [85.41, 99],
} as const;
type SK = keyof typeof SC;

// 場面の出入り（下からふわっと入って、上へ抜ける）
// 寄って次の場面へ（中に入っていくカメラ）・同じ水槽のまま続く場面はふわっと入れかえ（12/29「見せ方の工夫」）
const ZOOM_OUT: Partial<Record<SK, [number, number]>> = { cover: [540, 840], sns: [730, 620], two: [250, 660], bTime: [700, 700] };
const ZOOM_IN: SK[] = ["prem", "aCut", "med", "cmp"];
const MATCH_OUT: SK[] = ["aSum"], MATCH_IN: SK[] = ["aLine"];
const Scene: React.FC<{ k: SK; children: React.ReactNode }> = ({ k, children }) => {
  const f = useCurrentFrame(); const t = tt(f);
  const [a, b] = SC[k];
  if (t < a - 0.02 || t > b + 0.4) return null;
  const i = a <= 0.01 ? 1 : interpolate(t, [a, a + 0.4], [0, 1], { ...clamp, easing: EXPO });
  const o = interpolate(t, [b, b + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const zo = ZOOM_OUT[k];
  if (zo || ZOOM_IN.includes(k) || MATCH_OUT.includes(k) || MATCH_IN.includes(k)) {
    const sIn = ZOOM_IN.includes(k) ? 0.86 + 0.14 * i : 1;
    const sOut = zo ? 1 + 0.9 * o : 1;
    const opIn = ZOOM_IN.includes(k) || MATCH_IN.includes(k) ? i : Math.min(1, i * 1.6);
    const ty = ZOOM_IN.includes(k) || MATCH_IN.includes(k) ? 0 : (1 - i) * 70;
    const tyOut = zo || MATCH_OUT.includes(k) ? 0 : -o * 90;
    const opOut = zo ? 1 - interpolate(t, [b + 0.1, b + 0.35], [0, 1], clamp) : 1 - o;
    const z = 1; // 画面全体のゆっくり寄りは使わない（12/16）
    return <div style={{ position: "absolute", inset: 0, opacity: opIn * opOut, transform: `translateY(${ty + tyOut}px) scale(${z * sIn * sOut})`, transformOrigin: zo && o > 0 ? `${zo[0]}px ${zo[1]}px` : "50% 45%" }}>{children}</div>;
  }
  const z = 1; // 画面全体のゆっくり寄りは使わない（12/16）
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
const Head: React.FC<{ children: React.ReactNode; y?: number; k?: SK }> = ({ children, y = 272, k }) => {
  const t = now(); const p = k ? interpolate(t, [SC[k][0] + 0.3, SC[k][0] + 0.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return <>
    <div style={{ position: "absolute", left: 80, right: 80, top: y, textAlign: "center", ...K, fontSize: 52, color: INK }}>{children}</div>
    {k ? <svg style={{ position: "absolute", left: 340, top: y + 66 }} width={400} height={24} viewBox="0 0 400 24"><path d="M6 14 C60 4 110 22 170 12 S280 4 330 13 S380 16 394 10" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - p)} opacity={0.85} /></svg> : null}
  </>;
};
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
    <div style={{ position: "absolute", left: 0, right: 0, top: 368, textAlign: "center" }}><Rise at={0.2} text="30代のママが" style={{ ...K, fontSize: 84, color: INK }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 478, textAlign: "center", transform: `scale(${punch(f, 1.05, 0.06)})` }}><Rise at={0.95} text="がんになったら" style={{ ...K, fontSize: 84, color: INK }} /></div>
    {[0, 1].map((side) => { const sp = spr(f, 0.25 + side * 0.18, 13, 120); return <Abs key={side} x={110 + side * 430 + (1 - sp) * (side ? 620 : -620)} y={600} style={{ width: 430, height: 490, overflow: "hidden", opacity: Math.min(1, sp * 2) }}><div style={{ marginLeft: -side * 430 }}><Pic n="mg_cover" w={860} /></div></Abs>; })}
    {t > 1.3 ? <><Abs x={330} y={600}><Pop at={1.3}><Ribbon s={80} /></Pop></Abs><Abs x={700} y={600}><Pop at={1.4}><Ribbon s={80} /></Pop></Abs></> : null}
  </Scene>;
};

// ════════ 1) 前提 ════════
const Prem: React.FC = () => {
  const t = now();
  const coins = t > 4.77 ? [0, 1, 2].map((i) => { const d = (t - 4.77 - i * 0.3) % 0.9; return d < 0 ? null : <div key={i} style={{ position: "absolute", left: 60 + i * 22, top: -50 + d * 110, width: 38, height: 38, borderRadius: "50%", background: GOLD, border: `4px solid ${GOLDD}`, opacity: d < 0.55 ? 1 : Math.max(0, 1 - (d - 0.55) / 0.25) }} />; }) : null;
  return <Scene k="prem">
    <Head k="prem">ふたりの<span style={{ color: GOLDD }}>前提</span></Head>
    <Abs x={110} y={350}><Pop at={2.2} from={0.8}><Person p="A" n="mg_a_basic" h={430} /></Pop></Abs>
    <Abs x={780} y={350}><Pop at={2.35} from={0.8}><Person p="B" n="mg_b_basic" h={430} /></Pop></Abs>
    <Abs x={0} y={370} style={{ width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <Pop at={2.6}><Chip fs={46}>35歳</Chip></Pop>
      <Pop at={3.44}><Chip fs={46}>会社員</Chip></Pop>
      <Pop at={4}><Chip fs={46}>子ども1人</Chip></Pop>
    </Abs>
    <Abs x={370} y={700}><Pop at={4.77}><div style={{ display: "flex", alignItems: "center", gap: 6 }}>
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
        <div style={{ position: "absolute", left: 20, top: 96, right: 20 }}><Pop at={5.37} from={0.7}>
          <div style={{ background: "#fff", borderRadius: 26, padding: "22px 22px 18px", boxShadow: "0 6px 14px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 58, height: 58, borderRadius: "50%", background: "#C9CED9" }} /><div style={{ width: 150, height: 18, borderRadius: 9, background: "#D9DCE5" }} /></div>
            <div style={{ marginTop: 18, ...K, fontSize: 38, color: INK, lineHeight: 1.35 }}>高額療養費が<br />あるから</div>
            <div style={{ marginTop: 6, ...K, fontSize: 44, color: RED, lineHeight: 1.3, opacity: t > 7.81 ? 1 : 0, transform: `scale(${t > 7.81 ? punch(fr, 7.81, 0.08) : 1})`, transformOrigin: "0% 50%" }}>保険はいらない</div>
            <div style={{ marginTop: 16, display: "flex", gap: 24, alignItems: "center", ...K, fontSize: 30, color: PINK }}>
              <span>♥ <Count at={8.06} to={12480} dur={1.3} style={{ fontSize: 30, color: PINK }} /></span>
              <span style={{ color: SUB }}>↻ <Count at={8.27} to={3210} dur={1.2} style={{ fontSize: 30, color: SUB }} /></span>
            </div>
          </div>
        </Pop></div>
        {[0, 1, 2, 3, 4].map((i) => { const d = t - 8.17 - i * 0.25; if (d < 0) return null; return <div key={i} style={{ position: "absolute", left: 60 + i * 60, top: 560 - d * 160, ...K, fontSize: 40, color: PINK, opacity: Math.max(0, 1 - d / 1.4) }}>♥</div>; })}
      </div>
    </div></Abs>
    <Abs x={40} y={330}><Pop at={5.07} from={0.8}><Person p="A" n="mg_a_sns" w={440} /></Pop></Abs>
    <Abs x={150} y={760}><Pop at={6.17} from={0.8}><div style={{ background: CREAM, border: `4px solid ${SUB}`, borderRadius: 18, padding: "6px 18px", ...K, fontSize: 36, color: INK }}>ふたりとも 見た投稿</div></Pop></Abs>
  </Scene>;
};

// ════════ 3) Aさん 解約 ════════
const ACut: React.FC = () => {
  const t = now();
  const go = interpolate(t, [12.08, 12.77], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <Scene k="aCut">
    <Abs x={70} y={330}><Pop at={10.12} from={0.8}><Person p="A" n="mg_a_cancel" h={560} /></Pop></Abs>
    <Abs x={470} y={360} style={{ transform: `translate(${-go * 200}px, ${go * 140}px) scale(${1 - go * 0.6})`, opacity: 1 - go }}><Pop at={10.71}><Doc w={500} label="医療保険" c="#A8C8E8" /></Pop></Abs>
    <Abs x={470} y={560} style={{ transform: `translate(${-go * 200}px, ${go * 20}px) scale(${1 - go * 0.6})`, opacity: 1 - go }}><Pop at={11.44}><Doc w={500} label="がん保険" c="#F2B8C6" /></Pop></Abs>
    <Abs x={500} y={790}><Pop at={12.05}><Chip fs={64} c={CA}>2つとも 解約</Chip></Pop></Abs>
  </Scene>;
};

// ════════ 4) Bさん ニュース → 医療費と収入 → 見直し ════════
const BRev: React.FC = () => {
  const t = now();
  const ph2 = t >= 17.07, ph3 = t >= 20.12;
  const tilt = interpolate(t, [19.3, 19.93], [0, -6], { ...clamp, easing: EXPO });
  const o1 = ph2 ? Math.max(0, 1 - (t - 17.07) / 0.3) : 1;
  return <Scene k="bRev">
    {/* ① ニュース */}
    {o1 > 0 ? <div style={{ opacity: o1 }}>
      <Abs x={40} y={330}><Pop at={12.87} from={0.8}><Person p="B" n="mg_b_news" w={480} /></Pop></Abs>
      <Abs x={540} y={380}><Pop at={13.77}>
        <div style={{ width: 460, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, overflow: "hidden", boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
          <div style={{ background: RED, color: "#fff", ...K, fontSize: 32, padding: "4px 20px" }}>NEWS</div>
          <div style={{ ...K, fontSize: 46, color: INK, padding: "16px 22px 20px", lineHeight: 1.3 }}>高額療養費制度<br /><span style={{ color: RED }}>見直し</span>へ</div>
        </div>
      </Pop></Abs>
    </div> : null}
    {/* ② てんびん：医療費と収入 */}
    {ph2 && !ph3 ? <>
      <Abs x={200} y={330} style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 40%" }}><Pop at={17.07} from={0.8}><Pic n="mg_obj_scale" w={680} /></Pop></Abs>
      <Abs x={190} y={560 + tilt * 6}><Pop at={16.57}><Chip fs={52} c={SUB}>医療費</Chip></Pop></Abs>
      <Abs x={700} y={560 - tilt * 6}><Pop at={19.3}><Chip fs={52} c={CB}>収入</Chip></Pop></Abs>
      <Abs x={0} y={870} style={{ width: 1080, textAlign: "center" }}><Pop at={19.39}><span style={{ ...K, fontSize: 40, color: INK, background: CREAM, borderRadius: 12, padding: "2px 14px" }}>働けなくなったときの収入も</span></Pop></Abs>
    </> : null}
    {/* ③ 見直し */}
    {ph3 ? <>
      <Abs x={20} y={340}><Pop at={20.12} from={0.8}><Person p="B" n="mg_b_review" w={540} /></Pop></Abs>
      <Abs x={590} y={400}><Pop at={20.23}><Doc w={400} label="医療保険" c="#A8C8E8" /></Pop></Abs>
      <Abs x={590} y={580}><Pop at={20.43}><Doc w={400} label="がん保険" c="#F2B8C6" /></Pop></Abs>
      <Abs x={920} y={380}><Check s={80} at={20.95} /></Abs>
      <Abs x={920} y={560}><Check s={80} at={21.12} /></Abs>
      <Abs x={660} y={780}><Pop at={21.03}><Chip fs={48} c={CB}>見直し</Chip></Pop></Abs>
    </> : null}
  </Scene>;
};

// ════════ 5) 2年後 乳がん → 1年休む ════════
const Two: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const flip = interpolate(t, [22.57, 23.32], [0, 2], clamp);
  return <Scene k="two">
    {/* めくれるカレンダー */}
    <Abs x={390} y={282}><div style={{ position: "relative", width: 300, height: 180, perspective: 700 }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, overflow: "hidden" }}>
        <div style={{ height: 44, background: PINK }} />
        <div style={{ ...K, fontSize: 84, color: INK, textAlign: "center", lineHeight: "126px" }}>{flip >= 1.99 ? "2年後" : flip >= 1 ? "1年後" : "今"}</div>
      </div>
      {flip < 1.99 ? <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${(flip % 1) * 170}deg)`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, opacity: flip % 1 > 0.5 ? 0 : 1 }}><div style={{ height: 44, background: PINK }} /></div> : null}
    </div></Abs>
    <Abs x={70} y={490}><Pop at={23.34} from={0.8}><Person p="A" n="mg_a_bed" h={330} /></Pop></Abs>
    <Abs x={660} y={490}><Pop at={23.54} from={0.8}><Person p="B" n="mg_b_bed" h={330} /></Pop></Abs>
    <Abs x={0} y={520} style={{ width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Pop at={23.88}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><Ribbon s={60} /><Chip fs={44} c={PINK}>乳がん</Chip></div></Pop>
      <Pop at={24.82}><Chip fs={38}>手術</Chip></Pop>
      <Pop at={25.32}><Chip fs={38}>抗がん剤</Chip></Pop>
    </Abs>
    {/* 12か月の帯 */}
    <Abs x={140} y={905}><div style={{ display: "flex", gap: 6 }}>{Array.from({ length: 12 }, (_, i) => {
      const at = 26.25 + i * 0.07; const s = t < at ? 0 : spr(f, at, 12, 200);
      return <div key={i} style={{ width: 61, height: 66, borderRadius: 10, background: i % 2 ? "#F7C9D4" : "#F2B3C2", border: `3px solid ${INK}`, transform: `scaleY(${s})`, opacity: s > 0 ? 1 : 0, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 24, color: INK }}>{i + 1}</div>;
    })}</div></Abs>
    <Abs x={0} y={848} style={{ width: 1080, textAlign: "center" }}><Pop at={26.71}><span style={{ ...K, fontSize: 42, color: INK, background: CREAM, padding: "0 16px", borderRadius: 12 }}>1年間 仕事を休む</span></Pop></Abs>
  </Scene>;
};

// ════════ 6) 医療費は上限で止まる ════════
const Med: React.FC = () => {
  const t = now();
  const g = grow(t, 28.23, 0.7);
  const cap = t >= 28.86;
  const H = 560, CAPH = 150, B0 = 950;
  const paidH = cap ? Math.min(H * g, CAPH) : H * g;
  const over = cap ? interpolate(t, [28.98, 29.64], [0, 1], { ...clamp, easing: EXPO }) : 0;
  return <Scene k="med">
    <Head k="med">医療費（1か月）</Head>
    <Abs x={40} y={380}><Pop at={28.23}><Pic n="mg_obj_bills" w={230} /></Pop></Abs>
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
      <Abs x={220} y={B0 - CAPH - 4} style={{ width: 600, borderTop: `6px dashed ${GRND}`, opacity: grow(t, 28.86, 0.3) }} />
      <Abs x={620} y={B0 - CAPH - 80}><Pop at={28.98}><Chip fs={34} c={GRND}>高額療養費の上限</Chip></Pop></Abs>
      <Abs x={620} y={470}><Pop at={29.64}><Chip fs={34} c={GRND} dash>払わなくていい</Chip></Pop></Abs>
      <Abs x={620} y={580}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Check s={80} at={30.54} /><Pop at={30.54}><span style={{ ...K, fontSize: 44, color: GRND }}>負担は上限まで</span></Pop></div></Abs>
    </> : null}
  </Scene>;
};

// ════════ 7) 収入は減る・生活費は止まらない ════════
const Inc: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const B0 = 925, FULL = 500;
  const shrink = interpolate(t, [33.52, 34.32], [1, 0.62], { ...clamp, easing: EXPO });
  const showExp = t >= 35.96;
  return <Scene k="inc">
    <Head k="inc">1か月のお金</Head>
    <Abs x={495} y={330} style={{ opacity: t >= 35.96 ? Math.max(0, 1 - (t - 35.96) / 0.3) : 1 }}><Pop at={31.79}><Pic n="mg_obj_salary_envelope" w={110} /></Pop></Abs>
    {/* 左：働いていた時 → 生活費に入れかわる */}
    <Abs x={150} y={B0 - FULL} style={{ width: 300, height: FULL, opacity: showExp ? 1 - grow(t, 35.96, 0.3) : 1, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", paddingTop: 30 }}>給料</div>
    </Abs>
    <Abs x={150} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>{showExp ? "毎月の出費" : "働いていた時"}</Abs>
    {showExp ? [["生活費", 300, "#F2D28A", 36.18], ["社会保険料", 110, "#F4B9A0", 36.48], ["住民税", 70, "#E8A9C0", 36.78]].reduce<{ y: number; els: React.ReactNode[] }>((acc, [l, h, c, at]) => {
      const y = acc.y - (h as number);
      const s = t < (at as number) ? 0 : spr(f, at as number, 12, 160);
      acc.els.push(<Abs key={l as string} x={150} y={y - (1 - s) * 200} style={{ width: 300, height: h as number, opacity: Math.min(1, s * 2), background: c as string, border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 36, color: INK }}>{l as string}</Abs>);
      return { y, els: acc.els };
    }, { y: B0, els: [] }).els : null}
    {/* 右：休んでいる間 */}
    {t >= 33.08 ? <Abs x={600} y={B0 - FULL * shrink} style={{ width: 300, height: FULL * shrink, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: t >= 34.52 ? "#9CC6EA" : "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 36, color: INK, textAlign: "center", paddingTop: 24, lineHeight: 1.25 }}>{t >= 34.52 ? <>傷病<br />手当金</> : "収入"}</div>
    </Abs> : null}
    {t >= 33.08 ? <Abs x={600} y={B0 - FULL} style={{ width: 300, height: FULL * (1 - shrink), border: `5px dashed ${RED}`, borderBottom: "none", borderRadius: "16px 16px 0 0", boxSizing: "border-box", opacity: shrink < 0.99 ? 1 : 0, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ ...K, fontSize: 40, color: RED }}>減る</span></Abs> : null}
    <Abs x={600} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>休んでいる間</Abs>
    <Abs x={598} y={770}><Pop at={34.62}><Chip fs={32} c={DEP}>給料の約3分の2</Chip></Pop></Abs>
    <Abs x={110} y={B0} style={{ width: 830, height: 8, background: INK, borderRadius: 4 }} />
    <Abs x={195} y={360}><Pop at={32.48}><div style={{ ...K, fontSize: 40, color: RED, background: CREAM, border: `4px solid ${RED}`, borderRadius: 14, padding: "4px 14px", textAlign: "center", lineHeight: 1.2 }}>止まらない</div></Pop></Abs>
  </Scene>;
};

// ════════ 水槽（家計を水の量で見せる・12/29 たいちさん「図解が普通すぎる」） ════════
const TX = 150, TY = 430, TW = 430, TH = 540; // Aさん・Bさんで同じ水槽の位置
const LV0 = 0.92; // 最初の水の高さ
const PXM = 2 / TH; // 1万円＝2px
const Tank: React.FC<{ x?: number; y?: number; w?: number; h?: number; lv: number; label: string; c?: string; c2?: string; mark?: number; lost?: [number, number] }> = ({ x = TX, y = TY, w = TW, h = TH, lv, label, c = "#8EC5EA", c2 = "#B7DBF4", mark, lost }) => {
  const t = now();
  const top = h * (1 - lv);
  const wave = (ph: number, amp: number) => {
    const pts = Array.from({ length: 23 }, (_, i) => { const xx = (i / 22) * w; return `${i ? "L" : "M"}${xx.toFixed(1)} ${(top + Math.sin(i / 22 * Math.PI * 3 + t * 2.6 + ph) * amp).toFixed(1)}`; }).join(" ");
    return `${pts} L${w} ${h} L0 ${h} Z`;
  };
  return <Abs x={x} y={y} style={{ width: w, height: h }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "0 0 34px 34px", background: "rgba(255,255,255,0.6)", overflow: "hidden" }}>
      {lost ? <div style={{ position: "absolute", left: 0, right: 0, top: h * (1 - lost[0]), height: h * (lost[0] - lost[1]), background: "repeating-linear-gradient(45deg, rgba(232,93,74,0.13) 0 14px, rgba(255,255,255,0) 14px 28px)" }} /> : null}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={w} height={h}>
        <path d={wave(1.3, 5)} fill={c2} /><path d={wave(0, 7)} fill={c} opacity={0.92} />
      </svg>
      {[0, 1, 2, 3, 4].map((i) => { const d = (t * 0.35 + i * 0.21) % 1; const by = h - 30 - d * (h - top - 40); return by > top + 12 ? <div key={i} style={{ position: "absolute", left: w * (0.18 + i * 0.16) + Math.sin(t * 3 + i) * 6, top: by, width: 14 + (i % 2) * 6, height: 14 + (i % 2) * 6, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.85)" }} /> : null; })}
      {/* ガラスの光 */}
      <div style={{ position: "absolute", left: 22, top: 20, width: 16, height: h - 80, borderRadius: 8, background: "rgba(255,255,255,0.55)" }} />
    </div>
    <div style={{ position: "absolute", inset: 0, border: `6px solid ${INK}`, borderTop: "none", borderRadius: "0 0 34px 34px" }} />
    <div style={{ position: "absolute", left: -14, right: -14, top: -6, height: 12, background: INK, borderRadius: 6 }} />
    {mark !== undefined ? <div style={{ position: "absolute", left: 8, right: 8, top: h * (1 - mark) - 3, borderTop: `5px dashed ${RED}`, opacity: 0.8 }} /> : null}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center" }}><span style={{ background: "#fff", border: `4px solid ${INK}`, borderRadius: 16, padding: "2px 18px", ...K, fontSize: 36, color: INK }}>{label}</span></div>
  </Abs>;
};
// 流れる水（上から下へ）
const Stream: React.FC<{ x: number; y1: number; y2: number; w?: number; c?: string; op: number }> = ({ x, y1, y2, w = 22, c = "#6FB0E0", op }) => {
  const t = now(); if (op <= 0 || y2 <= y1) return null;
  return <>
    <Abs x={x - w / 2} y={y1} style={{ width: w, height: y2 - y1, opacity: op, borderRadius: w / 2, background: `repeating-linear-gradient(180deg, ${c} 0 26px, rgba(255,255,255,0.7) 26px 34px)`, backgroundPositionY: `${(t * 260) % 34}px` }} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const d = ((t * 1.6 + i / 6) % 1); const dir = i % 2 ? 1 : -1; const sp = 40 + (i % 3) * 25; return <Abs key={i} x={x - 8 + dir * sp * d} y={y2 - 10 - Math.sin(d * Math.PI) * 50} style={{ width: 16, height: 16, borderRadius: "50%", background: c, opacity: op * (1 - d) }} />; })}
  </>;
};
// しずく（start から間隔ごとに落ちる）
const Drops: React.FC<{ x: number; y1: number; y2: number; from: number; to: number; every?: number; c?: string }> = ({ x, y1, y2, from, to, every = 0.3, c = "#6FB0E0" }) => {
  const t = now(); const out: React.ReactNode[] = [];
  for (let s = from; s < to; s += every) { const d = t - s; if (d < 0 || d > 0.55) continue; const yy = y1 + (y2 - y1) * Math.min(1, (d / 0.55) ** 2); out.push(<Abs key={s} x={x - 11} y={yy} style={{ width: 22, height: 28, background: c, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", opacity: d > 0.5 ? 1 - (d - 0.5) / 0.05 : 1 }} />); }
  return <>{out}</>;
};
// 横向きの管
const Pipe: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => <Abs x={x} y={y} style={{ width: w, height: 26, background: "#D9DDE5", border: `5px solid ${INK}`, borderRadius: 13, boxSizing: "border-box" }} />;
const lvAt = (t: number, a: number, d: number, from: number, to: number) => from + (to - from) * interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const yOf = (lv: number) => TY + TH * (1 - lv);

// ════════ 8) Aさん 1年間の家計への影響（水槽の水が減る） ════════
const L1 = LV0 - 133 * PXM, L2 = L1 - 70 * PXM, L3 = L2 - 12 * PXM;
const ASum: React.FC = () => {
  const t = now();
  let lv = lvAt(t, 39.77, 1.0, LV0, L1);
  if (t > 44.33) lv = lvAt(t, 44.33, 0.8, L1, L2);
  if (t > 49.21) lv = lvAt(t, 49.21, 3, L2, L3);
  const objOut = t > 47.27 ? Math.max(0, 1 - (t - 47.27) / 0.25) : 1;
  return <Scene k="aSum">
    <Abs x={90} y={262}><Pop at={38.05}><Who p="A" s={110} img="mg_a_basic" /></Pop></Abs>
    <Abs x={230} y={285}><Pop at={38.57}><span style={{ ...K, fontSize: 50, color: INK }}>1年間の 家計への影響</span></Pop></Abs>
    <Tank lv={lv} label="Aさんの家計" mark={t > 39.77 ? LV0 : undefined} lost={t > 39.77 ? [LV0, lv] : undefined} />
    {/* 下の蛇口から流れ出る */}
    <Pipe x={TX + TW - 10} y={TY + TH - 70} w={90} />
    <Stream x={TX + TW + 70} y1={TY + TH - 50} y2={TY + TH + 40} op={(t > 39.77 && t < 40.86) || (t > 44.33 && t < 45.21) ? 1 : 0} />
    <Drops x={TX + TW + 70} y1={TY + TH - 48} y2={TY + TH + 40} from={49.21} to={52.76} every={0.42} />
    {/* 減った所に名前 */}
    {t > 40.01 ? <Abs x={TX} y={yOf(LV0)} style={{ width: TW, height: TH * (LV0 - L1), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}><Pop at={40.01}><div style={{ textAlign: "center" }}><div style={{ ...K, fontSize: 36, color: INK }}>手取りの減少</div><div style={{ ...K, fontSize: 60, color: INK }}>約<Count at={40.01} to={133} dur={0.8} style={{ fontSize: 76, color: RED }} />万円</div></div></Pop></Abs> : null}
    {t > 44.49 ? <Abs x={TX} y={yOf(L1)} style={{ width: TW, height: TH * (L1 - L2), display: "flex", alignItems: "center", justifyContent: "center" }}><Pop at={44.49}><div style={{ ...K, fontSize: 54, color: INK, textAlign: "center", lineHeight: 1.1 }}><div style={{ fontSize: 28 }}>治療費・検査・食事代</div>約<Count at={44.49} to={70} dur={0.6} style={{ fontSize: 66, color: RED }} />万円</div></Pop></Abs> : null}
    {/* 右：小物 */}
    <Abs x={640} y={430} style={{ opacity: objOut }}><div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <Pop at={42.15}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Pic n="mg_obj_bills" w={90} /><Chip fs={32}>治療費</Chip></div></Pop>
      <Pop at={42.77}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Pic n="mg_obj_exam" w={90} /><Chip fs={32}>検査</Chip></div></Pop>
      <Pop at={43.61}><Chip fs={32}>入院の食事代</Chip></Pop>
    </div></Abs>
    {/* 合わせて 約200万円 */}
    {t >= 47.47 ? <>
      <Abs x={TX + TW + 16} y={yOf(LV0)} style={{ width: 30, height: TH * (LV0 - L2), borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 16px 16px 0", opacity: grow(t, 47.47, 0.3) }} />
      <Abs x={TX + TW + 66} y={yOf((LV0 + L2) / 2) - 70}><Pop at={47.71}><div style={{ background: CREAM, border: `5px solid ${RED}`, borderRadius: 20, padding: "6px 20px", textAlign: "center" }}><div style={{ ...K, fontSize: 34, color: INK }}>合わせて</div><div style={{ ...K, fontSize: 70, color: RED, lineHeight: 1.1 }}>約200<span style={{ fontSize: 44 }}>万円</span></div></div></Pop></Abs>
    </> : null}
    {/* ほかにも ぽたぽた */}
    {t >= 49.21 ? <Abs x={690} y={TY + TH - 190} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}><Pop at={49.25}><Chip fs={30}>ウィッグ</Chip></Pop><Pop at={49.79}><Chip fs={30}>通院の交通費</Chip></Pop></Abs> : null}
    {t >= 52.23 ? <Abs x={700} y={TY - 20}><Pop at={52.23}><span style={{ ...K, fontSize: 44, color: RED, background: CREAM, borderRadius: 12, padding: "2px 14px" }}>いつまで？</span></Pop></Abs> : null}
  </Scene>;
};

// ════════ 9) Aさん 貯金から足す・NISAが止まる（同じ水槽のまま続く） ════════
const ALine: React.FC = () => {
  const t = now();
  const sv = lvAt(t, 54.55, 2.36, 0.88, 0.22);
  const lv = lvAt(t, 54.55, 2.36, L3, L3 + 0.2);
  const SX = 660, SY = 400, SW = 300, SH = 250;
  const coins = t < 56.95 ? [0, 1, 2].map((i) => { const d = (t - 54.07 - i * 0.3) % 0.9; return d < 0 || t < 54.07 ? null : <div key={i} style={{ position: "absolute", left: 50 + i * 24, top: -60 + d * 120, width: 36, height: 36, borderRadius: "50%", background: GOLD, border: `4px solid ${GOLDD}`, opacity: d < 0.55 ? 1 : Math.max(0, 1 - (d - 0.55) / 0.25) }} />; }) : null;
  const jarOut = t > 58.76 ? Math.max(0, 1 - (t - 58.76) / 0.3) : 1;
  return <Scene k="aLine">
    <Head k="aLine">Aさんの お金</Head>
    <Tank lv={lv} label="Aさんの家計" mark={LV0} />
    {/* 貯金の水槽 → 管 → 家計へ */}
    <Abs x={SX} y={SY}><Pop at={53.91} from={0.85}><div style={{ position: "relative", width: SW, height: SH }}>
      <Tank x={0} y={0} w={SW} h={SH} lv={sv} label="貯金" c="#F2C860" c2="#F7DE96" />
    </div></Pop></Abs>
    <Abs x={SX + SW - 60} y={SY - 70}><Pop at={54.55}><Pic n="mg_obj_passbook_down" w={120} /></Pop></Abs>
    <Pipe x={TX + TW - 60} y={SY + SH - 46} w={SX - (TX + TW) + 80} />
    <Stream x={TX + TW - 40} y1={SY + SH - 26} y2={yOf(lv)} c="#E9B949" op={t > 54.55 && t < 57.01 ? 1 : 0} />
    {/* NISA：コインが止まる */}
    <Abs x={SX + 10} y={SY + SH + 90} style={{ opacity: jarOut }}><Pop at={54.07}><div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: 130, height: 180 }}>{coins}<div style={{ position: "absolute", left: 0, top: 20 }}><Pic n="mg_obj_nisa_jar" h={160} /></div></div>
      <div><div style={{ ...K, fontSize: 36, color: INK }}>NISA</div><Pop at={57.01}><Chip fs={38} c={RED}>一旦ストップ</Chip></Pop></div>
    </div></Pop></Abs>
    {t > 59.08 ? <Abs x={600} y={640}><Pop at={59.08} from={0.8}><Person p="A" n="mg_a_worry" w={380} /></Pop></Abs> : null}
  </Scene>;
};

// ════════ 10) Bさん 同じように減った水を、一時金と毎月の給付金で戻す ════════
const BFill: React.FC = () => {
  const t = now();
  const LUMP = 0.45 * (LV0 - L2);
  let lv = lvAt(t, 62.66, 0.8, LV0, L2);
  if (t > 64.48) lv = lvAt(t, 64.48, 0.7, L2, L2 + LUMP);
  for (let i = 0; i < 6; i++) { const at = 66.2 + i * 0.22; if (t > at) lv = lvAt(t, at, 0.2, L2 + LUMP + (LV0 - L2 - LUMP) * i / 6, L2 + LUMP + (LV0 - L2 - LUMP) * (i + 1) / 6); }
  const chipOut = t > 68.47 ? Math.max(0, 1 - (t - 68.47) / 0.3) : 1;
  const coins = t > 69.51 ? [0, 1, 2].map((i) => { const d = (t - 69.51 - i * 0.3) % 0.9; return d < 0 ? null : <div key={i} style={{ position: "absolute", left: 50 + i * 24, top: -60 + d * 120, width: 36, height: 36, borderRadius: "50%", background: GOLD, border: `4px solid ${GOLDD}`, opacity: d < 0.55 ? 1 : Math.max(0, 1 - (d - 0.55) / 0.25) }} />; }) : null;
  return <Scene k="bFill">
    <Abs x={80} y={262}><Pop at={62.08}><Who p="B" s={110} img="mg_b_basic" /></Pop></Abs>
    <Abs x={230} y={285}><Pop at={62.48}><span style={{ ...K, fontSize: 50, color: INK }}>同じ 約200万円の影響</span></Pop></Abs>
    <Tank lv={lv} label="Bさんの家計" mark={LV0} lost={t > 62.66 ? [LV0, lv] : undefined} />
    {/* 一時金：上からザバッと */}
    <Abs x={690} y={420} style={{ opacity: chipOut }}><Pop at={63.46}><div style={{ background: "#fff", border: `5px solid ${GRND}`, borderRadius: 20, padding: "8px 20px", textAlign: "center" }}><div style={{ ...K, fontSize: 28, color: INK }}>がんと診断されたとき</div><div style={{ ...K, fontSize: 52, color: GRND }}>一時金</div></div></Pop></Abs>
    <Pipe x={TX + TW - 70} y={TY + 14} w={160} />
    <Stream x={TX + TW - 50} y1={TY + 36} y2={yOf(lv)} w={46} op={t > 64.48 && t < 65.22 ? 1 : 0} />
    {/* 毎月の給付金：ぽたぽた6回 */}
    <Abs x={690} y={600} style={{ opacity: chipOut }}><Pop at={65.27}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Chip fs={40} c={GRND}>毎月の給付金</Chip></div></Pop></Abs>
    <Drops x={TX + TW - 50} y1={TY + 36} y2={yOf(L2 + LUMP)} from={66.01} to={67.37} every={0.22} />
    {t > 65.27 && t < 68.47 ? <Abs x={690} y={690} style={{ display: "flex", gap: 6, opacity: chipOut }}>{Array.from({ length: 6 }, (_, i) => <div key={i} style={{ width: 46, height: 46, borderRadius: "50%", border: `4px solid ${GRND}`, background: t > 66.2 + i * 0.22 ? "#B5DCA4" : "#fff", ...K, fontSize: 24, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>)}</Abs> : null}
    <Abs x={TX + TW / 2 - 50} y={yOf(LV0) + 30}><Check s={100} at={68.59} /></Abs>
    {t > 68.59 ? <Abs x={650} y={350}><Pop at={68.59} from={0.8}><Person p="B" n="mg_b_relief" h={290} tag={false} /></Pop></Abs> : null}
    {/* NISA：コインが入り続ける */}
    {t >= 69.51 ? <Abs x={650} y={700}><Pop at={69.51} from={0.8}><div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: 130, height: 180 }}>{coins}<div style={{ position: "absolute", left: 0, top: 20 }}><Pic n="mg_obj_nisa_jar" h={160} /></div></div>
      <div><div style={{ ...K, fontSize: 36, color: INK }}>NISA</div><Pop at={70.7}><Chip fs={38} c={CB}>継続</Chip></Pop></div>
    </div></Pop></Abs> : null}
  </Scene>;
};

// ════════ 11) Bさん 不安が軽くなった分 ════════
const BTime: React.FC = () => {
  const t = now();
  const w = interpolate(t, [72.19, 72.92], [1, 0.3], { ...clamp, easing: EXPO });
  return <Scene k="bTime">
    <Head k="bTime">Bさん</Head>
    <Abs x={160} y={380}><Pop at={71.39}><div>
      <div style={{ ...K, fontSize: 40, color: INK, marginBottom: 10 }}>お金の不安</div>
      <div style={{ width: 760, height: 70, borderRadius: 35, border: `5px solid ${INK}`, background: "#fff", overflow: "hidden" }}><div style={{ width: `${w * 100}%`, height: "100%", background: "#F4B9A0" }} /></div>
    </div></Pop></Abs>
    <Abs x={640} y={360}><Pop at={72.29}><Chip fs={40} c={CB}>軽くなった</Chip></Pop></Abs>
    <Abs x={480} y={500}><Pop at={73.09} from={0.8}><Pic n="mg_b_child" w={480} /></Pop></Abs>
    <Abs x={170} y={620}><Pop at={73.03}><Chip fs={52} c={CB}>治療</Chip></Pop></Abs>
    <Abs x={170} y={770}><Pop at={73.55}><Chip fs={52} c={PINK}>子どもとの時間</Chip></Pop></Abs>
    {[0, 1, 2].map((i) => <Abs key={i} x={560 + i * 140} y={480 + (i % 2) * 70 - Math.max(0, t - 74.23 - i * 0.2) * 40}><Pop at={74.23 + i * 0.2}><span style={{ ...K, fontSize: 60, color: PINK }}>♥</span></Pop></Abs>)}
  </Scene>;
};

// ════════ 12) 医療費は抑えられる／収入は補えない ════════
const Cmp: React.FC = () => (
  <Scene k="cmp">
    <Head k="cmp">高額療養費制度で</Head>
    {[[110, "医療費", "抑えられる", 77.67, GRND, true], [570, "働けない間の収入", "補えない", 79.95, RED, false]].map(([x, a, b, at, c, ok]) => (
      <Abs key={a as string} x={x as number} y={380}><Pop at={at as number}><div style={{ width: 400, height: 520, background: "#fff", border: `5px solid ${c}`, borderRadius: 26, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
        <div style={{ ...K, fontSize: (a as string).length > 4 ? 42 : 56, color: INK, textAlign: "center", lineHeight: 1.2, padding: "0 16px" }}>{a as string}</div>
        <div style={{ ...K, fontSize: 50, color: SUB }}>↓</div>
        {ok ? <Check s={110} at={(at as number) + 0.5} /> : <XMark s={110} at={80.44} />}
        <div style={{ ...K, fontSize: 52, color: c as string }}>{b as string}</div>
      </div></Pop></Abs>
    ))}
  </Scene>
);

// ════════ 13) 入る／入らない どちらも正解とは限らない ════════
const Bal: React.FC = () => {
  const t = now();
  const sway = Math.sin((t - 81.8) * 2.2) * 3 * Math.exp(-(t - 81.8) * 0.4);
  return <Scene k="bal">
    <Abs x={340} y={560} style={{ transform: `rotate(${sway * 0.6}deg)` }}><Pic n="mg_obj_scale" w={400} /></Abs>
    <Abs x={140} y={330}><div style={{ position: "relative", width: 800, height: 600 }}>
      <div style={{ position: "absolute", left: 392, top: 90, width: 16, height: 420, background: GOLDD, borderRadius: 8, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 290, top: 500, width: 220, height: 28, background: GOLDD, borderRadius: 14, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 370, top: 64, width: 60, height: 60, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}`, opacity: has("mg_obj_scale") ? 0 : 1 }} />
      <div style={{ position: "absolute", left: 40, top: 86, width: 720, transform: `rotate(${sway}deg)` }}>
        <div style={{ width: 720, height: 18, background: GOLD, border: `4px solid ${GOLDD}`, borderRadius: 9, opacity: has("mg_obj_scale") ? 0 : 1 }} />
        {[[0, "入る", 82.28], [720, "入らない", 83.7]].map(([x, l, at]) => (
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
  const sa = t < 86.75 ? 0 : spr(f, 86.75, 12, 150), sk = t < 87.29 ? 0 : spr(f, 87.29, 12, 150);
  const fin = t >= 90.15;
  return <Scene k="end">
    <Head k="end">生活を守るお金</Head>
    {/* 必要なお金（点線） */}
    <Abs x={L} y={B0 - 600} style={{ width: W, height: 600, border: `5px dashed ${SUB}`, borderRadius: 16, boxSizing: "border-box", opacity: grow(t, 85.79, 0.4) }}>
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
    <Abs x={L + W + 20} y={B0 - 600} style={{ width: 24, height: 600 - 360, borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 14px 14px 0", opacity: grow(t, 88.48, 0.3) }} />
    <Abs x={L + W + 70} y={B0 - 600 + 70} style={{ opacity: fin ? Math.max(0, 1 - (t - 90.15) / 0.25) : 1 }}><Pop at={88.61}><div style={{ ...K, fontSize: 50, color: RED, lineHeight: 1.25 }}>どこまで<br />守れる？</div></Pop></Abs>
    {fin ? <Abs x={630} y={420}><Pop at={90.27}><div style={{ background: CREAM, border: `5px solid ${GOLDD}`, borderRadius: 22, padding: "10px 24px", ...K, fontSize: 46, color: INK, textAlign: "center", lineHeight: 1.3 }}>まずは<br /><span style={{ color: GOLDD }}>そこから</span></div></Pop></Abs> : null}
    {fin ? <Abs x={575} y={640}><Pop at={90.39} from={0.8}><Pic n="mg_cover" w={420} /></Pop></Abs> : null}
  </Scene>;
};


// 字幕（reelKit の TypeCap に「~蛍光ペン~」を足したもの）
const Cap2: React.FC<{ subs: [number, string][]; end: number; top: number }> = ({ subs, end, top }) => {
  const f = useCurrentFrame(); const t = tt(f);
  let i = -1; subs.forEach(([s0], k) => { if (t >= s0) i = k; });
  if (i < 0 || t > end) return null;
  const [st, raw] = subs[i];
  const nx = i + 1 < subs.length ? subs[i + 1][0] : end + 1;
  const out = interpolate(t, [nx - 0.14, nx], [0, 1], clamp);
  const chars: { ch: string; m: string; h: boolean }[] = []; let m = "", h = false, mbr = -1;
  for (const ch of raw) { if (ch === "|") { mbr = chars.length; continue; } if (ch === "~") { h = !h; continue; } if (ch === "*") { m = m === "g" ? "" : "g"; continue; } if (ch === "!") { m = m === "r" ? "" : "r"; continue; } chars.push({ ch, m, h }); }
  const lines = mbr < 0 ? [chars] : [chars.slice(0, mbr), chars.slice(mbr)];
  const longest = Math.max(...lines.map((l) => l.reduce((a, c) => a + (c.m ? 1.1 : 1), 0)));
  const fs = Math.min(48, Math.floor(700 / Math.max(1, longest)));
  const hl0 = st + chars.length * 0.035 + 0.15; // 打ち終わってから線を引く
  let idx = 0, hi = 0;
  return <div style={{ position: "absolute", left: 100, width: 720, top, textAlign: "center", opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined }}>
    {lines.map((ln, li) => <div key={li} style={{ lineHeight: 1.25 }}>{ln.map((c) => {
      const d = t - (st + (idx++) * 0.035);
      if (d < 0) return <span key={idx} style={{ ...K, fontSize: fs, opacity: 0 }}>{c.ch}</span>;
      const s = Math.min(1, d / 0.16);
      const col = c.m === "g" ? GRN : c.m === "r" ? RED : INK;
      const hp = c.h ? interpolate(t, [hl0 + (hi++) * 0.045, hl0 + hi * 0.045], [0, 1], clamp) : 0;
      return <span key={idx} style={{ display: "inline-block", ...K, fontSize: c.m ? Math.round(fs * 1.1) : fs, color: d < 0.12 ? GOLD : col, opacity: s, transform: `translateY(${(1 - Easing.out(Easing.cubic)(s)) * 16}px)`, backgroundImage: c.h ? "linear-gradient(transparent 56%, rgba(255,212,80,0.8) 56%, rgba(255,212,80,0.8) 92%, transparent 92%)" : undefined, backgroundSize: `${hp * 100}% 100%`, backgroundRepeat: "no-repeat" }}>{c.ch}</span>;
    })}</div>)}
  </div>;
};


// ════════ 山場：画面いっぱいにパーン（大は1本で3回だけ・ゆれ／赤い点滅なし） ════════
const Big: React.FC<{ at: number; dur: number; coins?: boolean; children: React.ReactNode }> = ({ at, dur, coins, children }) => {
  const f = useCurrentFrame(); const t = tt(f);
  if (t < at || t > at + dur + 0.35) return null;
  const bg = interpolate(t, [at, at + 0.12, at + dur, at + dur + 0.3], [0, 0.9, 0.9, 0], clamp);
  const s = spr(f, at, 9, 170);
  const out = interpolate(t, [at + dur, at + dur + 0.3], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const glow = interpolate(t, [at, at + 0.1, at + 0.45], [0, 1, 0], clamp);
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: CREAM, opacity: bg }} />
    <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: glow * 0.7 }} />
    {coins ? Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + 0.3; const d = Math.max(0, t - at - 0.05); const v = 900 + (i % 4) * 160; const x = 540 + Math.cos(a) * v * d - 30; const y = 640 + Math.sin(a) * v * d + 900 * d * d - 30; return <div key={i} style={{ position: "absolute", left: x, top: y, width: 60, height: 60, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}`, boxSizing: "border-box", transform: `rotate(${d * 300 + i * 40}deg) scaleX(${0.45 + 0.55 * Math.abs(Math.cos(d * 9 + i))})`, opacity: 1 - out, ...K, fontSize: 30, color: GOLDD, display: "flex", alignItems: "center", justifyContent: "center" }}>¥</div>; }) : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 520, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${(0.25 + 0.75 * s) * (1 - out * 0.4)})`, opacity: Math.min(1, s * 3) * (1 - out), filter: `drop-shadow(0 0 ${30 * glow}px #fff)` }}>{children}</div>
  </AbsoluteFill>;
};

// ════════ 約200万円：お金が飛んでいく怖さ（12/29「ポップすぎる。200万円が飛んだ怖さを」） ════════
// 本物の紙幣に似せない札（無地の色・¥マークだけ）。ゆれ・赤い点滅は使わず、暗さと「札が逃げていく」動きで怖さを出す
const Bill: React.FC<{ w?: number }> = ({ w = 150 }) => (
  <div style={{ width: w, height: w * 0.48, background: "#DCE8CF", border: `4px solid #5E7F55`, borderRadius: 6, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
    <div style={{ position: "absolute", left: 8, right: 8, top: 7, bottom: 7, border: "2px solid rgba(94,127,85,0.5)", borderRadius: 4 }} />
    <div style={{ width: w * 0.3, height: w * 0.3, borderRadius: "50%", border: `3px solid #5E7F55`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: w * 0.18, color: "#5E7F55", background: "#EEF4E6" }}>¥</div>
  </div>
);
const Money200: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const t = tt(f);
  const dur = 2.3;
  if (t < at || t > at + dur + 0.4) return null;
  const d = t - at;
  const dark = interpolate(t, [at, at + 0.25, at + dur, at + dur + 0.35], [0, 0.95, 0.95, 0], clamp);
  const out = interpolate(t, [at + dur, at + dur + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  // 束：上から重く落ちて、札が抜けるほど薄くなり、最後は上へ持っていかれる
  const drop = spr(f, at + 0.05, 14, 160);
  const thin = interpolate(d, [0.6, 1.9], [1, 0.15], clamp);
  const lift = interpolate(d, [1.75, 2.2], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const digits = ["約", "2", "0", "0", "万円"];
  const BILLS = 30;
  return <AbsoluteFill>
    <div style={{ position: "absolute", inset: 0, background: "#1E2230", opacity: dark }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.55) 100%)", opacity: dark }} />
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", ...K, fontSize: 58, color: "#E9E4D6", opacity: interpolate(d, [0.15, 0.4], [0, 1], clamp) }}>1年間で 家計から</div>
      {/* 数字：1文字ずつ重く落ちる */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 450, display: "flex", justifyContent: "center", alignItems: "baseline" }}>
        {digits.map((ch, k) => { const st = at + 0.3 + k * 0.09; const sp = t < st ? 0 : spr(f, st, 12, 220); const big = ch === "約" || ch === "万円" ? 0.55 : 1; return <span key={k} style={{ display: "inline-block", ...K, fontSize: 220 * big, color: ch === "約" || ch === "万円" ? "#E9E4D6" : "#FF6B5A", lineHeight: 1, opacity: Math.min(1, sp * 3), transform: `translateY(${(1 - sp) * -120}px) scale(${1.5 - 0.5 * sp})`, textShadow: "0 10px 0 rgba(0,0,0,0.45), 0 0 30px rgba(255,107,90,0.35)", WebkitTextStroke: ch === "約" || ch === "万円" ? undefined : "4px #7A1E14" }}>{ch}</span>; })}
      </div>
      {/* 100万円の束が2つ */}
      {[0, 1].map((k) => <div key={k} style={{ position: "absolute", left: 260 + k * 300, top: 900 - (1 - drop) * 300 - lift * 700, opacity: Math.min(1, drop * 2) * (1 - lift), transform: `rotate(${(k ? 6 : -6) + lift * (k ? 40 : -40)}deg)` }}>
        {Array.from({ length: Math.max(1, Math.round(7 * thin)) }, (_, j) => <div key={j} style={{ position: "absolute", left: j * 1.5, top: -j * 8 }}><Bill w={230} /></div>)}
        <div style={{ position: "absolute", left: 85, top: -Math.round(7 * thin) * 8 - 6, width: 60, height: 130, background: "#F4EEDC", border: "3px solid #8A7A55", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", writingMode: "vertical-rl", ...K, fontSize: 24, color: "#6B5A35" }}>100万円</div>
      </div>)}
      {/* 札がパーンと抜けて、画面の外へ飛んでいく */}
      {Array.from({ length: BILLS }, (_, i) => {
        const st = at + 0.55 + (i / BILLS) * 1.3; if (t < st) return null;
        const e = t - st; const side = i % 2 ? 1 : -1; const r = ((i * 37) % 100) / 100;
        const x = 540 + side * (60 + r * 80) + side * e * (380 + r * 420);
        const y = 860 - e * (900 + r * 500) + e * e * 260;
        const flutter = Math.cos(e * (10 + r * 8) + i);
        return <div key={i} style={{ position: "absolute", left: x - 75, top: y, transform: `rotate(${side * (e * (220 + r * 300))}deg) scaleY(${0.35 + 0.65 * Math.abs(flutter)})`, opacity: e < 1.4 ? 1 : Math.max(0, 1 - (e - 1.4) / 0.3) }}><Bill w={130 + r * 40} /></div>;
      })}
    </div>
  </AbsoluteFill>;
};
const BIGS: React.FC = () => <>
  <Big at={23.32} dur={0.9}><div style={{ background: "#fff", border: `8px solid ${INK}`, borderRadius: 36, overflow: "hidden", boxShadow: "0 16px 0 rgba(0,0,0,0.12)" }}><div style={{ height: 80, background: PINK }} /><div style={{ ...K, fontSize: 200, color: INK, padding: "10px 60px 30px", lineHeight: 1.1 }}>2年後</div></div></Big>
  <Money200 at={47.61} />
  <Big at={88.12} dur={1.6}><div style={{ textAlign: "center", ...K, fontSize: 112, color: INK, lineHeight: 1.2 }}>どこまで<br /><span style={{ color: GOLDD }}>生活を守れる？</span></div></Big>
</>;

// ════════ 注記（30px以上・背景つき・左下の安全な所） ════════
const NOTES: [number, number, React.ReactNode][] = [
  [2.3, 10.02, <>※年収350万円（月給27万円＋賞与26万円）・<br />協会けんぽの会社員の例</>],
  [28.18, 31.59, <>※高額療養費は2026年8月から見直し、<br />2027年8月にも変更予定（厚生労働省）</>],
  [31.68, 37.48, <>※傷病手当金は給料の約3分の2・<br />最長1年6か月（全国健康保険協会）</>],
  [38.23, 53.67, <>※金額は1つの試算例。手取りの減少は<br />傷病手当金を受け取ったうえでの減り方</>],
  [62.38, 71.19, <>※がん保険の給付の内容・金額は<br />商品によって異なる</>],
];
const Notes: React.FC = () => {
  const t = now();
  return <>{NOTES.map(([a, b, n], i) => t >= a && t <= b + 0.3 ? <Abs key={i} x={80} y={1196} style={{ opacity: Math.min(1, (t - a) / 0.25) * (t > b ? 1 - (t - b) / 0.3 : 1) }}><Note>{n}</Note></Abs> : null)}</>;
};

// ════════ 効果音（u01〜u11 だけ・落ち着いた鳴らし方） ════════
const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const pops = [0.7, 0.95, 2.2, 2.6, 3.44, 4, 4.77, 5.37, 10.12, 10.71, 11.44, 13.77, 17.16, 19.3, 20.23, 20.43, 23.34, 23.88, 24.82, 25.32, 28.98, 33.08, 34.62, 36.18, 36.48, 36.78, 42.15, 42.77, 43.61, 49.25, 49.79, 64.48, 66.2, 73.03, 73.55, 77.67, 79.95, 82.28, 83.7, 86.75, 87.29];
  const c = [
    { file: "user/u11", at: 0, volume: 0.15 }, // 冒頭の警告音1（0秒から声と重ねる）
    ...pops.map((t) => sf("u02s", t)),
    ...[20.95, 21.12, 30.54, 68.59, 78.17].map((t) => sf("u03s", t, 0.14)),
    ...[SC.prem[0], SC.sns[0], SC.aCut[0], SC.bRev[0], SC.two[0], SC.med[0], SC.inc[0], SC.aSum[0], SC.aLine[0], SC.bFill[0], SC.bTime[0], SC.cmp[0], SC.bal[0], SC.end[0]].map((t) => sf("u05s", t, 0.1)),
    sf("u03s", 40.01, 0.14), sf("u03s", 44.49, 0.14), sf("u11", 47.91, 0.12), sf("u03", 48.16, 0.12), sf("u10s", 57.01, 0.12), sf("u10s", 80.44, 0.12), sf("u03s", 90.27, 0.14),
  ];
  return c.filter((x) => x.at === 0 || x.at >= 30);
};

export const GanMama2Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, overflow: "hidden" }}>
    <Paper bg={A2.bg} />
    <Audio src={staticFile("gan-moshi-narration.wav")} />
    <SfxTrack cues={CUES()} />
    <div style={{ position: "absolute", left: 0, top: 90, width: 1080, height: 1920 }}><Cover /><Prem /><Sns /><ACut /><BRev /><Two /><Med /><Inc /><ASum /><ALine /><BFill /><BTime /><Cmp /><Bal /><End /></div>
    <BIGS />
    {/* 字幕の箱 y1340–1486・x80–840（いいね列 x>850・下の帯 y>1510 に入らない／12/29「テロップもう少し下」） */}
    <div style={{ position: "absolute", left: 80, width: 760, top: 1340, height: 146, borderRadius: 40, background: CREAM, boxShadow: "0 8px 24px rgba(90,70,20,0.12)" }} />
    <Cap2 subs={SUBS} end={GM2_END} top={1353} />
    <Notes />
  </AbsoluteFill>
);
