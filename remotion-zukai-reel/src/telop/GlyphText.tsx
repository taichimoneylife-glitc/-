// フォントのファイルが無い書体を、字の形（scripts/fm_glyphs.py で取り出したアウトライン）で描く
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

export type Glyphs = Record<string, { d: string; adv: number }>;
const cache: Record<string, Glyphs> = {};
export const TAMANEGI = "288"; // 玉ねぎ楷書「激」
export const ZERO_GOTHIC = "750"; // 零ゴシック

export const useGlyphs = (id: string): Glyphs | null => {
  const [g, setG] = useState<Glyphs | null>(cache[id] ?? null);
  const [h] = useState(() => (cache[id] ? null : delayRender(`glyphs ${id}`)));
  useEffect(() => {
    if (cache[id]) return;
    fetch(staticFile(`private/glyphs/${id}.json`)).then((r) => r.json()).then((j) => { cache[id] = j; setG(j); if (h !== null) continueRender(h); });
  }, [id, h]);
  return g;
};

const EM = 1024;
// 字を並べた <g> と、全体の幅・高さ（px）を返す。size＝1字の大きさ(px)。spacing＝字間(px)
export const layoutGlyphs = (g: Glyphs, text: string, size: number, spacing = 0) => {
  const s = size / EM; let x = 0; const parts: React.ReactNode[] = [];
  [...text].forEach((c, i) => {
    const gl = g[c];
    if (!gl) { x += size * 0.5; return; }
    parts.push(<path key={i} d={gl.d} transform={`translate(${x},${size * 0.88}) scale(${s},${-s})`} />);
    x += gl.adv * s + spacing;
  });
  return { node: <g>{parts}</g>, w: Math.max(0, x - spacing), h: size * 1.05 };
};

export const GlyphText: React.FC<{ font: string; text: string; size: number; spacing?: number; fill?: string; style?: React.CSSProperties }> = ({ font, text, size, spacing = 0, fill = "#fff", style }) => {
  const g = useGlyphs(font);
  if (!g) return null;
  const L = layoutGlyphs(g, text, size, spacing);
  return <svg width={L.w} height={L.h} style={{ overflow: "visible", ...style }}><g fill={fill}>{L.node}</g></svg>;
};
