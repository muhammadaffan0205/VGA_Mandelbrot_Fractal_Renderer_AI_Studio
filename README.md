<!-- ============================================================ -->
<!--                     ANIMATED HERO BANNER                     -->
<!-- ============================================================ -->
<div align="center">
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:0a2540,100:00ff88&height=220&section=header&text=ASM%20FRACTAL%20STUDIO&fontSize=52&fontColor=ffffff&fontAlignY=38&desc=4-Member%20x86%20Assembly%20%E2%80%A2%20Q8.8%20Fixed-Point%20Engine%20%E2%80%A2%20Live%20Visualizer&descSize=18&descAlignY=60&animation=fadeIn" alt="ASM Fractal Studio Banner"/>
<br/>
<a href="https://github.com/muhammadaffan0205/VGA_Mandelbrot_Fractal_Renderer_AI_Studio">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&duration=2800&pause=900&color=00FF88&center=true&vCenter=true&width=720&lines=Zero+FPU.+Pure+Integer+Q8.8+Fixed-Point+Math+(256+%3D+1.0);Mandelbrot+1x+%7C+Julia+2x+%7C+Burning+Ship+2x+%7C+Tricorn+2x;Live+Iteration+Tracer+%7C+Visual+Math+Pipeline+%7C+Spectrum+Bar;COAL+Semester+Project+%E2%80%A2+COMSATS+University+Islamabad" alt="Typing SVG"/>
</a>
<br/><br/>
<!-- TECH & STATUS BADGES -->
<p>
  <img src="https://img.shields.io/badge/Language-x86%20Assembly-00ff88?style=for-the-badge&logo=assemblyscript&logoColor=0d1117" alt="Assembly"/>
  <img src="https://img.shields.io/badge/Assembler-MASM%20%2F%20Irvine32-00b4d8?style=for-the-badge" alt="MASM"/>
  <img src="https://img.shields.io/badge/Arithmetic-Q8.8%20Fixed--Point-ff006e?style=for-the-badge" alt="Q8.8"/>
  <img src="https://img.shields.io/badge/FPU-Disabled%20(0%25)-f59e0b?style=for-the-badge" alt="No FPU"/>
  <img src="https://img.shields.io/badge/Modes-4%20Fractals%20%2B%203%20Tools-8b5cf6?style=for-the-badge" alt="Modes"/>
</p>
<p>
  <img src="https://img.shields.io/github/repo-size/muhammadaffan0205/VGA_Mandelbrot_Fractal_Renderer_AI_Studio?style=flat-square&color=00ff88&label=REPO%20SIZE" alt="Repo Size"/>
  <img src="https://img.shields.io/github/last-commit/muhammadaffan0205/VGA_Mandelbrot_Fractal_Renderer_AI_Studio?style=flat-square&color=00b4d8&label=LAST%20COMMIT" alt="Last Commit"/>
  <img src="https://img.shields.io/github/stars/muhammadaffan0205/VGA_Mandelbrot_Fractal_Renderer_AI_Studio?style=flat-square&color=facc15&label=STARS" alt="Stars"/>
  <img src="https://img.shields.io/badge/Status-Defense%20Ready-22c55e?style=flat-square" alt="Status"/>
</p>
<p>
  <a href="#-project-overview"><b>Overview</b></a> •
  <a href="#-live-showcase-8-screenshots"><b>8 Screenshots</b></a> •
  <a href="#-system-flowchart"><b>Flowchart</b></a> •
  <a href="#-q88-fixed-point-math--variables"><b>Q8.8 Math & Vars</b></a> •
  <a href="#-fractal-modes--diagnostic-screens"><b>Modes & Tools</b></a> •
  <a href="#-repository-analytics"><b>Metrics</b></a> •
  <a href="#-build--run"><b>Build & Run</b></a>
