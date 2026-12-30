import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// ════════════════════════════════════════════════════════════════════
//  参考3 0:00〜0:05.6（168コマ）を本物の3D（three.js）でコマ単位に再現するテスト（12/30）
//  中身は奨学金（ロボット・UI・言い回しはまねしない）。コマ割りは参考を1コマずつ測った値。
//   0-14f カメラが寄りから引く／16-56f ハンコを4回押す（押すたびにラベル）／62f 背景が赤・ハンコが4つに割れて飛ぶ
//   90-108f ラベルが震えて落ちる・100f 背景が青緑／106-118f 文字が左下から波でめくれて「%」タイルに
//   118-138f じわっと寄る／138f タイルが手前へ爆発・集中線・背景が紫／140-156f 紙が奥へ倒れて落ちる
//   156-162f 本が上から落ちてきて着地・集中線
// ════════════════════════════════════════════════════════════════════
export const TOY_STUDY_FRAMES = 168;

const L = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
const oc = (x: number) => 1 - Math.pow(1 - x, 3);
const ic = (x: number) => x * x;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const ROWS = ["奨学金の返済", "は卒業してか", "ら毎月はじま", "る金利は借り", "終わる時に決", "まるので今の", "うちにしっか", "り確認したい"];
const NC = 6, NR = 8, CS = 0.46, GAP = 0.03;
const PW = NC * (CS + GAP) + 0.5, PH = NR * (CS + GAP) + 0.55;
const PRESS: { f: number; x: number; y: number; r: number }[] = [
  { f: 17, x: -0.45, y: 0.95, r: -0.05 }, { f: 31, x: 0.4, y: 0.35, r: 0.04 }, { f: 45, x: -0.4, y: -0.25, r: -0.03 }, { f: 55, x: 0.35, y: -0.85, r: 0.05 },
];
const FONT = "'Noto Sans JP Black','Noto Sans JP','IPAGothic',sans-serif";

const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; draw(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const Cam: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const intro = oc(L(f, 0, 14));
  let z = 8.2 + (14.6 - 8.2) * intro - 0.8 * L(f, 14, 138) * (f < 138 ? 1 : 0);
  if (f >= 138) z = 15.2;
  const y = 2.6 - 0.6 * intro + (f >= 138 ? -0.4 : 0);
  const shake = f >= 62 && f < 70 ? Math.sin(f * 3.1) * 0.06 * (1 - L(f, 62, 70)) : 0;
  camera.position.set(0.15 * Math.sin(f / 40) + shake, y + shake * 0.5, z);
  camera.lookAt(0, f >= 140 ? -0.4 : 0.1, 0);
  return null;
};

