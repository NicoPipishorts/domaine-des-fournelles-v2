// Run with: yarn test
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContactEmail } from './contact.mjs';

const valid = {
  fname: 'Jean-François', lname: 'Müller', email: 'jf@example.com', tel: '+33 6 79 17 27 53', message: 'Bonjour',
};

test('a complete message keeps accents and the full phone number', () => {
  const { email } = buildContactEmail(valid);
  assert.equal(email.subject, '[Site Internet][Contact] Jean-François Müller');
  assert.equal(email.replyTo, 'jf@example.com');
  assert.match(email.text, /\+33 6 79 17 27 53/);
});

test('missing or malformed fields are refused', () => {
  for (const change of [{ message: ' ' }, { email: 'jf@' }, { email: 'a@b.fr, c@d.fr' }, { fname: '', lname: '' }]) {
    assert.ok(buildContactEmail({ ...valid, ...change }).error);
  }
  assert.ok(buildContactEmail(null).error);
});

test('a line break cannot reach the subject', () => {
  assert.doesNotMatch(buildContactEmail({ ...valid, lname: 'X\r\nBcc: a@b.fr' }).email.subject, /[\r\n]/);
});

test('what a visitor types cannot add HTML to the email', () => {
  const { email } = buildContactEmail({ ...valid, lname: '<b>x</b>', message: 'a\n<img src=x onerror=1>' });
  assert.doesNotMatch(email.html, /<b>x|<img src=x/);
  assert.match(email.html, /a<br>&lt;img src=x/);
});