</p>
</div>
---
⚡ Project Overview
ASM Fractal Studio is a modular x86 Assembly project built for Computer Organization & Assembly Language (COAL) at COMSATS University Islamabad, Wah Campus. Instead of relying on floating-point hardware (`FPU`) or high-level graphics libraries for math logic, every screen cell is mapped, iterated, checked for escape, and colored using pure integer Q8.8 fixed-point arithmetic (`256 = 1.0`).
```text
+------------------------------------------------------------------------+
|  [Grid (curX,curY)] ---> [MapByMode: Q8.8] ---> [CalcByMode: Z=Z^2+C] |
|                                                       |                |
|  [0DBh Color Block] <--- [GetPaletteColor] <---- [|Z|^2 > 1024 ?]      |
+------------------------------------------------------------------------+
```
---
🖼️ Live Showcase (8 Screenshots)
> Save your 8 screenshots inside `screenshots/` with the exact filenames below so all 8 display cleanly on GitHub.
<table>
  <tr>
    <td align="center" width="50%">
      <b>1. Main Menu (Keys 0–7)</b><br/><br/>
      <img src="screenshots/01-main-menu.png" alt="Main Menu" width="100%"/>
      <br/><sub>Interactive console launcher & mode selector</sub>
    </td>
    <td align="center" width="50%">
      <b>2. M1: Mandelbrot 1x (Escaped: 1292)</b><br/><br/>
      <img src="screenshots/02-mandelbrot.png" alt="Mandelbrot 1x" width="100%"/>
      <br/><sub>$Z_0 = (0, 0)$, $C = \text{pixel}$ • Classic cardioid & bulbs</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>3. M2: Julia 2x (-0.7+0.27i) (Escaped: 645)</b><br/><br/>
      <img src="screenshots/03-julia.png" alt="Julia 2x" width="100%"/>
      <br/><sub>$Z_0 = \text{pixel}$, $C = (-179, +69)$ fixed constant</sub>
    </td>
    <td align="center" width="50%">
      <b>4. M3: Burning Ship 2x (|Z|) (Escaped: 1240)</b><br/><br/>
      <img src="screenshots/04-burning-ship.png" alt="Burning Ship 2x" width="100%"/>
      <br/><sub>Absolute values $|Z_r|, |Z_i|$ via <code>NEG</code> before squaring</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>5. M4: Tricorn 2x (Conj) (Escaped: 1475)</b><br/><br/>
      <img src="screenshots/05-tricorn.png" alt="Tricorn 2x" width="100%"/>
      <br/><sub>Conjugate imaginary update via <code>NEG</code> cross term</sub>
    </td>
    <td align="center" width="50%">
      <b>6. Live Q8.8 Calculation Tracer</b><br/><br/>
      <img src="screenshots/06-live-tracer.png" alt="Live Tracer" width="100%"/>
      <br/><sub>Real-time $Z_r, Z_i, Z_r^2, Z_i^2, |Z|^2$ trace (X=48, Y=8)</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>7. Visual Math & Q8.8 Pipeline</b><br/><br/>
      <img src="screenshots/07-visual-math.png" alt="Visual Math Pipeline" width="100%"/>
      <br/><sub>Bit layout, <code>SAR 8</code> scaling & all 4 fractal formulas</sub>
    </td>
    <td align="center" width="50%">
      <b>8. Live Color Palette Spectrum Bar</b><br/><br/>
      <img src="<img width="1344" height="756" alt="C:\Users\Administrator\Downloads\Gemini_Generated_Image_23e1f21d9142bb15" src="https://github.com/user-attachments/assets/63aac757-b087-4d35-b57a-a7d6dff6b736" />

" alt="Color Spectrum Bar" width="100%"/>
      <br/><sub><code>(Iterations MOD 14) + 1</code> mapping & Black = Inside</sub>
    </td>
  </tr>
