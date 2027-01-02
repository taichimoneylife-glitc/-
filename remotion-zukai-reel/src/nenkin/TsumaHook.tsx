import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, INK, RED, GOLD, tt, spr } from "../moshi/reelKit";
import { QB, QD, QMARKS, bumpAt, Chars, Chip } from "../moshi/ZairokuHook";

// ════════════════════════════════════════════════════════════════════
//  妻の年金：冒頭の実写（2.6秒）に「Qカード」を重ねる（12/29 たいちさん「クエスチョンのやつで」）
//  型＝在職老齢年金のフック v8（ZairokuHook）：0秒目からカードを出しておき、声に合わせて1文字ずつ跳ねる
//  声：「夫が亡くなったら 妻の年金はどうなりますか」（実写の声そのまま）
//  実写 public/private/tsuma-hook.mp4 は個人素材なので GitHub に入れない（.gitignore 済み）
// ════════════════════════════════════════════════════════════════════
const LIGHT = "#9AD08C"; // 黄・緑で（12/20）
// 言葉の始まり（Whisper の時刻）
const W = { otto: 0.0, ga: 0.1, nakunat: 0.22, tsuma: 0.78, nenkin: 1.1, wa: 1.52, dou: 1.7, q: 2.3 };
const END = 2.62;

const Telop: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const badge = 1 + bumpAt(t, 0.05, 0.3) * 0.25;
  const qp = t < W.q ? 0 : spr(f, W.q, 6, 220);
  return <div style={{ position: "absolute", left: 84, top: 880, width: 912 }}>
    <div style={{ background: `url("data:image/svg+xml,${QMARKS}") 0 0 / 74px 74px, ${QB}`, borderRadius: 34, padding: "52px 30px 40px", boxShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>
      <div style={{ position: "relative", background: `radial-gradient(circle, #F1E6B4 3.2px, transparent 3.8px) 0 0 / 22px 22px, #FFFBEA`, borderRadius: 26, padding: "46px 18px 22px", boxShadow: `12px 12px 0 ${QD}`, textAlign: "center" }}>
        {/* Q バッジ */}
        <div style={{ position: "absolute", left: "50%", top: -66, width: 0, height: 0 }}>
          <div style={{ position: "absolute", left: -62, top: 0, width: 124, height: 124, transform: `scale(${badge})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: GOLD, border: "7px solid #fff", outline: `4px solid ${QD}`, boxShadow: `4px 6px 0 ${QD}88`, display: "flex", alignItems: "center", justifyContent: "center", ...K, fontSize: 80, color: QD, lineHeight: 1 }}>Q</div>
            <div style={{ position: "absolute", left: 104, top: 70, width: 46, height: 46, borderRadius: "50%", background: GOLD, border: "6px solid #fff", outline: `4px solid ${QD}` }} />
          </div>
        </div>
        {/* 1行目：［夫］が亡くなったら */}
        <div style={{ whiteSpace: "nowrap", lineHeight: 1.2 }}>
          <Chip text="夫" at={W.otto + 0.02} bg={LIGHT} fs={80} shown />
          <Chars text="が亡くなったら" at={W.ga} step={0.08} fs={74} shown />
        </div>
        {/* 2行目：［妻の年金］はどうなる？ */}
        <div style={{ whiteSpace: "nowrap", marginTop: 12, lineHeight: 1.1 }}>
          <Chip text="妻の年金" at={W.tsuma} bg={GOLD} fs={80} shown />
          <Chars text="は" at={W.wa} step={0.06} fs={74} shown />
          <Chars text="どうなる" at={W.dou} step={0.12} fs={74} shown />
          <span style={{ display: "inline-block", ...K, fontSize: 110, color: RED, lineHeight: 0.95, transform: `scale(${qp}) rotate(${12 - 12 * Math.min(1, qp)}deg) translateY(${t > W.q ? Math.sin((t - W.q) * 16) * 8 : 0}px)` }}>？</span>
        </div>
      </div>
    </div>
  </div>;
};

const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
export const TSUMA_HOOK_FRAMES = F(END);
export const TsumaHook: React.FC = () => <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
  <OffthreadVideo src={staticFile("private/tsuma-hook.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
  {/* 小さく・下げて、顔が口元まで見えるように（12/20） */}
  <AbsoluteFill style={{ transformOrigin: "540px 1320px", transform: "translateY(50px) scale(0.8)" }}>
    <Telop />
  </AbsoluteFill>
  {/* 0秒はいつもの警告音1を小さく。ほかは1秒以降：妻の年金のチップは跳ねだけ、？でポン */}
  <SfxTrack cues={[{ file: "user/u11", at: 0, volume: 0.15 }, sf("u02s", W.nenkin, 0.1), sf("u02s", W.q, 0.1)]} />
</AbsoluteFill>;
