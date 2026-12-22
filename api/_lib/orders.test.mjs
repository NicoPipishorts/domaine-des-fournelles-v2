// Run with: yarn test
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEstateOrderEmail } from './emails.mjs';
import { buildOrder } from './orders.mjs';

const wines = [{ bottle: 'Brouilly', wine_name: { fr: 'Brouilly' }, price: null, conditionnement: '75 cl' }];
const customer = { firstName: 'Zoé', lastName: 'Müller', email: 'zoe@example.com', notes: 'a\nb' };
const items = [{ bottle: 'Brouilly', quantity: 6, price: '0 €' }];

test('names and prices come from the wines on sale, not from the visitor', () => {
  const { order } = buildOrder({ customer, items, lang: 'de' }, wines);
  assert.deepEqual(order.items, [{
    bottle: 'Brouilly', quantity: 6, wineName: { fr: 'Brouilly' }, price: '', conditionnement: '75 cl',
  }]);
  assert.equal(order.lang, 'fr');
  assert.match(buildEstateOrderEmail({ order }).subject, /Zoé Müller, 6 bouteilles/);
});

test('an incomplete or impossible order is refused, never trimmed', () => {
  const refused = [
    null,
    { customer, items: [] },
    { customer: { ...customer, email: 'zoe@' }, items },
    { customer: { email: customer.email }, items },
    { customer, items: [...items, { bottle: 'Inconnu', quantity: 1 }] },
    ...[0, -1, 1.5, 1000, 'x'].map((quantity) => ({ customer, items: [{ bottle: 'Brouilly', quantity }] })),
  ];
  refused.forEach((payload) => assert.ok(buildOrder(payload, wines).error, JSON.stringify(payload)));
});

test('what a visitor types cannot add HTML to the email', () => {
  const { order } = buildOrder({ customer: { ...customer, lastName: '<b>x</b>', notes: '<img src=x>' }, items }, wines);
  assert.doesNotMatch(buildEstateOrderEmail({ order }).html, /<b>x|<img src=x/);
});