const Scene3D: React.FC<{ f: number }> = ({ f }) => {
  // 文字（表）と「%」タイル（裏）
  const fronts = useMemo(() => ROWS.flatMap((row) => [...row].map((ch) => tex(128, 128, (c) => {
    c.fillStyle = "#FBF6EA"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#2B2620"; c.font = `900 92px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, 64, 70);
  }))), []);
  const back = useMemo(() => tex(128, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#1F7A55"); g.addColorStop(1, "#0F4D35");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#7FFFC4"; c.lineWidth = 6; c.strokeRect(8, 8, 112, 112);
    c.shadowColor = "#FFE27A"; c.shadowBlur = 18; c.fillStyle = "#FFE27A"; c.font = `900 78px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("%", 64, 70);
  }), []);
  const label = useMemo(() => tex(512, 150, (c) => {
    c.fillStyle = "rgba(255,255,255,0.0)"; c.fillRect(0, 0, 512, 150);
    c.strokeStyle = "#E23B2E"; c.lineWidth = 14; c.beginPath(); c.roundRect(10, 10, 492, 130, 22); c.stroke();
    c.fillStyle = "rgba(255,240,236,0.85)"; c.beginPath(); c.roundRect(17, 17, 478, 116, 18); c.fill();
    c.fillStyle = "#E23B2E"; c.font = `900 92px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("利子あり", 256, 80);
  }), []);
  const bookT = useMemo(() => tex(512, 680, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 680); g.addColorStop(0, "#2D61D8"); g.addColorStop(1, "#1C3F9E");
    c.fillStyle = g; c.fillRect(0, 0, 512, 680);
    c.strokeStyle = "#F2C14E"; c.lineWidth = 10; c.strokeRect(30, 30, 452, 620);
    c.fillStyle = "#F2C14E"; c.font = `900 120px ${FONT}`; c.textAlign = "center"; c.fillText("奨学金", 256, 270); c.fillText("ガイド", 256, 410);
    c.font = `900 44px ${FONT}`; c.fillText("借りる前に読む本", 256, 560);
  }), []);

  // ── 紙の動き ──
  const pShake = f >= 62 && f < 72 ? Math.sin(f * 2.3) * 0.05 * (1 - L(f, 62, 72)) : 0;
  const tumble = oc(L(f, 139, 150));
  const paperGone = L(f, 150, 158);
  const paperRot: [number, number, number] = [-0.06 - 1.3 * tumble, -0.12 + 0.5 * tumble, 0.02 + pShake + 0.6 * tumble];
  const paperPos: [number, number, number] = [0.3 * tumble, 0.35 - 1.0 * tumble - 3.5 * ic(paperGone), -5.5 * tumble];

  // ── ハンコ ──
  const stampPos = (() => {
    let x = PRESS[0].x - 1.2, y = PRESS[0].y + 1.0, z = 1.6;
    for (let i = 0; i < PRESS.length; i++) {
      const p = PRESS[i], prev = i ? PRESS[i - 1] : { f: 0, x: x, y: y };
      const a = prev.f + 2, b = p.f - 3;
      if (f >= a && f <= p.f + 4) {
        const m = oc(L(f, a, b));
        x = prev.x + (p.x - prev.x) * m; y = prev.y + (p.y - prev.y) * m;
        const dn = L(f, p.f - 3, p.f), up = L(f, p.f + 1, p.f + 5);
        z = 1.25 - 0.95 * (dn * dn) + 0.95 * oc(up) * (f > p.f ? 1 : 0);
        if (f > p.f && f <= p.f + 1) z = 0.3;
        return [x, y, z];
      }
      x = p.x; y = p.y; z = 1.25;
    }
    return [x, y, z];
  })();
  const stampTilt = Math.sin(f / 6) * 0.08;

  // ── 背景の色 ──
  return <>
    <Cam f={f} />
    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#bcd2ff", "#22140f", 0.6]} />
    <directionalLight position={[-4, 6, 8]} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
    <pointLight position={[3, 2, 4]} intensity={18} color="#ffd9a8" distance={14} />
    {/* 床（丸い舞台） */}
    <mesh position={[0, -2.55, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[5.2, 64]} />
      <meshStandardMaterial color="#2a3150" roughness={0.35} metalness={0.2} />
    </mesh>

    {/* 紙＋文字タイル */}
    {paperGone < 1 ? <group position={paperPos} rotation={paperRot}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[PW, PH, 0.12]} />
        <meshStandardMaterial color="#EFE6D2" roughness={0.75} />
      </mesh>
      {ROWS.map((row, r) => [...row].map((_, c) => {
        const i = r * NC + c;
        const x = (c - (NC - 1) / 2) * (CS + GAP), y = ((NR - 1) / 2 - r) * (CS + GAP);
        const d = 105.5 + (NR - 1 - r) * 1.2 + c * 0.35;
        const flip = oc(L(f, d, d + 5));
        // 138f：手前へ爆発
        const ex = f >= 138 ? L(f, 138, 160) : 0;
        const ang = Math.atan2(y, x) + (rnd(i) - 0.5) * 0.8, sp = 3 + rnd(i * 3) * 6;
        const exPos: [number, number, number] = [x + Math.cos(ang) * sp * oc(ex), y + Math.sin(ang) * sp * oc(ex) - 2 * ex * ex, 0.07 + (4 + rnd(i * 5) * 8) * oc(ex)];
        if (ex >= 1) return null;
        return <group key={i} position={exPos} rotation={[Math.PI * flip + ex * (rnd(i * 7) * 12), ex * rnd(i * 2) * 10, ex * (rnd(i * 4) - 0.5) * 8]}>
          <mesh castShadow position={[0, 0, 0.03]}>
            <boxGeometry args={[CS, CS, 0.1]} />
            {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#E9E1CF" roughness={0.6} />)}
            <meshStandardMaterial attach="material-4" map={fronts[i]} roughness={0.55} />
            <meshStandardMaterial attach="material-5" map={back} emissive="#1d5c40" emissiveIntensity={0.5} roughness={0.4} />
          </mesh>
        </group>;
      }))}
      {/* ラベル（ハンコの跡） */}
      {PRESS.map((p, i) => {
        if (f < p.f + 1 || f >= 108) return null;
        const s = 1 + 0.18 * (1 - L(f, p.f + 1, p.f + 4));
        const jit = f >= 90 ? Math.sin(f * 4 + i) * 0.04 : 0;
        const fall = L(f, 98 + i * 1.5, 108);
        return <mesh key={i} position={[p.x + jit + fall * (i % 2 ? 0.8 : -0.8), p.y - 4 * fall * fall, 0.1 + fall * 1.5]} rotation={[0, 0, p.r + jit * 2 + fall * (i % 2 ? 2 : -2)]} scale={s}>
          <planeGeometry args={[2.1, 0.62]} /><meshStandardMaterial map={label} transparent roughness={0.6} opacity={1 - L(f, 104, 108)} />
        </mesh>;
      })}
    </group> : null}

    {/* ハンコ（1つ）→ 62fで4つに割れて飛ぶ */}
    {f < 62 ? <group position={[stampPos[0], stampPos[1] + 0.35, stampPos[2] + 0.2]} rotation={[0.55 + stampTilt, 0.12, 0]}>
      <group scale={1.45}><Stamp /></group>
    </group> : null}
    {f >= 62 && f < 82 ? [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([dx, dy], k) => {
      const q = oc(L(f, 62, 80));
      return [0, 1, 2].map((g) => {
        const qq = Math.max(0, q - g * 0.05);
        return <group key={`${k}-${g}`} position={[PRESS[3].x + dx * 3.2 * qq, PRESS[3].y + 0.4 + dy * 3.0 * qq, 1.2 + 1.4 * qq]} rotation={[qq * 5 * dy, qq * 4 * dx, qq * 3]}>
          <Stamp opacity={g === 0 ? 1 : 0.3} />
        </group>;
      });
    }) : null}

    {/* 本が上から落ちて着地（ブレ＝残像） */}
    {f >= 156 ? [0, 1, 2, 3].map((g) => {
      const ff = f - g * 0.6;
      const p = L(ff, 156, 162);
      const land = L(f, 162, 168);
      const y = 7 - 7.2 * p * p + 0.25 * Math.sin(land * Math.PI) * (1 - land);
      if (g > 0 && p >= 1) return null;
      return <mesh key={g} position={[0, y + 0.2, 0.2]} rotation={[0.1, -0.15, 0.04]} castShadow>
        <boxGeometry args={[2.3, 3.0, 0.45]} />
        {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#F3EAD6" transparent opacity={g ? 0.25 : 1} />)}
        <meshStandardMaterial attach="material-4" map={bookT} transparent opacity={g ? 0.25 : 1} roughness={0.5} />
        <meshStandardMaterial attach="material-5" color="#1C3F9E" transparent opacity={g ? 0.25 : 1} />
      </mesh>;
    }) : null}

    {/* 舞う紙くず */}
    {Array.from({ length: 40 }, (_, i) => {
      const x = (rnd(i) - 0.5) * 9, z = -3 + rnd(i * 2) * 8, y0 = (rnd(i * 3) - 0.5) * 9;
      const y = ((y0 + 4.5 - f * (0.01 + rnd(i * 5) * 0.02)) % 9 + 9) % 9 - 4.5;
      const col = i % 5 === 0 ? "#E04A3A" : i % 2 ? "#d9dde6" : "#9aa3b8";
      return <mesh key={i} position={[x + Math.sin(f / 20 + i) * 0.3, y, z]} rotation={[f * 0.05 + i, f * 0.03 + i * 2, i]}>
        <planeGeometry args={[0.16, 0.24]} /><meshStandardMaterial color={col} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>;
    })}
  </>;
};

const Stamp: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => <group>
  <mesh castShadow position={[0, 0, -0.18]}><boxGeometry args={[1.7, 0.62, 0.32]} /><meshStandardMaterial color="#F08A3C" roughness={0.45} transparent opacity={opacity} /></mesh>
  <mesh position={[0, 0, -0.36]}><boxGeometry args={[1.62, 0.54, 0.05]} /><meshStandardMaterial color="#C2452F" roughness={0.6} transparent opacity={opacity} /></mesh>
  <mesh castShadow position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.17, 0.4, 24]} /><meshStandardMaterial color="#9A5B33" roughness={0.5} transparent opacity={opacity} /></mesh>
  <mesh castShadow position={[0, 0, 0.42]}><sphereGeometry args={[0.27, 24, 16]} /><meshStandardMaterial color="#B06A3B" roughness={0.4} transparent opacity={opacity} /></mesh>
