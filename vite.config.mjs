import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { sharedPages } from './src/content/pages';

const SITE = 'https://www.domainedesfournelles.com';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

const replaceOnce = (html, pattern, value) => {
  if (!pattern.test(html)) {
    throw new Error(`index.html: ${pattern} not found`);
  }

  return html.replace(pattern, () => value);
};

const pageHtml = (html, { path, image, title, description }) => {
  if (!existsSync(`public/share/${image}.jpg`)) {
    throw new Error(`public/share/${image}.jpg is missing, the page /${path} needs it`);
  }

  const properties = {
    'og:type': 'website',
    'og:site_name': 'Domaine des Fournelles',
    'og:locale': 'fr_FR',
    'og:url': `${SITE}/${path}`,
    'og:title': title.split(' | ')[0],
    'og:description': description,
    'og:image': `${SITE}/share/${image}.jpg`,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': title.split(' | ')[0],
  };

  const tags = [
    `<title>${escape(title)}</title>`,
    ...Object.entries(properties).map(([name, value]) => `<meta property="${name}" content="${escape(value)}" />`),
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ');

  return replaceOnce(
    replaceOnce(html, /<title>.*?<\/title>/s, tags),
    /<meta name="description"[^>]*>/,
    `<meta name="description" content="${escape(description)}" />`,
  );
};

// One index.html per page, each with its own title, description and share image.
// Any other address still gets the home page's (rewrites in vercel.json).
const sharePages = {
  name: 'share-pages',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const { source } = bundle['index.html'];

    sharedPages.forEach((page) => {
      const html = pageHtml(source, page);

      if (page.path) {
        this.emitFile({ type: 'asset', fileName: `${page.path}/index.html`, source: html });
      } else {
        bundle['index.html'].source = html;
      }
    });
  },
};

export default defineConfig({
  plugins: [react(), sharePages],
  build: {
    outDir: 'build',
  },
});
