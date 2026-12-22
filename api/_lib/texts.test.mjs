import assert from 'node:assert/strict';
import test from 'node:test';
import { shortTexts, wineForPage } from '../../src/content/wines/pages.js';

const wine = { bottle: 'Elixir', appel: 'Côte de Brouilly' };

test('a wine never saved in the admin keeps the short texts on file', () => {
  assert.match(shortTexts({ ...wine, tagline: null, intro: null }).intro.fr, /8 mois/);
  assert.match(wineForPage(wine).intro.en, /8 months/);
});

test('texts from the admin win, emptied ones stay empty, missing English is French', () => {
  const page = wineForPage({ ...wine, tagline: { fr: '', en: '' }, intro: { fr: 'Nouveau', en: '' } });
  assert.deepEqual(page.tagline, { fr: 'Côte de Brouilly', en: 'Côte de Brouilly' });
  assert.deepEqual(page.intro, { fr: 'Nouveau', en: 'Nouveau' });
  assert.equal(wineForPage({ ...wine, intro: { fr: '', en: 'Old' } }).intro.en, '');
});

test('a wine added in the admin has a page without short texts', () => {
  assert.deepEqual(wineForPage({ bottle: 'Neuf', appel: 'Brouilly' }).tagline, { fr: 'Brouilly', en: 'Brouilly' });
});
