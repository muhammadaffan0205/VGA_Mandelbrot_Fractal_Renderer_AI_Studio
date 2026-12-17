import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MAX_ITER,
  DEFAULT_SIM_CONFIG,
  computeMandelbrotFixed,
  drawPixelOffset,
  fixMul8,
  getVgaColorIndex,
  inspectPixel,
  mapCoordinatesFixed,
  renderMandelbrotFrame,
} from './mandelbrotFixed';
import { VGA_PALETTE } from './vgaPalette';

test('drawPixelOffset matches Y * 320 + X across VGA Mode 13h bounds', () => {
  assert.equal(drawPixelOffset(0, 0), 0);
  assert.equal(drawPixelOffset(1, 0), 1);
  assert.equal(drawPixelOffset(0, 1), 320);
  assert.equal(drawPixelOffset(319, 199), 63999);
});

test('fixMul8 emulates 32-bit DX:AX >> 8 without 16-bit overflow at |Z| >= 0.707', () => {
  // 1.0 * 1.0 = 1.0 (256 * 256 -> 256)
  assert.equal(fixMul8(256, 256), 256);
  // (-1.5) * (-1.5) = +2.25 (-384 * -384 -> 576)
  assert.equal(fixMul8(-384, -384), 576);
  // 2.0 * 2.0 = 4.0 (512 * 512 -> 1024)
  assert.equal(fixMul8(512, 512), 1024);
  // (-1.5) * 0.5 = -0.75 (-384 * 128 -> -192)
  assert.equal(fixMul8(-384, 128), -192);
});

test('mapCoordinatesFixed maps screen corners and center accurately to Q8.8', () => {
  assert.deepEqual(mapCoordinatesFixed(0, 0), { cr: -512, ci: -307 });
  assert.deepEqual(mapCoordinatesFixed(213, 100), { cr: -1, ci: 0 });
  assert.deepEqual(mapCoordinatesFixed(319, 199), { cr: 253, ci: 303 });
});

test('computeMandelbrotFixed identifies inside vs outside points accurately', () => {
  // Origin (0, 0) stays at 0 forever -> reaches MAX_ITER
  const origin = computeMandelbrotFixed(0, 0, DEFAULT_MAX_ITER);
  assert.equal(origin.iterations, DEFAULT_MAX_ITER);

  // (-2.0, 0.0) -> Z1 = -2, Z2 = 4 - 2 = 2, Z3 = 4 - 2 = 2 ... bounded forever
  const tip = computeMandelbrotFixed(-512, 0, DEFAULT_MAX_ITER);
  assert.equal(tip.iterations, DEFAULT_MAX_ITER);

  // (1.0, 1.0) -> escapes rapidly
  const outside = computeMandelbrotFixed(256, 256, DEFAULT_MAX_ITER);
  assert.ok(outside.iterations < 5, `Expected rapid escape, got ${outside.iterations}`);
});

test('getVgaColorIndex maps inside-set to 0 and escaped points into 32..55 rainbow band', () => {
  assert.equal(getVgaColorIndex(48, 48), 0);
  assert.equal(getVgaColorIndex(0, 48), 32);
  assert.equal(getVgaColorIndex(23, 48), 55);
  assert.equal(getVgaColorIndex(24, 48), 32);
});

test('VGA palette contains 256 RGB colors with black at 0 and vibrant spectrum at 32..55', () => {
  assert.equal(VGA_PALETTE.length, 256);
  assert.deepEqual(VGA_PALETTE[0], { r: 0, g: 0, b: 0 });
  // Index 32 starts at saturated blue
  assert.deepEqual(VGA_PALETTE[32], { r: 0, g: 0, b: 255 });
  // Index 40 reaches saturated red
  assert.deepEqual(VGA_PALETTE[40], { r: 255, g: 0, b: 0 });
});

test('full 320x200 render produces expected Mandelbrot cardioid & escape distribution', () => {
  const frame = renderMandelbrotFrame(DEFAULT_SIM_CONFIG);
  assert.equal(frame.indices.length, 64000);
  assert.equal(frame.insideCount + frame.escapedCount, 64000);
  // Mandelbrot set inside [-2,1] x [-1.2,1.2] occupies roughly 20-25% of area (~13k-16k pixels)
  assert.ok(
    frame.insideCount > 11000 && frame.insideCount < 19000,
    `Unexpected inside pixel count: ${frame.insideCount}`
  );
  // Origin pixel ~(213, 100) must be black (0)
  const center = inspectPixel(213, 100, DEFAULT_SIM_CONFIG);
  assert.equal(center.insideSet, true);
  assert.equal(center.colorIndex, 0);
});
