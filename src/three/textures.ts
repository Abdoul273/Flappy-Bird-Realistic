import * as THREE from 'three';
import type { BirdSkinDef, PipeThemeDef } from '../game/shop';

export type PipeMaterialPattern = NonNullable<PipeThemeDef['pattern']>;

export interface ProceduralTextureSet {
  featherMap: THREE.CanvasTexture;
  featherBump: THREE.CanvasTexture;
  pipeAlbedo: THREE.CanvasTexture;
  pipeBump: THREE.CanvasTexture;
  pipeRoughness: THREE.CanvasTexture;
  brassBump: THREE.CanvasTexture;
  terrainAlbedo: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  auroraCurtain: THREE.CanvasTexture;
  starSprite: THREE.CanvasTexture;
  sunHalo: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  repaintBirdSkin: (skin: BirdSkinDef) => void;
  repaintPipeTheme: (theme: PipeThemeDef) => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function drawFeatherAlbedo(
  ctx: CanvasRenderingContext2D,
  top: string,
  mid: string,
  deep: string
): void {
  const size = 512;
  ctx.clearRect(0, 0, size, size);

  // Dégradé organique dorsal enrichi
  const grad = ctx.createLinearGradient(0, 0, 24, size);
  grad.addColorStop(0, top);
  grad.addColorStop(0.32, top);
  grad.addColorStop(0.56, mid);
  grad.addColorStop(0.84, deep);
  grad.addColorStop(1, deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Voile de variation organique douce
  const softRad = ctx.createRadialGradient(256, 140, 24, 256, 260, 320);
  softRad.addColorStop(0, 'rgba(255, 252, 240, 0.14)');
  softRad.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
  softRad.addColorStop(1, 'rgba(8, 12, 20, 0.16)');
  ctx.fillStyle = softRad;
  ctx.fillRect(0, 0, size, size);

  // Plumes superposées avec micro-barbes directionnelles et reflets iridescents
  const rows = 18;
  const cols = 13;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const jitterX = (hash2d(r, c) - 0.5) * cellW * 0.12;
      const jitterY = (hash2d(c + 17, r + 31) - 0.5) * cellH * 0.1;
      const offsetX = (r % 2) * (cellW * 0.5);
      const cx = c * cellW + offsetX + jitterX;
      const cy = r * cellH + jitterY;
      const rx = cellW * 0.56;
      const ry = cellH * 0.88;
      const seed = hash2d(r * 3 + 7, c * 5 + 11);

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);

      // Volume de chaque plume (base ombrée, pointe satinée)
      const fGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
      fGrad.addColorStop(0, `rgba(12, 16, 26, ${(0.14 + seed * 0.08).toFixed(3)})`);
      fGrad.addColorStop(0.45, `rgba(255, 255, 255, ${(0.07 + seed * 0.1).toFixed(3)})`);
      fGrad.addColorStop(0.82, `rgba(255, 248, 232, ${(0.12 + seed * 0.09).toFixed(3)})`);
      fGrad.addColorStop(1, 'rgba(18, 22, 30, 0.22)');
      ctx.fillStyle = fGrad;
      ctx.fill();

      // Clip dans la plume pour dessiner les micro-barbes directionnelles
      ctx.clip();

      const barbCount = 7;
      ctx.lineWidth = 0.85;
      for (let b = 0; b < barbCount; b++) {
        const t = (b + 0.6) / (barbCount + 0.5);
        const by = cy - ry * 0.72 + t * ry * 1.42;
        const spread = Math.sin(t * Math.PI) * rx * 0.96;
        const drop = ry * 0.28;

        ctx.strokeStyle = b % 2 === 0 ? 'rgba(255, 252, 242, 0.24)' : 'rgba(12, 16, 24, 0.18)';
        ctx.beginPath();
        ctx.moveTo(cx, by);
        ctx.lineTo(cx - spread, by + drop);
        ctx.moveTo(cx, by);
        ctx.lineTo(cx + spread, by + drop);
        ctx.stroke();
      }

      // Reflet iridescent subtil en biais sur certaines plumes
      if (seed > 0.35) {
        const iri = ctx.createLinearGradient(cx - rx, cy - ry * 0.4, cx + rx, cy + ry * 0.5);
        const hueShift = seed > 0.68 ? 'rgba(140, 230, 255, 0.13)' : 'rgba(255, 230, 165, 0.13)';
        iri.addColorStop(0, 'rgba(255, 255, 255, 0)');
        iri.addColorStop(0.48, hueShift);
        iri.addColorStop(0.62, 'rgba(255, 255, 255, 0.12)');
        iri.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = iri;
        ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      }

      ctx.restore();

      // Contour fin et rachis central
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.24)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 250, 236, 0.38)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 0.72);
      ctx.lineTo(cx, cy + ry * 0.74);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawFeatherBump(ctx: CanvasRenderingContext2D): void {
  const size = 512;
  ctx.fillStyle = '#767676';
  ctx.fillRect(0, 0, size, size);

  const rows = 18;
  const cols = 13;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const offsetX = (r % 2) * (cellW * 0.5);
      const cx = c * cellW + offsetX;
      const cy = r * cellH;
      const rx = cellW * 0.54;
      const ry = cellH * 0.85;

      ctx.save();
      const bGrad = ctx.createRadialGradient(cx, cy - ry * 0.14, 2, cx, cy, rx * 1.18);
      bGrad.addColorStop(0, '#f2f2f2');
      bGrad.addColorStop(0.66, '#9c9c9c');
      bGrad.addColorStop(1, '#323232');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();

      // Micro-stries de barbes en relief
      ctx.strokeStyle = 'rgba(240, 240, 240, 0.3)';
      ctx.lineWidth = 0.85;
      for (let b = 0; b < 6; b++) {
        const t = (b + 0.6) / 6.6;
        const by = cy - ry * 0.68 + t * ry * 1.32;
        const spread = Math.sin(t * Math.PI) * rx * 0.92;
        ctx.beginPath();
        ctx.moveTo(cx, by);
        ctx.lineTo(cx - spread, by + ry * 0.26);
        ctx.moveTo(cx, by);
        ctx.lineTo(cx + spread, by + ry * 0.26);
        ctx.stroke();
      }

      // Rachis surélevé
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 0.7);
      ctx.lineTo(cx, cy + ry * 0.72);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function hexNumberToCss(hex: number, alpha = 1): string {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  return alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

function drawPipeAlbedo(
  ctx: CanvasRenderingContext2D,
  dark: string,
  mid: string,
  bright: string,
  pattern: PipeMaterialPattern = 'brushed',
  accentHex?: number
): void {
  const size = 512;
  const pGrad = ctx.createLinearGradient(0, 0, size, 0);
  pGrad.addColorStop(0, dark);
  pGrad.addColorStop(0.24, mid);
  pGrad.addColorStop(0.5, bright);
  pGrad.addColorStop(0.76, mid);
  pGrad.addColorStop(1, dark);
  ctx.fillStyle = pGrad;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'marble') {
    // Voiles minéraux doux
    for (let i = 0; i < 42; i++) {
      const cx = (i * 139) % size;
      const cy = (i * 211) % size;
      const rad = 36 + (i % 54);
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255, 253, 245, 0.16)' : 'rgba(92, 82, 70, 0.11)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Veines de marbre organiques principales et secondaires
    for (let v = 0; v < 14; v++) {
      const startX = (v * 83 + 17) % size;
      const drift = (v % 2 === 0 ? 1 : -1) * (0.28 + (v % 4) * 0.14);
      const phase = v * 1.37;
      const isGoldVein = v % 4 === 0;

      ctx.save();
      ctx.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const wave =
          Math.sin(y * 0.018 + phase) * 24 +
          Math.cos(y * 0.047 + phase * 1.9) * 10 +
          Math.sin(y * 0.11 + v) * 4;
        const x = (startX + y * drift + wave + size * 4) % size;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isGoldVein ? 'rgba(218, 178, 92, 0.34)' : 'rgba(68, 62, 56, 0.28)';
      ctx.lineWidth = isGoldVein ? 1.8 : 2.4;
      ctx.stroke();

      // Capillaire fin parallèle
      ctx.strokeStyle = isGoldVein ? 'rgba(255, 236, 178, 0.25)' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    // Joints de pierre taillée subtils
    for (const bandY of [128, 256, 384]) {
      ctx.fillStyle = 'rgba(60, 52, 42, 0.24)';
      ctx.fillRect(0, bandY - 1, size, 2);
      ctx.fillStyle = 'rgba(255, 252, 240, 0.22)';
      ctx.fillRect(0, bandY + 1, size, 1.5);
    }
    return;
  }

  if (pattern === 'crystal') {
    // Facettes de glace/cristal lumineuses
    const cols = 8;
    const rows = 8;
    const cw = size / cols;
    const ch = size / rows;
    const pts: Array<{ x: number; y: number }> = [];

    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const isEdgeX = c === 0 || c === cols;
        const isEdgeY = r === 0 || r === rows;
        const jx = isEdgeX ? 0 : (hash2d(r * 7, c * 11) - 0.5) * cw * 0.55;
        const jy = isEdgeY ? 0 : (hash2d(c * 13, r * 17) - 0.5) * ch * 0.55;
        pts.push({ x: c * cw + jx, y: r * ch + jy });
      }
    }

    const idx = (r: number, c: number) => r * (cols + 1) + c;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[idx(r, c)];
        const p10 = pts[idx(r, c + 1)];
        const p01 = pts[idx(r + 1, c)];
        const p11 = pts[idx(r + 1, c + 1)];
        const tris = [
          [p00, p10, p11],
          [p00, p11, p01],
        ];
        for (let t = 0; t < tris.length; t++) {
          const [a, b, d] = tris[t];
          const shade = hash2d(r * 19 + t * 5, c * 23 + t * 11);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(d.x, d.y);
          ctx.closePath();

          if (shade > 0.62) {
            ctx.fillStyle = `rgba(232, 249, 255, ${(0.12 + (shade - 0.62) * 0.55).toFixed(3)})`;
          } else if (shade < 0.34) {
            ctx.fillStyle = `rgba(6, 48, 86, ${(0.14 + (0.34 - shade) * 0.45).toFixed(3)})`;
          } else {
            ctx.fillStyle = 'rgba(180, 236, 255, 0.08)';
          }
          ctx.fill();

          ctx.strokeStyle = shade > 0.5 ? 'rgba(235, 252, 255, 0.42)' : 'rgba(120, 210, 255, 0.24)';
          ctx.lineWidth = 1.15;
          ctx.stroke();
        }
      }
    }

    // Éclats internes diagonaux
    for (let i = 0; i < 18; i++) {
      const sx = (i * 97) % size;
      const sy = (i * 151) % size;
      const len = 34 + (i % 40);
      const g = ctx.createLinearGradient(sx, sy, sx + len, sy - len * 0.7);
      g.addColorStop(0, 'rgba(255, 255, 255, 0)');
      g.addColorStop(0.5, 'rgba(240, 252, 255, 0.42)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy - len * 0.7);
      ctx.stroke();
    }
    return;
  }

  if (pattern === 'cyber') {
    const neon = accentHex !== undefined ? hexNumberToCss(accentHex, 0.92) : 'rgba(34, 211, 238, 0.92)';
    const neonGlow = accentHex !== undefined ? hexNumberToCss(accentHex, 0.26) : 'rgba(34, 211, 238, 0.26)';

    // Micro-grille technologique
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1;
    for (let g = 0; g < size; g += 32) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, size);
      ctx.moveTo(0, g);
      ctx.lineTo(size, g);
      ctx.stroke();
    }

    // Panneaux d'armure chanfreinés
    for (const bandY of [128, 256, 384]) {
      ctx.fillStyle = 'rgba(2, 6, 18, 0.65)';
      ctx.fillRect(0, bandY - 3, size, 6);
      ctx.fillStyle = neonGlow;
      ctx.fillRect(0, bandY - 1, size, 2);
    }

    // Pistes de circuits néon orthogonales + angles à 45°
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const x0 = ((i * 67 + 24) % (size - 64)) + 32;
      const y0 = (i * 93) % size;
      const dir = i % 2 === 0 ? 1 : -1;
      const seg1 = 36 + (i % 4) * 18;
      const diag = 22 + (i % 3) * 10;
      const seg2 = 44 + (i % 5) * 16;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0, y0 + seg1);
      ctx.lineTo(x0 + dir * diag, y0 + seg1 + diag);
      ctx.lineTo(x0 + dir * diag, y0 + seg1 + diag + seg2);

      // Halo doux
      ctx.strokeStyle = neonGlow;
      ctx.lineWidth = 5.5;
      ctx.stroke();

      // Cœur néon net
      ctx.strokeStyle = neon;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Pads / vias lumineux aux extrémités
      ctx.fillStyle = neon;
      ctx.beginPath();
      ctx.arc(x0, y0, 3.2, 0, Math.PI * 2);
      ctx.arc(x0 + dir * diag, y0 + seg1 + diag + seg2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0faff';
      ctx.beginPath();
      ctx.arc(x0, y0, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (pattern === 'wood') {
    // Veinage cèdre / bois de cerisier laqué (fibres verticales ondulées)
    for (let x = 0; x < size; x += 2) {
      const wave = Math.sin(x * 0.06) * 14 + Math.cos(x * 0.15) * 6;
      const shade = Math.sin((x + wave) * 0.14);
      ctx.strokeStyle =
        shade > 0 ? 'rgba(255, 224, 210, 0.085)' : 'rgba(28, 6, 14, 0.16)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let y = 0; y <= size; y += 16) {
        const dx = Math.sin(y * 0.015 + x * 0.04) * 5.5;
        if (y === 0) ctx.moveTo(x + dx, y);
        else ctx.lineTo(x + dx, y);
      }
      ctx.stroke();
    }

    // Nœuds organiques dans le bois
    for (let k = 0; k < 5; k++) {
      const kx = (k * 113 + 48) % size;
      const ky = (k * 137 + 62) % size;
      for (let ring = 1; ring <= 4; ring++) {
        ctx.strokeStyle = `rgba(30, 6, 14, ${(0.2 - ring * 0.035).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(kx, ky, ring * 6, ring * 18, 0.08, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Fines bagues laquées / dorées
    for (const bandY of [128, 256, 384]) {
      ctx.fillStyle = 'rgba(24, 5, 12, 0.42)';
      ctx.fillRect(0, bandY - 2, size, 4);
      ctx.fillStyle = 'rgba(255, 210, 225, 0.24)';
      ctx.fillRect(0, bandY + 2, size, 1.5);
    }
    return;
  }

  // Pattern par défaut : 'brushed' — acier / alliage brossé architectural avec rivets et joints
  for (let y = 0; y < size; y += 2) {
    const v = hash2d(y, 13);
    ctx.fillStyle = y % 4 === 0
      ? `rgba(255, 255, 255, ${(0.025 + v * 0.03).toFixed(3)})`
      : `rgba(0, 0, 0, ${(0.03 + v * 0.035).toFixed(3)})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Joints horizontaux + chanfreins + rivets industriels
  for (const bandY of [128, 256, 384]) {
    ctx.fillStyle = 'rgba(8, 12, 18, 0.44)';
    ctx.fillRect(0, bandY - 2.5, size, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, bandY + 2.5, size, 2);

    // Rangée de rivets au-dessus et en dessous du joint
    for (let rx = 24; rx < size; rx += 48) {
      for (const offsetY of [-12, 13]) {
        const ry = bandY + offsetY;
        ctx.fillStyle = 'rgba(8, 12, 18, 0.42)';
        ctx.beginPath();
        ctx.arc(rx + 1, ry + 1, 3.6, 0, Math.PI * 2);
        ctx.fill();

        const rGrad = ctx.createRadialGradient(rx - 1, ry - 1, 0.5, rx, ry, 3.5);
        rGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
        rGrad.addColorStop(0.65, 'rgba(180, 190, 200, 0.14)');
        rGrad.addColorStop(1, 'rgba(10, 14, 20, 0.35)');
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(rx, ry, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Micro-patine / grain métallique subtil
  for (let i = 0; i < 520; i++) {
    const rx = (i * 197) % size;
    const ry = (i * 311) % size;
    const rad = 0.9 + (i % 3) * 0.8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(8, 12, 16, 0.08)';
    ctx.beginPath();
    ctx.arc(rx, ry, rad, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPipeBumpAndRoughness(
  pbCtx: CanvasRenderingContext2D,
  prCtx: CanvasRenderingContext2D,
  pattern: PipeMaterialPattern = 'brushed'
): void {
  const size = 512;
  pbCtx.fillStyle = '#808080';
  pbCtx.fillRect(0, 0, size, size);

  if (pattern === 'crystal') {
    prCtx.fillStyle = '#242424';
    prCtx.fillRect(0, 0, size, size);
    const cols = 8;
    const rows = 8;
    const cw = size / cols;
    const ch = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = 90 + Math.floor(hash2d(r * 11, c * 17) * 75);
        pbCtx.fillStyle = `rgb(${v},${v},${v})`;
        pbCtx.fillRect(c * cw, r * ch, cw, ch);
        pbCtx.strokeStyle = '#e5e5e5';
        pbCtx.lineWidth = 1.5;
        pbCtx.strokeRect(c * cw, r * ch, cw, ch);
      }
    }
    return;
  }

  if (pattern === 'marble') {
    prCtx.fillStyle = '#3c3c3c';
    prCtx.fillRect(0, 0, size, size);
    for (let v = 0; v < 14; v++) {
      const startX = (v * 83 + 17) % size;
      const drift = (v % 2 === 0 ? 1 : -1) * (0.28 + (v % 4) * 0.14);
      const phase = v * 1.37;
      pbCtx.beginPath();
      prCtx.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const wave = Math.sin(y * 0.018 + phase) * 24 + Math.cos(y * 0.047 + phase * 1.9) * 10;
        const x = (startX + y * drift + wave + size * 4) % size;
        if (y === 0) {
          pbCtx.moveTo(x, y);
          prCtx.moveTo(x, y);
        } else {
          pbCtx.lineTo(x, y);
          prCtx.lineTo(x, y);
        }
      }
      pbCtx.strokeStyle = 'rgba(95, 95, 95, 0.5)';
      pbCtx.lineWidth = 2;
      pbCtx.stroke();
      prCtx.strokeStyle = 'rgba(130, 130, 130, 0.45)';
      prCtx.lineWidth = 2.5;
      prCtx.stroke();
    }
    return;
  }

  if (pattern === 'wood') {
    prCtx.fillStyle = '#686868';
    prCtx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 2) {
      const v = 112 + Math.floor((Math.sin(x * 0.16) * 0.5 + 0.5) * 32);
      pbCtx.fillStyle = `rgb(${v},${v},${v})`;
      pbCtx.fillRect(x, 0, 2, size);
      const rv = 84 + Math.floor((Math.cos(x * 0.12) * 0.5 + 0.5) * 38);
      prCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      prCtx.fillRect(x, 0, 2, size);
    }
    return;
  }

  if (pattern === 'cyber') {
    prCtx.fillStyle = '#383838';
    prCtx.fillRect(0, 0, size, size);
    for (let g = 0; g < size; g += 32) {
      pbCtx.fillStyle = '#585858';
      pbCtx.fillRect(g, 0, 1, size);
      pbCtx.fillRect(0, g, size, 1);
    }
    for (const bandY of [128, 256, 384]) {
      pbCtx.fillStyle = '#2a2a2a';
      pbCtx.fillRect(0, bandY - 3, size, 6);
      prCtx.fillStyle = '#888888';
      prCtx.fillRect(0, bandY - 4, size, 8);
    }
    return;
  }

  // 'brushed'
  prCtx.fillStyle = '#525252';
  prCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 118 + ((y * 53) % 28);
    pbCtx.fillStyle = `rgb(${v},${v},${v})`;
    pbCtx.fillRect(0, y, size, 1);
  }
  for (const bandY of [128, 256, 384]) {
    pbCtx.fillStyle = '#303030';
    pbCtx.fillRect(0, bandY - 2, size, 4);
    prCtx.fillStyle = '#a8a8a8';
    prCtx.fillRect(0, bandY - 5, size, 10);

    // Relief des rivets
    for (let rx = 24; rx < size; rx += 48) {
      for (const offsetY of [-12, 13]) {
        pbCtx.fillStyle = '#dcdcdc';
        pbCtx.beginPath();
        pbCtx.arc(rx, bandY + offsetY, 3.2, 0, Math.PI * 2);
        pbCtx.fill();
      }
    }
  }
  for (let i = 0; i < 600; i++) {
    const rx = (i * 197) % size;
    const ry = (i * 311) % size;
    const rad = 1 + (i % 4);
    prCtx.fillStyle = i % 2 === 0 ? 'rgba(180,180,180,0.16)' : 'rgba(40,40,40,0.12)';
    prCtx.fillRect(rx, ry, rad * 2, rad);
  }
}

function buildWaterTextures(
  maxAnisotropy: number
): { waterBump: THREE.CanvasTexture; waterNormal: THREE.CanvasTexture } {
  const size = 512;
  const heights = new Float32Array(size * size);
  const tau = Math.PI * 2;

  // Heightmap de vagues 100 % périodique (sans couture) multi-octaves
  for (let y = 0; y < size; y++) {
    const v = (y / size) * tau;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * tau;
      const w1 = Math.sin(u * 3 + Math.sin(v * 2) * 0.7) * 0.34;
      const w2 = Math.cos(u * 6 - v * 4 + 0.8) * 0.22;
      const w3 = Math.sin(u * 11 + v * 7 - 1.2) * 0.15;
      const w4 = Math.cos(u * 17 - v * 13 + 0.4) * 0.1;
      const w5 = Math.sin(u * 29 + v * 19) * 0.06;
      const w6 = Math.cos(u * 5 - v * 15) * 0.09;
      heights[y * size + x] = w1 + w2 + w3 + w4 + w5 + w6;
    }
  }

  const [bumpCanvas, bumpCtx] = makeCanvas(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);
  const [normCanvas, normCtx] = makeCanvas(size, size);
  const normImg = normCtx.createImageData(size, size);

  const strength = 2.6;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) & (size - 1);
    const yp = (y + 1) & (size - 1);
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) & (size - 1);
      const xp = (x + 1) & (size - 1);
      const idx = y * size + x;
      const p = idx * 4;

      // Bump (niveaux de gris)
      const hNorm = Math.max(0, Math.min(1, heights[idx] * 0.52 + 0.5));
      const gv = Math.round(hNorm * 255);
      bumpImg.data[p] = gv;
      bumpImg.data[p + 1] = gv;
      bumpImg.data[p + 2] = gv;
      bumpImg.data[p + 3] = 255;

      // Normal map tangent-space via dérivées périodiques (filtre Sobel)
      const tl = heights[ym * size + xm];
      const t = heights[ym * size + x];
      const tr = heights[ym * size + xp];
      const l = heights[y * size + xm];
      const r = heights[y * size + xp];
      const bl = heights[yp * size + xm];
      const b = heights[yp * size + x];
      const br = heights[yp * size + xp];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);

      normImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normImg.data[p + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      normImg.data[p + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      normImg.data[p + 3] = 255;
    }
  }

  bumpCtx.putImageData(bumpImg, 0, 0);
  normCtx.putImageData(normImg, 0, 0);

  const waterBump = configureTexture(bumpCanvas, false, 18, 6, maxAnisotropy);
  const waterNormal = configureTexture(normCanvas, false, 18, 6, maxAnisotropy);
  return { waterBump, waterNormal };
}

function buildAuroraCurtainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Rideaux verticaux translucides composés de faisceaux lumineux doux
  for (let i = 0; i < 64; i++) {
    const u = (i + 0.5) / 64;
    const x = u * w;
    const edgeFade = Math.sin(u * Math.PI);
    const ribbonW = 8 + (i % 5) * 5;
    const waveOffset = Math.sin(u * Math.PI * 5 + 0.4) * 18;
    const intensity = (0.16 + hash2d(i, 7) * 0.42) * edgeFade * edgeFade;

    const grad = ctx.createLinearGradient(x, h, x + waveOffset * 0.35, 0);
    grad.addColorStop(0.0, 'rgba(30, 255, 190, 0)');
    grad.addColorStop(0.14, `rgba(72, 255, 185, ${(intensity * 1.15).toFixed(3)})`);
    grad.addColorStop(0.36, `rgba(48, 224, 240, ${(intensity * 0.92).toFixed(3)})`);
    grad.addColorStop(0.68, `rgba(148, 92, 255, ${(intensity * 0.52).toFixed(3)})`);
    grad.addColorStop(1.0, 'rgba(130, 60, 240, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(x - ribbonW * 0.5, 0, ribbonW, h);
  }

  // Filaments fins brillants vers la base du rideau
  for (let i = 0; i < 36; i++) {
    const u = 0.08 + (i / 35) * 0.84;
    const x = u * w + (hash2d(i, 29) - 0.5) * 10;
    const edgeFade = Math.sin(u * Math.PI);
    const alpha = (0.14 + hash2d(i, 41) * 0.25) * edgeFade;
    const g = ctx.createLinearGradient(x, h * 0.92, x, h * 0.16);
    g.addColorStop(0, 'rgba(140, 255, 220, 0)');
    g.addColorStop(0.22, `rgba(190, 255, 238, ${alpha.toFixed(3)})`);
    g.addColorStop(0.65, `rgba(100, 220, 255, ${(alpha * 0.45).toFixed(3)})`);
    g.addColorStop(1, 'rgba(180, 120, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 1.5, h * 0.14, 3, h * 0.78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildStarSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;

  const rad = ctx.createRadialGradient(c, c, 1, c, c, 54);
  rad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  rad.addColorStop(0.16, 'rgba(235, 248, 255, 0.85)');
  rad.addColorStop(0.42, 'rgba(165, 215, 255, 0.22)');
  rad.addColorStop(1, 'rgba(120, 180, 255, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Croix de diffraction douce 4 branches
  ctx.save();
  ctx.translate(c, c);
  for (let k = 0; k < 2; k++) {
    ctx.rotate((k * Math.PI) / 2);
    const spike = ctx.createLinearGradient(-56, 0, 56, 0);
    spike.addColorStop(0, 'rgba(255, 255, 255, 0)');
    spike.addColorStop(0.42, 'rgba(220, 244, 255, 0.35)');
    spike.addColorStop(0.5, 'rgba(255, 255, 255, 0.95)');
    spike.addColorStop(0.58, 'rgba(220, 244, 255, 0.35)');
    spike.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spike;
    ctx.fillRect(-56, -2.2, 112, 4.4);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildSunHaloTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;

  // Halo atmosphérique externe
  const outer = ctx.createRadialGradient(c, c, 8, c, c, 126);
  outer.addColorStop(0, 'rgba(255, 255, 250, 1)');
  outer.addColorStop(0.11, 'rgba(255, 250, 232, 0.95)');
  outer.addColorStop(0.22, 'rgba(255, 236, 195, 0.56)');
  outer.addColorStop(0.46, 'rgba(255, 214, 152, 0.19)');
  outer.addColorStop(0.75, 'rgba(255, 192, 125, 0.05)');
  outer.addColorStop(1, 'rgba(255, 180, 110, 0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, size, size);

  // Anneau de couronne très subtil
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.09)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(c, c, 54, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Plumage sculpté haute finesse (micro-barbes + iridescence)
  const [fCanvas, fCtx] = makeCanvas(512, 512);
  const [fbCanvas, fbCtx] = makeCanvas(512, 512);

  drawFeatherAlbedo(fCtx, '#f7c547', '#e89624', '#9e4510');
  drawFeatherBump(fbCtx);

  const featherMap = configureTexture(fCanvas, true, 2, 2, maxAnisotropy);
  const featherBump = configureTexture(fbCanvas, false, 2, 2, maxAnisotropy);

  // 2. Conduits multi-matériaux (brushed, marble, crystal, cyber, wood)
  const [pCanvas, pCtx] = makeCanvas(512, 512);
  const [pbCanvas, pbCtx] = makeCanvas(512, 512);
  const [prCanvas, prCtx] = makeCanvas(512, 512);

  drawPipeAlbedo(pCtx, '#165336', '#237a4e', '#2b935d', 'brushed');
  drawPipeBumpAndRoughness(pbCtx, prCtx, 'brushed');

  const pipeAlbedo = configureTexture(pCanvas, true, 1, 2, maxAnisotropy);
  const pipeBump = configureTexture(pbCanvas, false, 1, 2, maxAnisotropy);
  const pipeRoughness = configureTexture(prCanvas, false, 1, 2, maxAnisotropy);

  // 3. Laiton brossé usiné
  const [brCanvas, brCtx] = makeCanvas(256, 256);
  brCtx.fillStyle = '#808080';
  brCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 112 + ((y * 73) % 34);
    brCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    brCtx.fillRect(0, y, 256, 1);
  }
  const brassBump = configureTexture(brCanvas, false, 2, 1, maxAnisotropy);

  // 4. Terrain alpin (herbe / mousse / roche)
  const [tCanvas, tCtx] = makeCanvas(512, 512);
  const [tbCanvas, tbCtx] = makeCanvas(512, 512);

  tCtx.fillStyle = '#3b6434';
  tCtx.fillRect(0, 0, 512, 512);
  tbCtx.fillStyle = '#787878';
  tbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3400; i++) {
    const x = (i * 173 + (i % 19) * 11) % 512;
    const y = (i * 251 + (i % 13) * 17) % 512;
    const w = 3 + (i % 14);
    const h = 3 + ((i * 7) % 14);
    const tone = i % 5;
    if (tone === 0) tCtx.fillStyle = 'rgba(84, 128, 56, 0.26)';
    else if (tone === 1) tCtx.fillStyle = 'rgba(43, 82, 41, 0.28)';
    else if (tone === 2) tCtx.fillStyle = 'rgba(104, 134, 62, 0.20)';
    else if (tone === 3) tCtx.fillStyle = 'rgba(66, 94, 48, 0.25)';
    else tCtx.fillStyle = 'rgba(92, 82, 54, 0.16)';
    tCtx.fillRect(x, y, w, h);

    const bv = 90 + (i % 75);
    tbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    tbCtx.fillRect(x, y, w, h);
  }

  const terrainAlbedo = configureTexture(tCanvas, true, 12, 12, maxAnisotropy);
  const terrainBump = configureTexture(tbCanvas, false, 12, 12, maxAnisotropy);

  // 5. Vagues de rivière haute finesse (Bump + Normal Map périodiques)
  const { waterBump, waterNormal } = buildWaterTextures(maxAnisotropy);

  // 6. Rideau d'aurore boréale, sprite d'étoile & halo solaire/lunaire
  const auroraCurtain = buildAuroraCurtainTexture(maxAnisotropy);
  const starSprite = buildStarSpriteTexture();
  const sunHalo = buildSunHaloTexture();

  // 7. Disque d'ombre de contact douce
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(6, 14, 18, 0.72)');
  csGrad.addColorStop(0.55, 'rgba(6, 14, 18, 0.28)');
  csGrad.addColorStop(1, 'rgba(6, 14, 18, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.needsUpdate = true;

  // 8. Halo lumineux radial doux
  const [sgCanvas, sgCtx] = makeCanvas(128, 128);
  const sgGrad = sgCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  sgGrad.addColorStop(0, 'rgba(255, 250, 230, 1)');
  sgGrad.addColorStop(0.35, 'rgba(255, 224, 150, 0.5)');
  sgGrad.addColorStop(1, 'rgba(255, 200, 120, 0)');
  sgCtx.fillStyle = sgGrad;
  sgCtx.fillRect(0, 0, 128, 128);
  const softGlow = new THREE.CanvasTexture(sgCanvas);
  softGlow.colorSpace = THREE.SRGBColorSpace;
  softGlow.needsUpdate = true;

  let currentPipePattern: PipeMaterialPattern = 'brushed';

  return {
    featherMap,
    featherBump,
    pipeAlbedo,
    pipeBump,
    pipeRoughness,
    brassBump,
    terrainAlbedo,
    terrainBump,
    waterBump,
    waterNormal,
    auroraCurtain,
    starSprite,
    sunHalo,
    contactShadow,
    softGlow,
    repaintBirdSkin: (skin: BirdSkinDef) => {
      drawFeatherAlbedo(fCtx, skin.dorsalTop, skin.dorsalMid, skin.dorsalDeep);
      featherMap.needsUpdate = true;
    },
    repaintPipeTheme: (theme: PipeThemeDef) => {
      const pattern: PipeMaterialPattern = theme.pattern ?? 'brushed';
      drawPipeAlbedo(
        pCtx,
        theme.enamelDark,
        theme.enamelMid,
        theme.enamelBright,
        pattern,
        theme.emissiveHex
      );
      pipeAlbedo.needsUpdate = true;

      if (pattern !== currentPipePattern) {
        currentPipePattern = pattern;
        drawPipeBumpAndRoughness(pbCtx, prCtx, pattern);
        pipeBump.needsUpdate = true;
        pipeRoughness.needsUpdate = true;
      }
    },
    dispose: () => {
      featherMap.dispose();
      featherBump.dispose();
      pipeAlbedo.dispose();
      pipeBump.dispose();
      pipeRoughness.dispose();
      brassBump.dispose();
      terrainAlbedo.dispose();
      terrainBump.dispose();
      waterBump.dispose();
      waterNormal.dispose();
      auroraCurtain.dispose();
      starSprite.dispose();
      sunHalo.dispose();
      contactShadow.dispose();
      softGlow.dispose();
    },
  };
}
