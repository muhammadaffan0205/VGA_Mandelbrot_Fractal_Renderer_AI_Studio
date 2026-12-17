import { useEffect, useMemo, useState } from 'react';
import { RegisterInspector } from './components/RegisterInspector';
import { VgaViewport } from './components/VgaViewport';
import {
  DEFAULT_SIM_CONFIG,
  SCREEN_HEIGHT,
  inspectPixel,
  renderMandelbrotFrame,
  type SimulationConfig,
} from './sim/mandelbrotFixed';

export default function App() {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_SIM_CONFIG);
  const [selectedCoord, setSelectedCoord] = useState<{ x: number; y: number }>({
    x: 150,
    y: 76,
  });
  const [scanlineY, setScanlineY] = useState<number>(SCREEN_HEIGHT);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const frame = useMemo(() => renderMandelbrotFrame(config), [config]);

  const inspection = useMemo(
    () => inspectPixel(selectedCoord.x, selectedCoord.y, config),
    [selectedCoord, config]
  );

  useEffect(() => {
    if (!isScanning) return;
    let rafId = 0;
    let currentY = 0;

    const tick = () => {
      currentY += 3;
      if (currentY >= SCREEN_HEIGHT) {
        setScanlineY(SCREEN_HEIGHT);
        setIsScanning(false);
        return;
      }
      setScanlineY(currentY);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isScanning]);

  const handleReplayScanline = () => {
    setScanlineY(0);
    setIsScanning(true);
  };

  const handleResetDefaults = () => {
    setIsScanning(false);
    setScanlineY(SCREEN_HEIGHT);
    setConfig(DEFAULT_SIM_CONFIG);
    setSelectedCoord({ x: 150, y: 76 });
  };

  const handleChangeConfig = (patch: Partial<SimulationConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#simulator"
            className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            VGA Mandelbrot
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl px-6 py-8 flex-1 flex flex-col gap-12">
        {/* Simulator Section */}
        <section id="simulator">
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2">
              <span>16-bit x86 MASM</span>
              <span aria-hidden="true">·</span>
              <span>.MODEL SMALL</span>
              <span aria-hidden="true">·</span>
              <span>VGA Mode 13h (0A000h)</span>
              <span aria-hidden="true">·</span>
              <span>Signed Q8.8 Fixed-Point</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-100 text-balance max-w-3xl">
              Pure Assembly VGA Mode 13h Mandelbrot Fractal Renderer
            </h1>
            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              Interactive Q8.8 fixed-point simulation of the 16-bit x86 VGA Mode 13h
              Mandelbrot fractal renderer with live pixel and register inspection.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <VgaViewport
                config={config}
                frameIndices={frame.indices}
                selectedCoord={selectedCoord}
                onSelectCoord={(x, y) => setSelectedCoord({ x, y })}
                scanlineY={scanlineY}
                isScanning={isScanning}
                onReplayScanline={handleReplayScanline}
                onInstantRender={handleResetDefaults}
                onChangeConfig={handleChangeConfig}
                stats={{
                  insideCount: frame.insideCount,
                  escapedCount: frame.escapedCount,
                  avgIterations: frame.avgIterations,
                }}
              />
            </div>

            <div className="lg:col-span-5">
              <RegisterInspector
                inspection={inspection}
                arithmeticMode={config.arithmeticMode}
                maxIter={config.maxIter}
                paletteOffset={config.paletteOffset}
                paletteSpan={config.paletteSpan}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6 mt-8">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>VGA Mandelbrot Assembly Simulator</span>
          <span>Target: 8086+ / DOSBox VGA 320×200×256</span>
        </div>
      </footer>
    </div>
  );
}
