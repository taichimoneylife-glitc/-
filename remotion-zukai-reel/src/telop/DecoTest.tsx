// 装飾テロップ辞典（S番号）の試作。参考3本の「光る太ゴ」「ひび割れ」「切り絵風」「筆のバンバン」を再現する
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";

const css = `
@font-face{font-family:DecoMplusBlack;src:url(${staticFile("fonts/deco/MPLUS1p-Black.ttf")});}
@font-face{font-family:DecoReggae;src:url(${staticFile("fonts/deco/ReggaeOne-Regular.ttf")});}
@font-face{font-family:DecoBoku;src:url(${staticFile("fonts/deco/YujiBoku-Regular.ttf")});}
@font-face{font-family:DecoSyuku;src:url(${staticFile("fonts/deco/YujiSyuku-Regular.ttf")});}
@font-face{font-family:DecoAntique;src:url(${staticFile("fonts/deco/ZenAntique-Regular.ttf")});}
@font-face{font-family:DecoKouzan;src:url(${staticFile("fonts/deco/KouzanMouhituFontOTF.otf")});}
@font-face{font-family:DecoShipAnt;src:url(${staticFile("fonts/deco/ShipporiAntiqueB1-Regular.ttf")});}
@font-face{font-family:DecoDela;src:url(${staticFile("fonts/deco/DelaGothicOne-Regular.ttf")});}
`;

// 共通の影：字のまわりに黒くやわらかいにじみ（参考で測定：字から約36px・背景の約25%暗く）
export const SOFT_SHADOW = "drop-shadow(0 0 8px rgba(0,0,0,0.6)) drop-shadow(0 0 22px rgba(0,0,0,0.55)) drop-shadow(0 0 44px rgba(0,0,0,0.45))";
// かすれ：字のふちを少しガタガタにする（筆っぽい極太ゴシック）
export const ROUGH = <svg width="0" height="0" style={{ position: "absolute" }}><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter><filter id="dry"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="11" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter><filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.12" numOctaves="3" seed="7" /><feDisplacementMap in="SourceGraphic" scale="9" /></filter></svg>;

// ---- ひび割れ：字を直線で割って、かけらを少しずらし、割れ目に暗い線を入れる ----
type P = [number, number];
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const split = (poly: P[], a: P, b: P): P[][] => {
  const side = (p: P) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length]; const sp = side(p), sq = side(q);
    (sp >= 0 ? L : R).push(p);
    if (sp * sq < 0) { const t = sp / (sp - sq); const m: P = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; L.push(m); R.push(m); }
  }
  return [L, R].filter((x) => x.length >= 3);
};
export const Cracked: React.FC<{ text: string; w: number; h: number; font: string; size: number; seed?: number; lines?: number; shift?: number; spacing?: number }> = ({ text, w, h, font, size, seed = 1, lines = 14, shift = 4, spacing = 0 }) => {
  // 字ごとのマス（幅＝全体÷文字数）を、それぞれ短い割れ線で2〜3回割る（割れ線は1字の中で終わる）
  const n = text.length, cw = w / n; let polys: P[][] = []; const cuts: [P, P][] = [];
  for (let c = 0; c < n; c++) {
    let cell: P[][] = [[[c * cw, 0], [(c + 1) * cw, 0], [(c + 1) * cw, h], [c * cw, h]]];
    const k = Math.max(1, Math.round(lines / n));
    for (let i = 0; i < k; i++) {
      const sd = seed * 31 + c * 7 + i;
      const cx = c * cw + cw * (0.25 + 0.5 * rnd(sd)), cy = h * (0.25 + 0.5 * rnd(sd + 1.3));
      const ang = (rnd(sd + 2.7) - 0.5) * Math.PI;
      const A: P = [cx - Math.cos(ang) * cw, cy - Math.sin(ang) * cw], B: P = [cx + Math.cos(ang) * cw, cy + Math.sin(ang) * cw];
      cell = cell.flatMap((p) => split(p, A, B));
      const L = cw * (0.35 + 0.3 * rnd(sd + 4.1)); // 見える割れ線の長さ
      cuts.push([[cx - Math.cos(ang) * L, cy - Math.sin(ang) * L], [cx + Math.cos(ang) * L, cy + Math.sin(ang) * L]]);
    }
    polys = polys.concat(cell);
  }
  const id = `c${seed}`;
  const txt = (fill: string) => <text x={w / 2} y={h * 0.82} textAnchor="middle" fontFamily={font} fontSize={size} letterSpacing={spacing} fill={fill}>{text}</text>;
  return (
    <svg width={w} height={h} style={{ overflow: "visible", filter: SOFT_SHADOW }}>
      <defs>
        {polys.map((p, i) => <clipPath key={i} id={`${id}p${i}`}><polygon points={p.map((q) => q.join(",")).join(" ")} /></clipPath>)}
      </defs>
      {polys.map((p, i) => {
        const dx = (rnd(seed * 9 + i) - 0.5) * 2 * shift, dy = (rnd(seed * 5 + i * 2) - 0.5) * 2 * shift;
        return <g key={i} clipPath={`url(#${id}p${i})`}><g transform={`translate(${dx},${dy})`}>{txt("#fff")}</g></g>;
      })}
      <mask id={`${id}m`}>{txt("#fff")}</mask>
      <g mask={`url(#${id}m)`}>{cuts.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(25,25,25,0.9)" strokeWidth={4} />)}</g>
    </svg>
  );
};

const Center: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", ...style }}>{children}</div>
);
const plain = (font: string, size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: font, fontSize: size, color: "#fff", lineHeight: 1, filter: SOFT_SHADOW, whiteSpace: "nowrap", ...extra });

