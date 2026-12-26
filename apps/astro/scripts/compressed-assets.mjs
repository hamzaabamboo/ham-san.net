import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

export const compressedAssets = {
  name: 'compressed-assets',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const assets = new URL('_astro/', dir);
      const packed = new URL('gzip/', assets);
      await mkdir(packed, { recursive: true });
      for (const file of await readdir(assets)) {
        if (!/^[\w.-]+\.(css|js|bin)$/.test(file)) continue;
        const data = await readFile(new URL(file, assets));
        if (data.length < 1024) continue;
        const bytes = gzipSync(data, { level: 9 });
        if (bytes.length < data.length) await writeFile(new URL(file, packed), bytes);
      }
    }
  }
};
