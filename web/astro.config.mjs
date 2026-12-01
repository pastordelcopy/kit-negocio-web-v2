import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sanity from '@sanity/astro';
import sitemap from '@astrojs/sitemap';

const env = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
const sanityProjectId = env.PUBLIC_SANITY_PROJECT_ID || '1srp8zxl';
const sanityDataset = env.PUBLIC_SANITY_DATASET || 'production';

// Sitio estático: Astro genera las páginas al compilar y Netlify publica la carpeta dist.
// El dominio sale de SITE_URL (variable de entorno de Netlify); si no existe, usa la URL que
// Netlify asigna al sitio y, en local, una de ejemplo. Se usa en sitemap, canónicas y metadatos.
const site = (process.env.SITE_URL || process.env.URL || 'https://ejemplo.netlify.app').replace(/\/$/, '');

export default defineConfig({
  site,
  integrations: [
    sanity({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: '2026-12-01',
      useCdn: false,
      injectTypes: true,
    }),
    sitemap({
      filter: (url) => !/\/(gracias|newsletter-gracias|newsletter-error|404|condiciones)\/?$/.test(url),
    }),
  ],
});
