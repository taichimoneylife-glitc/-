import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// ════════════════════════════════════════════════════════════════════
//  銀行リールの3D 2か所（設計書 assets/ginko2027_blueprint.md・12/30）
//   ① 場面2（4.6〜12.7秒）：2026年のカレンダーに3Dのハンコが「利上げ」を3回押す → 1989年のカレンダーが来て「37年ぶり」
//   ② 場面8（58.0〜61.0秒）：本が落ちて開き、「基本の2つ」のカードが飛び出して並ぶ
//  動きの速さは参考3を1コマずつ測った値（ToyStudy3D・assets/refs/ref3_0-5s_motion_spec.md）
//  ハンコ：前の位置から oc で移動 → 3コマで下りる → 1コマ止まる → 4コマで上がる／カード：ob2（行きすぎて戻る）で4コマ
// ════════════════════════════════════════════════════════════════════
const L = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const oc = (x: number) => 1 - Math.pow(1 - x, 3);
const ic = (x: number) => x * x;
const ob2 = (x: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = "'Noto Sans JP Black','Noto Sans JP','IPAGothic',sans-serif";
const INK = "#2E2C26";
const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; draw(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const useFont = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("gk-font"));
  useEffect(() => { document.fonts.load(`900 90px 'Noto Sans JP Black'`).finally(() => { setReady(true); continueRender(h); }); }, [h]);
  return ready;
};
const Cam: React.FC<{ x: number; y: number; z: number; lx?: number; ly?: number }> = ({ x, y, z, lx = 0, ly = 0 }) => {
  const { camera } = useThree();
  camera.position.set(x, y, z); camera.lookAt(lx, ly, 0);
  return null;
};
const Lights: React.FC = () => <>
  <ambientLight intensity={0.95} />
  <hemisphereLight args={["#fff6dc", "#6b8f4a", 0.55]} />
  <directionalLight position={[-3, 5, 7]} intensity={1.9} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
  <pointLight position={[2.5, 1.5, 4]} intensity={6} color="#fff0d0" distance={12} />
</>;
// 影だけ受ける透明な板（後ろの2Dの背景に影が落ちて見える）
const ShadowCatcher: React.FC<{ z?: number; o?: number }> = ({ z = -0.45, o = 0.28 }) => <mesh position={[0, 0, z]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial transparent opacity={o} /></mesh>;

// ── ハンコ（ToyStudy3Dと同じ形・色はたいちさんの黄緑に合う赤だいだい）──
const Stamp: React.FC = () => <group>
  <mesh castShadow position={[0, 0, -0.18]}><boxGeometry args={[1.7, 0.62, 0.32]} /><meshStandardMaterial color="#F08A3C" roughness={0.45} /></mesh>
  <mesh position={[0, 0, -0.36]}><boxGeometry args={[1.62, 0.54, 0.05]} /><meshStandardMaterial color="#C2452F" roughness={0.6} /></mesh>
  <mesh castShadow position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.17, 0.4, 24]} /><meshStandardMaterial color="#9A5B33" roughness={0.5} /></mesh>
  <mesh castShadow position={[0, 0, 0.42]}><sphereGeometry args={[0.27, 24, 16]} /><meshStandardMaterial color="#B06A3B" roughness={0.4} /></mesh>
</group>;

