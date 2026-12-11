import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { getActiveGameMascotAsset } from '../utils/gameAssets';

export type MascotVariant = 'day' | 'night';

interface EyeMetric {
  cx: number; // normalized [0..1]
  cy: number; // normalized [0..1]
  rx: number; // normalized half-width
  ry: number; // normalized half-height
}

interface MascotRigAssets {
  variant: MascotVariant;
  pngUrl: string;
  canvas: HTMLCanvasElement;
  leftEye: EyeMetric;
  rightEye: EyeMetric;
  leftLidColor: string;
  rightLidColor: string;
  lashColor: string;
}

const cachedAssetsByVariant: Partial<Record<MascotVariant, MascotRigAssets>> = {};

/**
 * Unloads all cached mascot offscreen canvases and image references on game exit.
 */
export function unloadMascotAssets(): void {
  (['day', 'night'] as MascotVariant[]).forEach(variant => {
    const cached = cachedAssetsByVariant[variant];
    if (cached) {
      cached.canvas.width = 0;
      cached.canvas.height = 0;
      delete cachedAssetsByVariant[variant];
    }
  });
}

function detectEyeBounds(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  uMin: number,
  uMax: number,
  vMin: number,
  vMax: number,
  fallback: EyeMetric
): EyeMetric {
  const x0 = Math.max(0, Math.floor(uMin * w));
  const x1 = Math.min(w - 1, Math.ceil(uMax * w));
  const y0 = Math.max(0, Math.floor(vMin * h));
  const y1 = Math.min(h - 1, Math.ceil(vMax * h));

  let minX = x1;
  let maxX = x0;
  let minY = y1;
  let maxY = y0;
  let count = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const p = (y * w + x) * 4;
      const a = data[p + 3];
      if (a < 180) continue;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      const isDarkEye = r < 115 && g < 72 && b < 50;
      const isWhiteSclera = r > 238 && g > 234 && b > 226;

      if (isDarkEye || isWhiteSclera) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        count++;
      }
    }
  }

  if (count < 40 || maxX - minX < 8 || maxY - minY < 8) {
    return fallback;
  }

  return {
    cx: (minX + maxX) / (2 * w),
    cy: (minY + maxY) / (2 * h),
    rx: ((maxX - minX) / (2 * w)) * 1.08,
    ry: ((maxY - minY) / (2 * h)) * 1.08,
  };
}

function sampleLidFurColor(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  eye: EyeMetric
): string {
  const sampleX = Math.round(eye.cx * w);
  const sampleY = Math.max(0, Math.round((eye.cy - eye.ry - 0.015) * h));
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let n = 0;

  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const x = Math.max(0, Math.min(w - 1, sampleX + dx));
      const y = Math.max(0, Math.min(h - 1, sampleY + dy));
      const p = (y * w + x) * 4;
      if (data[p + 3] < 200) continue;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      // Accept warm fur shades (both cream #FFE8C8 and golden-orange #F8A932) while skipping dark outlines
      if (r > 180 && g > 120 && b > 35) {
        rSum += r;
        gSum += g;
        bSum += b;
        n++;
      }
    }
  }

  if (n === 0) return '#FFE8C8';
  return `rgb(${Math.round(rSum / n)}, ${Math.round(gSum / n)}, ${Math.round(bSum / n)})`;
}

/**
 * Ensures transparent background cutout (for opaque JPGs via border flood-fill,
 * or preserving pre-cutout PNG alpha) and detects exact eye geometry for Live2D blinking.
 */