</table>
---
🔀 System Flowchart
```mermaid
flowchart TD
    A([START: main PROC]) --> B[DrawMenu: Options 0-7]
    B --> C[/ReadChar: Key in AL/]
    C --> D{DispatchChoice}

    D -->|Key '0'| E([Clrscr & EXIT])
    D -->|Keys '1'-'4'| F[Set Mode 1..4 & escTotal = 0]
    D -->|Key '5'| G[ShowLiveTracer<br/>X=48, Y=8 • Iter 1..12]
    D -->|Key '6'| H[ShowVisualMath<br/>Q8.8 • SAR 8 • 4 Formulas]
    D -->|Key '7'| I[ShowPaletteBar<br/>Color Bars & Black]

    F --> J[Outer Loop: curY 0..20]
    J --> K[Inner Loop: curX 0..78]
    K --> L[MapByMode: ScaleX / ScaleY -> cr, ci]
    L --> M[CalcByMode: Z = Z^2 + C<br/>MAX_ITER = 48 • ESCAPE = 1024]
    M --> N[GetPaletteColor<br/>MOD 14 + 1 / Black + inc escTotal]
    N --> O[Draw 0DBh Block & inc curX]
    O -->|Next Row| J
    O -->|Done| P[Print Footer + escTotal & ReadChar]

    P --> B
    G --> Q[WaitMsg] --> B
    H --> Q
    I --> Q

    style A fill:#00ff88,stroke:#0d1117,color:#0d1117,stroke-width:2px
    style E fill:#ef4444,stroke:#0d1117,color:#ffffff,stroke-width:2px
    style D fill:#f59e0b,stroke:#0d1117,color:#0d1117,stroke-width:2px
    style F fill:#8b5cf6,stroke:#0d1117,color:#ffffff
    style G fill:#06b6d4,stroke:#0d1117,color:#0d1117
    style H fill:#f97316,stroke:#0d1117,color:#0d1117
    style I fill:#3b82f6,stroke:#0d1117,color:#ffffff
```
---
🧮 Q8.8 Fixed-Point Math & Variables
Every real number is scaled by `256` ($2^8$) so complex arithmetic runs purely with signed integer instructions:
```text
+------+-------------------+--------------------+
| Sign |   Integer (7b)    |   Fraction (8b)    |
+------+-------------------+--------------------+
|  1b  |    -128 .. +127   |    1/256 steps     |
+------+-------------------+--------------------+
  1.0  = +256     |  -2.0 = -512     |  4.0 (ESCAPE_VAL) = 1024
 -0.70 = -179     |  0.27 = +69      |  MAX_ITER         = 48
```
Variables & Constants
Identifier	Stands For	Role & State Behavior
`cr`, `ci`	Complex constant $C$ (Real, Imaginary)	Mapped per pixel via `MapByMode`; fixed to `(-179, +69)` in Julia (`mode = 2`)
`zr`, `zi`	Iterating complex number $Z$ (Real, Imaginary)	Starts at `(0, 0)` (or `(cr, ci)` in Julia); updated every iteration in `CalcByMode`
`zr2`, `zi2`	`zr * zr` and `zi * zi` (Q8.8)	Computed via `IMUL` + `SAR EAX, 8`; recalculated each iteration
`mag2`	Magnitude squared (`zr2 + zi2`, $|Z|^2$)	Checked against `ESCAPE_VAL` (`1024`); escape occurs if `> 1024`
`curX`, `curY`	Current column (`0..78`) and row (`0..20`)	Updated by inner and outer loops in `RenderFullScreen`
`mode`	Active mode (`1..4`)	Set on menu selection (`1`–`4`); controls viewport zoom & formula branch
`escTotal`	Escaped pixel counter	Reset to `0` at start of `RenderFullScreen`; incremented on every escaped pixel
`MAX_ITER` / `ESCAPE_VAL`	`48` / `1024`	Fixed constants (`EQU`); max iterations before treating point as inside (`Black`)
---
🗂️ Fractal Modes & Diagnostic Screens
Key	Screen / Mode	Zoom	Formula / Behavior	Escaped
`1`	Mandelbrot	`1x`	$Z_0 = (0, 0)$, $C = (cr, ci)$, standard $Z^2 + C$	`1292`
`2`	Julia	`2x`	$Z_0 = (cr, ci)$, fixed $C = (-179, +69)$	`645`
`3`	Burning Ship	`2x`	$Z_0 = (0, 0)$, $C = (cr, ci)$, takes $|zr|, |zi|$ via `NEG` before squaring	`1240`
`4`	Tricorn	`2x`	$Z_0 = (0, 0)$, $C = (cr, ci)$, negates cross term (`NEG EAX`) for conjugate $Z$	`1475`
`5`	Live Calculation Tracer	—	Traces pixel `(X=48, Y=8)` for `Iter 1..12` (`Zr`, `Zi`, `Zr^2`, `Zi^2`, `	Z
`6`	Visual Math Pipeline	—	Shows Q8.8 bit layout, `SAR 8` scaling, and all 4 fractal formulas	—
`7`	Color Spectrum Bar	—	Shows live `(Iter MOD 14) + 1` color bands and `Iter 48 -> Black (Inside)`	—
---
🧩 Architecture & COAL Guidelines Compliance
Module / Area	File(s)	Key Concepts & Implementation
Interactive Studio	`masm/main.asm`	Menu (`0`–`7`), 4 fractals, 3 diagnostic screens, `Gotoxy`, `SetTextColor`, `0DBh` blocks
Macros & Constants	`masm/config.inc`	`FIX_SAR8`, `FIX_MUL8`, `EQU` constants, multi-module setup
Fixed-Point Math	`masm/math.asm`	Coordinate mapping, `IMUL`, `IDIV`, `CDQ`, `SAR`, `NEG`, `CALL`/`RET`, `PUSH`/`POP`
Palette Mapping	`masm/palette.asm`	Color selection via `DIV` (`(Iter MOD 14) + 1`) and `Black` (`0`) for inside points
VGA Framebuffer	`masm/video.asm`	Low-level `INT 10h` and direct video segment `0A000h` write routines
---
📊 Repository Analytics
<div align="center">
<img height="165" src="https://github-readme-stats.vercel.app/api?username=muhammadaffan0205&show_icons=true&theme=tokyonight&hide_border=true&bg_color=0d1117&title_color=00ff88&icon_color=00b4d8&text_color=c9d1d9" alt="GitHub Stats"/>
<img height="165" src="https://github-readme-stats.vercel.app/api/top-langs/?username=muhammadaffan0205&layout=compact&theme=tokyonight&hide_border=true&bg_color=0d1117&title_color=00ff88&text_color=c9d1d9" alt="Top Languages"/>
</div>
```mermaid
xychart-beta
    title "Escaped Pixels per Fractal Mode (79 x 21 Grid)"
    x-axis ["Mandelbrot 1x", "Julia 2x", "Burning Ship 2x", "Tricorn 2x"]
    y-axis "Escaped Pixels" 0 --> 1700
    bar [1292, 645, 1240, 1475]
```
---
🚀 Build & Run
```bash
# Clone the repository
git clone https://github.com/muhammadaffan0205/VGA_Mandelbrot_Fractal_Renderer_AI_Studio.git
cd VGA_Mandelbrot_Fractal_Renderer_AI_Studio

# Run the compiled executable
masm\bin\main.exe
```
---
👥 Team Division (4 Members)
Member	Responsibility
Member 1	Coordinate Mapping & Viewport Zoom (`MapByMode`, `ScaleX`, `ScaleY`)
Member 2	Multi-Fractal Iteration Engine (`CalcByMode`, Q8.8 Fixed-Point Arithmetic)
Member 3	Palette Band Shifter (`GetPaletteColor`, `ShowPaletteBar`)
Member 4	Renderer, HUD, Live Tracer & Visual Math Guide (`RenderFullScreen`, `ShowLiveTracer`, `ShowVisualMath`)
<div align="center">
<br/>
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:00ff88,50:0a2540,100:0d1117&height=120&section=footer" alt="Footer"/>
<sub>Built with x86 Assembly • COAL Semester Project • COMSATS University Islamabad, Wah Campus</sub>
</div>
