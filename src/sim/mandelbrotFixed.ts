import { VGA_PALETTE, type RgbColor } from './vgaPalette';

export const SCREEN_WIDTH = 320;
export const SCREEN_HEIGHT = 200;
export const VGA_SEGMENT = 0xa000;
export const SCALE_FACTOR = 256;
export const SCALE_SHIFT = 8;
export const DEFAULT_MAX_ITER = 48;
export const ESCAPE_LIMIT = 1024; // 4.0 * 256

export const DEFAULT_BOUNDS = {
  reMin: -512, // -2.0 * 256
  reMax: 256, // +1.0 * 256
  imMin: -307, // -1.2 * 256
  imMax: 307, // +1.2 * 256
};

export const PALETTE_OFFSET = 32;
export const PALETTE_SPAN = 24;

export type ArithmeticMode = 'fixed-q8-8' | 'float64';

export interface SimulationConfig {
  maxIter: number;
  reMin: number;
  reMax: number;
  imMin: number;
  imMax: number;
  paletteOffset: number;
  paletteSpan: number;
  arithmeticMode: ArithmeticMode;
}

export const DEFAULT_SIM_CONFIG: SimulationConfig = {
  maxIter: DEFAULT_MAX_ITER,
  reMin: DEFAULT_BOUNDS.reMin,
  reMax: DEFAULT_BOUNDS.reMax,
  imMin: DEFAULT_BOUNDS.imMin,
  imMax: DEFAULT_BOUNDS.imMax,
  paletteOffset: PALETTE_OFFSET,
  paletteSpan: PALETTE_SPAN,
  arithmeticMode: 'fixed-q8-8',
};

export interface IterationTraceStep {
  iter: number;
  zr: number;
  zi: number;
  zrSq: number;
  ziSq: number;
  magSq: number;
  escaped: boolean;
}

export interface PixelInspection {
  x: number;
  y: number;
  diOffset: number;
  crFixed: number;
  ciFixed: number;
  crFloat: number;
  ciFloat: number;
  iterations: number;
  colorIndex: number;
  rgb: RgbColor;
  insideSet: boolean;
  trace: IterationTraceStep[];
}

/** Wrap signed 16-bit integer (-32768..32767) matching x86 16-bit registers */
export function toInt16(n: number): number {
  const v = n & 0xffff;
  return v >= 0x8000 ? v - 0x10000 : v;
}

/**
 * Emulates `IMUL` + `FIX_SAR8` (arithmetic shift right of 32-bit DX:AX by 8 into 16-bit AX).
 */
export function fixMul8(a: number, b: number): number {
  const sa = toInt16(a);
  const sb = toInt16(b);
  const prod32 = sa * sb; // Exact 32-bit signed product in JS (fits in 53-bit safe int)
  // Arithmetic right shift by 8 (floor / truncation toward negative infinity via >> 8)
  return toInt16(prod32 >> SCALE_SHIFT);
}

/**
 * Emulates `video.asm -> DrawPixel` linear offset calculation:
 * DI = (Y << 8) + (Y << 6) + X = Y * 320 + X
 */
export function drawPixelOffset(x: number, y: number): number {
  return (y << 8) + (y << 6) + x;
}

/**
 * Emulates `math.asm -> MapCoordinates`:
 * Cr = reMin + trunc((X * reSpan) / 320)
 * Ci = imMin + trunc((Y * imSpan) / 200)
 */
export function mapCoordinatesFixed(
  x: number,
  y: number,
  bounds: Pick<SimulationConfig, 'reMin' | 'reMax' | 'imMin' | 'imMax'> = DEFAULT_BOUNDS
): { cr: number; ci: number } {
  const reSpan = bounds.reMax - bounds.reMin;
  const imSpan = bounds.imMax - bounds.imMin;
  const cr = toInt16(bounds.reMin + Math.trunc((x * reSpan) / SCREEN_WIDTH));
  const ci = toInt16(bounds.imMin + Math.trunc((y * imSpan) / SCREEN_HEIGHT));
  return { cr, ci };
}

export function mapCoordinatesFloat(
  x: number,
  y: number,
  bounds: Pick<SimulationConfig, 'reMin' | 'reMax' | 'imMin' | 'imMax'> = DEFAULT_BOUNDS
): { cr: number; ci: number } {
  const reMin = bounds.reMin / SCALE_FACTOR;
  const reMax = bounds.reMax / SCALE_FACTOR;
  const imMin = bounds.imMin / SCALE_FACTOR;
  const imMax = bounds.imMax / SCALE_FACTOR;
  return {
    cr: reMin + (x * (reMax - reMin)) / SCREEN_WIDTH,
    ci: imMin + (y * (imMax - imMin)) / SCREEN_HEIGHT,
  };
}

/**
 * Emulates `math.asm -> ComputeMandelbrot` in signed 16-bit Q8.8 fixed-point.
 */
export function computeMandelbrotFixed(
  cr: number,
  ci: number,
  maxIter: number = DEFAULT_MAX_ITER,
  collectTrace = false
): { iterations: number; trace: IterationTraceStep[] } {
  let zr = 0;
  let zi = 0;
  let iter = 0;
  const trace: IterationTraceStep[] = [];

  while (iter < maxIter) {
    const zrSq = fixMul8(zr, zr);
    const ziSq = fixMul8(zi, zi);
    const magSq = toInt16(zrSq + ziSq);
    const escaped = magSq > ESCAPE_LIMIT;

    if (collectTrace) {
      trace.push({
        iter,
        zr,
        zi,
        zrSq,
        ziSq,
        magSq,
        escaped,
      });
    }

    if (escaped) {
      break;
    }

    // 2 * Zr * Zi in Q16.16 -> >> 8 -> Q8.8
    const prod2 = toInt16((toInt16(zr) * toInt16(zi) * 2) >> SCALE_SHIFT);
    const ziNew = toInt16(prod2 + ci);
    const zrNew = toInt16(zrSq - ziSq + cr);

    zr = zrNew;
    zi = ziNew;
    iter++;
  }

  return { iterations: iter, trace };
}

