/**
 * Pure tensor helpers (no React Native imports) so they can be unit-tested in Node.
 */

/**
 * Convert interleaved 8-bit pixels to the model's float32 NHWC input.
 *
 * @param pixels   Interleaved pixel bytes, RGB (3 channels) or RGBA (4 channels).
 * @param width    Image width in pixels.
 * @param height   Image height in pixels.
 * @param channels Number of channels in `pixels` (3 or 4). Alpha is dropped.
 * @param scale    Multiplier applied to each 0–255 value (1/255 gives [0, 1]).
 */
export function pixelsToFloat32Tensor(
  pixels: Uint8Array,
  width: number,
  height: number,
  channels: 3 | 4,
  scale: number,
): Float32Array {
  const count = width * height;
  if (pixels.length < count * channels) {
    throw new Error(`Pixel buffer too small: ${pixels.length} < ${count * channels}`);
  }
  const out = new Float32Array(count * 3);
  for (let p = 0, s = 0, d = 0; p < count; p++, s += channels, d += 3) {
    out[d] = pixels[s] * scale;
    out[d + 1] = pixels[s + 1] * scale;
    out[d + 2] = pixels[s + 2] * scale;
  }
  return out;
}

/** Numerically stable softmax. */
export function softmax(values: ArrayLike<number>): Float32Array {
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) if (values[i] > max) max = values[i];
  const out = new Float32Array(values.length);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    out[i] = Math.exp(values[i] - max);
    sum += out[i];
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

/**
 * Ensure the output is a probability distribution. This model ends in a SOFTMAX op,
 * so its output already sums to 1; if a future model emits raw logits instead,
 * softmax is applied.
 */
export function toProbabilities(output: Float32Array): Float32Array {
  let sum = 0;
  let allInRange = true;
  for (let i = 0; i < output.length; i++) {
    sum += output[i];
    if (output[i] < 0 || output[i] > 1) allInRange = false;
  }
  return allInRange && Math.abs(sum - 1) < 1e-3 ? output : softmax(output);
}

/** Indices and values of the k largest entries, sorted descending. */
export function topK(values: ArrayLike<number>, k: number): { index: number; value: number }[] {
  const indices = Array.from({ length: values.length }, (_, i) => i);
  indices.sort((a, b) => values[b] - values[a]);
  return indices.slice(0, k).map((index) => ({ index, value: values[index] }));
}
