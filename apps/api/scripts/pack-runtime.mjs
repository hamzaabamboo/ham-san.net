import { hash } from 'node:crypto';
import { cpSync, existsSync, linkSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, relative, resolve } from 'node:path';

const app = resolve('apps/api');
const store = resolve('node_modules/.bun');
const glibc = process.report.getReport().header.glibcVersionRuntime;
const selected = new Set();
const browser = new Set([
  '@strapi/design-system',
  '@strapi/icons',
  '@strapi/ui-primitives',
  '@ai-sdk/react',
  'ai',
  'codemirror5',
  'cropperjs',
  'dompurify',
  'formik',
  'highlight.js',
  'jszip',
  'motion',
  'prismjs',
  'slate',
  'slate-history',
  'slate-react',
  'sonner',
  'styled-components'
]);
const bundlers = new Set([
  'browserslist',
  'browserslist-to-esbuild',
  'css-loader',
  'esbuild',
  'esbuild-loader',
  'fork-ts-checker-webpack-plugin',
  'html-webpack-plugin',
  'mini-css-extract-plugin',
  'path-browserify',
  'postcss',
  'postcss-loader',
  'style-loader',
  'tailwindcss',
  'vite',
  'webpack',
  'webpack-bundle-analyzer',
  'webpack-dev-middleware',
  'webpack-hot-middleware'
]);

const buildOnly = (parent, name) => {
  if (name.startsWith('@types/')) return true;
  if (glibc && name.startsWith('@img/sharp-') && name.includes('linuxmusl-')) return true;
  if (parent !== 'api' && !parent.startsWith('@strapi/')) return false;
  if (
    browser.has(name) ||
    /^(react($|-)|markdown-it|@(?:dnd-kit|internationalized|mux|radix-ui|reduxjs|testing-library)\/)/.test(
      name
    )
  )
    return true;
  return (
    parent === '@strapi/strapi' &&
    (bundlers.has(name) || /^@(?:pmmmwh|tailwindcss|vitejs)\//.test(name))
  );
};

const collect = (dir) => {
  const file = join(dir, 'package.json');
  const pkg = JSON.parse(readFileSync(file, 'utf8'));
  const paths = createRequire(file).resolve.paths('@strapi/strapi');
  const dependencies = {
    ...pkg.dependencies,
    ...pkg.peerDependencies,
    ...pkg.optionalDependencies
  };
  for (const name of Object.keys(dependencies)) {
    if (buildOnly(pkg.name, name)) continue;
    const dependency = paths.map((path) => join(path, name, 'package.json')).find(existsSync);
    if (!dependency) {
      if (pkg.dependencies?.[name] && !pkg.optionalDependencies?.[name])
        throw new Error(`Cannot resolve ${name} for ${pkg.name}`);
      continue;
    }
    const root = dirname(realpathSync(dependency));
    if (!root.startsWith(store + '/'))
      throw new Error(`Expected an isolated Bun install for ${name}`);
    const entry = relative(store, root).split('/')[0];
    if (selected.has(entry)) continue;
    selected.add(entry);
    collect(root);
  }
};

const copies = new Map();
let shared = 0;
const include = (file, target) => {
  if (dirname(file) === store)
    return basename(file) === 'node_modules' || selected.has(basename(file));
  if (/\.(?:[cm]?js\.map|d\.[cm]?ts(?:\.map)?)$/.test(file)) return false;
  if (/\/node_modules\/@strapi\/[^/]+\/dist\/admin$/.test(file)) return false;
  const info = lstatSync(file);
  if (info.isSymbolicLink())
    return existsSync(file) && selected.has(relative(store, realpathSync(file)).split('/')[0]);
  if (!info.isFile()) return true;

  const key = `${info.mode}:${hash('sha256', readFileSync(file))}`;
  const previous = copies.get(key);
  if (previous) {
    linkSync(previous, target);
    shared++;
    return false;
  }
  copies.set(key, target);
  return true;
};

collect(app);
for (const path of ['node_modules', 'apps/api/node_modules']) {
  cpSync(resolve(path), join('runtime', path), {
    recursive: true,
    verbatimSymlinks: true,
    filter: include
  });
}
console.log(`Packed ${selected.size} CMS runtime packages. Shared ${shared} duplicate files.`);
