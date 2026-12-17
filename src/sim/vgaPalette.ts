export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const CGA_16: RgbColor[] = [
  { r: 0, g: 0, b: 0 },
  { r: 0, g: 0, b: 170 },
  { r: 0, g: 170, b: 0 },
  { r: 0, g: 170, b: 170 },
  { r: 170, g: 0, b: 0 },
  { r: 170, g: 0, b: 170 },
  { r: 170, g: 85, b: 0 },
  { r: 170, g: 170, b: 170 },
  { r: 85, g: 85, b: 85 },
  { r: 85, g: 85, b: 255 },
  { r: 85, g: 255, b: 85 },
  { r: 85, g: 255, b: 255 },
  { r: 255, g: 85, b: 85 },
  { r: 255, g: 85, b: 255 },
  { r: 255, g: 255, b: 85 },
  { r: 255, g: 255, b: 255 },
];

const GRAY_16_DAC = [0, 5, 8, 11, 14, 17, 20, 24, 28, 32, 36, 40, 45, 50, 56, 63];

function dac6To8(val: number): number {
  return Math.round((val * 255) / 63);
}

/**
 * Generates the standard IBM VGA BIOS Mode 13h 256-color DAC palette.
 * Indices 32..55 form the primary bright 24-hue rainbow cycle used by palette.asm.
 */
export function buildVgaMode13hPalette(): RgbColor[] {
  const palette: RgbColor[] = new Array(256);

  // 0..15: Standard CGA/EGA palette
  for (let i = 0; i < 16; i++) {
    palette[i] = CGA_16[i];
  }

  // 16..31: 16-step grayscale ramp
  for (let i = 0; i < 16; i++) {
    const v = dac6To8(GRAY_16_DAC[i]);
    palette[16 + i] = { r: v, g: v, b: v };
  }

  // 32..247: 3 brightness groups (bright, medium, dark) x 3 saturation rings x 24 hues
  // Standard VGA BIOS RGB ramp values (6-bit DAC 0..63)
  const brightnessMax = [63, 36, 20];
  const saturationMins = [
    [0, 31, 45], // bright: saturated, pastel, pale
    [0, 18, 26], // medium
    [0, 10, 14], // dark
  ];

  let idx = 32;
  for (let bGroup = 0; bGroup < 3; bGroup++) {
    const hi = brightnessMax[bGroup];
    for (let sRing = 0; sRing < 3; sRing++) {
      const lo = saturationMins[bGroup][sRing];
      const span = hi - lo;

      for (let h = 0; h < 24; h++) {
        // Starts at Blue (0,0,hi) -> Magenta -> Red -> Yellow -> Green -> Cyan -> Blue
        const sextant = Math.floor(h / 4);
        const frac = (h % 4) / 4;
        let r6 = lo;
        let g6 = lo;
        let b6 = lo;

        switch (sextant) {
          case 0: // Blue -> Magenta (R rises)
            r6 = lo + Math.round(span * frac);
            b6 = hi;
            break;
          case 1: // Magenta -> Red (B falls)
            r6 = hi;
            b6 = hi - Math.round(span * frac);
            break;
          case 2: // Red -> Yellow (G rises)
            r6 = hi;
            g6 = lo + Math.round(span * frac);
            break;
          case 3: // Yellow -> Green (R falls)
            r6 = hi - Math.round(span * frac);
            g6 = hi;
            break;
          case 4: // Green -> Cyan (B rises)
            g6 = hi;
            b6 = lo + Math.round(span * frac);
            break;
          case 5: // Cyan -> Blue (G falls)
            g6 = hi - Math.round(span * frac);
            b6 = hi;
            break;
        }

        palette[idx++] = {
          r: dac6To8(r6),
          g: dac6To8(g6),
          b: dac6To8(b6),
        };
      }
    }
  }

  // 248..255: Black
  for (let i = 248; i < 256; i++) {
    palette[i] = { r: 0, g: 0, b: 0 };
  }

  return palette;
}

export const VGA_PALETTE = buildVgaMode13hPalette();

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