// ════════ ① カレンダー ════════
const BW = 2.6, BH = 2.7, TW = 0.56, TH = 0.56, TG = 0.05;
const tilePos = (m: number): [number, number] => { const i = m - 1, c = i % 4, r = Math.floor(i / 4); return [(c - 1.5) * (TW + TG), 0.42 - r * (TH + TG + 0.02)]; };
// 押す時刻（コマ）：「1年で3回」6.12〜6.92秒・「利上げをしました」に合わせて3回
export const CAL_PRESS = [{ f: 190, m: 6 }, { f: 205, m: 9 }, { f: 220, m: 12 }];
const OLD_PRESS = [{ f: 300, m: 5 }, { f: 306, m: 10 }, { f: 312, m: 12 }];
const Board: React.FC<{ f: number; year: string; head: string; presses: { f: number; m: number }[]; fronts: THREE.Texture[]; heads: Record<string, THREE.Texture>; label: THREE.Texture; pulseAt?: number[] }> = ({ f, year, head, presses, fronts, heads, label, pulseAt = [] }) => {
  return <group>
    {/* 台（黒いふち＋クリーム） */}
    <mesh castShadow position={[0, 0, -0.08]}><boxGeometry args={[BW + 0.1, BH + 0.1, 0.16]} /><meshStandardMaterial color={INK} roughness={0.6} /></mesh>
    <mesh position={[0, 0, 0.005]}><boxGeometry args={[BW, BH, 0.02]} /><meshStandardMaterial color="#FFF8E6" roughness={0.8} /></mesh>
    {/* 見出し（年） */}
    <mesh position={[0, BH / 2 - 0.33, 0.03]}><planeGeometry args={[BW - 0.12, 0.56]} /><meshStandardMaterial map={heads[year]} roughness={0.6} /></mesh>
    {/* リングの金具 */}
    {[-0.8, 0.8].map((x, i) => <mesh key={i} castShadow position={[x, BH / 2 + 0.02, 0.1]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.12, 0.035, 10, 24]} /><meshStandardMaterial color="#B9B2A2" metalness={0.6} roughness={0.3} /></mesh>)}
    {Array.from({ length: 12 }, (_, i) => {
      const m = i + 1, [x, y] = tilePos(m);
      const p = presses.find((q) => q.m === m);
      const hit = p ? f - p.f : -99;
      const dz = hit >= 0 && hit < 6 ? -0.06 * Math.sin((hit / 6) * Math.PI) : 0;
      const pk = pulseAt.length && p ? pulseAt[presses.indexOf(p)] : undefined;
      const pul = pk !== undefined && f >= pk ? Math.max(0, 1 - Math.abs(f - pk - 3) / 4) : 0;
      return <group key={i} position={[x, y, 0.07 + dz]}>
        <mesh castShadow scale={1 + 0.1 * pul}>
          <boxGeometry args={[TW, TH, 0.09]} />
          {[0, 1, 2, 3, 5].map((k) => <meshStandardMaterial key={k} attach={`material-${k}`} color="#E8DFC9" roughness={0.6} />)}
          <meshStandardMaterial attach="material-4" map={fronts[i]} roughness={0.55} emissive={p && hit >= 0 ? "#ff5a3c" : "#000000"} emissiveIntensity={p && hit >= 0 ? 0.12 + 0.5 * pul : 0} />
        </mesh>
        {p && hit >= 1 ? <mesh position={[0.02, -0.02, 0.06]} rotation={[0, 0, -0.18 + (m % 2) * 0.08]} scale={(1 + 0.22 * (1 - L(f, p.f + 1, p.f + 4))) * (1 + 0.15 * pul)}>
          <planeGeometry args={[0.66, 0.34]} /><meshStandardMaterial map={label} transparent roughness={0.6} />
        </mesh> : null}
      </group>;
    })}
    <mesh position={[0, -BH / 2 + 0.13, 0.03]}><planeGeometry args={[BW - 0.2, 0.14]} /><meshBasicMaterial map={heads["foot_" + head]} transparent /></mesh>
  </group>;
};
// 押した瞬間の白い火花（板の上）
const PressSpark: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  if (f < at || f > at + 8) return null;
  const q = L(f, at, at + 8);
  return <>{Array.from({ length: 10 }, (_, k) => {
    const an = (k / 10) * Math.PI * 2 + 0.2, r = 0.36 + 0.42 * oc(q);
    return <mesh key={k} position={[x + Math.cos(an) * r, y + Math.sin(an) * r * 0.85, 0.2]} rotation={[0, 0, an]}><planeGeometry args={[0.16 * (1 - q) + 0.04, 0.035]} /><meshBasicMaterial color={k % 2 ? "#ffffff" : "#FFD34D"} transparent opacity={1 - q} /></mesh>;
  })}</>;
};
const CalScene: React.FC<{ f: number }> = ({ f }) => {
  const fronts = useMemo(() => Array.from({ length: 12 }, (_, i) => tex(160, 160, (c) => {
    c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 160, 160);
    c.strokeStyle = "#D9CFB8"; c.lineWidth = 6; c.strokeRect(3, 3, 154, 154);
    c.fillStyle = INK; c.font = `900 ${i + 1 >= 10 ? 66 : 74}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${i + 1}`, 66, 70);
    c.font = `900 34px ${FONT}`; c.fillText("月", 128, 84);
    c.fillStyle = "#C9BFA8"; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(22 + k * 19.5, 134, 4.2, 0, 7); c.fill(); }
  })), []);
  const label = useMemo(() => tex(330, 170, (c) => {
    c.strokeStyle = "#E23B2E"; c.lineWidth = 14; c.beginPath(); c.roundRect(10, 10, 310, 150, 22); c.stroke();
    c.fillStyle = "rgba(255,244,238,0.92)"; c.beginPath(); c.roundRect(17, 17, 296, 136, 18); c.fill();
    c.fillStyle = "#E23B2E"; c.font = `900 84px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("利上げ", 165, 92);
  }), []);
  const heads = useMemo(() => {
    const h = (bg: string, y: string, sub: string) => tex(620, 134, (c) => {
      c.fillStyle = bg; c.beginPath(); c.roundRect(0, 0, 620, 134, 22); c.fill();
      c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 14; c.lineJoin = "round"; c.font = `900 96px ${FONT}`; c.textBaseline = "middle"; c.textAlign = "left";
      c.strokeText(y, 30, 72); c.fillText(y, 30, 72);
      c.font = `900 44px ${FONT}`; c.lineWidth = 10; c.textAlign = "right"; c.strokeText(sub, 595, 74); c.fillText(sub, 595, 74);
    });
    const ft = (s: string) => tex(600, 34, (c) => { c.fillStyle = "#8A8070"; c.font = `900 26px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 300, 18); });
    return { "2026": h("#3FA866", "2026", "1年で3回"), "1989": h("#E8A21A", "1989", "バブル"), foot_now: ft("日銀の利上げ  6月・9月・12月"), foot_old: ft("1989年も1年に3回") } as Record<string, THREE.Texture>;
  }, []);
  // ── 入り（4.6秒〜）：下から起き上がって着地 ──
  const inQ = L(f, 139, 151);
  const land = f >= 151 ? Math.exp(-(f - 151) / 3.2) * Math.sin((f - 151) * 1.1) * 0.06 : 0;
  // ── 2つ並べる（9.3秒〜）──
  const two = oc(L(f, 279, 291));
  const s1 = 0.92 - 0.42 * two;
  const nowPos: [number, number, number] = [0.74 * two, 0.55 + (1 - oc(inQ)) * -3.2 + 0.18 * two + land, (1 - oc(inQ)) * 1.2];
  const nowRot: [number, number, number] = [(1 - oc(inQ)) * -1.25 - 0.08, -0.12 * two + 0.06 * (1 - two), 0.02 * Math.sin(f / 24)];
  // 1989：上から落ちてくる（9.6秒〜）
  const oF = 290, oq = L(f, oF, oF + 7);
  const oldY = f < oF ? 6 : 0.73 + 5.3 * (1 - ic(oq)) + (f >= oF + 7 ? Math.exp(-(f - oF - 7) / 3) * Math.sin((f - oF - 7) * 1.2) * 0.05 : 0);
  // ── 出（12.5秒〜）：2つとも奥へ倒れて消える ──
  const out = L(f, 376, 386);
  // ── ハンコの位置 ──
  const st = (() => {
    const base = (m: number) => { const [x, y] = tilePos(m); return [x + nowPos[0], y + nowPos[1]]; };
    let [x, y] = base(6); x += 1.4; y += 1.6; let z = 1.5;
    if (f < 172) return { x, y: y + 3 * (1 - oc(L(f, 160, 172))), z, show: f >= 160 };
    for (let i = 0; i < CAL_PRESS.length; i++) {
      const p = CAL_PRESS[i], [px, py] = base(p.m);
      const prev = i ? CAL_PRESS[i - 1] : { f: 172, m: 6 };
      const [ax, ay] = i ? base(prev.m) : [x, y];
      const a = prev.f + 2, b = p.f - 3;
      if (f <= p.f + 4) {
        const m = oc(L(f, a, b));
        x = ax + (px - ax) * m; y = ay + (py - ay) * m;
        const dn = L(f, p.f - 3, p.f), up = L(f, p.f + 1, p.f + 5);
        z = 1.2 - 0.95 * dn * dn + 0.95 * oc(up) * (f > p.f ? 1 : 0);
        if (f > p.f && f <= p.f + 1) z = 0.25;
        return { x, y, z, show: true };
      }
    }
    const [lx, ly] = base(12), q = oc(L(f, 226, 236));
    return { x: lx + 2.4 * q, y: ly + 3.2 * q, z: 1.2 + 1.5 * q, show: f < 236 };
  })();
  const shake = CAL_PRESS.reduce((a, p) => a + (f >= p.f && f < p.f + 5 ? Math.sin((f - p.f) * 3.1) * 0.03 * (1 - (f - p.f) / 5) : 0), 0)
    + OLD_PRESS.reduce((a, p) => a + (f >= p.f && f < p.f + 4 ? Math.sin((f - p.f) * 3.1) * 0.015 : 0), 0);
  return <>
    <Cam x={0.08 * Math.sin(f / 50) + shake} y={0.25 + shake * 0.6} z={8.9} lx={0} ly={0.05} />
    <Lights />
    <ShadowCatcher />
    <group position={[0, -4.5 * ic(out), -3 * out]} rotation={[-1.2 * ic(out), 0, 0]}>
      <group position={nowPos} rotation={nowRot} scale={s1}>
        <Board f={f} year="2026" head="now" presses={CAL_PRESS} fronts={fronts} heads={heads} label={label} pulseAt={[244, 250, 254]} />
      </group>
      {f >= oF ? <group position={[-0.74, oldY, 0]} rotation={[-0.08, 0.12, -0.02]} scale={0.5}>
        <Board f={f} year="1989" head="old" presses={OLD_PRESS} fronts={fronts} heads={heads} label={label} />
      </group> : null}
      {st.show ? <group position={[st.x, st.y + 0.18, st.z + 0.15]} rotation={[0.55 + Math.sin(f / 6) * 0.06, 0.12, 0]}><group scale={0.5}><Stamp /></group></group> : null}
      {CAL_PRESS.map((p, i) => { const [x, y] = tilePos(p.m); return <PressSpark key={i} f={f} at={p.f + 1} x={x + nowPos[0]} y={y + nowPos[1]} />; })}
    </group>
  </>;
};
export const Cal3D: React.FC<{ t: number }> = ({ t }) => {
  const { width, height } = useVideoConfig();
  const ready = useFont();
  const f = Math.round(t * 30);
  if (t < 4.55 || t > 13.0) return null;
  return <AbsoluteFill>
    {ready ? <ThreeCanvas width={width} height={height} camera={{ fov: 34, position: [0, 0.3, 8.9], near: 0.1, far: 80 }} gl={{ antialias: true, alpha: true }} shadows style={{ position: "absolute", inset: 0 }}>
      <CalScene f={f} />
    </ThreeCanvas> : null}
  </AbsoluteFill>;
};

