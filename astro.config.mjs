import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // When a custom domain is bought, change only this address.
  site: 'https://nitro-fuel-lab.github.io',
  integrations: [sitemap()],
  image: { layout: 'constrained' },
});
