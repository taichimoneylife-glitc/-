import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile } from "remotion";
import { C, Card, Bracket, Mark, Pen, Txt, Gauge, Paper, Defs, camAt, lin, outCubic, elbow, rrect, pd, JP, Shot, P } from "./penKit";

// 参考2の24.6秒〜31.3秒を、同じ秒数・同じ順番の動きで奨学金の中身に置きかえた練習（声なし）
// 時刻 = 参考の時刻 − 24.6
export const CANVAS_STUDY_FRAMES = 246;

const START = { x: 440, y: 1430, z: 1.12 };
const SHOTS: Shot[] = [
  { t0: 0.23, t1: 0.83, x: 1185, y: 1030, z: 1.1 },  // 参考 24.74〜25.45（右の列へ）
  { t0: 3.86, t1: 4.46, x: 1185, y: 1330, z: 1.0 },  // 参考 28.40〜29.06（下へ・少し引く）
  { t0: 5.60, t1: 6.13, x: 1150, y: 1690, z: 1.13 }, // 参考 30.20〜30.74（下へ・少し寄る）
  { t0: 6.13, t1: 6.73, x: 800, y: 1160, z: 0.69 },  // 参考 30.77〜31.27（一気に引いて全体）
];

export const CanvasStudy: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cam = camAt(t, SHOTS, START);
  const tr = `translate(${540 - cam.x * cam.z}px, ${960 - cam.y * cam.z}px) scale(${cam.z})`;
  const S = -1; // 最初から描き終わっている部品
  // コピーの黄色：カードBいっぱい→下へ流れてカードCへ→消える（参考 29.03〜29.40）
  const cp = lin(t, 4.43, 4.73), cy0 = 580 + (1250 - 580) * outCubic(lin(t, 4.5, 4.7));
  const cpH = 520 * (cp < 0.3 ? 1 : 1) , cpO = t < 4.43 ? 0 : 0.72 * (1 - lin(t, 4.72, 4.85));
  const fig = outCubic(lin(t, 5.78, 6.0));
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1700, height: 2600, transformOrigin: "0 0", transform: tr }}>
        <svg width={1700} height={2600} style={{ overflow: "visible" }}>
          <Defs />
          {/* ── 上の段（すでに描いてある）── */}
          <text x={100} y={78} fontSize={20} fontFamily="'DejaVu Sans Mono', monospace" fill={C.mono} letterSpacing={2}>LOAN TYPE · 2</text>
          <text x={100} y={150} fontSize={60} fontFamily={JP} fontWeight={900} fill={C.ink}>貸与型の奨学金</text>
          <rect x={150} y={175} width={140} height={44} fill={C.ink} /><text x={220} y={207} fontSize={26} fontFamily={JP} fontWeight={900} fill="#fff" textAnchor="middle">利子なし</text>
          <rect x={590} y={175} width={140} height={44} fill={C.yel} /><text x={660} y={207} fontSize={26} fontFamily={JP} fontWeight={900} fill={C.ink} textAnchor="middle">利子あり</text>
          <Card t={t} at={S} static x={160} y={230} w={120} h={170} head="第一種" />
          <Card t={t} at={S} static x={600} y={230} w={120} h={170} head="第二種" hl />
          {[[360, "給付型"], [440, ""], [800, ""]].map(([x], i) => <Card key={i} t={t} at={S} static x={Number(x)} y={230} w={120} h={170} head={i === 0 ? "給付型" : ""} />)}
          <line x1={90} y1={430} x2={960} y2={430} stroke={C.ink} strokeWidth={3} />
          {/* ── 左の列（すでに描いてある）── */}
          <path d={pd(elbow([[220, 430], [220, 560]]))} stroke={C.ink} strokeWidth={4} fill="none" />
          <text x={120} y={588} fontSize={18} fontFamily="'DejaVu Sans Mono', monospace" fill={C.mono}>TYPE 1 · NO INTEREST</text>
          <Card t={t} at={S} static x={120} y={600} w={300} h={520} head="第一種" hl />
          <path d={`M428,610 L440,610 L440,700 L428,700`} stroke={C.ink} strokeWidth={4} fill="none" />
          <text x={452} y={640} fontSize={16} fontFamily="'DejaVu Sans Mono', monospace" fill={C.mono}>2 RULES</text>
          <Mark t={t} at={S} x={500} y={710} s="基準2つ" fs={56} wid={220} />
          <path d={`M270,1120 L270,1240`} stroke={C.ink} strokeWidth={4} /><path d="M258,1226 L270,1240 L282,1226" stroke={C.ink} strokeWidth={4} fill="none" />
          <text x={290} y={1186} fontSize={16} fontFamily="'DejaVu Sans Mono', monospace" fill={C.mono}>CHECK</text>
          <Card t={t} at={S} static x={120} y={1250} w={300} h={520} head="成績・家計" />
          <path d="M480,1420 L480,1700 L780,1700" stroke={C.ink} strokeWidth={4} fill="none" />
          <path d="M500,1450 C560,1470 620,1560 680,1640 L760,1665" stroke={C.yel} strokeWidth={7} fill="none" strokeLinecap="round" />
          <Mark t={t} at={S} x={630} y={1790} s="狭き門" fs={56} wid={180} anchor="middle" />

          {/* ── 右の列（ここから描く）── */}
          {/* 参考 24.9〜25.27：つなぎ線→カードの枠（線とカメラが一緒に動く） */}
          <Pen t={t} pts={elbow([[660, 400], [660, 470], [1060, 470], [1060, 572]], 12)} at={0.16} dur={0.30} w={4} arrow />
          <Txt t={t} at={0.42} x={910} y={565} s="TYPE 2 · INTEREST" fs={18} mono color={C.mono} d={0.05} />
          <Card t={t} at={0.44} x={910} y={580} w={300} h={520} head="第二種" btn="利息あり" dur={0.22} />
          {/* 参考 26.67〜27.23：かっこ3つ→言葉 */}
          <Bracket t={t} at={2.07} x={1228} y0={592} y1={790} label="申込み" fs={36} />
          <Bracket t={t} at={2.30} x={1228} y0={800} y1={975} label="在学中" fs={36} />
          <Bracket t={t} at={2.47} x={1228} y0={985} y1={1098} label="卒業" fs={36} />
          {/* 参考 27.17〜27.33：大きい言葉＋マーカー */}
          <Mark t={t} at={2.57} x={1232} y={572} s="＝金利決定" fs={62} wid={322} />
          {/* 参考 27.27〜27.60：黄色い点線の囲み（右上から時計回り） 29.77で消える */}
          <Pen t={t} pts={rrect(893, 510, 690, 610, 14)} at={2.67} dur={0.33} w={5} color={C.yel} dash="16 10" fadeAt={5.17} />
          {/* 参考 28.55〜28.90：同じ形へ線を下ろす */}
          <Pen t={t} pts={[[1060, 1102], [1060, 1242]]} at={3.95} dur={0.32} w={4} arrow />
          <Txt t={t} at={4.05} x={1082} y={1180} s="SAME RULE" fs={16} mono color={C.mono} d={0.05} />
          <Card t={t} at={4.30} x={910} y={1250} w={300} h={520} head="見直し方式" btn="利息あり" dur={0.27} />
          {/* 参考 29.03〜29.40：黄色のコピーが流れる */}
          {cpO > 0 && <rect x={910} y={cy0} width={300} height={cpH} rx={18} fill={C.yel} opacity={cpO} />}
          {/* 参考 29.37〜29.60：かっこだけ3つ（言葉なし） */}
          <Bracket t={t} at={4.77} x={1228} y0={1262} y1={1460} dur={0.08} />
          <Bracket t={t} at={4.87} x={1228} y0={1470} y1={1645} dur={0.08} />
          <Bracket t={t} at={4.97} x={1228} y0={1655} y1={1768} dur={0.08} />
          {/* 参考 29.67〜30.83：メーター→針が振れる */}
          <Gauge t={t} at={5.07} swing={6.0} cx={1060} cy={2040} r={140} />
          <Mark t={t} at={6.23} x={1060} y={2150} s="金利UPも" fs={52} wid={230} anchor="middle" />
          {/* 参考 30.47：人がすべり込む（棒人間のかわりに奨学金の学生） */}
          {fig > 0 && <image href={staticFile("gen/sg_student_one.png")} x={530 + (1 - fig) * -300} y={1760} width={430} height={430} opacity={fig} />}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
