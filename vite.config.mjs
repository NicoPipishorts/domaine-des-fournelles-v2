import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, defineConfig, loadEnv } from 'vite';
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

// The texts saved in the admin, as they are now: public ones, read with the
// site's public key. Without them (no network, no key), the ones on file.
const readPublished = async (mode) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const read = async (query) => {
    const response = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${query}`, {
      headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Supabase answered ${response.status}`);
    }

    return response.json();
  };

  try {
    const [wines, site] = await Promise.all([
      read('wines?select=*&order=order_index'),
      read('site_content?select=content_key,content_value'),
    ]);

    return { wines, site: Object.fromEntries(site.map((row) => [row.content_key, row.content_value])) };
  } catch (error) {
    console.warn(`The pages get the texts on file, not the admin's: ${error.message}`);
    return { wines: [], site: {} };
  }
};

let published = { wines: [], site: {} };

// "virtual:published": those texts, for the pages to start with. Empty in development.
const publishedTexts = {
  name: 'published-texts',
  resolveId: (id) => (id === 'virtual:published' ? `\0${id}` : null),
  load: (id) => (id === '\0virtual:published' ? `export default ${JSON.stringify(published)}` : null),
};

const plugins = [react(), publishedTexts];

// src/prerender.jsx, built to run here
const loadRender = async (mode) => {
  const outDir = resolve('node_modules/.page-text');

  await build({
    configFile: false,
    logLevel: 'warn',
    mode,
    plugins,
    ssr: { noExternal: true },
    build: { ssr: 'src/prerender.jsx', outDir, emptyOutDir: true, copyPublicDir: false },
  });

  return (await import(pathToFileURL(`${outDir}/prerender.mjs`))).render;
};

const withText = (html, render, path) => {
  const text = render(path);

  if (!text.includes('<h1')) {
    throw new Error(`The page /${path} has no text`);
  }

  return replaceOnce(html, /<div id="root"><\/div>/, text);
};

// One index.html per page, each with its own text, title, description and share image,
// and the sitemap. For the other addresses, the home page's without the text or an
// official address: app.html for the admin and a wine added there (rewrites in
// vercel.json), 404.html for the unknown ones, which Vercel sends as "not found".
const sharePages = {
  name: 'share-pages',
  apply: 'build',
  enforce: 'post',
  async configResolved({ mode }) {
    sharePages.mode = mode;
    published = await readPublished(mode);
  },
  async generateBundle(_options, bundle) {
    const { source } = bundle['index.html'];
    const render = await loadRender(sharePages.mode);

    const emit = (fileName, content) => this.emitFile({ type: 'asset', fileName, source: content });
    const addresses = sharedPages.map((page) => `${SITE}/${page.path}`);

    sharedPages.forEach((page, index) => {
      const html = withText(pageHtml(source, page, addresses[index]), render, page.path);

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
  plugins: [...plugins, sharePages],
  build: {
    outDir: 'build',
  },
});