export const DecoTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{css}</style>{ROUGH}
      <Img src={staticFile("private/deco_bg.jpg")} style={{ width: 1080, height: 1920 }} />
      {f === 0 && <>
        {/* S-A 太ゴの斜体＋黒にじみ（ファン化が上手すぎる）：字の高さ139、幅690 */}
        <Center y={895}><div style={plain("DecoMplusBlack", 150, { transform: "skewX(-7deg)", letterSpacing: -4 })}>ファン化が</div></Center>
        <Center y={1056}><div style={plain("DecoMplusBlack", 150, { transform: "skewX(-7deg)", letterSpacing: -4 })}>上手すぎる</div></Center>
        <Center y={1232}><div style={plain("DecoMplusBlack", 96, { transform: "skewX(-7deg)", letterSpacing: -3 })}>アカウントが</div></Center>
      </>}
      {f === 1 && <>
        {/* S-B ひび割れ（アカウント終わるから）：1行目 字の高さ163 幅873、2行目 123 */}
        <Center y={975}><Cracked text="アカウント" w={900} h={200} font="DecoMplusBlack" size={190} seed={3} lines={12} shift={5} spacing={-4} /></Center>
        <Center y={1180}><Cracked text="終わるから" w={660} h={150} font="DecoMplusBlack" size={140} seed={8} lines={5} shift={3} /></Center>
      </>}
      {f === 2 && <>
        <Center y={925}><div style={plain("DecoMplusBlack", 76, {letterSpacing:-2})}>とにかくみんなの</div></Center>
        <Center y={1000}><Cracked text="プロンプト" w={900} h={210} font="DecoMplusBlack" size={200} seed={5} lines={12} shift={5} spacing={-4} /></Center>
        <Center y={1215}><Cracked text="ばかり集めて" w={720} h={140} font="DecoMplusBlack" size={120} seed={11} lines={6} shift={3} /></Center>
      </>}
      {f === 3 && <>
        {/* S-C 切り絵風（即ブロック）＝Reggae One */}
        <Center y={950}><div style={plain("DecoMplusBlack", 62, {letterSpacing:-2})}>そんで受け取ったら</div></Center>
        <Center y={1000}><div style={plain("DecoReggae", 206, { letterSpacing: -6, WebkitTextStroke: "3px #fff" })}>即ブロック</div></Center>
        <Center y={1222}><div style={plain("DecoMplusBlack", 92, {letterSpacing:-2})}>みたいな人がいる</div></Center>
      </>}
      {f >= 4 && f <= 6 && (() => { const C = [["DecoSyuku",10,-8],["DecoSyuku",12,-6],["DecoShipAnt",10,0]][f - 4] as [string, number, number]; return <>
        <div style={{ position: "absolute", left: 300, top: 1040, ...plain(C[0], 170, { WebkitTextStroke: `${C[1]}px #fff`, paintOrder: "stroke", transform: `skewX(${C[2]}deg)`, letterSpacing: -4, filter: "drop-shadow(0 0 6px rgba(0,0,0,.85)) drop-shadow(0 0 20px rgba(0,0,0,.75)) drop-shadow(0 0 40px rgba(0,0,0,.5))" }) }}><span style={{ filter: "url(#dry)" }}>バンバン</span></div>
        <div style={{ position: "absolute", left: 470, top: 1225, ...plain("DecoMplusBlack", 66) }}>上がります</div>
      </>; })()}
      {f >= 7 && f <= 9 && (() => { const C = [["DecoShipAnt",8,-3],["DecoShipAnt",11,-3],["DecoSyuku",16,-6]][f - 7] as [string, number, number]; return <>
        <Center y={880}><div style={plain(C[0], 96, { WebkitTextStroke: `${C[1] * 0.55}px #fff`, paintOrder: "stroke" })}>あったりまえに</div></Center>
        <Center y={1010}><div style={plain(C[0], 176, { WebkitTextStroke: `${C[1]}px #fff`, paintOrder: "stroke", transform: `skewX(${C[2]}deg)`, letterSpacing: -4 })}><span style={{ filter: "url(#dry)" }}>信頼なんて</span></div></Center>
        <Center y={1195}><div style={plain(C[0], 176, { WebkitTextStroke: `${C[1]}px #fff`, paintOrder: "stroke", transform: `skewX(${C[2]}deg)`, letterSpacing: -4 })}><span style={{ filter: "url(#dry)" }}>されない</span></div></Center>
      </>; })()}
    </AbsoluteFill>
  );
};
