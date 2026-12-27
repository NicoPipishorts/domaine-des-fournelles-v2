import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { initBotId } from 'botid/client/core';

import App from './components/App';

import './styles/index.scss';
import './index.css';
import store from './store';

// Invisible bot check on the two forms that send emails (server side: api/_lib/bots.mjs)
initBotId({
  protect: ['/api/contact', '/api/order/request'].map((path) => ({
    path, method: 'POST', advancedOptions: { checkLevel: 'basic' },
  })),
});

const rootReactElement = (
  <Provider store={store}>
    <BrowserRouter basename="/">
      <App />
    </BrowserRouter>
  </Provider>
);

const target = document.getElementById('root');

createRoot(target).render(rootReactElement);
