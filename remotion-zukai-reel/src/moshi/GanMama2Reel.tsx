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
//  声：public/gan-moshi-narration.wav（121.7秒 → 間を54か所0.1秒に詰めて82.5秒 → 「改悪」を情熱大陸の声で「見直される」に差し替え（+0.68秒）83.2秒 12/29）
//  12/29 たいちさん「今ある絵を使うなら図解のみ」→ 昔の絵は使わない。mg_* の絵が届いたら自動で出る（届くまでは図だけ）
//  落ち着いた見せ方（ハンコ・ゆれ・赤い点滅なし）。Aさん＝青、Bさん＝緑
// ════════════════════════════════════════════════════════════════════
const CA = DEP, CB = GRN, GRND = "#3F7F2A";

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
  v1: 0.0, v2: 2.8, v3: 5.12, v4: 7.74, v5: 9.6, v6: 11.84, v7: 13.98, v8: 16.4, v9: 17.36, v10: 19.16,
  v11: 20.88, v12: 22.9, v13: 24.8, v14: 25.98, v15: 28.98, v16: 31.48, v17: 32.86, v18: 34.5, v19: 37.88, v20: 39.18,
  v21: 41.74, v22: 44.18, v23: 47.32, v24: 48.66, v25: 50.12, v26: 52.2, v27: 53.44, v28: 55.88, v29: 56.88, v30: 58.7,
  v31: 60.34, v32: 62.88, v33: 64.26, v34: 65.78, v35: 68.68, v36: 71.1, v37: 73.72, v38: 75.24, v39: 76.78, v40: 79.22, v41: 80.96,
};
const { T, SUBS, VOICE_END } = buildTiming(LINES, VOICE, 83.06);
export const GM2_END = VOICE_END + 0.36;
export const GANMAMA2_FRAMES = Math.ceil(GM2_END * 30);

// 場面（始まり・終わり）
const SC = {
  cover: [0, 2.72], prem: [2.72, 5.02], sns: [5.02, 9.52], aCut: [9.52, 11.76], bRev: [11.76, 20.78], two: [20.78, 25.88],
  med: [25.88, 28.9], inc: [28.9, 34.42], aSum: [34.42, 48.58], aLine: [48.58, 55.78], bFill: [55.78, 64.18], bTime: [64.18, 68.6],
  cmp: [68.6, 73.66], bal: [73.66, 76.7], end: [76.7, 99],
} as const;
type SK = keyof typeof SC;

// 場面の出入り（下からふわっと入って、上へ抜ける）
const Scene: React.FC<{ k: SK; children: React.ReactNode }> = ({ k, children }) => {
  const f = useCurrentFrame(); const t = tt(f);
  const [a, b] = SC[k];
  if (t < a - 0.02 || t > b + 0.4) return null;
  const i = a <= 0.01 ? 1 : interpolate(t, [a, a + 0.4], [0, 1], { ...clamp, easing: EXPO });
  const o = interpolate(t, [b, b + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, i * 1.6) * (1 - o), transform: `translateY(${(1 - i) * 70 - o * 90}px)` }}>{children}</div>;
};
const now = () => tt(useCurrentFrame());

// 絵（届いていれば出す。届くまでは何も出さない＝図解のみ）
const Pic: React.FC<{ n: string; s: number }> = ({ n, s }) => GEN_AVAILABLE.has(n) ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: s, height: s, objectFit: "contain", filter: "drop-shadow(0 12px 12px rgba(90,70,20,0.2))" }} /> : null;
const has = (n: string) => GEN_AVAILABLE.has(n);

// Aさん・Bさんの丸札（絵が届いたら顔の絵に変わる）
const Who: React.FC<{ p: "A" | "B"; s: number; img?: string; ribbon?: boolean }> = ({ p, s, img, ribbon }) => {
  const c = p === "A" ? CA : CB;
  const n = img ?? (p === "A" ? "mg_a_basic" : "mg_b_basic");
  return <div style={{ position: "relative", width: s, height: s }}>
    <div style={{ width: s, height: s, borderRadius: "50%", background: "#fff", border: `${Math.max(5, s * 0.05)}px solid ${c}`, boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(90,70,20,0.16)" }}>
      {has(n) ? <Img src={staticFile(`gen/${n}.png`)} style={{ width: "115%", marginTop: "18%" }} /> : <div style={{ ...K, fontSize: s * 0.46, color: c, lineHeight: 1 }}>{p}</div>}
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
  const f = useCurrentFrame();
  return <Scene k="cover">
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", ...K, fontSize: 64, color: SUB }}>もしも</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center" }}><Rise at={0.3} text="30代のママが ふたり" style={{ ...K, fontSize: 84, color: INK }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 492, textAlign: "center", transform: `scale(${punch(f, 1.5, 0.06)})` }}><Rise at={1.4} text="同じ年に がんになったら" style={{ ...K, fontSize: 84, color: INK }} /></div>
    {has("mg_cover") ? <Abs x={290} y={610}><Pop at={0.6}><Pic n="mg_cover" s={500} /></Pop></Abs> : <>
      <Abs x={215} y={660}><Pop at={0.7}><Who p="A" s={250} ribbon={now() > 2.1} /></Pop></Abs>
      <Abs x={615} y={660}><Pop at={0.95}><Who p="B" s={250} ribbon={now() > 2.1} /></Pop></Abs>
    </>}
  </Scene>;
};

