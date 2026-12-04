// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import pagefind from 'astro-pagefind';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriBaseHref } from './src/lib/satteri-base-href.mjs';
import { satteriMarkings } from './src/lib/satteri-markings.mjs';
import { satteriGlossary } from './src/lib/satteri-glossary.mjs';
import { satteriRefColumns } from './src/lib/satteri-ref-columns.mjs';
import { satteriReferences } from './src/lib/satteri-references.mjs';

const site = process.env.SITE_URL ?? 'https://sshounaks.github.io/CJIS-Compliance-Playbook';

// GitHub Pages serves a project site from /<repo>. Set BASE_PATH='' for a root deploy.
const base = process.env.BASE_PATH ?? '/CJIS-Compliance-Playbook';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap(), pagefind()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    processor: satteri({ hastPlugins: [
      satteriBaseHref({ base }),
      satteriMarkings(),
      satteriGlossary(),
      satteriRefColumns(),
      satteriReferences(),
    ] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
  },
});
