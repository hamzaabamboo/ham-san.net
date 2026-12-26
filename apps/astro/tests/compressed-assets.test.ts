import { expect, test } from 'bun:test';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { compressedAssets } from '../scripts/compressed-assets.mjs';

test('the build keeps original assets and adds gzip only for sizeable scripts, styles and room data', async () => {
  const root = await mkdtemp(join(tmpdir(), 'astro-assets-'));
  const assets = join(root, '_astro');
  const contents = Buffer.from('body { display: block; }\n'.repeat(128));
  const files = ['items.A1.bin', 'page-script.B2.js', 'style.C3.css'];
  try {
    await mkdir(assets);
    for (const name of [...files, 'photo.D4.avif', 'debug.E5.js.map'])
      await writeFile(join(assets, name), contents);
    await writeFile(join(assets, 'small.F6.js'), 'void 0');
    await compressedAssets.hooks['astro:build:done']({ dir: pathToFileURL(root + '/') });
    const packed = join(assets, 'gzip');
    expect((await readdir(packed)).sort()).toEqual(files);
    for (const name of files) {
      const bytes = await readFile(join(packed, name));
      expect(bytes.length).toBeLessThan(contents.length);
      expect(gunzipSync(bytes)).toEqual(contents);
      expect(await readFile(join(assets, name))).toEqual(contents);
    }
  } finally {
    await rm(root, { recursive: true });
  }
});
