#!/usr/bin/env node
/**
 * Creates ../PlantIQ-Activity5-SmartCrop.zip (Activity 5: SmartCrop – On-Device Plant
 * Disease Classification) for Google Classroom: source code, assets,
 * model and README, without regenerable folders (node_modules, android, .expo).
 *
 *   npm run package:zip
 */
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname, '..');
const out = path.resolve(root, '..', 'PlantIQ-Activity5-SmartCrop.zip');
// bsdtar ships with Windows 10+ and macOS and can write .zip with -a.
const tar = process.platform === 'win32' ? 'C:\\Windows\\System32\\tar.exe' : 'bsdtar';
const exclude = ['.git', 'node_modules', 'android', 'ios', '.expo', '.claude', 'dist', '*.log', '.metro-health-check*'];

if (fs.existsSync(out)) fs.unlinkSync(out);
execFileSync(
  tar,
  ['-a', '-c', '-f', out, ...exclude.flatMap((e) => ['--exclude', e]), '-C', path.dirname(root), path.basename(root)],
  { stdio: 'inherit' },
);
console.log(`Created ${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
