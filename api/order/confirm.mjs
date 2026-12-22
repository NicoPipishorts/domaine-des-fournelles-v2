import { env } from '../_lib/env.mjs';
import {
  buildConfirmPage, buildCustomerReceiptEmail, buildEstateOrderEmail, sendEmail,
} from '../_lib/emails.mjs';
import { confirmOrder, reopenOrder } from '../_lib/orders.mjs';
import { getEstateEmail } from '../_lib/site.mjs';

const codes = { confirmed: 200, already_confirmed: 200, expired: 410, not_found: 404, error: 500 };

const page = (status, lang) => new Response(buildConfirmPage({ status, lang }), {
  status: codes[status],
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  },
});

// The link in the confirmation email: this is when the estate gets the order.
// ponytail: some mailboxes open links to scan them, which confirms too. Add a
// button on the page if the estate receives orders nobody confirmed.
export async function GET(request) {
  const token = new URL(request.url).searchParams.get('token') || '';
  let result;

  try {
    result = await confirmOrder(token);
  } catch (cause) {
    console.error('Order confirmation:', cause);
    return page('error');
  }

  const { status, order } = result;

  if (status !== 'confirmed') {
    return page(status, order?.lang);
  }

  const estateEmail = await getEstateEmail();

  try {
    // ORDER_NOTIFY_EMAIL sends the orders elsewhere, for tests
    await sendEmail({
      ...buildEstateOrderEmail({ order }),
      to: env.orderNotifyEmail || estateEmail,
      replyTo: order.customer.email,
    });
  } catch (cause) {
    console.error('Order confirmation, estate:', cause);
    await reopenOrder(token).catch((error) => console.error(`Order ${order.id} is marked confirmed but was not sent:`, error));
    return page('error', order.lang);
  }

  // The estate has the order: a failed receipt is not the visitor's problem
  await sendEmail({ ...buildCustomerReceiptEmail({ order }), to: order.customer.email, replyTo: estateEmail })
    .catch((cause) => console.error('Order confirmation, receipt:', cause));

  return page('confirmed', order.lang);
}
