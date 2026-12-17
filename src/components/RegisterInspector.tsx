import React from 'react';
import {
  ESCAPE_LIMIT,
  SCALE_FACTOR,
  formatHex16,
  formatHex8,
  type ArithmeticMode,
  type PixelInspection,
} from '../sim/mandelbrotFixed';
import { VGA_PALETTE, rgbToHex } from '../sim/vgaPalette';

interface RegisterInspectorProps {
  inspection: PixelInspection;
  arithmeticMode: ArithmeticMode;
  maxIter: number;
  paletteOffset: number;
  paletteSpan: number;
}

export const RegisterInspector: React.FC<RegisterInspectorProps> = ({
  inspection,
  arithmeticMode,
  maxIter,
  paletteOffset,
  paletteSpan,
}) => {
  const colorHex = rgbToHex(inspection.rgb);
  const isFixed = arithmeticMode === 'fixed-q8-8';

  const paletteSamples = Array.from({ length: paletteSpan }, (_, i) => {
    const idx = paletteOffset + i;
    return { idx, rgb: VGA_PALETTE[idx] ?? { r: 0, g: 0, b: 0 } };
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Selected Coordinate & Video Memory Card */}
      <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Pixel &amp; Register Inspector
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live output of MapCoordinates, ComputeMandelbrot &amp; GetColor
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-sky-400">
            ({inspection.x}, {inspection.y})
          </span>
        </div>

        {/* Register Readout Grid */}
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
          <div>
            <dt className="text-slate-400">ES:[DI] Video Offset</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
              0A000h:{formatHex16(inspection.diOffset)} ({inspection.diOffset})
            </dd>
          </div>

          <div>
            <dt className="text-slate-400">Escape Result (AL)</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
              {inspection.iterations} / {maxIter}{' '}
              <span className={inspection.insideSet ? 'text-slate-400' : 'text-sky-400'}>
                ({inspection.insideSet ? 'Bounded' : 'Escaped'})
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-slate-400">Real Cr (AX)</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
              {isFixed
                ? `${formatHex16(inspection.crFixed)} (${inspection.crFixed} = ${(
                    inspection.crFixed / SCALE_FACTOR
                  ).toFixed(4)})`
                : inspection.crFloat.toFixed(6)}
            </dd>
          </div>

          <div>
            <dt className="text-slate-400">Imaginary Ci (BX)</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-100">
              {isFixed
                ? `${formatHex16(inspection.ciFixed)} (${inspection.ciFixed} = ${(
                    inspection.ciFixed / SCALE_FACTOR
                  ).toFixed(4)})`
                : inspection.ciFloat.toFixed(6)}
            </dd>
          </div>
        </dl>

        {/* Color Swatch & VGA Palette Strip */}
        <div className="mt-4 pt-3 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-400">GetColor Output (AL)</span>
            <div className="flex items-center gap-2 font-mono tabular-nums text-slate-100">
              <span
                className="inline-block h-3.5 w-3.5 rounded-sm border border-slate-600"
                style={{ backgroundColor: colorHex }}
                aria-hidden="true"
              />
              <span>
                Index {inspection.colorIndex} ({formatHex8(inspection.colorIndex)}) · {colorHex}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 pt-1" aria-label="Active VGA palette band">
            <div
              title="Index 0 (Inside Set - Black)"
              className={`h-4 w-5 rounded-l-sm border ${
                inspection.colorIndex === 0
                  ? 'border-white ring-1 ring-white'
                  : 'border-slate-700'
              }`}
              style={{ backgroundColor: '#000000' }}
            />
            {paletteSamples.map((swatch) => {
              const active = inspection.colorIndex === swatch.idx;
              return (
                <div
                  key={swatch.idx}
                  title={`VGA Index ${swatch.idx} (${rgbToHex(swatch.rgb)})`}
                  className={`h-4 flex-1 ${
                    active ? 'ring-2 ring-white z-10 rounded-[1px]' : ''
                  }`}
                  style={{ backgroundColor: rgbToHex(swatch.rgb) }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* ComputeMandelbrot Inner Loop Trace */}
      <div className="rounded-lg border border-slate-800 bg-[#111827] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">
            ComputeMandelbrot Trace
          </h3>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            Limit: {isFixed ? `${ESCAPE_LIMIT} (4.0 Q8.8)` : '4.0'}
          </span>
        </div>

        <div className="max-h-[250px] overflow-y-auto">
          <table className="w-full text-left font-mono text-xs tabular-nums">
            <thead className="sticky top-0 bg-[#0E1420] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pl-4 pr-2 font-medium">n</th>
                <th className="py-2 px-2 font-medium text-right">Zr</th>
                <th className="py-2 px-2 font-medium text-right">Zi</th>
                <th className="py-2 px-2 font-medium text-right">Zr²+Zi²</th>
                <th className="py-2 pl-2 pr-4 font-medium text-right">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {inspection.trace.map((step) => (
                <tr
                  key={step.iter}
                  className={step.escaped ? 'bg-amber-500/10 text-amber-200' : 'text-slate-300'}
                >
                  <td className="py-1.5 pl-4 pr-2 text-slate-400">{step.iter}</td>
                  <td className="py-1.5 px-2 text-right">
                    {isFixed ? step.zr : step.zr.toFixed(3)}
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    {isFixed ? step.zi : step.zi.toFixed(3)}
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    {isFixed ? step.magSq : step.magSq.toFixed(3)}
                  </td>
                  <td className="py-1.5 pl-2 pr-4 text-right">
                    {step.escaped ? 'ESCAPE' : 'LOOP'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
