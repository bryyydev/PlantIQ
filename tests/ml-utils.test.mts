/**
 * Unit tests for the pure ML helpers (Node's built-in runner, no device needed):
 *   npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pixelsToFloat32Tensor, softmax, toProbabilities, topK } from '../src/utils/tensor.ts';
import { analyzeImageQuality } from '../src/utils/imageQuality.ts';

const require = createRequire(import.meta.url);
const labels = require('../assets/data/labels.json').labels;
const info = require('../assets/data/disease_information.json').diseases;

test('pixelsToFloat32Tensor scales RGB to [0,1] in NHWC order and drops alpha', () => {
  const rgba = new Uint8Array([255, 0, 128, 7, 0, 255, 51, 9]);
  const t = pixelsToFloat32Tensor(rgba, 2, 1, 4, 1 / 255);
  assert.equal(t.length, 6);
  assert.deepEqual(Array.from(t).map((v) => +v.toFixed(4)), [1, 0, 0.502, 0, 1, 0.2]);
});

test('pixelsToFloat32Tensor rejects short buffers', () => {
  assert.throws(() => pixelsToFloat32Tensor(new Uint8Array(5), 2, 1, 3, 1));
});

test('model-sized tensor has 224*224*3 values', () => {
  const t = pixelsToFloat32Tensor(new Uint8Array(224 * 224 * 3).fill(255), 224, 224, 3, 1 / 255);
  assert.equal(t.length, 150528);
  assert.equal(t[150527], 1);
});

test('softmax sums to 1 and preserves order', () => {
  const p = softmax([1, 3, 2]);
  assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-6);
  assert.deepEqual(topK(p, 3).map((x) => x.index), [1, 2, 0]);
});

test('toProbabilities keeps a softmax output untouched and converts logits', () => {
  const probs = new Float32Array([0.7, 0.2, 0.1]);
  assert.equal(toProbabilities(probs), probs);
  const fromLogits = toProbabilities(new Float32Array([5, -2, 1]));
  assert.ok(Math.abs(fromLogits.reduce((a, b) => a + b, 0) - 1) < 1e-5);
  assert.equal(topK(fromLogits, 1)[0].index, 0);
});

test('topK returns k highest values descending', () => {
  assert.deepEqual(topK([0.1, 0.5, 0.05, 0.35], 2), [
    { index: 1, value: 0.5 },
    { index: 3, value: 0.35 },
  ]);
});

const solid = (r: number, g: number, b: number, n = 64) => {
  const px = new Uint8Array(n * n * 3);
  for (let i = 0; i < n * n; i++) px.set([r, g, b], i * 3);
  return px;
};

test('quality: a flat grey image is flagged poor (no leaf, no detail)', () => {
  const q = analyzeImageQuality(solid(128, 128, 128), 64, 64, 3, 1000, 1000);
  assert.equal(q.level, 'poor');
  assert.equal(q.checks.find((c) => c.key === 'plant')!.level, 'poor');
});

test('quality: a very dark image fails the lighting check', () => {
  const q = analyzeImageQuality(solid(10, 20, 10), 64, 64, 3, 1000, 1000);
  assert.equal(q.checks.find((c) => c.key === 'brightness')!.level, 'poor');
});

test('quality: textured green image passes leaf, lighting and focus checks', () => {
  const n = 64, px = new Uint8Array(n * n * 3);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = (x + y) % 2 ? 60 : 0;
    px.set([50 + v, 140 + v, 40 + v], (y * n + x) * 3);
  }
  const q = analyzeImageQuality(px, n, n, 3, 3000, 4000);
  for (const k of ['plant', 'brightness', 'sharpness', 'resolution']) assert.equal(q.checks.find((c) => c.key === k)!.level, 'good', k);
});

test('quality: tiny source photo is flagged for resolution', () => {
  const q = analyzeImageQuality(solid(60, 150, 50), 64, 64, 3, 80, 80);
  assert.equal(q.checks.find((c) => c.key === 'resolution')!.level, 'poor');
});

test('labels: 38 classes, index-ordered, each with offline disease info', () => {
  assert.equal(labels.length, 38);
  labels.forEach((l: { index: number; id: string }, i: number) => {
    assert.equal(l.index, i);
    assert.ok(info[l.id], `missing info for ${l.id}`);
  });
  assert.equal(labels.filter((l: { isHealthy: boolean }) => l.isHealthy).length, 12);
});
