import { env } from './_lib/env.mjs';
import { buildContactEmail } from './_lib/contact.mjs';
import { fetchSiteContent } from './_lib/site.mjs';
import { contactPageDefault } from '../src/content/site.js';

// The address the estate set in the admin, unless ORDER_NOTIFY_EMAIL overrides it.
const getEstateEmail = async () => {
  if (env.orderNotifyEmail) {
    return env.orderNotifyEmail;
  }

  const content = await fetchSiteContent().catch(() => null);
  return content?.contact_page?.left?.email || contactPageDefault.left.email;
};

const json = (payload, status = 200) => Response.json(payload, { status });

export async function POST(request) {
  const payload = await request.json().catch(() => null);

  // Hidden field that only bots fill in: pretend it worked.
  if (payload?.website) {
    return json({ ok: true });
  }

  const { email, error } = buildContactEmail(payload);

  if (error) {
    return json({ error }, 400);
  }

  if (!env.resendApiKey || !env.orderFromEmail) {
    console.error('Contact form: RESEND_API_KEY or ORDER_FROM_EMAIL is missing.');
    return json({ error: 'Email is not configured.' }, 503);
  }

  // ponytail: no rate limit, only the honeypot. Add Turnstile if spam shows up.
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.orderFromEmail,
      to: [await getEstateEmail()],
      reply_to: email.replyTo,
      subject: email.subject,
      text: email.text,
    }),
  }).catch((cause) => ({ ok: false, status: 0, text: async () => String(cause) }));

  if (!response.ok) {
    console.error('Contact form: Resend refused the message.', response.status, await response.text());
    return json({ error: 'The message could not be sent.' }, 502);
  }

  return json({ ok: true });
}
