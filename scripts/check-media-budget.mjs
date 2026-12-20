#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MAX_TOTAL_BYTES = 3 * 1024 * 1024; // 3.0 MB total public/ budget
const MAX_SINGLE_IMAGE_BYTES = 250 * 1024; // 250 KB max per hero/gallery/destination image
const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, results);
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(PUBLIC_DIR)) {
  console.error('[media-budget] ERROR: public/ directory not found.');
  process.exit(1);
}

const files = walk(PUBLIC_DIR);
let totalBytes = 0;
const issues = [];

for (const file of files) {
  const rel = path.relative(PUBLIC_DIR, file).split(path.sep).join('/');
  const stat = fs.statSync(file);
  totalBytes += stat.size;

  if (/\s/.test(rel)) {
    issues.push(
      `Path contains whitespace: "public/${rel}". Rename to a URL-safe slug without spaces.`
    );
  }

  const ext = path.extname(file).toLowerCase();
  if (RASTER_EXTS.has(ext) && stat.size > MAX_SINGLE_IMAGE_BYTES) {
    issues.push(
      `Oversized image "public/${rel}" (${(stat.size / 1024).toFixed(1)} KB > 250 KB limit). Compress or convert to WebP/AVIF.`
    );
  }
}

if (totalBytes > MAX_TOTAL_BYTES) {
  issues.push(
    `Total public/ size ${(totalBytes / (1024 * 1024)).toFixed(2)} MB exceeds 3.00 MB budget.`
  );
}

if (issues.length > 0) {
  console.error(`\n[media-budget] FAILED with ${issues.length} issue(s):\n`);
  issues.forEach((issue, idx) => console.error(`  ${idx + 1}. ${issue}`));
  console.error('');
  process.exit(1);
}

console.log(
  `[media-budget] OK: ${files.length} files in public/ totaling ${(totalBytes / (1024 * 1024)).toFixed(2)} MB (budget <= 3.00 MB, all raster assets <= 250 KB, zero whitespace paths).`
);
