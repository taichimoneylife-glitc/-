import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A2 } from "../components/kit2";
import { FONT } from "../components/font";
import { B, GenSlot } from "../MileLifePlan";
import { SfxTrack } from "../components/sfx";
import { F, K, SER, At } from "../components/zukaiKit";
import { Captions } from "../BourakuReel";
import { Ring, Ripple, HandCircle, Burst as Rays } from "../components/marke";
import { clamp, OUTE, INK, RED, SUB, BND, YEL, Tag, Pill, Big, Head, Alarm, Crack, Flip } from "../components/emphKit";

// ════════════════════════════════════════════════════════════════════
//  もしもシリーズ①（見た目はいつもの図解・2026-11-29 たいちさん）
//  もしも年収700万円の人が5,500万円の家を買ったら（自動音声・間を詰めた56.5秒 public/moshi-house-narration.wav）
//  主役＝家の形の「手取りの器」。お金の層が上から落ちて積もり、右のゲージが％で上がる（参考③の「器に注ぐ」）
//  設計書：assets/moshi/house_blueprint.md（v3）
// ════════════════════════════════════════════════════════════════════
const tt = (f: number) => f / 30;
const ORG = "#F2A35E", GRN = BND, BLUE = "#4A8FD6";

// ── 器の形 ──
const VX = 90, VW = 520, BOT = 1170, FULL = 640; // 額面＝640px（100%）
const PX = FULL / 700; // 1万円あたりの高さ（額面の器で）
const capAt = (f: number) => FULL * interpolate(f, [F(21.46), F(21.46) + 14], [1, 540 / 700], { ...clamp, easing: Easing.inOut(Easing.cubic) });
// 層（下から）：[色, 年の金額(万円), 落ちる秒, 消える秒, ラベル]
const LAYERS: [string, number, number, number, string][] = [
  [RED, 192, 14.28, 34.96, "ローン 年192万円"],
  [RED, 122, 34.96, 99, "ローン 年122万円"],
  [ORG, 8, 26.46, 99, "火災保険"],
  [ORG, 8, 27.42, 99, "固定資産税"],
  [ORG, 8, 28.5, 99, "修繕費"],
  [GRN, 17.5, 38.86, 99, "習い事"],
  [GRN, 17.5, 40.5, 99, "大学"],
  [GRN, 17.5, 42.1, 99, "老後資金"],
  [GRN, 17.5, 44.66, 99, "旅行"],
];
const Vessel: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 12.9) return null;
  const draw = interpolate(f, [F(12.9), F(12.9) + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cap = capAt(f);
  const top = BOT - cap, roof = top - 150;
  const dim = t >= 45.52 && t < 49.9 ? 1 : 1;
  // 積み上げ
  let y = BOT;
  const blocks: React.ReactNode[] = [];
  LAYERS.forEach(([c, amt, at, until, label], i) => {
    if (t < at) return;
    // 192 → 122 の切り替え：上の赤は消え、下の赤が残る
    const out = interpolate(t, [until, until + 0.35], [1, 0], clamp);
    if (out <= 0) return;
    const h = amt * PX;
    const fall = interpolate(f - F(at), [0, 9], [-380, 0], { ...clamp, easing: Easing.in(Easing.quad) });
    const bounce = interpolate(f - F(at) - 9, [0, 3, 6], [0, -8, 0], clamp);
    const yy = y - h;
    const glow = c === GRN && t >= 44.8 && t < 45.6 ? 0.5 + 0.5 * Math.sin(f / 3) : 0;
    blocks.push(
      <div key={i} style={{ position: "absolute", left: VX + 14, top: yy + fall + bounce, width: VW - 28, height: h * (i === 0 ? out : 1), background: c, opacity: i === 0 ? out : 1, borderTop: "3px solid rgba(255,255,255,0.6)", boxShadow: glow ? `0 0 ${18 * glow}px ${GRN}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: h > 60 ? 38 : 22, color: "#fff", overflow: "hidden", whiteSpace: "nowrap" }}>{h > 14 ? label : ""}</div>
    );
    if (i !== 0 || t < 34.96) y = yy;
    if (i === 0 && t >= 34.96) y = y; // 192は消える
  });
  // 5.8万円の空き（3,500万にした時）
  const gapOn = t >= 35.98 && t < 38.86;
  const gapTop = BOT - (122 + 24) * PX - 70 * PX, gapH = 70 * PX;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: dim }}>
      {/* 器（屋根＋壁） */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${VX} ${top} L${VX} ${BOT} L${VX + VW} ${BOT} L${VX + VW} ${top}`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d={`M${VX - 30} ${top + 4} L${VX + VW / 2} ${roof} L${VX + VW + 30} ${top + 4}`} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
      {blocks}
      {gapOn ? <div style={{ position: "absolute", left: VX + 14, top: gapTop, width: VW - 28, height: gapH, border: `5px dashed ${GRN}`, background: `rgba(46,158,107,${0.15 + 0.15 * Math.sin(f / 4)})`, boxSizing: "border-box" }} /> : null}
      {/* 器の名前（屋根の中） */}
      <div style={{ position: "absolute", left: VX, width: VW, top: roof + 70, textAlign: "center", ...K, fontSize: 34, color: INK, opacity: draw }}>
        {t < 21.06 ? <>額面 <span style={{ ...SER, fontSize: 44 }}>年700万円</span></> : <>手取り <span style={{ ...SER, fontSize: 44, color: BLUE }}>年約540万円</span></>}
      </div>
    </div>
  );
};

// ── 右のゲージ（％） ──
const GX = 650, GW = 56;
const Gauge: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < 13.2) return null;
  const cap = capAt(f);
  const top = BOT - cap;
  const fs = Math.floor(f / 3) * 3;
  let pct = 0;
  if (t < 21.06) pct = interpolate(fs, [F(14.4), F(14.4) + 14], [0, 27.4], clamp);
  else if (t < 24.26) pct = 27.4 + (192 / 540 * 100 - 27.4) * interpolate(f, [F(21.46), F(21.46) + 14], [0, 1], clamp);
  else if (t < 34.96) pct = 35.6;
  else pct = interpolate(fs, [F(34.96), F(34.96) + 12], [35.6, 22.6], clamp);
  const red = t < 34.96 ? 192 : 122;
  const org = (t >= 26.46 ? 8 : 0) + (t >= 27.42 ? 8 : 0) + (t >= 28.5 ? 8 : 0);
  const grn = [38.86, 40.5, 42.1, 44.66].filter((a) => t >= a).length * 17.5;
  const scale = cap / 100; // 1%あたりの高さ
  const rH = pct * scale, oH = org / (t < 21.46 ? 700 : 540) * 100 * scale, gH = grn / 540 * 100 * scale;
  const bad = t >= 24.26 && t < 34.96;
  const sh = bad && f < F(24.26) + 14 ? Math.sin(f * 2.4) * 8 * (1 - (f - F(24.26)) / 14) : 0;
  const k = interpolate(f - F(13.2), [0, 8], [0, 1], { ...clamp, easing: OUTE });
  const label = t >= 26.46 && t < 34.96 ? "35.6%＋α" : `${t >= 21.06 && t < 34.96 ? pct.toFixed(1) : Math.round(pct)}%`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, transform: `translateX(${sh}px)` }}>
      <div style={{ position: "absolute", left: GX, top, width: GW, height: cap, border: `6px solid ${INK}`, borderRadius: 999, background: "#fff", overflow: "hidden", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: rH, background: RED }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: rH, height: oH, background: ORG }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: rH + oH, height: gH, background: GRN }} />
      </div>
      <div style={{ position: "absolute", left: GX - 70, width: GW + 140, top: top - 78, textAlign: "center", ...SER, fontSize: bad ? 60 : 54, color: bad ? RED : t >= 34.96 ? GRN : INK, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const Img: React.FC<{ n: string; s: number }> = ({ n, s }) => <GenSlot name={n} size={s} />;
// 同じ場所で表情だけ差し替え
const Swap: React.FC<{ x: number; y: number; s: number; seq: [number, string][]; until: number }> = ({ x, y, s, seq, until }) => {
  const f = useCurrentFrame();
  const t = tt(f);
  if (t < seq[0][0] || t >= until + 0.3) return null;
  let cur = seq[0]; seq.forEach((q) => { if (t >= q[0]) cur = q; });
  const inP = interpolate(f - F(seq[0][0]), [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(t, [until, until + 0.3], [0, 1], clamp);
  const pop = interpolate(f - F(cur[0]), [0, 3, 7], [1.08, 0.96, 1], clamp);
  return <div style={{ position: "absolute", left: x + (1 - inP) * 400, top: y + Math.sin(f / 9) * 4, opacity: 1 - out, transform: `scale(${pop})`, transformOrigin: "50% 100%" }}><Img n={cur[1]} s={s} /></div>;
};

const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const fs = Math.floor(f / 3) * 3;
  const price = t < 33.18 ? Math.round(interpolate(fs, [F(2.1), F(2.1) + 18], [0, 5500], clamp) / 10) * 10 : 3500;
  const houseOut = interpolate(t, [12.9, 13.4], [1, 0], clamp);
  return (
    <>
      {/* 見出し */}
      {t < 13.0 ? <Head at={0} tag="もしも" title={<>年収700万円で <span style={{ color: RED }}>5,500万円</span>の家</>} /> : null}
      {t >= 13.0 && t < 21.06 ? <Head at={13.0} tag="毎月16万円" title={<>銀行は <span style={{ color: BLUE }}>額面</span>で計算</>} c={BLUE} /> : null}
      {t >= 21.06 && t < 29.54 ? <Head at={21.06} tag="でも" title={<>家族が使えるのは <span style={{ color: RED }}>手取り</span></>} /> : null}
      {t >= 29.54 && t < 35.98 ? <Head at={29.54} tag="目安" title={<>無理なく返せるのは <span style={{ color: GRN }}>年収の5〜6倍</span></>} c={GRN} /> : null}
      {t >= 35.98 && t < 45.52 ? <Head at={35.98} tag="その差" title={<>毎月 <span style={{ color: GRN }}>5.8万円</span>があれば</>} c={GRN} /> : null}
      {t >= 45.52 && t < 49.96 ? <Head at={45.52} tag="銀行が見るのは" title={<>返ってくるか <span style={{ color: RED }}>だけ</span></>} /> : null}
      {t >= 49.96 ? <Head at={49.96} tag="だから" title={<>借りられる額ではなく</>} c={GRN} /> : null}

      {/* ① 大きな家・銀行・家族（0–12.9） */}
      {houseOut > 0 ? <div style={{ opacity: houseOut }}>
        <At at={0.2} x={110} y={420} mode="spring"><Img n="mh_house_big" s={560} /></At>
        {t >= 2.1 ? <div style={{ position: "absolute", left: 120, width: 560, top: 820, textAlign: "center" }}><span style={{ display: "inline-block", background: "#fff", border: `6px solid ${RED}`, borderRadius: 20, padding: "0 26px", boxShadow: `6px 8px 0 ${INK}`, ...SER, fontSize: 76, color: RED }}>{price.toLocaleString("ja-JP")}<span style={{ ...K, fontSize: 34 }}>万円</span></span></div> : null}
        <At at={4.06} x={690} y={430} mode="spring"><Img n="mh_banker_ok" s={300} /></At>
        {t >= 5.06 ? <div style={{ position: "absolute", left: 740, top: 740, border: `6px solid ${RED}`, borderRadius: 14, padding: "2px 18px", ...K, fontSize: 44, color: RED, background: "#FFF6F2", transform: `rotate(-8deg) scale(${interpolate(f - F(5.06), [0, 3, 6], [2, 0.9, 1], clamp)})` }}>審査OK</div> : null}
        <At at={5.46} x={120} y={960} mode="spring"><Img n="mh_family_4" s={300} /></At>
        <At at={5.96} x={440} y={1000} mode="drop"><Tag c={INK} size={30}>夫33歳・会社員</Tag></At>
        <At at={7.6} x={440} y={1060} mode="drop"><Tag c={SUB} size={30}>妻・2歳・0歳</Tag></At>
        <At at={9.52} until={12.9} x={600} y={830} mode="pop"><div style={{ position: "relative", background: "#fff", border: `4px solid ${INK}`, borderRadius: 22, padding: "10px 20px", ...K, fontSize: 32, color: INK, whiteSpace: "nowrap" }}>この年収なら<br />大丈夫ですよ！</div></At>
        <At at={11.64} x={440} y={1130} mode="slam"><Pill c={RED} size={36}>35年ローン</Pill></At>
      </div> : null}

      {/* ② 器とゲージ */}
      <Vessel />
      <Gauge />
      <At at={14.6} until={20.9} x={190} y={760} mode="drop"><div style={{ background: "#fff", border: `6px solid ${RED}`, borderRadius: 18, padding: "4px 20px", boxShadow: `5px 7px 0 ${INK}`, whiteSpace: "nowrap", textAlign: "center" }}><div style={{ ...K, fontSize: 26 }}>毎月の返済</div><span style={{ ...SER, fontSize: 64, color: RED }}>約16</span><span style={{ ...K, fontSize: 30 }}>万円</span></div></At>
      <Swap x={720} y={760} s={300} seq={[[20.08, "mh_dad_relax"], [24.26, "mh_dad_shock"]]} until={25.6} />
      <At at={20.08} until={21.0} x={740} y={1080} mode="pop"><Tag c={GRN} size={30}>あと73%…余裕？</Tag></At>
      <Alarm at={24.26} until={25.9} x={880} y={240} />
      <Crack at={24.3} until={25.9} x={680} y={520} s={0.9} />
      <HandCircle at={24.5} until={25.9} x={GX + GW / 2} y={BOT - 640 * 540 / 700 - 50} r={110} ry={52} />
      {/* 家の費用 */}
      <At at={25.9} until={29.4} x={130} y={760} mode="spring"><Img n="mh_house_costs" s={420} /></At>
      <At at={26.46} until={29.4} x={730} y={690} mode="drop"><Tag c={ORG} size={28}>火災保険</Tag></At>
      <At at={27.42} until={29.4} x={730} y={745} mode="drop"><Tag c={ORG} size={28}>固定資産税</Tag></At>
      <At at={28.5} until={29.4} x={730} y={800} mode="drop"><Tag c={ORG} size={28}>修繕費</Tag></At>
      <Swap x={710} y={880} s={270} seq={[[26.2, "mh_couple_tight"]]} until={29.4} />
      {/* 5〜6倍・3,500万 */}
      {t < 33.1 ? <Flip at={30.82} x={140} y={760}><div style={{ background: "#fff", border: `5px solid ${GRN}`, borderRadius: 18, padding: "8px 18px", boxShadow: `5px 7px 0 ${INK}`, textAlign: "center", whiteSpace: "nowrap" }}><div style={{ ...K, fontSize: 26 }}>年収700万円 × 5〜6倍</div><div style={{ ...SER, fontSize: 44, color: GRN }}>3,500〜4,200万円</div></div></Flip> : null}
      <At at={33.18} until={36.0} x={220} y={720} mode="spring"><Img n="mh_house_small" s={240} /></At>
      {t >= 33.18 && t < 36.0 ? <div style={{ position: "absolute", left: 195, width: 290, top: 960, textAlign: "center" }}><span style={{ display: "inline-block", background: "#fff", border: `5px solid ${GRN}`, borderRadius: 16, padding: "0 18px", ...SER, fontSize: 48, color: GRN }}>{price.toLocaleString("ja-JP")}<span style={{ ...K, fontSize: 24 }}>万円</span></span></div> : null}
      <At at={34.96} until={45.4} x={720} y={1000} mode="drop"><Tag c={RED} size={28}>毎月 約10万円</Tag></At>
      {/* 5.8万円 */}
      <Rays at={36.54} until={38.4} cx={VX + VW / 2} cy={BOT - 200} />
      <At at={36.54} until={38.8} x={VX + 60} y={BOT - (146 + 70) * (640 / 700) - 110} mode="slam"><Big bg={GRN} fg="#fff" size={50}>毎月 5.8万円の空き</Big></At>
      <Ripple at={36.54} x={VX + VW / 2} y={BOT - 190} c={GRN} />
      {/* 叶うこと */}
      <Swap x={150} y={700} s={300} seq={[[38.86, "mh_kid_lesson"], [40.5, "mh_univ_saving"], [42.1, "kn_coin_stack"], [43.46, "mh_family_trip"]]} until={45.4} />
      {[["習い事", 38.86], ["大学のお金", 40.5], ["老後資金", 42.1], ["家族で旅行", 43.46]].map(([l, a], i) => <At key={i} at={a as number} until={49.9} x={730} y={720 + i * 64} mode="drop"><Tag c={GRN} size={30}>✓ {l}</Tag></At>)}
      {/* 銀行は返ってくるかだけ */}
      <At at={45.52} until={49.9} x={200} y={700} mode="spring"><Img n="mh_banker_ok" s={260} /></At>
      {t >= 46.64 && t < 49.9 ? <div style={{ position: "absolute", left: VX - 10, top: BOT - 122 * (640 / 700) - 14, width: VW + 20, height: 122 * (640 / 700) + 24, border: `7px solid ${BLUE}`, borderRadius: 16, opacity: interpolate(f - F(46.64), [0, 6], [0, 1], clamp) }} /> : null}
      <At at={47.54} until={49.9} x={720} y={1000} mode="drop"><Tag c={BLUE} size={30}>見ているのは 返済だけ</Tag></At>
      {t >= 48.46 && t < 49.9 ? <div style={{ position: "absolute", left: VX + VW / 2 - 50, top: BOT - 300, ...K, fontSize: 120, color: RED, transform: `scale(${interpolate(f - F(48.46), [0, 3, 6], [2, 0.9, 1], clamp)})` }}>✕</div> : null}
      <At at={48.46} until={49.9} x={720} y={1060} mode="drop"><Tag c={RED} size={30}>家族の暮らしは 見ていない</Tag></At>
      {t >= 13.0 && t < 49.9 ? <div style={{ position: "absolute", left: 80, width: 900, top: 1210, ...B, fontSize: 24, color: SUB, textAlign: "center" }}>※金利1.2%（全期間同じと仮定）・35年・ボーナス払いなし。手取りは年約540万円の目安。5〜6倍は目安の1つ</div> : null}
      {/* 締め */}
      {t >= 49.96 ? <div style={{ position: "absolute", left: 0, top: 380, width: 1080, height: 850, background: `rgba(251,246,216,${0.9 * interpolate(f - F(49.96), [0, 8], [0, 1], clamp)})` }} /> : null}
      <At at={51.14} x={180} y={460} mode="slam"><div style={{ position: "relative", background: "#F1EEE6", border: `5px solid ${SUB}`, borderRadius: 20, padding: "8px 30px", ...K, fontSize: 52, color: SUB }}>借りられる額<div style={{ position: "absolute", left: -10, top: "48%", height: 8, width: `${interpolate(f - F(51.7), [0, 6], [0, 108], clamp)}%`, background: RED, borderRadius: 4 }} /></div></At>
      <At at={52.46} x={140} y={610} mode="slam"><div style={{ background: "#fff", border: `6px solid ${ORG}`, borderRadius: 20, padding: "8px 30px", ...K, fontSize: 46, color: INK, boxShadow: `6px 8px 0 ${INK}` }}>今後かかる費用を <span style={{ color: ORG }}>把握</span>して</div></At>
      <Rays at={54.8} until={56.8} cx={540} cy={820} />
      <At at={54.8} x={90} y={770} mode="slam"><Big bg={GRN} fg="#fff" size={56}>ゆとりを持って返せる額で</Big></At>
      <At at={55.2} x={330} y={900} mode="spring"><Img n="mh_family_trip" s={420} /></At>
    </>
  );
};

// 字幕（*緑* !赤!）
const SUBS: [number, string][] = [
  [0.0, "もしも*年収700万円*の人が"], [2.1, "!5,500万円!の家を買ったら"], [4.06, "審査が通る銀行はあります"],
  [5.46, "夫は33歳の会社員"], [7.6, "妻と、2歳と0歳の子ども"], [9.52, "「この年収なら大丈夫ですよ」"], [11.1, "と言われて、35年ローン"],
  [13.0, "毎月の返済は、!約16万円!"], [15.14, "銀行が計算するのは、額面の年収"], [17.82, "年収で割ると、約27%"], [20.08, "余裕に見えます"],
  [21.06, "でも、家族が使えるのは*手取り*です"], [23.24, "手取りで割ると、!35.6%!"], [25.74, "それに、火災保険、固定資産税"], [28.5, "修繕費などもかかります"],
  [29.54, "無理なく返せるのは"], [30.82, "年収の*5〜6倍*が目安の1つ"], [33.18, "3,500万円なら、毎月約10万円"],
  [35.98, "その差、毎月*5万8,000円*があれば"], [38.38, "子どもを*習い事*に通わせられる"], [40.16, "*大学*のお金を貯められる"], [41.84, "*老後資金*も貯められる"], [43.46, "年に1回、家族で*旅行*にも行ける"],
  [45.52, "銀行が見ているのは"], [46.64, "貸したお金が返ってくるか"], [48.46, "家族の暮らしまでは!見ていません!"],
  [49.96, "住宅購入は、借りられる額ではなく"], [52.46, "今後かかる費用を把握した上で"], [54.8, "*ゆとりを持って返せる金額*で"],
];
const END = 56.6;

const sf = (file: string, t: number, volume = 0.16) => ({ file: `user/${file}`, at: F(t), volume });
const CUES = [
  sf("u02s", 2.1), sf("u02s", 4.06), sf("u05s", 5.06, 0.18), sf("u02s", 5.46), sf("u02s", 9.52), sf("u05s", 11.64),
  sf("u03s", 12.9, 0.18), sf("u05", 14.6, 0.17), sf("u02s", 20.08), sf("u03s", 21.06, 0.18), sf("u10", 24.26, 0.18),
  sf("u02s", 26.46), sf("u02s", 27.42), sf("u02s", 28.5), sf("u05s", 30.82), sf("u03s", 33.18), sf("u04", 36.54, 0.16),
  sf("u05s", 38.86), sf("u05s", 40.5), sf("u05s", 42.1), sf("u05s", 44.66), sf("u03s", 45.52), sf("u03s", 48.46),
  sf("u02s", 51.14), sf("u02s", 52.46), sf("u04", 54.8, 0.16),
];

const CAM: [number, number][] = [[0, 1], [24.26, 1.04], [25.4, 1], [36.54, 1.04], [37.6, 1], [54.8, 1.03]];
const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let s = 1;
  for (const [t, v] of CAM) { const A = F(t); if (f < A) break; s = s + (v - s) * interpolate(f, [A, A + 8], [0, 1], { ...clamp, easing: OUTE }); }
  return <AbsoluteFill style={{ transform: `scale(${s * (1 + 0.015 * f / F(END))})`, transformOrigin: "50% 48%" }}>{children}</AbsoluteFill>;
};
const APPEAR: [number, number, string][] = [[24.26, 26.0, "taichi_scared"], [36.54, 38.6, "taichi_thumbs_up"], [48.46, 49.9, "taichi_worry"]];
const Chara: React.FC = () => {
  const f = useCurrentFrame();
  const a = APPEAR.find(([s0, e]) => f >= F(s0) - 2 && f < F(e) + 8);
  if (!a) return null;
  const [s0, e, name] = a;
  const inP = interpolate(f, [F(s0) - 2, F(s0) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const outP = interpolate(f, [F(e), F(e) + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <div style={{ position: "absolute", left: 755 + (1 - inP) * 380 + outP * 380, top: 1142, width: 200, height: 200 }}><GenSlot name={name} size={200} /></div>;
};
const CapBand: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: OUTE }) * (1 - interpolate(f, [F(END), F(END) + 8], [0, 1], clamp));
  return <div style={{ position: "absolute", left: 540 - 410 * w, width: 820 * w, top: 1340, height: 112, borderRadius: 999, background: "rgba(255,255,255,0.72)" }} />;
};
const SAFE = 0.9, SAFE_X = 540 - 540 * 0.9, SAFE_Y = 300 - 280 * 0.9;
export const MOSHI_HOUSE_ZUKAI_FRAMES = F(END + 0.5);
export const MoshiHouseZukaiReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: A2.bg, fontFamily: FONT, backgroundImage: "repeating-linear-gradient(transparent 0 62px, rgba(176,146,60,0.22) 62px 64px)" }}>
    <Audio src={staticFile("moshi-house-narration.wav")} />
    <SfxTrack cues={CUES} />
    <Cam><div style={{ position: "absolute", inset: 0, transform: `translate(${SAFE_X}px, ${SAFE_Y}px) scale(${SAFE})`, transformOrigin: "0 0" }}><Body /></div></Cam>
    {(() => { const t = 0; void t; return null; })()}
    <Chara />
    <CapBand />
    <Captions subs={SUBS} end={END} maxW={740} size={0.78} kcol={{ g: GRN, r: RED }} top={1352} swap />
  </AbsoluteFill>
);
void Ring; void YEL; void B;
