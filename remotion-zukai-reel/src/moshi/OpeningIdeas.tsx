import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { K, INK, Coin, DEP, GRN } from "./reelKit";
// 冒頭の見本（静止画）12/26：案1＝3本のレーン→グラフ／案2＝FPの相談テーブル
const ORG = "#EF8A3C", YEL = "#FFD43B";
const P: React.FC<{ n: string; h: number; x: number; y: number; r?: number }> = ({ n, h, x, y, r = 0 }) => <Img src={staticFile(`gen/${n}.png`)} style={{ position: "absolute", left: x, top: y, height: h, transform: `translate(-50%,-50%) rotate(${r}deg)` }} />;
const Cap: React.FC<{ s: string }> = ({ s }) => <div style={{ position: "absolute", left: 70, right: 70, top: 990, textAlign: "center" }}>{s.split("*").map((x, j) => <span key={j} style={{ ...K, fontSize: 78, color: j % 2 ? YEL : "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill" }}>{x}</span>)}</div>;
const CoinAt: React.FC<{ x: number; y: number; s?: number; flat?: boolean }> = ({ x, y, s = 56, flat }) => <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: flat ? "scaleY(0.6)" : undefined }}><Coin s={s} /></div>;
const pile = (cx: number, by: number, n: number, s = 50) => { const out: React.ReactNode[] = []; let k = 0, row = 0, w = Math.ceil(Math.sqrt(n * 2)); while (k < n) { for (let c = 0; c < w && k < n; c++, k++) out.push(<CoinAt key={`${cx}${k}`} x={cx + (c - (w - 1) / 2) * s * 0.78} y={by - row * s * 0.42} s={s} flat />); row++; w = Math.max(1, w - 1); } return out; };
const Face: React.FC<{ p: "a" | "b" | "c"; x: number; y: number; s?: number }> = ({ p, x, y, s = 150 }) => <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: "#fff", border: `10px solid ${{ a: DEP, b: GRN, c: ORG }[p]}`, overflow: "hidden", boxShadow: `0 8px 0 ${INK}` }}><Img src={staticFile(`gen/ed_face_${p}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>;

export const OpeningIdeas: React.FC<{ v: "lane" | "desk"; k: number }> = ({ v, k }) => {
  if (v === "lane") {
    const lanes = [{ c: DEP, x: 240, p: "a" as const, lab: "銀行" }, { c: GRN, x: 540, p: "b" as const, lab: "株" }, { c: ORG, x: 840, p: "c" as const, lab: "半分ずつ" }];
    return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #FFF3B8, #FFD43B)", overflow: "hidden" }}>
      {k < 2 ? lanes.map((l, i) => <div key={i} style={{ position: "absolute", left: l.x - 140, top: 250, width: 280, height: 1250, background: `linear-gradient(${l.c}22, ${l.c}44)`, borderLeft: `6px dashed ${l.c}`, borderRight: `6px dashed ${l.c}`, borderRadius: 40 }} />) : null}
      {k === 0 ? <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center", ...K, fontSize: 150, color: YEL, WebkitTextStroke: `28px ${INK}`, paintOrder: "stroke fill" }}>500<span style={{ fontSize: 90 }}>万円</span></div>
        {pile(540, 620, 28, 54)}
        {lanes.map((l, i) => [0, 1, 2].map((j) => <CoinAt key={`${i}${j}`} x={540 + (l.x - 540) * (0.35 + j * 0.25)} y={700 + j * 90 + Math.abs(l.x - 540) * 0.1} s={52} />))}
        <Cap s="3人が*別々の場所*に" />
      </> : null}
      {k === 1 ? <>
        {lanes.map((l, i) => <Face key={i} p={l.p} x={l.x} y={350} s={170} />)}
        {lanes.map((l, i) => <div key={`l${i}`} style={{ position: "absolute", left: l.x - 110, width: 220, top: 450, textAlign: "center" }}><span style={{ ...K, fontSize: 40, color: "#fff", background: l.c, border: `6px solid ${INK}`, borderRadius: 999, padding: "2px 16px", whiteSpace: "nowrap" }}>{l.lab}</span></div>)}
        <P n="t3_obj_bank" h={230} x={240} y={700} />{pile(240, 930, 10, 46)}
        <P n="bouraku_stock_box" h={210} x={540} y={680} />{[0, 1, 2, 3].map((j) => <CoinAt key={j} x={500 + j * 30} y={820 - (j % 2) * 90} s={50} />)}{pile(540, 930, 8, 46)}
        <P n="bouraku_stock_box" h={150} x={790} y={700} /><P n="t3_obj_bond" h={150} x={900} y={700} /><div style={{ position: "absolute", left: 836, top: 770, width: 8, height: 170, background: "#fff", boxShadow: "0 0 18px #fff" }} />{pile(790, 930, 5, 42)}{pile(900, 930, 5, 42)}
        <Cap s="Cさんは*半分ずつ*" />
      </> : null}
      {k === 2 ? <>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[[DEP, 760, 700], [GRN, 760, 420], [ORG, 760, 520]].map(([c, y0, y1], i) => <g key={i}>
            <path d={`M 160 760 C 400 ${760 - i * 10}, 600 ${(y1 as number) + 60}, 900 ${y1}`} fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" />
            <path d={`M 160 760 C 400 ${760 - i * 10}, 600 ${(y1 as number) + 60}, 900 ${y1}`} fill="none" stroke={c as string} strokeWidth={20} strokeLinecap="round" />
          </g>)}
          <line x1={160} y1={300} x2={160} y2={860} stroke={INK} strokeWidth={8} /><line x1={160} y1={860} x2={960} y2={860} stroke={INK} strokeWidth={8} />
        </svg>
        {lanes.map((l, i) => <div key={i} style={{ position: "absolute", left: 160 + i * 40, top: 900 + i * 20, width: 30, height: 8, opacity: 0 }} />)}
        <Face p="a" x={960} y={700} s={110} /><Face p="b" x={960} y={420} s={110} /><Face p="c" x={960} y={540} s={110} />
        <div style={{ position: "absolute", left: 120, right: 120, top: 260, textAlign: "center", ...K, fontSize: 40, color: INK }}>↑ 3本のレーンが横にたおれて、そのまま線グラフに</div>
        <Cap s="子どもが*大きく*なるにつれて" />
      </> : null}
      <P n="taichi_full_point_upright" h={340} x={540} y={1330} />
    </AbsoluteFill>;
  }
  // 案2：FPの相談テーブル（真上から）
  return <AbsoluteFill style={{ background: "#2E9E5B", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 60, right: 60, top: 260, height: 1100, borderRadius: 50, background: "radial-gradient(circle at 50% 40%, #FFE98A, #F5C518)", border: `12px solid ${INK}`, boxShadow: `0 18px 0 ${INK}` }} />
    <div style={{ position: "absolute", left: 120, top: 320, width: 260, height: 330, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, transform: "rotate(-8deg)", backgroundImage: "repeating-linear-gradient(transparent 0 38px, #cfe6d6 38px 41px)" }} />
    <P n="nb_calculator" h={220} x={860} y={430} r={10} />
    {k === 0 ? <><div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", ...K, fontSize: 120, color: "#fff", WebkitTextStroke: `24px ${INK}`, paintOrder: "stroke fill" }}>500<span style={{ fontSize: 72 }}>万円</span></div>{pile(540, 820, 30, 56)}<Cap s="子どもの*教育資金*" /></> : null}
    {k >= 1 ? <>
      {[["a", 230, DEP, "t3_obj_bank", "銀行"], ["b", 540, GRN, "bouraku_stock_box", "株"], ["c", 850, ORG, "t3_obj_bond", "半分ずつ"]].map(([p, x, c, ic, lab], i) => <React.Fragment key={i}>
        <div style={{ position: "absolute", left: (x as number) - 130, top: 640, width: 260, height: 360, background: "#fff", border: `8px solid ${c}`, borderRadius: 26, boxShadow: `0 10px 0 ${INK}`, transform: `rotate(${(i - 1) * 3}deg)` }} />
        <Face p={p as "a"} x={x as number} y={700} s={130} />
        <P n={ic as string} h={130} x={x as number} y={850} />
        <div style={{ position: "absolute", left: (x as number) - 100, width: 200, top: 925, textAlign: "center", ...K, fontSize: 40, color: c as string }}>{lab}</div>
        {k === 2 ? pile(x as number, 1060, i === 0 ? 10 : 9, 40) : null}
      </React.Fragment>)}
      {k === 1 ? [0, 1, 2, 3, 4].map((j) => <CoinAt key={j} x={300 + j * 120} y={560 - Math.sin(j) * 40} s={54} />) : null}
      <Cap s={k === 1 ? "3人が*別々の場所*に" : "Cさんは*半分ずつ*"} />
    </> : null}
    <P n="taichi_peek_bottom" h={360} x={540} y={1420} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", ...K, fontSize: 34, color: INK, opacity: 0.6 }}>（手前＝たいちさん。相談テーブルを真上から）</div>
  </AbsoluteFill>;
};
