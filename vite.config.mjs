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

// address: the page's official one, or none when it is not known here
const pageHtml = (html, { path, image, title, description }, address) => {
  if (!existsSync(`public/share/${image}.jpg`)) {
    throw new Error(`public/share/${image}.jpg is missing, the page /${path} needs it`);
  }

  const properties = {
    'og:type': 'website',
    'og:site_name': 'Domaine des Fournelles',
    'og:locale': 'fr_FR',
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
    ...(address ? [`<link rel="canonical" href="${address}" />`, `<meta property="og:url" content="${address}" />`] : []),
  ].join('\n    ');

  return replaceOnce(
    replaceOnce(html, /<title>.*?<\/title>/s, tags),
    /<meta name="description"[^>]*>/,
    `<meta name="description" content="${escape(description)}" />`,
  );
};

// One index.html per page, each with its own title, description and share image,
// and the sitemap. For the other addresses, the home page's without an official
// address: app.html for the admin and a wine added there (rewrites in
// vercel.json), 404.html for the unknown ones, which Vercel sends as "not found".
const sharePages = {
  name: 'share-pages',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const { source } = bundle['index.html'];

    const emit = (fileName, content) => this.emitFile({ type: 'asset', fileName, source: content });
    const addresses = sharedPages.map((page) => `${SITE}/${page.path}`);

    sharedPages.forEach((page, index) => {
      const html = pageHtml(source, page, addresses[index]);

      if (page.path) {
        emit(`${page.path}/index.html`, html);
      } else {
        bundle['index.html'].source = html;
        emit('app.html', pageHtml(source, page));
        emit('404.html', pageHtml(source, page));
      }
    });

    emit('sitemap.xml', [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...addresses.map((address) => `  <url><loc>${address}</loc></url>`),
      '</urlset>\n',
    ].join('\n'));
  },
};

export default defineConfig({
  plugins: [react(), sharePages],
  build: {
    outDir: 'build',
  },
});
