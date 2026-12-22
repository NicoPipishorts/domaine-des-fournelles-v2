import { env } from './_lib/env.mjs';
import { buildContactEmail } from './_lib/contact.mjs';
import { buildContactReplyEmail, sendEmail } from './_lib/emails.mjs';
import { fetchSiteContent } from './_lib/site.mjs';
import { contactPageDefault } from '../src/content/site.js';

// The address the estate set in the admin, the one shown on the site
const getEstateEmail = async () => {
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

  const estateEmail = await getEstateEmail();

  // ponytail: no rate limit, only the honeypot. Add Turnstile if spam shows up.
  try {
    // ORDER_NOTIFY_EMAIL sends the messages elsewhere, for tests. Visitors never
    // see it: they reply to the estate.
    await sendEmail({ ...email, to: env.orderNotifyEmail || estateEmail });
  } catch (cause) {
    console.error('Contact form:', cause);
    return json({ error: 'The message could not be sent.' }, 502);
  }

  // The estate has the message: a failed acknowledgement is not the visitor's problem
  await sendEmail({ ...buildContactReplyEmail(payload.lang), to: email.replyTo, replyTo: estateEmail })
    .catch((cause) => console.error('Contact form, acknowledgement:', cause));

  return json({ ok: true });
}
