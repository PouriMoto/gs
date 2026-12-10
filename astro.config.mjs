import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  integrations: [mdx(), sitemap({ i18n: { defaultLocale: 'fa', locales: { fa: 'fa-IR', en: 'en-US' } } })],
});