</group>;

// 背景（色が場面で変わる）と集中線
const BG: { f: number; c: string }[] = [{ f: 0, c: "#1B2E5C" }, { f: 62, c: "#6E1C24" }, { f: 100, c: "#12506A" }, { f: 139, c: "#3A2A78" }];
const bgAt = (f: number) => { let c = BG[0].c, p = BG[0].c, k = 1; for (let i = 1; i < BG.length; i++) if (f >= BG[i].f) { p = BG[i - 1].c; c = BG[i].c; k = L(f, BG[i].f, BG[i].f + 3); } return { c, p, k }; };
const Lines: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  if (f < a || f > b) return null;
  const o = 1 - L(f, a + 3, b);
  return <AbsoluteFill style={{ opacity: o, background: "repeating-conic-gradient(from 0deg at 50% 45%, rgba(220,245,255,0.85) 0deg 0.8deg, rgba(255,255,255,0) 0.8deg 7deg)", WebkitMaskImage: `radial-gradient(circle at 50% 45%, transparent ${18 + (f - a) * 2}%, #000 ${45 + (f - a) * 2}%)` }} />;
};

// 爆発の粒（色つきの細い線が中心から外へ流れる）
const Sparks: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  if (f < a || f > b) return null;
  const q = (f - a) / 30, cs = ["#7FE8FF", "#FFFFFF", "#FF7A8A", "#FFD36B", "#9CF5C0"];
  return <AbsoluteFill>{Array.from({ length: 160 }, (_, i) => {
    const ang = rnd(i * 3.7) * Math.PI * 2, sp = 300 + rnd(i * 1.3) * 1100, d0 = 40 + rnd(i * 9) * 120;
    const r = d0 + sp * q, len = 20 + sp * 0.05;
    const x = 540 + Math.cos(ang) * r, y = 860 + Math.sin(ang) * r;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: len, height: 4, borderRadius: 2, background: cs[i % 5], transform: `rotate(${ang}rad)`, transformOrigin: "0 50%", opacity: (1 - L(f, a + 8, b)) * 0.9 }} />;
  })}</AbsoluteFill>;
};

export const ToyStudy3D: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("font"));
  useEffect(() => { document.fonts.load(`900 90px 'Noto Sans JP Black'`).finally(() => { setReady(true); continueRender(h); }); }, [h]);
  const { c, p, k } = bgAt(f);
  const bg = (col: string, o: number) => <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse 85% 55% at 50% 35%, ${col}, #070914 115%)` }} />;
  return <AbsoluteFill style={{ backgroundColor: "#070914" }}>
    {bg(p, 1)}{bg(c, k)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 35% at 50% 10%, rgba(255,255,255,0.14), rgba(255,255,255,0) 70%)" }} />
    {ready ? <ThreeCanvas width={width} height={height} camera={{ fov: 34, position: [0, 0.6, 12], near: 0.1, far: 80 }} gl={{ antialias: true, alpha: true }} shadows style={{ position: "absolute", inset: 0 }}>
      <Scene3D f={f} />
    </ThreeCanvas> : null}

    <Sparks f={f} a={138} b={160} />
    <Lines f={f} a={162} b={168} />
  </AbsoluteFill>;
};
