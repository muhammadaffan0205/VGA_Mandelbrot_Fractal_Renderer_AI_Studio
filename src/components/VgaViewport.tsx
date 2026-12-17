import React, { useEffect, useRef } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  type ArithmeticMode,
  type SimulationConfig,
} from '../sim/mandelbrotFixed';
import { VGA_PALETTE } from '../sim/vgaPalette';

interface VgaViewportProps {
  config: SimulationConfig;
  frameIndices: Uint8Array;
  selectedCoord: { x: number; y: number };
  onSelectCoord: (x: number, y: number) => void;
  scanlineY: number;
  isScanning: boolean;
  onReplayScanline: () => void;
  onInstantRender: () => void;
  onChangeConfig: (patch: Partial<SimulationConfig>) => void;
  stats: {
    insideCount: number;
    escapedCount: number;
    avgIterations: number;
  };
}

const PALETTE_BANDS = [
  { id: 'saturated', label: '32–55 Saturated', offset: 32, span: 24 },
  { id: 'pastel', label: '56–79 Pastel', offset: 56, span: 24 },
  { id: 'deep', label: '80–103 Deep', offset: 80, span: 24 },
  { id: 'gray', label: '16–31 Grayscale', offset: 16, span: 16 },
] as const;

export const VgaViewport: React.FC<VgaViewportProps> = ({
  config,
  frameIndices,
  selectedCoord,
  onSelectCoord,
  scanlineY,
  isScanning,
  onReplayScanline,
  onInstantRender,
  onChangeConfig,
  stats,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
    const data = imgData.data;
    const rowsToDraw = isScanning ? Math.min(SCREEN_HEIGHT, scanlineY) : SCREEN_HEIGHT;

    for (let y = 0; y < SCREEN_HEIGHT; y++) {
      const rowOffset = y * SCREEN_WIDTH;
      if (y < rowsToDraw) {
        for (let x = 0; x < SCREEN_WIDTH; x++) {
          const idx = rowOffset + x;
          const colorIdx = frameIndices[idx];
          const rgb = VGA_PALETTE[colorIdx] ?? { r: 0, g: 0, b: 0 };
          const p = idx * 4;
          data[p] = rgb.r;
          data[p + 1] = rgb.g;
          data[p + 2] = rgb.b;
          data[p + 3] = 255;
        }
      } else if (y === rowsToDraw && isScanning) {
        // Subtle active scanline beam
        for (let x = 0; x < SCREEN_WIDTH; x++) {
          const p = (rowOffset + x) * 4;
          data[p] = 56;
          data[p + 1] = 189;
          data[p + 2] = 248;
          data[p + 3] = 255;
        }
      } else {
        for (let x = 0; x < SCREEN_WIDTH; x++) {
          const p = (rowOffset + x) * 4;
          data[p] = 8;
          data[p + 1] = 10;
          data[p + 2] = 15;
          data[p + 3] = 255;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }, [frameIndices, scanlineY, isScanning]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * SCREEN_WIDTH);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * SCREEN_HEIGHT);
    onSelectCoord(
      Math.max(0, Math.min(SCREEN_WIDTH - 1, x)),
      Math.max(0, Math.min(SCREEN_HEIGHT - 1, y))
    );
  };

  const crosshairLeft = `${((selectedCoord.x + 0.5) / SCREEN_WIDTH) * 100}%`;
  const crosshairTop = `${((selectedCoord.y + 0.5) / SCREEN_HEIGHT) * 100}%`;

  const activeBandId =
    PALETTE_BANDS.find(
      (b) => b.offset === config.paletteOffset && b.span === config.paletteSpan
    )?.id ?? 'saturated';

  return (
    <div className="flex flex-col gap-5">
      {/* Framebuffer stage */}
      <div className="relative rounded-lg border border-slate-800 bg-[#070A10] p-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-mono tabular-nums whitespace-nowrap">
            <span>VGA Mode 13h</span>
            <span aria-hidden="true">·</span>
            <span>320×200</span>
            <span aria-hidden="true">·</span>
            <span>0A000h</span>
          </div>
          <span className="font-mono tabular-nums text-slate-400 whitespace-nowrap">
            {isScanning ? `Scanline Y = ${scanlineY} / 199` : 'Click pixel to inspect'}
          </span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden rounded border border-slate-800/80 bg-black">
          <canvas
            ref={canvasRef}
            width={SCREEN_WIDTH}
            height={SCREEN_HEIGHT}
            onClick={handleCanvasClick}
            data-testid="vga-canvas"
            aria-label="VGA Mode 13h 320 by 200 Mandelbrot framebuffer"
            className="pixelated-canvas h-full w-full cursor-crosshair block"
          />

          {/* Pixel Crosshair Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: crosshairLeft, top: crosshairTop }}
          >
            <div className="h-5 w-5 rounded-full border border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.8)]" />
            <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400" />
          </div>
        </div>
      </div>

      {/* Control Deck */}
      <div className="rounded-lg border border-slate-800 bg-[#111827] p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Arithmetic Mode Segmented Control */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-400">Arithmetic Precision</span>
            <div className="inline-flex rounded-md border border-slate-800 bg-[#0B0F17] p-1">
              {(
                [
                  { id: 'fixed-q8-8', label: 'Q8.8 Fixed-Point' },
                  { id: 'float64', label: '64-bit Float' },
                ] as { id: ArithmeticMode; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeConfig({ arithmeticMode: mode.id })}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    config.arithmeticMode === mode.id
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scanline Replay Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReplayScanline}
              className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-sky-400" />
              <span>Replay Scanline</span>
            </button>
            <button
              type="button"
              onClick={onInstantRender}
              title="Reset to default MASM config (48 iter, Q8.8, band 32..55)"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
          {/* Max Iterations Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="max-iter-slider" className="font-medium text-slate-300">
                MAX_ITER Limit
              </label>
              <span className="font-mono tabular-nums text-sky-400">
                {config.maxIter} iterations
              </span>
            </div>
            <input
              id="max-iter-slider"
              type="range"
              min={16}
              max={96}
              step={4}
              value={config.maxIter}
              onChange={(e) => onChangeConfig({ maxIter: Number(e.target.value) })}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Palette Band Selector */}
          <div className="flex flex-col gap-2">
            <label htmlFor="palette-band-select" className="text-xs font-medium text-slate-300">
              VGA Palette Band (GetColor)
            </label>
            <select
              id="palette-band-select"
              value={activeBandId}
              onChange={(e) => {
                const band = PALETTE_BANDS.find((b) => b.id === e.target.value);
                if (band) {
                  onChangeConfig({ paletteOffset: band.offset, paletteSpan: band.span });
                }
              }}
              className="rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            >
              {PALETTE_BANDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-800 bg-[#111827] px-3.5 py-3">
          <div className="text-xs text-slate-400">Video RAM Bytes</div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            64,000
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#111827] px-3.5 py-3">
          <div className="text-xs text-slate-400">Inside Set (00h)</div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {stats.insideCount.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#111827] px-3.5 py-3">
          <div className="text-xs text-slate-400">Escaped Pixels</div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {stats.escapedCount.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#111827] px-3.5 py-3">
          <div className="text-xs text-slate-400">Mean Iterations</div>
          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-100">
            {stats.avgIterations.toFixed(1)}
          </div>
        </div>
      </div>
    </div>
  );
};
