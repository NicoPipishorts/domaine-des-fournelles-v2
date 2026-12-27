import { isBot } from '../_lib/bots.mjs';
import { env } from '../_lib/env.mjs';
import { buildConfirmationRequestEmail, sendEmail } from '../_lib/emails.mjs';
import { buildOrder, fetchWinesOnSale, saveOrder } from '../_lib/orders.mjs';

const json = (payload, status = 200) => Response.json(payload, { status });

// The shop's last step: keeps the request and asks the visitor to confirm it by email
export async function POST(request) {
  const payload = await request.json().catch(() => null);

  // Hidden field that only bots fill in: pretend it worked.
  if (payload?.website) {
    return json({ ok: true });
  }

  if (await isBot()) {
    return json({ error: 'Automated request refused.' }, 403);
  }

  try {
    const { order, error } = buildOrder(payload, await fetchWinesOnSale());

    if (error) {
      return json({ error }, 400);
    }

    const saved = await saveOrder(order);
    const origin = env.publicSiteUrl || new URL(request.url).origin;
    const confirmUrl = `${origin}/api/order/confirm?token=${saved.token}`;

    await sendEmail({ ...buildConfirmationRequestEmail({ order: saved, confirmUrl }), to: saved.customer.email });
  } catch (cause) {
    console.error('Order request:', cause);
    return json({ error: 'The request could not be sent.' }, 502);
  }

  return json({ ok: true });
}
