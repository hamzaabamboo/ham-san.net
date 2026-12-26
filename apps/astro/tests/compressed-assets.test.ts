import { expect, test } from 'bun:test';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { assetHandler } from '../server.mjs';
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

const current = 'style.new-1234.css';
const css = '/_astro/' + current;
const select = assetHandler([current, 'viewer.js', 'light.bin']);
const asset = (url: string, headers: Record<string, string>, method = 'GET') => {
  const output = new Headers();
  const request = { url, method, headers };
  select(request, { setHeader: output.set.bind(output) });
  return { ...request, output };
};

test('hashed assets negotiate gzip without changing the public cache policy or query', () => {
  const gzip = asset(css + '?v=42', { 'accept-encoding': 'br, GZip; q=0.8' }, 'HEAD');
  expect(gzip.url).toBe('/_astro/gzip/' + current + '?v=42');
  expect(gzip.output.get('Content-Encoding')).toBe('gzip');
  expect(gzip.output.get('Accept-Ranges')).toBe('none');
  expect(gzip.output.get('Vary')).toBe('Accept-Encoding');
  expect(gzip.output.get('Cache-Control')).toBeNull();
  for (const encoding of ['br', 'identity', 'gzip ; q=0, br']) {
    const raw = asset(css, { 'accept-encoding': encoding });
    expect(raw.url).toBe(css);
    expect(raw.output.get('Content-Encoding')).toBeNull();
    expect(raw.output.get('Vary')).toBe('Accept-Encoding');
  }
  for (const path of [
    '/en',
    '/_astro/else.js',
    '/_astro/other.a1b2c3d4.css',
    '/_astro/nested/' + current
  ])
    expect(asset(path, { 'accept-encoding': 'gzip' }).url).toBe(path);
  expect(asset(css, { 'accept-encoding': 'gzip' }, 'POST').url).toBe(css);
});

test('cached HTML can still load styles after the asset hash changes', () => {
  const old = '/_astro/style.old_1234.css?old=1';
  const request = asset(old, { 'accept-encoding': 'gzip' });
  expect(request.url).toBe('/_astro/gzip/' + current + '?old=1');
  expect(request.output.get('Cache-Control')).toBe('no-store');
  const plain = asset(old, {});
  expect(plain.url).toBe(css + '?old=1');
  expect(plain.output.get('Content-Encoding')).toBeNull();
  expect(plain.output.get('Cache-Control')).toBe('no-store');
});

test('date validators shared by packed and raw files cannot resume with mixed bytes', () => {
  const range = 'bytes=25-49';
  const url = '/_astro/light.bin';
  for (const accept of ['gzip', 'identity']) {
    const request = asset(url, {
      range,
      'accept-encoding': accept,
      'if-range': 'Mon, 12 Jan 2026 12:00:00 GMT'
    });
    expect(request.headers.range).toBeUndefined();
    expect(request.output.get('Content-Encoding')).toBe(accept === 'gzip' ? 'gzip' : null);
  }
  const partial = asset(url, { range, 'accept-encoding': 'gzip', 'if-range': '"original"' });
  expect(partial.url).toBe(url);
  expect(partial.output.get('Content-Encoding')).toBeNull();
  expect(partial.headers.range).toBe(range);
});
