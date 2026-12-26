import react from '@astrojs/react';
import node from '@astrojs/node';
import { defineConfig, passthroughImageService } from 'astro/config';
import { compressedAssets } from './scripts/compressed-assets.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://ham-san.net',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ja', 'th'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false
    }
  },
  integrations: [react(), compressedAssets],
  output: 'server',
  compressHTML: true,
  image: { service: passthroughImageService() },
  adapter: node({ mode: 'standalone' }),
  vite: {
    // Without this, Vite never pre-bundles react-icons and the client dynamic import of the
    // drawer island 404s in dev — leaving mobile pages with no navigation at all. It lived
    // in a second `vite` key for one round, which the object literal silently discarded.
    optimizeDeps: { include: ['react-icons/md'] },
    server: {
      proxy: {
        '/dev-media': {
          target: 'https://s3.ham-san.net',
          changeOrigin: true,
          rewrite: (path) => path.replace('/dev-media', '')
        }
      }
    },
    build: { cssCodeSplit: false },
    resolve: {
      dedupe: ['react', 'react-dom']
    },
    ssr: {
      noExternal: ['@ark-ui/react', /^@zag-js\//]
    },
    plugins: [
      {
        name: 'self-contained-server',
        config: (_, { command }) => (command === 'build' ? { ssr: { noExternal: true } } : undefined)
      }
    ]
  },
  build: { inlineStylesheets: 'never' },
  prefetch: true,
  trailingSlash: 'ignore'
});
