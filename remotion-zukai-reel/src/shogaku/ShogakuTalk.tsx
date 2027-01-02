import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { SfxTrack } from "../components/sfx";
import { ShogakuHook, SHOGAKU_HOOK_FRAMES } from "./ShogakuHook";
import { ShogakuKaisetsu, SHOGAKU_KAISETSU_FRAMES, T, DODON } from "./ShogakuKaisetsu";

// 奨学金の実写トーク 完成版（1/2）：フック（Qカード）＋「ってことで今回は…解説します」を1本につなぐ
// 効果音はたいちさんの u01〜u21 だけ。実写トークなので u08 は使わない。
// 参考の実測（talk-reel-telop.md）：ふつうの白テロップは音なし、特別なテロップの時だけ鳴らす
//  ・今回は（左から勢いよく）＝u14 シュッ（音の山0.16秒を字が飛び込む途中に合わせる・声に埋もれないよう0.55）　・解説します＝たいちさんのいつもの太鼓「ドドン」＝u22（1/2 届いた音。v7：字が降ってくる1コマ目に1打目）
//  ・奨学金（金・光って出る）＝u01 キラッ　・全体像（白い箱）＝u18 短く上がる高い音
// 声が大きい実写なので、声より約10dB小さい音量（フックと同じ考え方）
const F = (t: number) => Math.round(t * 30);
export const SHOGAKU_TALK_FRAMES = SHOGAKU_HOOK_FRAMES + SHOGAKU_KAISETSU_FRAMES;
export const ShogakuTalk: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={SHOGAKU_HOOK_FRAMES}><ShogakuHook /></Sequence>
    <Sequence from={SHOGAKU_HOOK_FRAMES} durationInFrames={SHOGAKU_KAISETSU_FRAMES}>
      <ShogakuKaisetsu />
      <SfxTrack cues={[{ file: "user/u01", at: F(T.shogaku) + 1, volume: 0.3 }, { file: "user/u18", at: F(T.zentai), volume: 0.35 }, { file: "user/u14", at: F(T.kimi) - 2, volume: 0.55 }, { file: "user/u22", at: F(T.kaisetsu) + 1, volume: 0.4 }]} />
    </Sequence>
  </AbsoluteFill>
);
