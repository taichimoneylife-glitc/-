import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { F } from "../components/zukaiKit";
import { clamp } from "../components/emphKit";

// 退職金×米国債のお試し（形から全部違う版）で共通に使う：台本・秒数・計算・動きの小物
// 台本：assets/script_taishoku_beikokusai.md（確定）。声はAI音声予定 → 秒数は文字数からの見込み
export const LINES: [string, string, number?][] = [
  ["o1", "もしも退職金2,000万円を"], ["o2", "2人が別々の場所に置いたら"],
  ["o3", "2人とも65歳", 0.2], ["o4", "旅行や暮らしに毎年100万円使います"],
  ["a1", "Aさんは2,000万円を全部銀行の預金に", 0.5], ["a2", "預金の利息はほとんどつきません"],
  ["a3", "旅行に行くたびに退職金が減っていきます"],
  ["a4", "75歳で約1,060万円"], ["a5", "85歳で約90万円"], ["a6", "20年でついた利息はたった約90万円"],
  ["a7", "まだ元気なのに退職金は残りわずか", 0.2], ["a8", "翌年には底をつきます"],
  ["a9", "あと何年生きられるかではなく"], ["a10", "あと何年お金が持つのかが気になり始めます"],
  ["b1", "Bさんは半分の1,000万円を", 0.6], ["b2", "年5％の利息がつく20年満期の米国債に"],
  ["b3", "毎年50万円の利息が20年間入ってきます"], ["b4", "使う100万円のうち半分は利息から"], ["b5", "預金から出すのは残りの50万円だけ"],
  ["b6", "夫婦で温泉に", 0.2], ["b7", "学生時代の友達と旅行に"], ["b8", "息子夫婦と孫を連れて家族旅行に"],
  ["b9", "20年で受け取った利息は合計1,000万円", 0.4],
  ["b10", "そして85歳", 0.3], ["b11", "米国債が満期を迎え1,000万円がそのまま戻ってきます"],
  ["b12", "手元にはまだ約1,040万円"], ["b13", "もしものときは妻にお金を残せる"], ["b14", "孫へのプレゼントやお年玉にも"], ["b15", "お金を使う余裕があります"],
  ["c1", "同じ2,000万円で、同じように毎年100万円使ったのに", 0.6], ["c2", "残ったお金の差は約960万円"],
  ["c3", "減っていくお金で暮らすか", 0.4], ["c4", "入ってくるお金で暮らすか"],
  ["c5", "お金の置き場所ひとつで", 0.3], ["c6", "老後の暮らし方が変わります"],
];
const TM: Record<string, number> = {}, TE: Record<string, number> = {};
let end = 0;
{
  let t = 0.5;
  LINES.forEach(([k, s, gap = 0]) => { t += gap; TM[k] = t; t += s.replace(/[,，]/g, "").length / 7.6 + 0.25; TE[k] = t; });
  end = t + 1.2;
}
export const END = end;
export const T = (k: string) => TM[k];
export const TEND = (k: string) => TE[k];
export const FRAMES = F(END + 0.4);
export const lineAt = (t: number) => { let idx = -1; for (let i = 0; i < LINES.length; i++) if (t >= TM[LINES[i][0]] - 0.02) idx = i; return idx; };

// 計算（預金0.4%・米国債5%・税金と為替なし）
const R = 0.004;
export const SA: number[] = [2000], SB: number[] = [1000];
for (let y = 1; y <= 20; y++) { SA.push(SA[y - 1] * (1 + R) - 100); SB.push(SB[y - 1] * (1 + R) - 100 + 50); }
export const at20 = (arr: number[], age: number) => { const i = Math.max(0, Math.min(19.999, age - 65)); const a = Math.floor(i); return arr[a] + (arr[a + 1] - arr[a]) * (i - a); };
export const NOTE = "※イメージ：預金0.4%・米国債5%で計算\n税金・為替は考えていません";

// 動きの小物
export const tt = (f: number) => f / 30;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const ease = (f: number, at: number, dur = 0.4, e = OUT) => interpolate(f - F(at), [0, Math.max(1, F(dur))], [0, 1], { ...clamp, easing: e });
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const man = (v: number) => `${Math.round(Math.max(0, v)).toLocaleString()}`;
export const Abs: React.FC<{ x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>;
export const useT = () => tt(useCurrentFrame());
