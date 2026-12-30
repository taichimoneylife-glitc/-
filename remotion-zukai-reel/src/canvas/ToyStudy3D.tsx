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
export const TOY_STUDY_FRAMES = 405;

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
  if (f >= 138) z = 15.2 + 0.6 * oc(L(f, 190, 197)) - 0.9 * oc(L(f, 213, 219)) + 1.3 * oc(L(f, 276, 281)) + 0.3 * L(f, 352, 404);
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

    {f >= 156 ? <Seg2 f={f} /> : null}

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


// ════════ 区間2（156〜404f）：本が開く→ページがめくれる→虫めがね→線が光って流れる→ペンが直す→カードが飛び出す→2列に並ぶ ════════
const PGW = 2.1, PGH = 2.75;
const CARDS2 = ["給付型", "貸与型", "第一種", "第二種", "金利3%", "固定", "見直し", "在学中", "卒業時", "返済"];
const POP2: [number, number][] = [[-1.9, 1.5], [1.8, 1.9], [-2.0, 0.2], [1.9, 0.6], [-1.6, -1.0], [1.5, -0.8], [-0.4, 2.0], [0.6, -1.4], [-0.9, -1.6], [1.0, 1.1]];
const ARR2 = [364, 365, 368, 369, 372, 373, 377, 378, 381, 382];
const lineTex = (head: string, sub: string, hi: boolean) => tex(420, 550, (c) => {
  c.fillStyle = "#FBF6EA"; c.fillRect(0, 0, 420, 550);
  c.fillStyle = "#8A8070"; c.font = `900 24px ${FONT}`; c.fillText(sub, 26, 40);
  if (hi) { c.fillStyle = "#FFD45A"; c.fillRect(150, 52, 250, 92); }
  c.fillStyle = "#2B2620"; c.font = `900 ${hi ? 44 : 50}px ${FONT}`; c.fillText(head.slice(0, 5), hi ? 158 : 26, 96); c.fillText(head.slice(5), hi ? 158 : 26, 140);
  if (!hi) { c.fillStyle = "#3D6FD8"; c.beginPath(); c.roundRect(40, 160, 70, 70, 12); c.fill(); c.fillStyle = "#fff"; c.font = `900 44px ${FONT}`; c.fillText("¥", 61, 212); }
  for (let i = 0; i < 9; i++) { const y = 260 + i * 30; c.fillStyle = "#CFC6B4"; c.fillRect(hi ? 60 : 26, y, hi ? 330 : 360 - (i % 3) * 40, 9); if (hi) { c.fillStyle = "#E0523E"; c.beginPath(); c.arc(38, y + 4, 6, 0, 7); c.fill(); } }
});
const cardTex = (w: string, col: string) => tex(400, 130, (c) => {
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.roundRect(4, 4, 392, 122, 16); c.fill();
  c.fillStyle = col; c.fillRect(4, 4, 18, 122);
  c.fillStyle = "#2B2620"; c.font = `900 60px ${FONT}`; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(w, 210, 68);
});
const Seg2: React.FC<{ f: number }> = ({ f }) => {
  const bookT = useMemo(() => tex(512, 680, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 680); g.addColorStop(0, "#2D61D8"); g.addColorStop(1, "#1C3F9E");
    c.fillStyle = g; c.fillRect(0, 0, 512, 680);
    c.strokeStyle = "#F2C14E"; c.lineWidth = 10; c.strokeRect(30, 30, 452, 620);
    c.fillStyle = "#F2C14E"; c.font = `900 120px ${FONT}`; c.textAlign = "center"; c.fillText("奨学金", 256, 270); c.fillText("ガイド", 256, 410);
    c.font = `900 44px ${FONT}`; c.fillText("借りる前に読む本", 256, 560);
  }), []);
  const leftT = useMemo(() => lineTex("奨学金の手引き", "奨学金ガイド", false), []);
  const rightT = useMemo(() => lineTex("借りる前のチェック点", "", true), []);
  const blankT = useMemo(() => lineTex("", "", false), []);
  const tickT = useMemo(() => tex(128, 128, (c) => { c.strokeStyle = "#E23B2E"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(20, 66); c.lineTo(52, 100); c.lineTo(108, 26); c.stroke(); }), []);
  const cardTs = useMemo(() => CARDS2.map((w, i) => cardTex(w, ["#2FA36B", "#E0523E", "#F08A3C"][i % 3])), []);

  // ── 本の位置：落ちる（156-162）→着地の弾み→開く（190-197）→ 352-358 奥へ消える ──
  const p = L(f, 156, 162), land = L(f, 162, 168);
  const fallY = 7 - 7.2 * p * p + 0.25 * Math.sin(land * Math.PI) * (1 - land);
  const open = oc(L(f, 190, 197));
  const shrink = f >= 276 ? 0.86 + 0.14 * (1 - oc(L(f, 276, 281))) : 1;
  const lift = f >= 276 ? 0.35 * oc(L(f, 276, 281)) : 0;
  const gone = ic(L(f, 352, 358));
  const spine = -PGW / 2 + (PGW / 2) * open;
  const bookOn = gone < 1;
  const coverAng = Math.PI * open;
  const pm = (o = 1) => ({ transparent: o < 1, opacity: o });
  const Cover = ({ ang, o }: { ang: number; o: number }) => <group position={[spine, 0, 0.22]} rotation={[0, -ang, 0]}>
    <mesh position={[PGW / 2, 0, 0]} castShadow>
      <boxGeometry args={[PGW, PGH, 0.06]} />
      {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#1C3F9E" {...pm(o)} />)}
      <meshStandardMaterial attach="material-4" map={bookT} roughness={0.5} {...pm(o)} />
      <meshStandardMaterial attach="material-5" map={ang > 1.2 ? leftT : blankT} roughness={0.7} {...pm(o)} />
    </mesh>
  </group>;

  // 虫めがね
  let mg: [number, number, number] | null = null; let mgBlur = 0;
  if (f >= 213 && f < 253) {
    if (f < 219) { const q = oc(L(f, 213, 219)); mg = [3.2 + (1.05 - 3.2) * q, -2.3 + (1.55 + 2.3) * q, 1.0]; mgBlur = 1 - q; }
    else if (f < 247) { const q = L(f, 219, 247); mg = [1.05 + Math.sin(q * 9) * 0.25, 1.55 - 2.5 * q, 0.9]; }
    else { const q = ic(L(f, 247, 252)); mg = [1.05 + 2.4 * q, -0.95 - 1.8 * q, 1.0 + q]; mgBlur = q; }
  }

  return <group>
    {bookOn ? <group position={[0, 0.3 + (f < 162 ? fallY - 0.1 : 0) + lift - 1.2 * gone, 0.2 - 6 * gone]} rotation={[0.1 * (1 - open), -0.15 * (1 - open), 0.04 * (1 - open)]} scale={shrink * (1 - 0.4 * gone)}>
      {/* ページの束（右）＋裏表紙 */}
      <mesh position={[spine + PGW / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[PGW, PGH, 0.38]} />
        {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#F3EAD6" />)}
        <meshStandardMaterial attach="material-4" map={rightT} roughness={0.7} emissive="#ffffff" emissiveIntensity={0.08} />
        <meshStandardMaterial attach="material-5" color="#1C3F9E" />
      </mesh>
      {/* 左ページの厚み（開いた後） */}
      {open > 0.95 ? <mesh position={[spine - PGW / 2, 0, 0.02]} receiveShadow>
        <boxGeometry args={[PGW, PGH, 0.34]} />
        {[0, 1, 2, 3].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#F3EAD6" />)}
        <meshStandardMaterial attach="material-4" map={leftT} roughness={0.7} emissive="#ffffff" emissiveIntensity={0.08} />
        <meshStandardMaterial attach="material-5" color="#1C3F9E" />
      </mesh> : <Cover ang={coverAng} o={1} />}
      {/* 開く時のブレ（残像） */}
      {f > 190 && f < 197 ? [0.35, 0.7].map((d, k) => <Cover key={k} ang={Math.PI * oc(L(f - d * 3, 190, 197))} o={0.28} />) : null}
      {/* ページがパラパラめくれる（197-213） */}
      {f >= 197 && f < 214 ? Array.from({ length: 6 }, (_, k) => {
        const s0 = 197 + k * 2.4, q = L(f, s0, s0 + 4);
        if (q <= 0 || q >= 1) return null;
        return <group key={k} position={[spine, 0, 0.21 + k * 0.005]} rotation={[0, -Math.PI * oc(q), 0]}>
          <mesh position={[PGW / 2, 0, 0]}><planeGeometry args={[PGW, PGH]} /><meshStandardMaterial map={blankT} side={THREE.DoubleSide} transparent opacity={0.85} /></mesh>
        </group>;
      }) : null}
      {/* 光る線（250-276）：左から右へ走ってはみ出す */}
      {f >= 250 && f < 279 ? Array.from({ length: 14 }, (_, i) => {
        const right = i >= 7, row = i % 7;
        const ts = 250 + i * 0.9, q = oc(L(f, ts, ts + 4));
        if (q <= 0) return null;
        const x0 = right ? spine + 0.22 : spine - PGW + 0.12, w = (PGW - 0.4) * q + 0.9 * L(f, ts + 2, ts + 8);
        const y = 0.52 - row * 0.155 - 0.15;
        const col = i % 3 === 1 ? "#FF9A3C" : "#62E6FF";
        return <mesh key={i} position={[x0 + w / 2, y, 0.25]}><planeGeometry args={[w, 0.07]} /><meshBasicMaterial color={col} transparent opacity={0.9 * (1 - L(f, 272, 279))} /></mesh>;
      }) : null}
      {/* ペンのチェック */}
      {[[300, -1.15, 0.45], [307, 1.15, -0.35], [314, -0.7, -0.55], [320, 1.35, 0.5]].map(([at, x, y], k) => f >= at ? <mesh key={k} position={[spine + x, y, 0.27]} scale={1 + 0.3 * (1 - L(f, at, at + 3))}><planeGeometry args={[0.36, 0.36]} /><meshBasicMaterial map={tickT} transparent /></mesh> : null)}
    </group> : null}

    {/* 虫めがね */}
    {mg ? [0, 1, 2].map((g) => {
      if (g > 0 && mgBlur < 0.15) return null;
      const off = g * 0.25 * mgBlur;
      return <group key={g} position={[mg![0] + off, mg![1] - off, mg![2]]} rotation={[0, 0, -0.5]} scale={1.5}>
        <mesh><torusGeometry args={[0.42, 0.07, 16, 48]} /><meshStandardMaterial color="#E0623E" roughness={0.35} transparent opacity={g ? 0.3 : 1} /></mesh>
        <mesh><circleGeometry args={[0.4, 40]} /><meshStandardMaterial color="#d6ecff" transparent opacity={g ? 0.05 : 0.22} roughness={0.05} /></mesh>
        <mesh position={[0, -0.82, 0]}><cylinderGeometry args={[0.065, 0.075, 0.75, 16]} /><meshStandardMaterial color="#5A3A2A" transparent opacity={g ? 0.3 : 1} /></mesh>
      </group>;
    }) : null}

    {/* 光の帯が下へ流れる（256-276） */}
    {f >= 256 && f < 280 ? Array.from({ length: 26 }, (_, i) => {
      const s0 = 256 + i * 0.75, q = L(f, s0, s0 + 8);
      if (q <= 0 || q >= 1) return null;
      const sx = -2 + rnd(i * 3.1) * 4, sy = -1.1;
      const x = sx + (0 - sx) * ic(q), y = sy + (-3.3 - sy) * q;
      const ang = Math.atan2(-3.3 - sy, -sx) + Math.PI / 2;
      return <mesh key={i} position={[x, y, 0.8]} rotation={[0, 0, ang]}><planeGeometry args={[0.06, 0.7]} /><meshBasicMaterial color={i % 3 === 1 ? "#FF9A3C" : "#62E6FF"} transparent opacity={0.9 * (1 - q)} /></mesh>;
    }) : null}

    {/* ペン2本が飛んできて直す（282-330） */}
    {f >= 282 && f < 332 ? [[-4.2, 1.2, 282, [[300, -1.15, 0.45], [314, -0.7, -0.55]]], [4.2, -0.4, 288, [[307, 1.15, -0.35], [320, 1.35, 0.5]]]].map(([fx, fy, a0, pts], k) => {
      const P = pts as number[][];
      const sx = (spine) * 0.86;
      let x = fx as number, y = fy as number;
      const inQ = oc(L(f, a0 as number, (a0 as number) + 8));
      const t1 = P[0], t2 = P[1];
      const tx = f < t1[0] ? t1[1] : f < t2[0] ? t1[1] + (t2[1] - t1[1]) * oc(L(f, t1[0] + 2, t2[0])) : t2[1];
      const ty = f < t1[0] ? t1[2] : f < t2[0] ? t1[2] + (t2[2] - t1[2]) * oc(L(f, t1[0] + 2, t2[0])) : t2[2];
      x = x + ((tx * 0.86 + sx) + 0.25 - x) * inQ; y = y + ((ty * 0.86 + 0.65) + 0.25 - y) * inQ;
      const outQ = ic(L(f, 324, 331));
      x += (fx as number) * outQ; y += 1.5 * outQ;
      const wig = Math.sin(f * 1.7 + k) * 0.06;
      return <group key={k} position={[x + wig, y, 0.9]} rotation={[0.3, 0, k ? -0.7 : 0.7]}>
        <mesh><cylinderGeometry args={[0.07, 0.07, 0.95, 6]} /><meshStandardMaterial color="#F2C14E" roughness={0.5} /></mesh>
        <mesh position={[0, -0.57, 0]}><coneGeometry args={[0.07, 0.2, 6]} /><meshStandardMaterial color="#E8C9A0" /></mesh>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.072, 0.072, 0.1, 12]} /><meshStandardMaterial color="#E86F7A" /></mesh>
      </group>;
    }) : null}

    {/* カード：本から飛び出す（328-348）→ 355-358で吹き飛ぶ → 2列に並ぶ（364-382） */}
    {f >= 328 ? CARDS2.map((_, i) => {
      const pi = 328 + i * 2; if (f < pi) return null;
      const [px, py] = POP2[i];
      const pq = oc(L(f, pi, pi + 4));
      const pop: [number, number, number] = [px * 0.62 * pq, (py * 0.7 + 0.6) * pq + 0.65 * (1 - pq), 0.5 + rnd(i) * 0.5];
      const bl = oc(L(f, 355, 358));
      const sc: [number, number, number] = [pop[0] * (1 + 0.4 * bl), pop[1] + 0.9 * bl, pop[2] + 0.8 * bl];
      const A = ARR2[i], aq = oc(L(f, A - 6, A));
      const gx = i % 2 ? 1.12 : -1.12, gy = 1.75 - Math.floor(i / 2) * 0.92;
      const pos = (q: number): [number, number, number] => [sc[0] + (gx - sc[0]) * q, sc[1] + (gy - sc[1]) * q, sc[2] + (0.4 - sc[2]) * q];
      const rz = (rnd(i * 5) - 0.5) * 0.5 * (1 - aq), rx = (rnd(i * 6) - 0.5) * 0.6 * (1 - aq);
      const s = Math.max(0.01, ob2(pq)) * (0.78 + 0.38 * aq);
      const ghosts = (f > 355 && f < 358) || (aq > 0 && aq < 0.9) ? [0.4, 0.8] : [];
      return <group key={i}>
        <mesh position={pos(aq)} rotation={[rx, 0, rz]} scale={s} castShadow>
          <boxGeometry args={[1.85, 0.6, 0.06]} />
          {[0, 1, 2, 3, 5].map((m) => <meshStandardMaterial key={m} attach={`material-${m}`} color="#E9E4DA" />)}
          <meshStandardMaterial attach="material-4" map={cardTs[i]} roughness={0.5} />
        </mesh>
        {ghosts.map((d, k) => <mesh key={k} position={pos(Math.max(0, aq - d * 0.25))} rotation={[rx, 0, rz]} scale={s}><planeGeometry args={[1.85, 0.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.18} /></mesh>)}
        {/* 着地の火花 */}
        {f >= A && f < A + 7 ? Array.from({ length: 8 }, (_, k) => {
          const an = (k / 8) * Math.PI * 2 + 0.3, q = L(f, A, A + 7), r = 0.75 + 0.6 * q;
          return <mesh key={k} position={[gx + Math.cos(an) * r * 1.4, gy + Math.sin(an) * r * 0.6, 0.45]} rotation={[0, 0, an]}><planeGeometry args={[0.22, 0.03]} /><meshBasicMaterial color="#ffffff" transparent opacity={1 - q} /></mesh>;
        }) : null}
      </group>;
    }) : null}
  </group>;
};
const ob2 = (x: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

const Stamp: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => <group>
  <mesh castShadow position={[0, 0, -0.18]}><boxGeometry args={[1.7, 0.62, 0.32]} /><meshStandardMaterial color="#F08A3C" roughness={0.45} transparent opacity={opacity} /></mesh>
  <mesh position={[0, 0, -0.36]}><boxGeometry args={[1.62, 0.54, 0.05]} /><meshStandardMaterial color="#C2452F" roughness={0.6} transparent opacity={opacity} /></mesh>
  <mesh castShadow position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.17, 0.4, 24]} /><meshStandardMaterial color="#9A5B33" roughness={0.5} transparent opacity={opacity} /></mesh>
  <mesh castShadow position={[0, 0, 0.42]}><sphereGeometry args={[0.27, 24, 16]} /><meshStandardMaterial color="#B06A3B" roughness={0.4} transparent opacity={opacity} /></mesh>
</group>;

// 背景（色が場面で変わる）と集中線
const BG: { f: number; c: string }[] = [{ f: 0, c: "#1B2E5C" }, { f: 62, c: "#6E1C24" }, { f: 100, c: "#12506A" }, { f: 139, c: "#3A2A78" }, { f: 351, c: "#1D4A8C" }];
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
    <Sparks f={f} a={161} b={192} />
  </AbsoluteFill>;
};
