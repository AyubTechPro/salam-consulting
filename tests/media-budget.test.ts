import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MAX_TOTAL_BYTES = 3 * 1024 * 1024;
const MAX_SINGLE_IMAGE_BYTES = 250 * 1024;
const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

describe('Media Hygiene & Public Asset Budget', () => {
  it('keeps total public/ size strictly under 3.0 MB', () => {
    const files = walk(PUBLIC_DIR);
    const totalBytes = files.reduce(
      (sum, file) => sum + fs.statSync(file).size,
      0
    );
    expect(totalBytes).toBeLessThan(MAX_TOTAL_BYTES);
  });

  it('keeps every raster image under 250 KB with zero whitespace in public/ paths', () => {
    const files = walk(PUBLIC_DIR);
    for (const file of files) {
      const rel = path.relative(PUBLIC_DIR, file).split(path.sep).join('/');
      expect(rel).not.toMatch(/\s/);

      const ext = path.extname(file).toLowerCase();
      if (RASTER_EXTS.has(ext)) {
        const size = fs.statSync(file).size;
        expect(size, `${rel} exceeds 250 KB`).toBeLessThanOrEqual(
          MAX_SINGLE_IMAGE_BYTES
        );
      }
    }
  });
});
