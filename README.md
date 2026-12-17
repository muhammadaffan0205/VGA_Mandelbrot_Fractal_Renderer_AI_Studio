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
  <a href="#-live-showcase-8-screenshots"><b>Screenshots</b></a> •
  <a href="#-system-flowchart"><b>Flowchart</b></a> •
  <a href="#-q88-fixed-point-math"><b>Q8.8 Math</b></a> •
  <a href="#-repository-analytics"><b>Metrics</b></a> •
  <a href="#-build--run"><b>Build & Run</b></a>
</p>

</div>

---

## ⚡ Project Overview

**ASM Fractal Studio** is a modular x86 Assembly project built for **Computer Organization & Assembly Language (COAL)** at **COMSATS University Islamabad, Wah Campus**. Instead of relying on floating-point units (`FPU`) or high-level graphics APIs, every pixel on screen is mapped, iterated, checked for escape, and colored using **pure integer Q8.8 fixed-point arithmetic (`256 = 1.0`)**.

```text
+----------------------------------------------------------------------+
|  [Screen (X,Y)] ---> [MapByMode: Q8.8] ---> [CalcByMode: Z=Z^2+C]   |
|                                                    |                 |
|  [0DBh Block]   <--- [GetPaletteColor] <--- [|Z|^2 > 1024 ?]        |
+----------------------------------------------------------------------+
