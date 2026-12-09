#!/usr/bin/env node
/**
 * Verifies the bundled ML assets are present and consistent:
 *   - assets/models/plant_disease.tflite exists and matches the analyzed file (SHA-256)
 *   - labels.json has 38 classes in index order, matching the author's class_indices.json
 *   - disease_information.json has an entry for every label
 *
 *   npm run verify:model
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const MODEL = path.join(root, 'assets/models/plant_disease.tflite');
const EXPECTED_SHA256 = 'ef97f1c425b68c37ec676a5555a4d2da3c36895be86e166e4ab558c65169c04f';

let failed = false;
const ok = (m) => console.log(`  ✓ ${m}`);
const fail = (m) => {
  console.error(`  ✗ ${m}`);
  failed = true;
};

console.log('PlantIQ asset verification');

if (!fs.existsSync(MODEL)) {
  fail(`Model missing: ${MODEL}. See README "Model file".`);
} else {
  const buf = fs.readFileSync(MODEL);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  // TFLite flatbuffers carry the "TFL3" file identifier at byte offset 4.
  if (buf.slice(4, 8).toString() !== 'TFL3') fail('Model file is not a TFLite flatbuffer');
  else ok(`TFLite flatbuffer, ${(buf.length / 1e6).toFixed(1)} MB`);
  sha === EXPECTED_SHA256 ? ok('SHA-256 matches the analyzed Kaggle model') : fail(`SHA-256 mismatch: ${sha}`);
}

const labels = require(path.join(root, 'assets/data/labels.json')).labels;
const source = require(path.join(root, 'assets/data/class_indices.source.json'));
const info = require(path.join(root, 'assets/data/disease_information.json')).diseases;

labels.length === 38 ? ok('38 labels') : fail(`Expected 38 labels, found ${labels.length}`);
labels.forEach((l, i) => {
  if (l.index !== i) fail(`Label at position ${i} has index ${l.index}`);
  if (source[String(i)] !== l.rawLabel) fail(`Label ${i} "${l.rawLabel}" != source "${source[String(i)]}"`);
  if (!info[l.id]) fail(`No disease information for ${l.id}`);
  else for (const k of ['description', 'symptoms', 'management', 'prevention']) if (!info[l.id][k]?.length) fail(`${l.id}.${k} is empty`);
});
if (!failed) ok('Labels match class_indices.json order; disease info complete');

process.exit(failed ? 1 : 0);
