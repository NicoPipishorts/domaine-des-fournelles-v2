import { contactMessageHtml } from './emails.mjs';

export const line = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export const isEmail = (value) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(value);

// Returns { error } or { email } (what to send to the estate).
export function buildContactEmail(payload) {
  const name = `${line(payload?.fname, 120)} ${line(payload?.lname, 120)}`.trim();
  const email = line(payload?.email, 200);
  const tel = line(payload?.tel, 60);
  const message = String(payload?.message ?? '').trim().slice(0, 5000);

  if (!name || !message || !isEmail(email)) {
    return { error: 'Name, a valid email and a message are required.' };
  }

  return {
    email: {
      replyTo: email,
      subject: `[Site Internet][Contact] ${name}`,
      text: [`Nom : ${name}`, `E-mail : ${email}`, `Téléphone : ${tel || '-'}`, '', message].join('\n'),
      html: contactMessageHtml({ name, email, tel, message }),
    },
  };
}
