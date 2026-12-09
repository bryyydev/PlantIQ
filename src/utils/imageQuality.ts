/**
 * Image quality validation, run on the same 224×224 RGB pixels the model sees.
 * Pure TypeScript (no React Native imports) so thresholds can be tested in Node.
 *
 * These checks do not change the prediction. They warn the farmer when a photo is
 * likely to give an unreliable result (too dark, blurry, or not a leaf).
 */
import type { ImageQualityReport, QualityCheck, QualityLevel } from '@/types';

export const QUALITY_THRESHOLDS = {
  minSidePoor: 100,
  minSideWarn: 224,
  lumaDarkPoor: 35,
  lumaDarkWarn: 60,
  lumaBrightWarn: 215,
  lumaBrightPoor: 238,
  contrastPoor: 6,
  contrastWarn: 12,
  sharpnessPoor: 10,
  sharpnessWarn: 30,
  plantPoor: 0.08,
  plantWarn: 0.2,
} as const;

const T = QUALITY_THRESHOLDS;

/** Rec. 601 luma for each pixel of an RGB(A) buffer. */
function toLuma(pixels: Uint8Array, count: number, channels: number): Float32Array {
  const luma = new Float32Array(count);
  for (let p = 0, s = 0; p < count; p++, s += channels) {
    luma[p] = 0.299 * pixels[s] + 0.587 * pixels[s + 1] + 0.114 * pixels[s + 2];
  }
  return luma;
}

/** Variance of the 4-neighbour Laplacian: a standard focus / blur measure. */
function laplacianVariance(luma: Float32Array, width: number, height: number): number {
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const v = luma[i - width] + luma[i + width] + luma[i - 1] + luma[i + 1] - 4 * luma[i];
      sum += v;
      sumSq += v * v;
      n++;
    }
  }
  const mean = sum / n;
  return sumSq / n - mean * mean;
}

/**
 * Fraction of pixels whose color is plausible for leaf tissue: green, yellow-green,
 * yellow or brown (diseased tissue), with enough saturation to rule out grey or white
 * backgrounds.
 */
function plantCoverage(pixels: Uint8Array, count: number, channels: number): number {
  let plant = 0;
  for (let p = 0, s = 0; p < count; p++, s += channels) {
    const r = pixels[s] / 255;
    const g = pixels[s + 1] / 255;
    const b = pixels[s + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    if (max < 0.12 || delta / max < 0.18) continue; // too dark or too grey
    let hue: number;
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
    if (hue < 0) hue += 360;
    if (hue >= 15 && hue <= 170) plant++;
  }
  return plant / count;
}

const worst = (levels: QualityLevel[]): QualityLevel =>
  levels.includes('poor') ? 'poor' : levels.includes('warning') ? 'warning' : 'good';

/**
 * @param pixels         Interleaved RGB/RGBA bytes of the downscaled model input.
 * @param width,height   Size of `pixels`.
 * @param channels       3 (RGB) or 4 (RGBA).
 * @param originalWidth  Width of the photo before cropping/resizing.
 * @param originalHeight Height of the photo before cropping/resizing.
 */
export function analyzeImageQuality(
  pixels: Uint8Array,
  width: number,
  height: number,
  channels: 3 | 4,
  originalWidth: number,
  originalHeight: number,
): ImageQualityReport {
  const count = width * height;
  const luma = toLuma(pixels, count, channels);

  let sum = 0;
  for (let i = 0; i < count; i++) sum += luma[i];
  const meanLuma = sum / count;
  let varSum = 0;
  for (let i = 0; i < count; i++) varSum += (luma[i] - meanLuma) ** 2;
  const contrast = Math.sqrt(varSum / count);
  const sharpness = laplacianVariance(luma, width, height);
  const coverage = plantCoverage(pixels, count, channels);
  const minSide = Math.min(originalWidth, originalHeight);

  const checks: QualityCheck[] = [
    {
      key: 'resolution',
      label: 'Resolution',
      level: minSide < T.minSidePoor ? 'poor' : minSide < T.minSideWarn ? 'warning' : 'good',
      detail:
        minSide < T.minSideWarn
          ? `Low resolution (${originalWidth}×${originalHeight}). Move closer or use a sharper photo.`
          : `${originalWidth}×${originalHeight}`,
    },
    {
      key: 'brightness',
      label: 'Lighting',
      level:
        meanLuma < T.lumaDarkPoor || meanLuma > T.lumaBrightPoor
          ? 'poor'
          : meanLuma < T.lumaDarkWarn || meanLuma > T.lumaBrightWarn
            ? 'warning'
            : 'good',
      detail:
        meanLuma < T.lumaDarkWarn
          ? 'Too dark. Move into daylight or turn on the flash.'
          : meanLuma > T.lumaBrightWarn
            ? 'Overexposed. Avoid direct glare on the leaf.'
            : 'Well lit',
    },
    {
      key: 'contrast',
      label: 'Contrast',
      level: contrast < T.contrastPoor ? 'poor' : contrast < T.contrastWarn ? 'warning' : 'good',
      detail: contrast < T.contrastWarn ? 'Washed out. Leaf details may be hard to see.' : 'Clear detail',
    },
    {
      key: 'sharpness',
      label: 'Focus',
      level: sharpness < T.sharpnessPoor ? 'poor' : sharpness < T.sharpnessWarn ? 'warning' : 'good',
      detail:
        sharpness < T.sharpnessWarn ? 'Looks blurry. Hold steady and tap to focus.' : 'Sharp',
    },
    {
      key: 'plant',
      label: 'Leaf in frame',
      level: coverage < T.plantPoor ? 'poor' : coverage < T.plantWarn ? 'warning' : 'good',
      detail:
        coverage < T.plantWarn
          ? 'Little leaf detected. Fill the frame with a single leaf.'
          : `${Math.round(coverage * 100)}% of the frame is leaf`,
    },
  ];

  return {
    level: worst(checks.map((c) => c.level)),
    checks,
    metrics: {
      width: originalWidth,
      height: originalHeight,
      meanLuma,
      contrast,
      sharpness,
      plantCoverage: coverage,
    },
  };
}