// ════════ 1) 前提 ════════
const Prem: React.FC = () => {
  const t = now();
  const coins = t > 4.84 ? [0, 1, 2, 3].map((i) => { const d = (t - 4.84 - i * 0.22) % 0.9; return d < 0 ? null : <div key={i} style={{ position: "absolute", left: 62 + (i % 2) * 18, top: -40 + d * 120, width: 34, height: 34, borderRadius: "50%", background: GOLD, border: `4px solid ${GOLDD}`, opacity: d < 0.6 ? 1 : 1 - (d - 0.6) / 0.3 }} />; }) : null;
  return <Scene k="prem">
    <Head>ふたりの<span style={{ color: GOLDD }}>前提</span></Head>
    <Abs x={190} y={360}><Pop at={2.8}><Who p="A" s={200} img="mg_a_basic" /></Pop></Abs>
    <Abs x={690} y={360}><Pop at={2.95}><Who p="B" s={200} img="mg_b_basic" /></Pop></Abs>
    <Abs x={440} y={420}><Pop at={3.2}><div style={{ ...K, fontSize: 90, color: INK }}>＝</div></Pop></Abs>
    <Abs x={150} y={640}><Pop at={3.2}><Chip fs={46}>35歳</Chip></Pop></Abs>
    <Abs x={400} y={640}><Pop at={3.94}><Chip fs={46}>会社員</Chip></Pop></Abs>
    <Abs x={690} y={640}><Pop at={4.36}><Chip fs={46}>子ども1人</Chip></Pop></Abs>
    <Abs x={150} y={790}><Pop at={4.84}><div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ position: "relative", width: 150, height: 150 }}>{coins}
        <div style={{ position: "absolute", left: 20, top: 40, width: 110, height: 110, borderRadius: "16px 16px 30px 30px", border: `5px solid ${INK}`, background: "rgba(255,255,255,0.7)", overflow: "hidden" }}><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: GOLD }} /></div>
      </div>
      <Chip fs={46} c={GOLDD}>毎月 NISAで積み立て</Chip>
    </div></Pop></Abs>
  </Scene>;
};

