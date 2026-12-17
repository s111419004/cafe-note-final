import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, transformWithOxc} from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

export default defineConfig(() => {
  return {
    base: process.env.PAGES_BASE_PATH ? `${process.env.PAGES_BASE_PATH.replace(/\/$/, '')}/` : '/',
    publicDir: false,
    plugins: [
      {
        name: 'js-jsx-loader',
        enforce: 'pre',
        async transform(code, id) {
          const cleanId = id.split('?')[0];
          const normalized = cleanId.replace(/\\/g, '/');
          if (normalized.endsWith('.js') && !normalized.includes('/node_modules/')) {
            return transformWithOxc(code, cleanId, {
              lang: 'jsx',
              jsx: {runtime: 'automatic'},
            });
          }
          return null;
        },
      },
      react(),
      tailwindcss(),
      {
        name: 'serve-and-copy-images',
        configureServer(server) {
          const imagesDir = path.resolve(__dirname, 'images');
          server.middlewares.use('/images', (req, res, next) => {
            const reqPath = (req.url || '/').split('?')[0];
            const safePath = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
            const filePath = path.join(imagesDir, safePath);
            if (!filePath.startsWith(imagesDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
              return next();
            }
            const ext = path.extname(filePath).toLowerCase();
            res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const rootImages = path.resolve(__dirname, 'images');
          const distImages = path.resolve(distDir, 'images');
          if (fs.existsSync(distDir) && fs.existsSync(rootImages)) {
            fs.cpSync(rootImages, distImages, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          map: path.resolve(__dirname, 'map.html'),
          community: path.resolve(__dirname, 'community.html'),
          guide: path.resolve(__dirname, 'guide.html'),
          sitemap: path.resolve(__dirname, 'sitemap.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
