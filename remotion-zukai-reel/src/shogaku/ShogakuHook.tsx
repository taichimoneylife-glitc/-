import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../components/font";
import { SfxTrack } from "../components/sfx";
import { F, K, RED, GOLD, tt, spr } from "../moshi/reelKit";
import { QB, QD, QMARKS, Chars, Chip, bumpAt } from "../moshi/ZairokuHook";

// ════════════════════════════════════════════════════════════════════
//  奨学金：冒頭の実写フック（2.23秒）＋質問のQカード（1/2）
//  型＝在職の実写フック v8（0秒から質問を出す・小さい緑のQカード・顔が口元まで見える・ほかの図解は入れない・実写のまま終える）
//  声：「奨学金って結局どういうものですか？」（実写の声そのまま）
//  実写 public/private/shogaku-hook.mp4 は個人素材なので GitHub に入れない（.gitignore 済み）
// ════════════════════════════════════════════════════════════════════
// 言葉の始まり（声の大きさの山から）
const W = { shogaku: 0.1, tte: 0.62, kekkyoku: 0.98, dou: 1.2, mono: 1.52, desuka: 1.7, q: 1.92 };
const END = 2.23;

const Telop: React.FC = () => {
  const f = useCurrentFrame();
  const t = tt(f);
  const badge = 1 + bumpAt(t, 0.05, 0.3) * 0.25;
  const qk = t < W.q ? 0 : spr(f, W.q, 6, 220);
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
        {/* 1行目：［奨学金］って結局 */}
        <div style={{ whiteSpace: "nowrap", lineHeight: 1.2 }}>
          <Chip text="奨学金" at={W.shogaku} bg={GOLD} fs={82} shown />
          <Chars text="って" at={W.tte} step={0.07} fs={74} shown />
          <Chars text="結局" at={W.kekkyoku} step={0.09} fs={74} shown />
        </div>
        {/* 2行目：どういうものですか？ */}
        <div style={{ whiteSpace: "nowrap", marginTop: 10, lineHeight: 1.05 }}>
          <Chars text="どういう" at={W.dou} step={0.07} fs={74} shown />
          <Chars text="もの" at={W.mono} step={0.08} fs={74} shown />
          <Chars text="ですか" at={W.desuka} step={0.06} fs={74} shown />
          <span style={{ display: "inline-block", ...K, fontSize: 110, color: RED, lineHeight: 0.95, transform: `scale(${qk}) rotate(${12 - 12 * Math.min(1, qk)}deg) translateY(${t > W.q ? Math.sin((t - W.q) * 16) * 8 : 0}px)` }}>？</span>
        </div>
      </div>
    </div>
  </div>;
};

const sf = (file: string, t: number, volume = 0.14) => ({ file: `user/${file}`, at: F(t), volume });
export const SHOGAKU_HOOK_FRAMES = Math.round(END * 30);
export const ShogakuHook: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONT, overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: "scale(1.03)" }}>
      <OffthreadVideo src={staticFile("private/shogaku-hook.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      {/* 質問のQカードだけ。少し小さく・下げて顔が口元まで見えるように（在職v8と同じ置き方） */}
      <AbsoluteFill style={{ transformOrigin: "540px 1320px", transform: "translateY(120px) scale(0.8)" }}>
        <Telop />
      </AbsoluteFill>
    </AbsoluteFill>
    {/* 0秒：いつもの警告音1（トゥトゥトゥ）。この実写の声は大きい（平均−13.6dB）ので、声より約10dB小さい0.3にする */}
    {/* 「どういうものですか」：どういう で u05s、？ で u03s（どちらも声より約10dB小さく） */}
    <SfxTrack cues={[{ file: "user/u11", at: 0, volume: 0.3 }, sf("u05s", W.dou, 0.35), sf("u03s", W.q, 0.35)]} />
  </AbsoluteFill>
);