// ════════ ② 本が落ちて開く → 「基本の2つ」のカードが飛んで並ぶ ════════
const CARD = [
  { w: "固定費の見直し", n: "1", c: "#F08A3C" },
  { w: "お金の置き場所", n: "2", c: "#4F9BDB" },
];
const cardTex = (w: string, n: string, col: string) => tex(760, 220, (c) => {
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.roundRect(6, 6, 748, 208, 30); c.fill();
  c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.roundRect(6, 6, 748, 208, 30); c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(112, 110, 70, 0, 7); c.fill(); c.lineWidth = 10; c.stroke();
  c.fillStyle = "#fff"; c.font = `900 96px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = "round"; c.strokeText(n, 112, 116); c.fillText(n, 112, 116);
  c.fillStyle = INK; c.font = `900 73px ${FONT}`; c.textAlign = "left"; c.fillText(w, 204, 116);
});
// コマ：本 1742着地 → 1750〜1757開く → カード 1780・1783 飛び出す → 1794・1797 並ぶ → 1808〜 ①が上へ
export const CARDS_F = { drop: 1741, land: 1748, open: 1762, pop: [1780, 1783], arr: [1794, 1798], lift: 1808 };
const CardsScene: React.FC<{ f: number }> = ({ f }) => {
  const cts = useMemo(() => CARD.map((k) => cardTex(k.w, k.n, k.c)), []);
  const cover = useMemo(() => tex(512, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#3FA866"); g.addColorStop(1, "#2B7F4C");
    c.fillStyle = g; c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#FFE07A"; c.lineWidth = 12; c.strokeRect(34, 34, 444, 572);
    c.fillStyle = "#FFE07A"; c.font = `900 112px ${FONT}`; c.textAlign = "center"; c.fillText("家計の", 256, 270); c.fillText("きほん", 256, 400);
    c.font = `900 40px ${FONT}`; c.fillText("2027年に向けて", 256, 520);
  }), []);
  const page = useMemo(() => tex(512, 640, (c) => {
    c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 13; i++) { c.fillStyle = "#D8CFB8"; c.fillRect(46, 90 + i * 40, 420 - (i % 4) * 50, 12); }
  }), []);
  const BKW = 1.45, BKH = 1.85;
  const dq = L(f, CARDS_F.drop, CARDS_F.land);
  const bLand = f >= CARDS_F.land ? Math.exp(-(f - CARDS_F.land) / 3) * Math.sin((f - CARDS_F.land) * 1.15) * 0.07 : 0;
  const bookY = -0.4 + 5.5 * (1 - ic(dq)) + bLand;
  const openQ = oc(L(f, CARDS_F.open, CARDS_F.open + 7));
  const sink = oc(L(f, CARDS_F.lift, CARDS_F.lift + 10));
  return <>
    <Cam x={0} y={0.3} z={8.9} lx={0} ly={0.1} />
    <Lights />
    <ShadowCatcher z={-0.6} o={0.22 * (1 - oc(L(f, CARDS_F.lift, CARDS_F.lift + 6)))} />
    {/* 本（左右に開く：中身のページ2枚＋表紙が背の左で回る） */}
    <group position={[0, bookY - 5 * ic(sink), -0.3 - 1.2 * sink]} rotation={[-0.42, 0, 0.04 * (1 - openQ)]} scale={0.72}>
      <mesh castShadow position={[BKW / 2 * openQ, 0, -0.05]}><boxGeometry args={[BKW, BKH, 0.16]} /><meshStandardMaterial color="#F4EEDC" roughness={0.8} /></mesh>
      <mesh position={[BKW / 2 * openQ, 0, 0.035]}><planeGeometry args={[BKW - 0.08, BKH - 0.08]} /><meshStandardMaterial map={page} roughness={0.8} /></mesh>
      <group position={[-BKW / 2 + BKW / 2 * openQ, 0, 0.05]} rotation={[0, -Math.PI * 0.97 * openQ, 0]}>
        <mesh castShadow position={[BKW / 2, 0, 0]}>
          <boxGeometry args={[BKW + 0.04, BKH + 0.04, 0.05]} />
          {[0, 1, 2, 3].map((k) => <meshStandardMaterial key={k} attach={`material-${k}`} color="#2B7F4C" />)}
          <meshStandardMaterial attach="material-4" map={cover} roughness={0.5} />
          <meshStandardMaterial attach="material-5" map={page} roughness={0.8} />
        </mesh>
      </group>
    </group>
    {/* 開いた瞬間の光の粒 */}
    {f >= CARDS_F.open + 5 && f < CARDS_F.open + 20 ? Array.from({ length: 16 }, (_, k) => {
      const q = L(f, CARDS_F.open + 5, CARDS_F.open + 20), an = (k / 16) * Math.PI * 2;
      return <mesh key={k} position={[Math.cos(an) * (0.6 + 1.4 * oc(q)), -0.4 + Math.sin(an) * (0.4 + 1.0 * oc(q)), 0.4]} rotation={[0, 0, an]}><planeGeometry args={[0.2 * (1 - q) + 0.04, 0.035]} /><meshBasicMaterial color={k % 3 ? "#FFE07A" : "#ffffff"} transparent opacity={1 - q} /></mesh>;
    }) : null}
    {CARD.map((_, i) => {
      const pi = CARDS_F.pop[i]; if (f < pi) return null;
      const pq = oc(L(f, pi, pi + 4));
      const pop: [number, number, number] = [(i ? 0.6 : -0.6) * pq, -0.2 + (i ? 1.2 : 1.7) * pq, 0.6];
      const A = CARDS_F.arr[i], aq = oc(L(f, A - 6, A));
      const gx = 0, gy = i ? 0.15 : 1.15;
      const lq = oc(L(f, CARDS_F.lift, CARDS_F.lift + 10));
      const tgt: [number, number, number] = i ? [0, gy - 0.8 * lq, 0.4 - 0.5 * lq] : [0, gy + 0.34 * lq, 0.4 + 0.25 * lq];
      const pos: [number, number, number] = [pop[0] + (tgt[0] - pop[0]) * aq, pop[1] + (tgt[1] - pop[1]) * aq, pop[2] + (tgt[2] - pop[2]) * aq];
      const spin = (1 - aq) * (i ? -1 : 1) * (Math.PI * 2 * pq);
      const rz = (rnd(i * 5) - 0.5) * 0.5 * (1 - aq), rx = (rnd(i * 6) - 0.5) * 0.6 * (1 - aq);
      const s = Math.max(0.01, ob2(pq)) * (0.63 + 0.27 * aq) * (i ? Math.max(0.01, 1 - lq) : 1 - 0.174 * lq);
      return <group key={i}>
        <mesh position={pos} rotation={[rx, spin * 0.5, rz]} scale={s} castShadow>
          <boxGeometry args={[2.55, 0.74, 0.07]} />
          {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#E9E4DA" />)}
          <meshStandardMaterial attach="material-4" map={cts[i]} roughness={0.5} emissive="#ffffff" emissiveMap={cts[i]} emissiveIntensity={0.45} />
          <meshStandardMaterial attach="material-5" map={cts[i]} roughness={0.5} emissive="#ffffff" emissiveMap={cts[i]} emissiveIntensity={0.45} />
        </mesh>
        {f >= A && f < A + 7 ? Array.from({ length: 10 }, (_, k) => {
          const an = (k / 10) * Math.PI * 2 + 0.3, q = L(f, A, A + 7), r = 0.75 + 0.6 * q;
          return <mesh key={k} position={[gx + Math.cos(an) * r * 1.75, gy + Math.sin(an) * r * 0.6, 0.45]} rotation={[0, 0, an]}><planeGeometry args={[0.24, 0.035]} /><meshBasicMaterial color="#ffffff" transparent opacity={1 - q} /></mesh>;
        }) : null}
      </group>;
    })}
  </>;
};
export const Cards3D: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => {
  const { width, height } = useVideoConfig();
  const ready = useFont();
  const f = Math.round(t * 30);
  if (t < 57.95 || t > 61.2) return null;
  return <AbsoluteFill style={{ opacity: o }}>
    {ready ? <ThreeCanvas width={width} height={height} camera={{ fov: 34, position: [0, 0.3, 8.9], near: 0.1, far: 80 }} gl={{ antialias: true, alpha: true }} shadows style={{ position: "absolute", inset: 0 }}>
      <CardsScene f={f} />
    </ThreeCanvas> : null}
  </AbsoluteFill>;
};