function buildMascotRigAssets(
  img: HTMLImageElement,
  variant: MascotVariant
): MascotRigAssets {
  const maxDim = 768;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const fallbackLeftEye: EyeMetric =
    variant === 'night'
      ? { cx: 0.525, cy: 0.365, rx: 0.052, ry: 0.056 }
      : { cx: 0.533, cy: 0.368, rx: 0.056, ry: 0.07 };
  const fallbackRightEye: EyeMetric =
    variant === 'night'
      ? { cx: 0.642, cy: 0.335, rx: 0.038, ry: 0.044 }
      : { cx: 0.655, cy: 0.324, rx: 0.043, ry: 0.064 };

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      variant,
      pngUrl: getActiveGameMascotAsset(variant),
      canvas,
      leftEye: fallbackLeftEye,
      rightEye: fallbackRightEye,
      leftLidColor: '#FFE8C8',
      rightLidColor: '#FFE8C8',
      lashColor: '#4E1C07',
    };
  }

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Only run white-border flood-fill if corners are opaque (pre-cutout PNGs already have alpha === 0)
  const cornerAlpha = data[3];
  if (cornerAlpha > 20) {
    const total = w * h;
    const visited = new Uint8Array(total);
    const removed = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isBgPixel = (idx: number): boolean => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      return minC >= 212 && maxC - minC <= 26;
    };

    const enqueueIfBg = (x: number, y: number) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      visited[idx] = 1;
      if (isBgPixel(idx)) {
        removed[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      enqueueIfBg(x, 0);
      enqueueIfBg(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      enqueueIfBg(0, y);
      enqueueIfBg(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w;
      const y = (idx / w) | 0;

      if (x > 0) enqueueIfBg(x - 1, y);
      if (x + 1 < w) enqueueIfBg(x + 1, y);
      if (y > 0) enqueueIfBg(x, y - 1);
      if (y + 1 < h) enqueueIfBg(x, y + 1);
    }

    for (let i = 0; i < total; i++) {
      if (removed[i]) {
        data[i * 4 + 3] = 0;
        continue;
      }
      const x = i % w;
      const y = (i / w) | 0;
      const touchesRemoved =
        (x > 0 && removed[i - 1]) ||
        (x + 1 < w && removed[i + 1]) ||
        (y > 0 && removed[i - w]) ||
        (y + 1 < h && removed[i + w]);
      if (touchesRemoved) {
        const p = i * 4;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 185) {
          data[p + 3] = Math.round(data[p + 3] * 0.45);
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  const leftEye =
    variant === 'night'
      ? detectEyeBounds(data, w, h, 0.46, 0.585, 0.295, 0.435, fallbackLeftEye)
      : detectEyeBounds(data, w, h, 0.45, 0.59, 0.28, 0.44, fallbackLeftEye);

  const rightEye =
    variant === 'night'
      ? detectEyeBounds(data, w, h, 0.59, 0.685, 0.275, 0.395, fallbackRightEye)
      : detectEyeBounds(data, w, h, 0.59, 0.70, 0.26, 0.39, fallbackRightEye);

  const leftLidColor = sampleLidFurColor(data, w, h, leftEye);
  const rightLidColor = sampleLidFurColor(data, w, h, rightEye);

  return {
    variant,
    pngUrl: canvas.toDataURL('image/png'),
    canvas,
    leftEye,
    rightEye,
    leftLidColor,
    rightLidColor,
    lashColor: '#4E1C07',
  };
}

// --- Live2D-Style Parametric Mesh Deformation ---
interface Live2DParams {
  variant: MascotVariant;
  breath: number; // -1..1
  angleX: number; // -1..1 (pseudo-3D yaw)
  angleY: number; // -1..1 (nod / upward wonder lift)
  angleZ: number; // radians (head roll / curious tilt)
  earL: number; // radians
  earR: number; // radians
  tailWag: number; // radians
  tuftBounce: number; // normalized y offset
  bodySway: number; // radians
  pawWave: number; // radians (night raised paw gentle reach)
  charmSwing: number; // radians (night compass charm micro-pendulum)
  blink: number; // 0 (open) .. 1 (closed)
  wonderGlow: number; // 0..1 (eye star shimmer intensity as fireflies approach)
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function rotateAround(
  x: number,
  y: number,
  px: number,
  py: number,
  angle: number
): [number, number] {
  const dx = x - px;
  const dy = y - py;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [px + dx * c - dy * s, py + dx * s + dy * c];
}

function deformDayNetPoint(u: number, v: number, p: Live2DParams): [number, number] {
  let x = u;
  let y = v;

  // 1. Fluffy tail sway on the left behind hip (u < 0.415, v in 0.44..0.84)
  const tailWeightU = 1 - smoothstep(0.375, 0.425, u);
  const tailWeightV = smoothstep(0.42, 0.48, v) * (1 - smoothstep(0.80, 0.86, v));
  const tailWeight = tailWeightU * tailWeightV;
  if (tailWeight > 0.001) {
    const [tx, ty] = rotateAround(x, y, 0.405, 0.72, p.tailWag * tailWeight);
    x = tx;
    y = ty + Math.sin(p.tailWag * 5) * 0.003 * tailWeight;
  }

  // 2. Butterfly Net & Holding Arms (upper hoop u > 0.735 + handle & paws u in 0.62..0.78, v > 0.45)
  const netHoopW =
    smoothstep(0.732, 0.768, u) *
    smoothstep(0.14, 0.19, v) *
    (1 - smoothstep(0.50, 0.56, v));
  const netArmW =
    smoothstep(0.625, 0.675, u) *
    smoothstep(0.44, 0.49, v) *
    (1 - smoothstep(0.74, 0.79, v));
  const netWeight = Math.min(1, netHoopW + netArmW);
  if (netWeight > 0.001) {
    const [nx, ny] = rotateAround(x, y, 0.61, 0.61, p.pawWave * netWeight);
    x = nx;
    y = ny - p.breath * 0.005 * netWeight;
  }

  // 3. Chest & Torso breathing + gentle cheerful sway (pivot near feet 0.525, 0.88)
  const torsoWeight =
    smoothstep(0.50, 0.58, v) *
    (1 - smoothstep(0.82, 0.90, v)) *
    (1 - tailWeight * 0.9) *
    (1 - netWeight * 0.75);
  if (torsoWeight > 0.001) {
    x = 0.525 + (x - 0.525) * (1 + p.breath * 0.014 * torsoWeight);
    y += -p.breath * 0.007 * torsoWeight;
    const [bx, by] = rotateAround(x, y, 0.525, 0.88, p.bodySway * torsoWeight);
    x = bx;
    y = by;
  }

  // 4. Golden Compass Charm secondary pendulum
  const charmW =
    smoothstep(0.56, 0.60, u) *
    (1 - smoothstep(0.64, 0.68, u)) *
    smoothstep(0.55, 0.59, v) *
    (1 - smoothstep(0.65, 0.69, v));
  if (charmW > 0.001) {
    const [cx, cy] = rotateAround(x, y, 0.605, 0.57, p.charmSwing * charmW);
    x = cx;
    y = cy;
  }

  // 5. Articulated 3/4 Head Tracking Flying Butterflies (kept strictly left of net hoop u < 0.742)
  const neckBlend = 1 - smoothstep(0.47, 0.55, v);
  const headRegionU = 1 - smoothstep(0.715, 0.755, u);
  const headMask = neckBlend * headRegionU * (1 - tailWeight * 0.92) * (1 - netWeight * 0.95);

  if (headMask > 0.001) {
    const [hx, hy] = rotateAround(x, y, 0.525, 0.525, p.angleZ * headMask);
    x = hx;
    y = hy + p.angleY * 0.011 * headMask - p.breath * 0.0055 * headMask;

    const distFromFaceCenter = Math.hypot((u - 0.56) / 0.19, (v - 0.36) / 0.15);
    const faceInnerWeight = Math.max(0, 1 - smoothstep(0.22, 1.12, distFromFaceCenter));
    x += p.angleX * (0.008 + faceInnerWeight * 0.014) * headMask;
    y += p.angleX * (u - 0.56) * 0.013 * headMask;
  }

  // 6. Independent Springy Fox Ears
  const leftEarW =
    (1 - smoothstep(0.29, 0.36, v)) *
    smoothstep(0.29, 0.34, u) *
    (1 - smoothstep(0.42, 0.475, u));
  if (leftEarW > 0.001) {
    const [ex, ey] = rotateAround(x, y, 0.405, 0.285, p.earL * leftEarW);
    x = ex;
    y = ey;
  }

  const rightEarW =
    (1 - smoothstep(0.21, 0.275, v)) *
    smoothstep(0.50, 0.545, u) *
    (1 - smoothstep(0.62, 0.665, u));
  if (rightEarW > 0.001) {
    const [ex, ey] = rotateAround(x, y, 0.565, 0.24, p.earR * rightEarW);
    x = ex;
    y = ey;
  }

  // 7. Crown Fur Tuft bounce
  const tuftW =
    (1 - smoothstep(0.22, 0.27, v)) *
    smoothstep(0.44, 0.48, u) *
    (1 - smoothstep(0.54, 0.58, u));
  if (tuftW > 0.001) {
    y += p.tuftBounce * tuftW;
  }

  return [x, y];
}

function deformNightWonderPoint(u: number, v: number, p: Live2DParams): [number, number] {
  let x = u;
  let y = v;

  // 1. Big Fluffy Tail Sway on the left behind hip (u < 0.425, v in 0.44..0.83)
  const tailWeightU = 1 - smoothstep(0.385, 0.435, u);
  const tailWeightV = smoothstep(0.42, 0.48, v) * (1 - smoothstep(0.80, 0.86, v));
  const tailWeight = tailWeightU * tailWeightV;
  if (tailWeight > 0.001) {
    const [tx, ty] = rotateAround(x, y, 0.415, 0.72, p.tailWag * tailWeight);
    x = tx;
    y = ty + Math.sin(p.tailWag * 5) * 0.003 * tailWeight;
  }

  // 2. Raised Reaching Paw (right-side arm reaching upward toward fireflies)
  const pawWeightU = smoothstep(0.625, 0.675, u);
  const pawWeightV = smoothstep(0.43, 0.48, v) * (1 - smoothstep(0.61, 0.66, v));
  const pawWeight = pawWeightU * pawWeightV;
  if (pawWeight > 0.001) {
    const [px, py] = rotateAround(x, y, 0.635, 0.57, p.pawWave * pawWeight);
    x = px;
    y = py - p.breath * 0.004 * pawWeight;
  }

  // 3. Chest & Torso Wonder Breathing + subtle body lean (pivot near feet 0.53, 0.88)
  const torsoWeight =
    smoothstep(0.50, 0.58, v) *
    (1 - smoothstep(0.82, 0.90, v)) *
    (1 - tailWeight * 0.9) *
    (1 - pawWeight * 0.7);
  if (torsoWeight > 0.001) {
    x = 0.535 + (x - 0.535) * (1 + p.breath * 0.015 * torsoWeight);
    y += -p.breath * 0.0075 * torsoWeight;
    const [bx, by] = rotateAround(x, y, 0.535, 0.88, p.bodySway * torsoWeight);
    x = bx;
    y = by;
  }

  // 4. Compass Charm & Bandana secondary pendulum
  const charmW =
    smoothstep(0.56, 0.60, u) *
    (1 - smoothstep(0.65, 0.69, u)) *
    smoothstep(0.54, 0.58, v) *
    (1 - smoothstep(0.64, 0.68, v));
  if (charmW > 0.001) {
    const [cx, cy] = rotateAround(x, y, 0.605, 0.565, p.charmSwing * charmW);
    x = cx;
    y = cy;
  }

  // 5. Articulated 3/4 Head Tracking Fireflies (neck pivot around 0.535, 0.53)
  const neckBlend = 1 - smoothstep(0.475, 0.555, v);
  const headMask = neckBlend * (1 - tailWeight * 0.92) * (1 - pawWeight * 0.92);

  if (headMask > 0.001) {
    const [hx, hy] = rotateAround(x, y, 0.535, 0.53, p.angleZ * headMask);
    x = hx;
    y = hy + p.angleY * 0.012 * headMask - p.breath * 0.006 * headMask;

    // 2.5D Live2D face parallax as he watches fireflies float left/right & up/down
    const distFromFaceCenter = Math.hypot((u - 0.565) / 0.19, (v - 0.355) / 0.15);
    const faceInnerWeight = Math.max(0, 1 - smoothstep(0.22, 1.12, distFromFaceCenter));
    x += p.angleX * (0.008 + faceInnerWeight * 0.014) * headMask;
    y += p.angleX * (u - 0.565) * 0.014 * headMask;
  }

  // 6. Independent Springy Fox Ear Physics (Left ear & Right ear in 3/4 view)
  const leftEarW =
    (1 - smoothstep(0.28, 0.355, v)) *
    smoothstep(0.29, 0.34, u) *
    (1 - smoothstep(0.42, 0.475, u));
  if (leftEarW > 0.001) {
    const [ex, ey] = rotateAround(x, y, 0.41, 0.28, p.earL * leftEarW);
    x = ex;
    y = ey;
  }

  const rightEarW =
    (1 - smoothstep(0.21, 0.275, v)) *
    smoothstep(0.50, 0.545, u) *
    (1 - smoothstep(0.62, 0.665, u));
  if (rightEarW > 0.001) {
    const [ex, ey] = rotateAround(x, y, 0.57, 0.24, p.earR * rightEarW);
    x = ex;
    y = ey;
  }

  // 7. Crown Fur Tuft secondary bounce
  const tuftW =
    (1 - smoothstep(0.22, 0.27, v)) *
    smoothstep(0.45, 0.49, u) *
    (1 - smoothstep(0.55, 0.59, u));
  if (tuftW > 0.001) {
    y += p.tuftBounce * tuftW;
  }

  return [x, y];
}

function deformPoint(u: number, v: number, p: Live2DParams): [number, number] {
  return p.variant === 'night'
    ? deformNightWonderPoint(u, v, p)
    : deformDayNetPoint(u, v, p);
}

// --- WebGL Watertight Mesh Renderer ---
interface WebGLMeshRenderer {
  canvas: HTMLCanvasElement;
  render: (params: Live2DParams) => boolean;
  dispose: () => void;
}

function createWebGLMeshRenderer(sourceCanvas: HTMLCanvasElement): WebGLMeshRenderer | null {
  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width;
  canvas.height = sourceCanvas.height;

  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
  });
  if (!gl) return null;

  const vsSource = `
    attribute vec2 a_pos;
    attribute vec2 a_uv;
    varying vec2 v_uv;
    void main() {
      v_uv = a_uv;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;
  const fsSource = `
    precision mediump float;
    uniform sampler2D u_tex;
    varying vec2 v_uv;
    void main() {
      gl_FragColor = texture2D(u_tex, v_uv);
    }
  `;

  const compileShader = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compileShader(gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const cols = 30;
  const rows = 30;
  const vertCount = (cols + 1) * (rows + 1);
  const uvs = new Float32Array(vertCount * 2);
  const positions = new Float32Array(vertCount * 2);
  const indices = new Uint16Array(cols * rows * 6);

  let vi = 0;
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      uvs[vi * 2] = u;
      uvs[vi * 2 + 1] = v;
      positions[vi * 2] = u * 2 - 1;
      positions[vi * 2 + 1] = 1 - v * 2;
      vi++;
    }
  }

  let ii = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tl = r * (cols + 1) + c;
      const tr = tl + 1;
      const bl = tl + (cols + 1);
      const br = bl + 1;
      indices[ii++] = tl;
      indices[ii++] = bl;
      indices[ii++] = tr;
      indices[ii++] = tr;
      indices[ii++] = bl;
      indices[ii++] = br;
    }
  }

  const posBuf = gl.createBuffer();
  const uvBuf = gl.createBuffer();
  const idxBuf = gl.createBuffer();
  const tex = gl.createTexture();
  if (!posBuf || !uvBuf || !idxBuf || !tex) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

  gl.useProgram(program);
  const aPos = gl.getAttribLocation(program, 'a_pos');
  const aUv = gl.getAttribLocation(program, 'a_uv');
  const uTex = gl.getUniformLocation(program, 'u_tex');
  gl.uniform1i(uTex, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const render = (params: Live2DParams): boolean => {
    if (gl.isContextLost()) return false;

    let ptr = 0;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const [dx, dy] = deformPoint(u, v, params);
        positions[ptr++] = dx * 2 - 1;
        positions[ptr++] = 1 - dy * 2;
      }
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    return true;
  };

  const dispose = () => {
    gl.deleteBuffer(posBuf);
    gl.deleteBuffer(uvBuf);
    gl.deleteBuffer(idxBuf);
    gl.deleteTexture(tex);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.width = 0;
    canvas.height = 0;
  };

  return { canvas, render, dispose };
}

function drawLive2DEyeOverlay(
  ctx: CanvasRenderingContext2D,
  eye: EyeMetric,
  w: number,
  h: number,
  params: Live2DParams,
  lidColor: string,
  lashColor: string
) {
  const [cxN, cyN] = deformPoint(eye.cx, eye.cy, params);
  const [rxN, rxYN] = deformPoint(eye.cx + eye.rx, eye.cy, params);
  const [topXN, topN] = deformPoint(eye.cx, eye.cy - eye.ry, params);

  const cx = cxN * w;
  const cy = cyN * h;
  const rx = Math.max(4, Math.hypot((rxN - cxN) * w, (rxYN - cyN) * h));
  const ry = Math.max(4, Math.hypot((topXN - cxN) * w, (topN - cyN) * h));

  // Subtle sparkling star-glint pulse inside amazed eyes (in both Day butterfly wonder & Night firefly wonder)
  if (params.wonderGlow > 0.05 && params.blink < 0.35) {
    ctx.save();
    ctx.translate(cx - rx * 0.14, cy - ry * 0.16);
    ctx.rotate(params.angleZ + params.wonderGlow * 0.35);
    const glintAlpha = params.wonderGlow * (1 - params.blink * 2.5) * 0.72;
    const glintSize = rx * (0.19 + params.wonderGlow * 0.08);
    ctx.fillStyle = `rgba(254, 249, 195, ${glintAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, glintSize * 0.28, glintSize, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, glintSize, glintSize * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (params.blink <= 0.025) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(params.angleZ);

  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 1.05, ry * 1.06, 0, 0, Math.PI * 2);
  ctx.clip();

  const b = params.blink;
  const lidBottomY = -ry * 0.96 + b * (ry * 1.62);
  const curveDip = ry * (-0.18 - b * 0.08); // happy upward smile-blink while watching butterflies & fireflies!

  ctx.fillStyle = lidColor;
  ctx.beginPath();
  ctx.moveTo(-rx * 1.2, -ry * 1.25);
  ctx.lineTo(rx * 1.2, -ry * 1.25);
  ctx.lineTo(rx * 1.2, lidBottomY);
  ctx.quadraticCurveTo(0, lidBottomY + curveDip, -rx * 1.2, lidBottomY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = lashColor;
  ctx.lineWidth = Math.max(2.0, rx * 0.13);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-rx * 0.82, lidBottomY - ry * 0.04);
  ctx.quadraticCurveTo(0, lidBottomY + curveDip * 0.95, rx * 0.82, lidBottomY - ry * 0.04);
  ctx.stroke();

  ctx.restore();
}

interface NightFireflyState {
  leadX: number; // normalized [0..1]
  leadY: number; // normalized [0..1]
  closeness: number; // 0..1
}

function drawNightFireflies(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
): NightFireflyState {
  // 5 anime 2D glowing fireflies orbiting above & around the amazed fox mascot
  const flies = [
    {
      // Lead firefly that the fox cub's Live2D gaze tracks closely
      cx: 0.78,
      cy: 0.25,
      rx: 0.12,
      ry: 0.09,
      freqX: 0.78,
      freqY: 1.18,
      phase: 0.0,
      size: 0.015,
      hue: '#FEF08A',
      glow: 'rgba(250, 204, 21, ',
      pulseFreq: 2.3,
    },
    {
      cx: 0.86,
      cy: 0.36,
      rx: 0.07,
      ry: 0.08,
      freqX: 0.95,
      freqY: 0.68,
      phase: 1.7,
      size: 0.012,
      hue: '#D9F99D',
      glow: 'rgba(163, 230, 53, ',
      pulseFreq: 2.7,
    },
    {
      cx: 0.69,
      cy: 0.15,
      rx: 0.10,
      ry: 0.06,
      freqX: 0.62,
      freqY: 1.04,
      phase: 3.1,
      size: 0.011,
      hue: '#FEF9C3',
      glow: 'rgba(253, 224, 71, ',
      pulseFreq: 1.9,
    },
    {
      cx: 0.24,
      cy: 0.33,
      rx: 0.06,
      ry: 0.09,
      freqX: 0.72,
      freqY: 0.92,
      phase: 4.4,
      size: 0.011,
      hue: '#BEF264',
      glow: 'rgba(132, 204, 22, ',
      pulseFreq: 2.5,
    },
    {
      cx: 0.88,
      cy: 0.56,
      rx: 0.05,
      ry: 0.07,
      freqX: 0.88,
      freqY: 1.25,
      phase: 2.4,
      size: 0.010,
      hue: '#FDE047',
      glow: 'rgba(250, 204, 21, ',
      pulseFreq: 3.1,
    },
  ];

  let leadX = 0.78;
  let leadY = 0.25;
  let closeness = 0.5;

  flies.forEach((f, idx) => {
    const fx = f.cx + Math.sin(t * f.freqX + f.phase) * f.rx;
    const fy = f.cy + Math.sin(t * f.freqY + f.phase * 1.3) * f.ry;
    const pulse = 0.58 + 0.42 * Math.sin(t * f.pulseFreq + f.phase);

    if (idx === 0) {
      leadX = fx;
      leadY = fy;
      closeness = Math.max(0, Math.min(1, 1 - Math.hypot(fx - 0.68, fy - 0.28) * 3.2));
    }

    const px = fx * w;
    const py = fy * h;
    const radius = f.size * w;

    // Soft glowing aura
    const aura = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.1);
    aura.addColorStop(0, `${f.glow}${(0.85 * pulse).toFixed(2)})`);
    aura.addColorStop(0.42, `${f.glow}${(0.34 * pulse).toFixed(2)})`);
    aura.addColorStop(1, `${f.glow}0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(px, py, radius * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Cute tiny anime fluttering wings
    const wingFlap = Math.sin(t * 28 + idx) * 0.45;
    ctx.save();
    ctx.translate(px, py - radius * 0.25);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(-radius * 0.45, -radius * 0.25, radius * 0.42, radius * 0.22, -0.5 + wingFlap, 0, Math.PI * 2);
    ctx.ellipse(radius * 0.45, -radius * 0.25, radius * 0.42, radius * 0.22, 0.5 - wingFlap, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Luminous glowing abdomen core
    ctx.fillStyle = f.hue;
    ctx.beginPath();
    ctx.arc(px, py, radius * (0.45 + 0.14 * pulse), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });

  return { leadX, leadY, closeness };
}

function drawDayButterflies(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const butterflies = [
    {
      // Lead butterfly fluttering right above his butterfly net so his eyes & net track it!
      cx: 0.74,
      cy: 0.14,
      rx: 0.09,
      ry: 0.065,
      freqX: 0.92,
      freqY: 1.35,
      phase: 0.0,
      size: 0.036,
      wingA: '#FB923C',
      wingB: '#FDE047',
      edge: '#9A3412',
      flapFreq: 13.5,
    },
    {
      cx: 0.87,
      cy: 0.08,
      rx: 0.06,
      ry: 0.05,
      freqX: 0.75,
      freqY: 1.12,
      phase: 1.8,
      size: 0.028,
      wingA: '#38BDF8',
      wingB: '#BAE6FD',
      edge: '#0369A1',
      flapFreq: 15.2,
    },
    {
      cx: 0.92,
      cy: 0.24,
      rx: 0.045,
      ry: 0.06,
      freqX: 1.08,
      freqY: 0.84,
      phase: 3.3,
      size: 0.026,
      wingA: '#F472B6',
      wingB: '#FBCFE8',
      edge: '#9D174D',
      flapFreq: 14.0,
    },
    {
      cx: 0.22,
      cy: 0.30,
      rx: 0.055,
      ry: 0.07,
      freqX: 0.68,
      freqY: 1.02,
      phase: 4.6,
      size: 0.025,
      wingA: '#FACC15',
      wingB: '#FEF08A',
      edge: '#A16207',
      flapFreq: 12.6,
    },
  ];

  butterflies.forEach((b, idx) => {
    const fx = b.cx + Math.sin(t * b.freqX + b.phase) * b.rx;
    const fy = b.cy + Math.sin(t * b.freqY + b.phase * 1.25) * b.ry;
    const vx = Math.cos(t * b.freqX + b.phase) * b.rx * b.freqX;
    const tilt = Math.max(-0.45, Math.min(0.45, vx * 2.1));
    const flap = 0.42 + 0.58 * Math.abs(Math.sin(t * b.flapFreq + idx));

    const px = fx * w;
    const py = fy * h;
    const r = b.size * w;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(tilt);

    // Cute Disney-style 2D cartoon rounded upper & lower wings with playful spots
    ctx.lineWidth = Math.max(1.5, r * 0.095);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = b.edge;

    const drawUpperWing = (dir: number) => {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.06);
      ctx.bezierCurveTo(
        dir * r * 0.35 * flap, -r * 0.92,
        dir * r * 1.25 * flap, -r * 0.85,
        dir * r * 1.12 * flap, -r * 0.08
      );
      ctx.quadraticCurveTo(dir * r * 0.58 * flap, r * 0.14, 0, r * 0.06);
      ctx.closePath();
      ctx.fillStyle = b.wingA;
      ctx.fill();
      ctx.stroke();

      // Luminous Disney-style wing spot
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      ctx.arc(dir * r * 0.68 * flap, -r * 0.42, r * 0.16 * Math.max(0.55, flap), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const drawLowerWing = (dir: number) => {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.05);
      ctx.bezierCurveTo(
        dir * r * 0.72 * flap, r * 0.06,
        dir * r * 0.92 * flap, r * 0.62,
        dir * r * 0.48 * flap, r * 0.74
      );
      ctx.quadraticCurveTo(dir * r * 0.14 * flap, r * 0.64, 0, r * 0.16);
      ctx.closePath();
      ctx.fillStyle = b.wingB;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(dir * r * 0.44 * flap, r * 0.44, r * 0.1 * Math.max(0.55, flap), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    drawUpperWing(-1);
    drawUpperWing(1);
    drawLowerWing(-1);
    drawLowerWing(1);

    // Cute rounded cartoon body, head, antennae & tiny bright eyes
    ctx.fillStyle = b.edge;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.1, r * 0.14, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -r * 0.34, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-r * 0.07, -r * 0.36, r * 0.05, 0, Math.PI * 2);
    ctx.arc(r * 0.07, -r * 0.36, r * 0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.06, -r * 0.48);
    ctx.quadraticCurveTo(-r * 0.24, -r * 0.84, -r * 0.38, -r * 0.76);
    ctx.moveTo(r * 0.06, -r * 0.48);
    ctx.quadraticCurveTo(r * 0.24, -r * 0.84, r * 0.38, -r * 0.76);
    ctx.stroke();

    ctx.restore();
  });
}

interface MascotLogoProps {
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: MascotVariant;
}

export const MascotLogo: React.FC<MascotLogoProps> = ({
  className = 'w-32 h-32 sm:w-44 sm:h-44',
  onClick,
  variant = 'day',
}) => {
  const [assets, setAssets] = useState<MascotRigAssets | null>(
    () => cachedAssetsByVariant[variant] || null
  );
  const [failed, setFailed] = useState(false);
  const [morphKey, setMorphKey] = useState(0);
  const prevVariantRef = useRef<MascotVariant>(variant);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prevVariantRef.current !== variant) {
      prevVariantRef.current = variant;
      setMorphKey(k => k + 1);
    }

    const cached = cachedAssetsByVariant[variant];
    if (cached) {
      setAssets(cached);
      setFailed(false);
      return;
    }

    setFailed(false);
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const built = buildMascotRigAssets(img, variant);
        cachedAssetsByVariant[variant] = built;
        setAssets(built);
      } catch {
        setFailed(true);
      }
    };
    img.onerror = () => {
      if (!cancelled) setFailed(true);
    };
    img.src = getActiveGameMascotAsset(variant);

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
      img.src = '';
    };
  }, [variant]);

  // 60fps Live2D-style Parametric Mesh Idle & Wonder Animator
  useEffect(() => {
    if (!assets || !canvasRef.current) return;
    const displayCanvas = canvasRef.current;
    const ctx2d = displayCanvas.getContext('2d');
    if (!ctx2d) return;

    const w = assets.canvas.width;
    const h = assets.canvas.height;
    displayCanvas.width = w;
    displayCanvas.height = h;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const glRenderer = prefersReducedMotion ? null : createWebGLMeshRenderer(assets.canvas);

    let rafId = 0;
    const startTime = performance.now();
    let nextBlinkAt = 2.2;
    let blinkIsDouble = false;
    let nextEarFlickAt = 3.4;

    const renderFrame = (now: number) => {
      const t = (now - startTime) / 1000;

      // Natural Live2D blink envelope (single + occasional cute double-blink)
      let blink = 0;
      if (!prefersReducedMotion) {
        if (t >= nextBlinkAt) {
          const elapsed = t - nextBlinkAt;
          const singleDur = 0.24;
          const totalDur = blinkIsDouble ? 0.54 : singleDur;

          if (elapsed <= singleDur) {
            blink = Math.sin((elapsed / singleDur) * Math.PI);
            blink = Math.min(1, blink * 1.28);
          } else if (blinkIsDouble && elapsed >= 0.3 && elapsed <= 0.54) {
            blink = Math.sin(((elapsed - 0.3) / 0.24) * Math.PI);
            blink = Math.min(1, blink * 1.22);
          } else if (elapsed > totalDur) {
            nextBlinkAt = t + (assets.variant === 'night' ? 3.2 : 2.8) + Math.random() * 2.4;
            blinkIsDouble = Math.random() < 0.28;
          }
        }
      }

      // Periodic independent ear flick physics
      let earFlickL = 0;
      let earFlickR = 0;
      if (!prefersReducedMotion) {
        if (t >= nextEarFlickAt) {
          const dt = t - nextEarFlickAt;
          if (dt <= 0.45) {
            const env = Math.sin((dt / 0.45) * Math.PI) * Math.sin(dt * 28);
            if (Math.floor(nextEarFlickAt) % 2 === 0) {
              earFlickL = env * 0.12;
            } else {
              earFlickR = env * 0.12;
            }
          } else {
            nextEarFlickAt = t + 3.8 + Math.random() * 3.0;
          }
        }
      }

      const idleBreath = prefersReducedMotion ? 0 : Math.sin(t * 1.92);
      const idleWaveA = prefersReducedMotion ? 0 : Math.sin(t * 1.15);
      const idleWaveB = prefersReducedMotion ? 0 : Math.sin(t * 0.72 + 0.8);

      let angleX = idleWaveB * 0.55;
      let angleY = idleBreath * 0.38 + Math.sin(t * 1.45) * 0.25;
      let angleZ = idleWaveA * 0.042 + idleWaveB * 0.02;
      let pawWave = 0;
      let charmSwing = 0;
      let wonderGlow = 0;

      if (!prefersReducedMotion) {
        if (assets.variant === 'night') {
          // Track glowing fireflies in wonder!
          const leadFx = 0.78 + Math.sin(t * 0.78) * 0.12;
          const leadFy = 0.25 + Math.sin(t * 1.18) * 0.09;
          const gazeOffsetX = (leadFx - 0.76) * 4.2;
          const gazeOffsetY = (leadFy - 0.27) * 5.0;

          angleX = gazeOffsetX + Math.sin(t * 0.85) * 0.25;
          angleY = gazeOffsetY - 0.22 + idleBreath * 0.28;
          angleZ = Math.sin(t * 0.78 - 0.35) * 0.058 + Math.sin(t * 1.56) * 0.015;
          pawWave = Math.sin(t * 1.9 - 0.4) * 0.075 + Math.sin(t * 0.78) * 0.04;
          charmSwing = Math.sin(t * 2.1 - 0.7) * 0.06;
          wonderGlow = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.3));
        } else {
          // Track fluttering daytime butterflies while playfully swinging his butterfly net!
          const leadBx = 0.74 + Math.sin(t * 0.92) * 0.09;
          const leadBy = 0.14 + Math.sin(t * 1.35) * 0.065;
          const gazeOffsetX = (leadBx - 0.73) * 4.6;
          const gazeOffsetY = (leadBy - 0.16) * 5.2;

          angleX = gazeOffsetX + Math.sin(t * 0.9) * 0.22;
          angleY = gazeOffsetY - 0.18 + idleBreath * 0.26;
          angleZ = Math.sin(t * 0.92 - 0.32) * 0.055 + Math.sin(t * 1.84) * 0.014;
          // Playful gentle net lift / swing toward the flying butterflies
          pawWave = Math.sin(t * 1.7 - 0.35) * 0.062 + Math.sin(t * 0.92) * 0.036;
          charmSwing = Math.sin(t * 2.05 - 0.6) * 0.058;
          wonderGlow = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.6));
        }
      }

      // Secondary spring lag on ears and tail (authentic Live2D physics feel)
      const earBaseL = prefersReducedMotion
        ? 0
        : Math.sin(t * 1.15 - 0.55) * 0.054 + Math.sin(t * 2.4) * 0.016;
      const earBaseR = prefersReducedMotion
        ? 0
        : Math.sin(t * 1.15 - 0.45) * 0.054 - Math.sin(t * 2.25) * 0.016;

      const tailWag = prefersReducedMotion
        ? 0
        : Math.sin(t * 2.65) * 0.095 + Math.sin(t * 5.3) * 0.018;

      const params: Live2DParams = {
        variant: assets.variant,
        breath: idleBreath,
        angleX,
        angleY,
        angleZ,
        earL: earBaseL + earFlickL,
        earR: earBaseR + earFlickR,
        tailWag,
        tuftBounce: prefersReducedMotion ? 0 : Math.sin(t * 1.92 - 0.5) * 0.0045,
        bodySway: prefersReducedMotion ? 0 : idleWaveB * 0.015,
        pawWave,
        charmSwing,
        blink,
        wonderGlow,
      };

      ctx2d.clearRect(0, 0, w, h);

      if (glRenderer && glRenderer.render(params)) {
        ctx2d.drawImage(glRenderer.canvas, 0, 0, w, h);
      } else {
        // Fallback smooth 2D Canvas idle breathing/sway if WebGL is unavailable
        ctx2d.save();
        ctx2d.translate(w * 0.52, h * 0.87);
        ctx2d.rotate(params.bodySway + params.angleZ * 0.35);
        ctx2d.scale(1 + params.breath * 0.008, 1 - params.breath * 0.008);
        ctx2d.translate(-w * 0.52, -h * 0.87);
        ctx2d.drawImage(assets.canvas, 0, 0, w, h);
        ctx2d.restore();
      }

      // Draw crisp Live2D vector blinking eyelids & amazed eye star glints
      drawLive2DEyeOverlay(
        ctx2d,
        assets.leftEye,
        w,
        h,
        params,
        assets.leftLidColor,
        assets.lashColor
      );
      drawLive2DEyeOverlay(
        ctx2d,
        assets.rightEye,
        w,
        h,
        params,
        assets.rightLidColor,
        assets.lashColor
      );

      // Draw glowing fireflies in Night Wonder mode or fluttering butterflies in Day Catcher mode
      if (!prefersReducedMotion) {
        if (assets.variant === 'night') {
          drawNightFireflies(ctx2d, w, h, t);
        } else {
          drawDayButterflies(ctx2d, w, h, t);
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      glRenderer?.dispose();
      displayCanvas.width = 0;
      displayCanvas.height = 0;
    };
  }, [assets]);

  const morphEffects =
    morphKey > 0 ? (
      <div key={`morph-${morphKey}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
        <div
          className="absolute inset-2 rounded-full animate-mascot-aura"
          style={{
            background:
              variant === 'night'
                ? 'radial-gradient(circle, rgba(56, 189, 248, 0.35) 0%, rgba(167, 139, 250, 0.22) 55%, rgba(167, 139, 250, 0) 75%)'
                : 'radial-gradient(circle, rgba(254, 240, 138, 0.45) 0%, rgba(251, 191, 36, 0.25) 55%, rgba(251, 191, 36, 0) 75%)',
          }}
        />
        <div
          className="absolute inset-4 rounded-full border-2 animate-mascot-ring"
          style={{
            borderColor: variant === 'night' ? 'rgba(125, 211, 252, 0.6)' : 'rgba(251, 191, 36, 0.65)',
          }}
        />
      </div>
    ) : null;

  const inner = !failed ? (
    <div
      key={`mascot-wrap-${morphKey}`}
      className={`relative w-full h-full flex items-center justify-center ${
        morphKey > 0 ? 'animate-mascot-theme-morph' : ''
      }`}
    >
      {morphEffects}
      <canvas
        ref={canvasRef}
        aria-label={
          variant === 'night'
            ? 'Word Fun Mascot admiring glowing fireflies at night'
            : 'Word Fun Mascot holding a butterfly net and smiling at flying butterflies'
        }
        className={`pointer-events-none relative z-10 w-full h-full object-contain select-none transition-opacity duration-300 ${
          variant === 'night'
            ? 'drop-shadow-[0_12px_20px_rgba(250,204,21,0.22)]'
            : 'drop-shadow-[0_12px_18px_rgba(14,165,233,0.22)]'
        } ${assets ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  ) : (
    <div className="pointer-events-none relative z-10 w-full h-full flex items-center justify-center">
      <Sparkles className="w-16 h-16 text-amber-500" />
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={
          variant === 'night'
            ? 'Word Fun Mascot admiring glowing fireflies at night'
            : 'Word Fun Mascot holding a butterfly net and smiling at flying butterflies'
        }
        className={`relative z-20 flex items-center justify-center bg-transparent border-0 p-0 select-none focus:outline-none ${className}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`relative flex items-center justify-center bg-transparent select-none ${className}`}>
      {inner}
    </div>
  );
};
