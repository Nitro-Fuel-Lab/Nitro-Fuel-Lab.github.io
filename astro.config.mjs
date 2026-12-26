import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // When a custom domain is bought, change only this address.
  site: 'https://nitro-fuel-lab.github.io',
  // Collaborations are now part of News; keep the old address working.
  redirects: { '/collaborations': '/news/' },
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
