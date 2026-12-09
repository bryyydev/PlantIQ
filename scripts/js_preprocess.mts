/**
 * Runs the app's own preprocessing + quality code (src/utils/*.ts) in Node on a
 * folder of 224x224 JPEGs and writes the float32 model-input tensors to disk, so
 * validate_model.py can feed them to the reference TFLite interpreter.
 *
 *   node scripts/js_preprocess.mts <jpegDir> <outDir>
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pixelsToFloat32Tensor } from '../src/utils/tensor.ts';
import { analyzeImageQuality } from '../src/utils/imageQuality.ts';

const require = createRequire(import.meta.url);
const decode = require('jpeg-js/lib/decoder');
const [inDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const report: Record<string, unknown> = {};
for (const f of fs.readdirSync(inDir).filter((f) => f.endsWith('.jpg')).sort()) {
  const img = decode(fs.readFileSync(path.join(inDir, f)), { useTArray: true, formatAsRGBA: false });
  const t = pixelsToFloat32Tensor(img.data, img.width, img.height, 3, 1 / 255);
  fs.writeFileSync(path.join(outDir, f.replace(/\.jpg$/, '.bin')), Buffer.from(t.buffer));
  const q = analyzeImageQuality(img.data, img.width, img.height, 3, 1024, 768);
  report[f] = { level: q.level, ...Object.fromEntries(Object.entries(q.metrics).map(([k, v]) => [k, Math.round(Number(v) * 100) / 100])) , flags: q.checks.filter(c=>c.level!=='good').map(c=>`${c.key}:${c.level}`).join(',') };
}
fs.writeFileSync(path.join(outDir, 'quality.json'), JSON.stringify(report, null, 1));
console.log(`wrote ${Object.keys(report).length} tensors`);
