// Each page as HTML, for the build (vite.config.mjs) to write into the files it
// sends. In the browser, createRoot (main.jsx) replaces it with the live page.
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Provider } from 'react-redux';

import App from './components/App';
import store from './store';
import { LANG_STORAGE_KEY } from './reducers/main';

const page = (path) => renderToStaticMarkup(
  <Provider store={store}>
    <StaticRouter location={`/${path}`}>
      <App />
    </StaticRouter>
  </Provider>,
);

// Visitors who chose English don't get to see the French page go by
const script = `<script>try { if (localStorage.getItem('${LANG_STORAGE_KEY}') === 'en') document.getElementById('root').replaceChildren(); } catch (_error) {}</script>`;

// inert: nothing typed in a form is lost, or sent nowhere, before it works
export const render = (path) => `<div id="root">${page(path).replaceAll('<form ', '<form inert ')}</div>\n    ${script}`;