export function computeMandelbrotFloat(
  cr: number,
  ci: number,
  maxIter: number = DEFAULT_MAX_ITER,
  collectTrace = false
): { iterations: number; trace: IterationTraceStep[] } {
  let zr = 0;
  let zi = 0;
  let iter = 0;
  const trace: IterationTraceStep[] = [];

  while (iter < maxIter) {
    const zrSq = zr * zr;
    const ziSq = zi * zi;
    const magSq = zrSq + ziSq;
    const escaped = magSq > 4.0;

    if (collectTrace) {
      trace.push({
        iter,
        zr,
        zi,
        zrSq,
        ziSq,
        magSq,
        escaped,
      });
    }

    if (escaped) {
      break;
    }

    const ziNew = 2 * zr * zi + ci;
    const zrNew = zrSq - ziSq + cr;
    zr = zrNew;
    zi = ziNew;
    iter++;
  }

  return { iterations: iter, trace };
}

/**
 * Emulates `palette.asm -> GetColor`:
 * Returns 0 (black) if iter >= maxIter, else paletteOffset + (iter % paletteSpan).
 */
export function getVgaColorIndex(
  iter: number,
  maxIter: number = DEFAULT_MAX_ITER,
  paletteOffset: number = PALETTE_OFFSET,
  paletteSpan: number = PALETTE_SPAN
): number {
  if (iter >= maxIter) {
    return 0;
  }
  return (paletteOffset + (iter % paletteSpan)) & 0xff;
}

/**
 * Renders the full 320x200 VGA Mode 13h framebuffer (64,000 palette indices)
 * and computes summary statistics.
 */
export function renderMandelbrotFrame(config: SimulationConfig = DEFAULT_SIM_CONFIG): {
  indices: Uint8Array;
  iterations: Uint16Array;
  insideCount: number;
  escapedCount: number;
  avgIterations: number;
} {
  const indices = new Uint8Array(SCREEN_WIDTH * SCREEN_HEIGHT);
  const iterations = new Uint16Array(SCREEN_WIDTH * SCREEN_HEIGHT);

  let insideCount = 0;
  let escapedCount = 0;
  let totalIter = 0;

  for (let y = 0; y < SCREEN_HEIGHT; y++) {
    for (let x = 0; x < SCREEN_WIDTH; x++) {
      const di = drawPixelOffset(x, y);
      let iter: number;

      if (config.arithmeticMode === 'fixed-q8-8') {
        const { cr, ci } = mapCoordinatesFixed(x, y, config);
        iter = computeMandelbrotFixed(cr, ci, config.maxIter, false).iterations;
      } else {
        const { cr, ci } = mapCoordinatesFloat(x, y, config);
        iter = computeMandelbrotFloat(cr, ci, config.maxIter, false).iterations;
      }

      iterations[di] = iter;
      totalIter += iter;

      if (iter >= config.maxIter) {
        insideCount++;
      } else {
        escapedCount++;
      }

      indices[di] = getVgaColorIndex(
        iter,
        config.maxIter,
        config.paletteOffset,
        config.paletteSpan
      );
    }
  }

  return {
    indices,
    iterations,
    insideCount,
    escapedCount,
    avgIterations: totalIter / (SCREEN_WIDTH * SCREEN_HEIGHT),
  };
}

export function inspectPixel(
  x: number,
  y: number,
  config: SimulationConfig = DEFAULT_SIM_CONFIG
): PixelInspection {
  const cx = Math.max(0, Math.min(SCREEN_WIDTH - 1, Math.trunc(x)));
  const cy = Math.max(0, Math.min(SCREEN_HEIGHT - 1, Math.trunc(y)));
  const diOffset = drawPixelOffset(cx, cy);

  const { cr: crFixed, ci: ciFixed } = mapCoordinatesFixed(cx, cy, config);
  const { cr: crFloat, ci: ciFloat } = mapCoordinatesFloat(cx, cy, config);

  const result =
    config.arithmeticMode === 'fixed-q8-8'
      ? computeMandelbrotFixed(crFixed, ciFixed, config.maxIter, true)
      : computeMandelbrotFloat(crFloat, ciFloat, config.maxIter, true);

  const colorIndex = getVgaColorIndex(
    result.iterations,
    config.maxIter,
    config.paletteOffset,
    config.paletteSpan
  );

  return {
    x: cx,
    y: cy,
    diOffset,
    crFixed,
    ciFixed,
    crFloat,
    ciFloat,
    iterations: result.iterations,
    colorIndex,
    rgb: VGA_PALETTE[colorIndex] ?? { r: 0, g: 0, b: 0 },
    insideSet: result.iterations >= config.maxIter,
    trace: result.trace,
  };
}

export function formatHex16(value: number): string {
  const u16 = value & 0xffff;
  return `${u16.toString(16).toUpperCase().padStart(4, '0')}h`;
}

export function formatHex8(value: number): string {
  const u8 = value & 0xff;
  return `${u8.toString(16).toUpperCase().padStart(2, '0')}h`;
}