// ════════ 2) SNSの投稿 ════════
const Sns: React.FC = () => {
  const t = now();
  return <Scene k="sns">
    <Abs x={300} y={284}><div style={{ width: 480, height: 700, borderRadius: 56, background: INK, padding: 18, boxSizing: "border-box", boxShadow: "0 16px 30px rgba(90,70,20,0.2)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 40, background: "#F6F7FB", position: "relative", overflow: "hidden" }}>
        <div style={{ height: 70, background: "#fff", borderBottom: "3px solid #E3E5EE" }} />
        <div style={{ position: "absolute", left: 22, top: 100, right: 22 }}><Pop at={5.3} from={0.7}>
          <div style={{ background: "#fff", borderRadius: 26, padding: "24px 24px 20px", boxShadow: "0 6px 14px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 62, height: 62, borderRadius: "50%", background: "#C9CED9" }} /><div style={{ width: 160, height: 18, borderRadius: 9, background: "#D9DCE5" }} /></div>
            <div style={{ marginTop: 20, ...K, fontSize: 40, color: INK, lineHeight: 1.35 }}>高額療養費が<br />あるから</div>
            <div style={{ marginTop: 6, ...K, fontSize: 46, color: RED, lineHeight: 1.3, opacity: t > 7.74 ? 1 : 0 }}>保険はいらない</div>
            <div style={{ marginTop: 18, display: "flex", gap: 26, alignItems: "center", ...K, fontSize: 30, color: PINK }}>
              <span>♥ <Count at={8.0} to={12480} dur={1.3} style={{ fontSize: 30, color: PINK }} /></span>
              <span style={{ color: SUB }}>↻ <Count at={8.2} to={3210} dur={1.2} style={{ fontSize: 30, color: SUB }} /></span>
            </div>
          </div>
        </Pop></div>
      </div>
    </div></Abs>
    <Abs x={90} y={760}><Pop at={8.9}><Who p="A" s={150} img="mg_a_sns" /></Pop></Abs>
    <Abs x={840} y={760}><Pop at={9.05}><Who p="B" s={150} /></Pop></Abs>
  </Scene>;
};

// ════════ 3) Aさん 解約 ════════
const ACut: React.FC = () => {
  const t = now();
  const go = interpolate(t, [11.5, 11.9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <Scene k="aCut">
    <Abs x={120} y={300}><Pop at={9.6}><Who p="A" s={190} img="mg_a_cancel" /></Pop></Abs>
    <Abs x={360} y={340} style={{ transform: `translateX(${go * 260}px) rotate(${go * 8}deg)`, opacity: 1 - go }}><Pop at={10.14}><Doc w={600} label="医療保険" c="#A8C8E8" /></Pop></Abs>
    <Abs x={360} y={540} style={{ transform: `translateX(${go * 300}px) rotate(${go * 12}deg)`, opacity: 1 - go }}><Pop at={10.86}><Doc w={600} label="がん保険" c="#F2B8C6" /></Pop></Abs>
    <Abs x={330} y={780}><Pop at={11.48}><Chip fs={64} c={CA}>2つとも 解約</Chip></Pop></Abs>
  </Scene>;
};

// ════════ 4) Bさん ニュース → 医療費と収入 → 見直し ════════
const BRev: React.FC = () => {
  const t = now();
  const ph2 = t >= 16.3, ph3 = t >= 19.08;
  const tilt = interpolate(t, [18.4, 18.88], [0, -7], { ...clamp, easing: EXPO });
  return <Scene k="bRev">
    <Abs x={100} y={290}><Pop at={11.84}><Who p="B" s={170} img={ph3 ? "mg_b_review" : "mg_b_news"} /></Pop></Abs>
    {/* ニュース */}
    <Abs x={320} y={290} style={{ opacity: ph2 ? 1 - Math.min(1, (t - 16.3) / 0.3) * 0.0 : 1 }}><Pop at={12.6}>
      <div style={{ width: 660, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, overflow: "hidden", boxShadow: "0 8px 0 rgba(0,0,0,0.12)", transform: `scale(${ph2 ? 0.82 : 1})`, transformOrigin: "100% 0%" }}>
        <div style={{ background: RED, color: "#fff", ...K, fontSize: 32, padding: "4px 20px" }}>NEWS</div>
        <div style={{ ...K, fontSize: 46, color: INK, padding: "16px 22px 18px", lineHeight: 1.3 }}>高額療養費制度<br /><span style={{ color: RED }}>見直し</span>へ</div>
      </div>
    </Pop></Abs>
    {/* てんびん：医療費と収入 */}
    {ph2 && !ph3 ? <Abs x={140} y={560}><Pop at={16.3} from={0.7}>
      <div style={{ position: "relative", width: 800, height: 420 }}>
        <div style={{ position: "absolute", left: 392, top: 70, width: 16, height: 300, background: GOLDD, borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 300, top: 360, width: 200, height: 26, background: GOLDD, borderRadius: 13 }} />
        <div style={{ position: "absolute", left: 60, top: 60, width: 680, height: 0, transform: `rotate(${tilt}deg)` }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 680, height: 16, background: GOLD, border: `4px solid ${GOLDD}`, borderRadius: 8 }} />
          {[[0, "医療費", 16.4, SUB], [680, "収入", 18.4, CB]].map(([x, l, at, c]) => (
            <div key={l as string} style={{ position: "absolute", left: (x as number) - 130, top: 16, width: 260, textAlign: "center", transform: `rotate(${-tilt}deg)`, transformOrigin: "50% 0%" }}>
              <div style={{ width: 4, height: 70, background: GOLDD, margin: "0 auto" }} />
              <Pop at={at as number}><Chip fs={50} c={c as string}>{l as string}</Chip></Pop>
            </div>
          ))}
        </div>
      </div>
    </Pop></Abs> : null}
    {ph3 ? <>
      <Abs x={140} y={540}><Pop at={19.18}><Doc w={560} label="医療保険" c="#A8C8E8" /></Pop></Abs>
      <Abs x={140} y={720}><Pop at={19.38}><Doc w={560} label="がん保険" c="#F2B8C6" /></Pop></Abs>
      <Abs x={740} y={580}><Check s={100} at={19.9} /></Abs>
      <Abs x={740} y={760}><Check s={100} at={20.08} /></Abs>
      <Abs x={700} y={880}><Pop at={19.98}><Chip fs={42} c={CB}>見直し</Chip></Pop></Abs>
    </> : null}
  </Scene>;
};

// ════════ 5) 2年後 乳がん → 1年休む ════════
const Two: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const flip = interpolate(t, [21.08, 21.68], [0, 2], clamp);
  return <Scene k="two">
    {/* めくれるカレンダー */}
    <Abs x={380} y={290}><div style={{ position: "relative", width: 320, height: 200, perspective: 700 }}>
      <div style={{ position: "absolute", inset: 0, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, overflow: "hidden" }}>
        <div style={{ height: 50, background: PINK }} />
        <div style={{ ...K, fontSize: 92, color: INK, textAlign: "center", lineHeight: "140px" }}>{flip >= 1.99 ? "2年後" : flip >= 1 ? "1年後" : "今"}</div>
      </div>
      {flip < 1.99 ? <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%", transform: `rotateX(${(flip % 1) * 170}deg)`, background: "#fff", border: `5px solid ${INK}`, borderRadius: 18, opacity: flip % 1 > 0.5 ? 0 : 1 }}><div style={{ height: 50, background: PINK }} /></div> : null}
    </div></Abs>
    <Abs x={200} y={530}><Pop at={21.7}><Who p="A" s={190} img="mg_a_bed" ribbon={t > 22.24} /></Pop></Abs>
    <Abs x={690} y={530}><Pop at={21.9}><Who p="B" s={190} img="mg_b_bed" ribbon={t > 22.24} /></Pop></Abs>
    <Abs x={430} y={580}><Pop at={22.24}><Chip fs={46} c={PINK}>乳がん</Chip></Pop></Abs>
    <Abs x={300} y={745}><Pop at={22.9}><Chip fs={40}>手術</Chip></Pop></Abs>
    <Abs x={480} y={745}><Pop at={23.4}><Chip fs={40}>抗がん剤</Chip></Pop></Abs>
    {/* 12か月の帯 */}
    <Abs x={140} y={900}><div style={{ display: "flex", gap: 6 }}>{Array.from({ length: 12 }, (_, i) => {
      const at = 24.34 + i * 0.07; const s = t < at ? 0 : spr(f, at, 12, 200);
      return <div key={i} style={{ width: 61, height: 70, borderRadius: 10, background: i % 2 ? "#F7C9D4" : "#F2B3C2", border: `3px solid ${INK}`, transform: `scaleY(${s})`, opacity: s > 0 ? 1 : 0, boxSizing: "border-box" }} />;
    })}</div></Abs>
    <Abs x={0} y={838} style={{ width: 1080, textAlign: "center" }}><Pop at={24.8}><span style={{ ...K, fontSize: 44, color: INK, background: CREAM, padding: "0 16px", borderRadius: 12 }}>1年間 仕事を休む</span></Pop></Abs>
  </Scene>;
};

// ════════ 6) 医療費は上限で止まる ════════
const Med: React.FC = () => {
  const t = now();
  const g = grow(t, 26.03, 0.7);
  const cap = t >= 26.66;
  const H = 560, CAPH = 150, B0 = 950;
  const paidH = cap ? Math.min(H * g, CAPH) : H * g;
  const over = cap ? interpolate(t, [26.78, 27.38], [0, 1], { ...clamp, easing: EXPO }) : 0;
  return <Scene k="med">
    <Head>医療費（1か月）</Head>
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
      <Abs x={220} y={B0 - CAPH - 4} style={{ width: 600, borderTop: `6px dashed ${GRND}`, opacity: grow(t, 26.66, 0.3) }} />
      <Abs x={620} y={B0 - CAPH - 80}><Pop at={26.78}><Chip fs={34} c={GRND}>高額療養費の上限</Chip></Pop></Abs>
      <Abs x={620} y={470}><Pop at={27.38}><Chip fs={34} c={GRND} dash>払わなくていい</Chip></Pop></Abs>
      <Abs x={620} y={580}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Check s={80} at={28.28} /><Pop at={28.28}><span style={{ ...K, fontSize: 44, color: GRND }}>負担は上限まで</span></Pop></div></Abs>
    </> : null}
  </Scene>;
};

// ════════ 7) 収入は減る・生活費は止まらない ════════
const Inc: React.FC = () => {
  const f = useCurrentFrame(); const t = tt(f);
  const B0 = 925, FULL = 500;
  const shrink = interpolate(t, [30.76, 31.28], [1, 0.62], { ...clamp, easing: EXPO });
  const showExp = t >= 32.86;
  return <Scene k="inc">
    <Head>1か月のお金</Head>
    {/* 左：働いていた時 → 生活費に入れかわる */}
    <Abs x={150} y={B0 - FULL} style={{ width: 300, height: FULL, opacity: showExp ? 1 - grow(t, 32.86, 0.3) : 1, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 38, color: INK, textAlign: "center", paddingTop: 30 }}>給料</div>
    </Abs>
    <Abs x={150} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>{showExp ? "毎月の出費" : "働いていた時"}</Abs>
    {showExp ? [["生活費", 300, "#F2D28A", 33.08], ["社会保険料", 110, "#F4B9A0", 33.38], ["住民税", 70, "#E8A9C0", 33.68]].reduce<{ y: number; els: React.ReactNode[] }>((acc, [l, h, c, at]) => {
      const y = acc.y - (h as number);
      const s = t < (at as number) ? 0 : spr(f, at as number, 12, 160);
      acc.els.push(<Abs key={l as string} x={150} y={y - (1 - s) * 200} style={{ width: 300, height: h as number, opacity: Math.min(1, s * 2), background: c as string, border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 36, color: INK }}>{l as string}</Abs>);
      return { y, els: acc.els };
    }, { y: B0, els: [] }).els : null}
    {/* 右：休んでいる間 */}
    {t >= 30.32 ? <Abs x={600} y={B0 - FULL * shrink} style={{ width: 300, height: FULL * shrink, border: `5px solid ${INK}`, borderRadius: "16px 16px 0 0", background: t >= 31.48 ? "#9CC6EA" : "#A8D49A", boxSizing: "border-box" }}>
      <div style={{ ...K, fontSize: 36, color: INK, textAlign: "center", paddingTop: 24, lineHeight: 1.25 }}>{t >= 31.48 ? <>傷病<br />手当金</> : "収入"}</div>
    </Abs> : null}
    {t >= 30.32 ? <Abs x={600} y={B0 - FULL} style={{ width: 300, height: FULL * (1 - shrink), border: `5px dashed ${RED}`, borderBottom: "none", borderRadius: "16px 16px 0 0", boxSizing: "border-box", opacity: shrink < 0.99 ? 1 : 0, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ ...K, fontSize: 40, color: RED }}>減る</span></Abs> : null}
    <Abs x={600} y={B0 + 14} style={{ width: 300, textAlign: "center", ...K, fontSize: 36, color: SUB }}>休んでいる間</Abs>
    <Abs x={598} y={770}><Pop at={31.58}><Chip fs={32} c={DEP}>給料の約3分の2</Chip></Pop></Abs>
    <Abs x={110} y={B0} style={{ width: 830, height: 8, background: INK, borderRadius: 4 }} />
    <Abs x={195} y={360}><Pop at={34}><div style={{ ...K, fontSize: 40, color: RED, background: CREAM, border: `4px solid ${RED}`, borderRadius: 14, padding: "4px 14px", textAlign: "center", lineHeight: 1.2 }}>止まらない</div></Pop></Abs>
  </Scene>;
};

// ════════ 8) Aさん 1年間の家計への影響 ════════
const ASum: React.FC = () => {
  const t = now(); const f = useCurrentFrame();
  const B0 = 960, PX = 2.2; // 1万円＝2.2px
  const h1 = 133 * PX, h2 = 70 * PX;
  const s1 = t < 36.08 ? 0 : spr(f, 36.08, 12, 150), s2 = t < 40.38 ? 0 : spr(f, 40.38, 12, 150);
  return <Scene k="aSum">
    <Abs x={90} y={262}><Pop at={34.5}><Who p="A" s={120} img="mg_a_worry" /></Pop></Abs>
    <Abs x={240} y={290}><Pop at={34.88}><span style={{ ...K, fontSize: 50, color: INK }}>1年間の 家計への影響</span></Pop></Abs>
    {/* 手取りの減少 */}
    <Abs x={200} y={B0 - h1 - (1 - s1) * 300} style={{ width: 380, height: h1, opacity: Math.min(1, s1 * 2), background: "#9CC6EA", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 36, color: INK }}>手取りの減少</div>
      <div style={{ ...K, fontSize: 60, color: INK }}>約<Count at={36.32} to={133} dur={0.8} style={{ fontSize: 76, color: RED }} />万円</div>
    </Abs>
    {/* 治療費など */}
    <Abs x={200} y={B0 - h1 - h2 - (1 - s2) * 300} style={{ width: 380, height: h2, opacity: Math.min(1, s2 * 2), background: "#F4B9A0", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 26, color: INK }}>治療費・検査・入院の食事代</div>
      <div style={{ ...K, fontSize: 54, color: INK }}>約<Count at={40.54} to={70} dur={0.6} style={{ fontSize: 66, color: RED }} />万円</div>
    </Abs>
    <Abs x={150} y={B0} style={{ width: 480, height: 8, background: INK, borderRadius: 4 }} />
    {/* 小物：治療費・検査・食事 */}
    <Abs x={640} y={B0 - h1 - h2 + 10} style={{ opacity: t > 42.98 ? Math.max(0, 1 - (t - 42.98) / 0.25) : 1 }}><div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Pop at={38.32}><Chip fs={32}>治療費</Chip></Pop><Pop at={38.88}><Chip fs={32}>検査</Chip></Pop><Pop at={39.72}><Chip fs={32}>入院の食事代</Chip></Pop>
    </div></Abs>
    {/* 合わせて 約200万円 */}
    {t >= 43.18 ? <>
      <Abs x={600} y={B0 - h1 - h2} style={{ width: 30, height: h1 + h2, borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 16px 16px 0", opacity: grow(t, 43.18, 0.3) }} />
      <Abs x={650} y={B0 - (h1 + h2) / 2 - 70}><Pop at={43.42}><div style={{ background: CREAM, border: `5px solid ${RED}`, borderRadius: 20, padding: "6px 20px", textAlign: "center" }}><div style={{ ...K, fontSize: 34, color: INK }}>合わせて</div><div style={{ ...K, fontSize: 70, color: RED, lineHeight: 1.1 }}>約200<span style={{ fontSize: 44 }}>万円</span></div></div></Pop></Abs>
    </> : null}
    {/* ほかにも（点線の箱が上に積まれる） */}
    {t >= 44.58 ? <Abs x={200} y={B0 - h1 - h2 - 130 - 12}><Pop at={44.58} from={0.6}><div style={{ width: 380, height: 130, border: `5px dashed ${SUB}`, borderRadius: 14, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, background: "rgba(255,255,255,0.5)" }}>
      <Pop at={44.62}><Chip fs={30}>ウィッグ</Chip></Pop><Pop at={45.16}><Chip fs={30}>通院の交通費</Chip></Pop>
    </div></Pop></Abs> : null}
    {t >= 47.32 ? <Abs x={610} y={B0 - h1 - h2 - 120}><Pop at={47.32}><div style={{ textAlign: "left" }}><span style={{ ...K, fontSize: 40, color: RED, background: CREAM, borderRadius: 12, padding: "2px 14px" }}>いつまで？ <span style={{ fontSize: 50 }}>？</span></span></div></Pop></Abs> : null}
  </Scene>;
};

// ════════ 9) Aさん 貯金が減る・NISAが止まる ════════
const X0 = 170, X1 = 930, YT = 380, YB = 900;
const ALine: React.FC = () => {
  const t = now();
  const sav = interpolate(t, [49.36, 51.58], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nisaRun = interpolate(t, [48.88, 51.62], [0, 1], clamp);
  const nisaFlat = interpolate(t, [51.62, 54.18], [0, 1], clamp);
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
    <Abs x={440} y={610}><Pop at={51.68}><Chip fs={40} c={RED}>積み立てストップ</Chip></Pop></Abs>
    <Abs x={X1 - 20} y={YB + 10} style={{ ...K, fontSize: 30, color: SUB }}>→</Abs>
    <Abs x={480} y={360}><Pop at={53.58}><div style={{ ...K, fontSize: 42, color: INK, background: CREAM, border: `4px solid ${SUB}`, borderRadius: 16, padding: "4px 16px" }}>これからの生活が 不安…</div></Pop></Abs>
  </Scene>;
};

// ════════ 10) Bさん 穴を一時金と毎月の給付金で埋める ════════
const BFill: React.FC = () => {
  const t = now(); const f = useCurrentFrame();
  const B0 = 960, H = 203 * 2.2, W = 360, L = 130;
  const lump = 0.45 * H, mon = (H - lump) / 6;
  const s1 = t < 58.14 ? 0 : spr(f, 58.14, 12, 150);
  return <Scene k="bFill">
    <Abs x={80} y={262}><Pop at={55.88}><Who p="B" s={120} img={t > 61.98 ? "mg_b_relief" : "mg_b_basic"} /></Pop></Abs>
    <Abs x={230} y={290}><Pop at={56.28}><span style={{ ...K, fontSize: 50, color: INK }}>同じ 約200万円の影響</span></Pop></Abs>
    {/* 点線の穴 */}
    <Abs x={L} y={B0 - H} style={{ width: W, height: H, border: `5px dashed ${RED}`, borderRadius: 14, boxSizing: "border-box", background: "rgba(232,93,74,0.06)" }} />
    {/* 一時金 */}
    <Abs x={L} y={B0 - lump - (1 - s1) * 360} style={{ width: W, height: lump, opacity: Math.min(1, s1 * 2), background: "#A8D49A", border: `5px solid ${INK}`, borderRadius: 14, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...K, fontSize: 30, color: INK }}>がんと診断されたとき</div><div style={{ ...K, fontSize: 52, color: GRND }}>一時金</div>
    </Abs>
    {/* 毎月の給付金 */}
    {Array.from({ length: 6 }, (_, i) => {
      const at = 59.8 + i * 0.22; const s = t < at ? 0 : spr(f, at, 13, 170);
      return <Abs key={i} x={L} y={B0 - lump - (i + 1) * mon - (1 - s) * 300} style={{ width: W, height: mon, opacity: Math.min(1, s * 2), background: i % 2 ? "#C6E5B8" : "#B5DCA4", border: `4px solid ${INK}`, borderRadius: 10, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 28, color: INK }}>{i === 2 ? "毎月の給付金" : ""}</Abs>;
    })}
    <Abs x={L - 40} y={B0} style={{ width: W + 80, height: 8, background: INK, borderRadius: 4 }} />
    <Abs x={L + W / 2 - 50} y={B0 - H - 115}><Check s={100} at={62.04} /></Abs>
    {/* NISA 継続（右の小さなグラフ） */}
    {t >= 62.68 ? <Abs x={560} y={560}><Pop at={62.68} from={0.7}><div style={{ width: 400, height: 380, background: "#fff", border: `5px solid ${INK}`, borderRadius: 22, position: "relative", boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", ...K, fontSize: 36, color: INK }}>NISAの積み立て</div>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={400} height={380}>
        <path d={`M40 320 L190 250 L${190 + 160 * grow(t, 63.08, 1)} ${250 - 150 * grow(t, 63.08, 1)}`} fill="none" stroke={CB} strokeWidth={11} strokeLinecap="round" />
        <path d="M40 320 L190 250 L350 250" fill="none" stroke={CA} strokeWidth={9} strokeDasharray="14 12" opacity={0.6} />
      </svg>
      <div style={{ position: "absolute", right: 16, top: 70 }}><Pop at={63.88}><Chip fs={32} c={CB}>Bさん 継続</Chip></Pop></div>
      <div style={{ position: "absolute", right: 16, top: 262, ...K, fontSize: 28, color: CA }}>Aさん</div>
    </div></Pop></Abs> : null}
  </Scene>;
};

// ════════ 11) Bさん 不安が軽くなった分 ════════
const BTime: React.FC = () => {
  const t = now();
  const w = interpolate(t, [65.08, 65.68], [1, 0.3], { ...clamp, easing: EXPO });
  return <Scene k="bTime">
    <Head>Bさん</Head>
    <Abs x={160} y={380}><Pop at={64.28}><div>
      <div style={{ ...K, fontSize: 40, color: INK, marginBottom: 10 }}>お金の不安</div>
      <div style={{ width: 760, height: 70, borderRadius: 35, border: `5px solid ${INK}`, background: "#fff", overflow: "hidden" }}><div style={{ width: `${w * 100}%`, height: "100%", background: "#F4B9A0" }} /></div>
    </div></Pop></Abs>
    <Abs x={640} y={360}><Pop at={65.18}><Chip fs={40} c={CB}>軽くなった</Chip></Pop></Abs>
    {has("mg_b_child") ? <Abs x={540} y={560}><Pop at={66.28}><Pic n="mg_b_child" s={400} /></Pop></Abs> : null}
    <Abs x={170} y={620}><Pop at={65.78}><Chip fs={52} c={CB}>治療</Chip></Pop></Abs>
    <Abs x={170} y={770}><Pop at={66.3}><Chip fs={52} c={PINK}>子どもとの時間</Chip></Pop></Abs>
    {[0, 1, 2].map((i) => <Abs key={i} x={620 + i * 90} y={650 + (i % 2) * 70 - Math.max(0, t - 66.98 - i * 0.2) * 40}><Pop at={66.98 + i * 0.2}><span style={{ ...K, fontSize: 60, color: PINK }}>♥</span></Pop></Abs>)}
  </Scene>;
};

// ════════ 12) 医療費は抑えられる／収入は補えない ════════
const Cmp: React.FC = () => (
  <Scene k="cmp">
    <Head>高額療養費制度で</Head>
    {[[110, "医療費", "抑えられる", 69.98, GRND, true], [570, "働けない間の収入", "補えない", 72.12, RED, false]].map(([x, a, b, at, c, ok]) => (
      <Abs key={a as string} x={x as number} y={380}><Pop at={at as number}><div style={{ width: 400, height: 520, background: "#fff", border: `5px solid ${c}`, borderRadius: 26, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, boxShadow: "0 8px 0 rgba(0,0,0,0.12)" }}>
        <div style={{ ...K, fontSize: (a as string).length > 4 ? 42 : 56, color: INK, textAlign: "center", lineHeight: 1.2, padding: "0 16px" }}>{a as string}</div>
        <div style={{ ...K, fontSize: 50, color: SUB }}>↓</div>
        {ok ? <Check s={110} at={(at as number) + 0.5} /> : <XMark s={110} at={72.6} />}
        <div style={{ ...K, fontSize: 52, color: c as string }}>{b as string}</div>
      </div></Pop></Abs>
    ))}
  </Scene>
);

// ════════ 13) 入る／入らない どちらも正解とは限らない ════════
const Bal: React.FC = () => {
  const t = now();
  const sway = Math.sin((t - 73.68) * 2.2) * 3 * Math.exp(-(t - 73.68) * 0.4);
  return <Scene k="bal">
    <Abs x={140} y={330}><div style={{ position: "relative", width: 800, height: 600 }}>
      <div style={{ position: "absolute", left: 392, top: 90, width: 16, height: 420, background: GOLDD, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 290, top: 500, width: 220, height: 28, background: GOLDD, borderRadius: 14 }} />
      <div style={{ position: "absolute", left: 370, top: 64, width: 60, height: 60, borderRadius: "50%", background: GOLD, border: `5px solid ${GOLDD}` }} />
      <div style={{ position: "absolute", left: 40, top: 86, width: 720, transform: `rotate(${sway}deg)` }}>
        <div style={{ width: 720, height: 18, background: GOLD, border: `4px solid ${GOLDD}`, borderRadius: 9 }} />
        {[[0, "入る", 74.16], [720, "入らない", 75.44]].map(([x, l, at]) => (
          <div key={l as string} style={{ position: "absolute", left: (x as number) - 150, top: 18, width: 300, textAlign: "center", transform: `rotate(${-sway}deg)`, transformOrigin: "50% 0%" }}>
            <div style={{ width: 4, height: 110, background: GOLDD, margin: "0 auto" }} />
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
  const sa = t < 77.9 ? 0 : spr(f, 77.9, 12, 150), sk = t < 78.44 ? 0 : spr(f, 78.44, 12, 150);
  const fin = t >= 80.96;
  return <Scene k="end">
    <Head>生活を守るお金</Head>
    {/* 必要なお金（点線） */}
    <Abs x={L} y={B0 - 600} style={{ width: W, height: 600, border: `5px dashed ${SUB}`, borderRadius: 16, boxSizing: "border-box", opacity: grow(t, 77.08, 0.4) }}>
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
    <Abs x={L + W + 20} y={B0 - 600} style={{ width: 24, height: 600 - 360, borderTop: `5px solid ${RED}`, borderRight: `5px solid ${RED}`, borderBottom: `5px solid ${RED}`, borderRadius: "0 14px 14px 0", opacity: grow(t, 79.58, 0.3) }} />
    <Abs x={L + W + 70} y={B0 - 600 + 70}><Pop at={79.7}><div style={{ ...K, fontSize: 50, color: RED, lineHeight: 1.25 }}>どこまで<br />守れる？</div></Pop></Abs>
    {fin ? <Abs x={560} y={720}><Pop at={81.08}><div style={{ background: CREAM, border: `5px solid ${GOLDD}`, borderRadius: 22, padding: "10px 24px", ...K, fontSize: 46, color: INK, textAlign: "center", lineHeight: 1.3 }}>まずは<br /><span style={{ color: GOLDD }}>そこから</span></div></Pop></Abs> : null}
    {fin && has("mg_cover") ? <Abs x={560} y={460}><Pop at={81.28}><Pic n="mg_cover" s={260} /></Pop></Abs> : null}
  </Scene>;
};

// ════════ 注記（30px以上・背景つき・左下の安全な所） ════════
const NOTES: [number, number, React.ReactNode][] = [
  [2.9, 9.5, <>※年収350万円（月給27万円＋賞与26万円）・<br />協会けんぽの会社員の例</>],
  [25.98, 28.88, <>※高額療養費は2026年8月から見直し、<br />2027年8月にも変更予定（厚生労働省）</>],
  [28.98, 34.38, <>※傷病手当金は給料の約3分の2・<br />最長1年6か月（全国健康保険協会）</>],
  [34.68, 48.48, <>※金額は1つの試算例。手取りの減少は<br />傷病手当金を受け取ったうえでの減り方</>],
  [56.18, 64.08, <>※がん保険の給付の内容・金額は<br />商品によって異なる</>],
];
const Notes: React.FC = () => {
  const t = now();
  return <>{NOTES.map(([a, b, n], i) => t >= a && t <= b + 0.3 ? <Abs key={i} x={80} y={1172} style={{ opacity: Math.min(1, (t - a) / 0.25) * (t > b ? 1 - (t - b) / 0.3 : 1) }}><Note>{n}</Note></Abs> : null)}</>;
};

// ════════ 効果音（u01〜u11 だけ・落ち着いた鳴らし方） ════════
const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = () => {
  const pops = [0.7, 0.95, 2.8, 3.2, 3.94, 4.36, 4.84, 5.3, 9.6, 10.14, 10.86, 12.6, 16.4, 18.4, 19.18, 19.38, 21.7, 22.24, 22.9, 23.4, 26.78, 30.32, 31.58, 33.08, 33.38, 33.68, 38.32, 38.88, 39.72, 44.62, 45.16, 58.14, 59.8, 65.78, 66.3, 69.98, 72.12, 74.16, 75.44, 77.9, 78.44];
  const c = [
    { file: "user/u11", at: 0, volume: 0.15 }, // 冒頭の警告音1（0秒から声と重ねる）
    ...pops.map((t) => sf("u02s", t)),
    ...[19.9, 20.08, 28.28, 62.04, 70.48].map((t) => sf("u03s", t, 0.14)),
    ...[SC.prem[0], SC.sns[0], SC.aCut[0], SC.bRev[0], SC.two[0], SC.med[0], SC.inc[0], SC.aSum[0], SC.aLine[0], SC.bFill[0], SC.bTime[0], SC.cmp[0], SC.bal[0], SC.end[0]].map((t) => sf("u05s", t, 0.1)),
    sf("u03s", 36.32, 0.14), sf("u03s", 40.54, 0.14), sf("u04", 43.42, 0.14), sf("u10s", 51.68, 0.12), sf("u10s", 72.6, 0.12), sf("u03s", 81.08, 0.14),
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
