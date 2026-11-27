import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Pages excluded from the sitemap (utility / non-content routes).
const SITEMAP_EXCLUDE = ['/404', '/thanks', '/repos'];

export default defineConfig({
  site: 'https://vertexchaos.com',
  trailingSlash: 'never',

  // Emit /work.html instead of /work/index.html so Cloudflare Pages serves
  // /work directly instead of 308-redirecting to /work/ (matches trailingSlash
  // and the canonical URLs).
  build: { format: 'file' },

  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, '') || '/';
        return !SITEMAP_EXCLUDE.includes(path);
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    // Never inline scripts/assets as data: or inline <script>; the CSP in
    // public/_headers only allows script-src 'self'.
    build: { assetsInlineLimit: 0 },
  },
});
