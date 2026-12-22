import { isEmail, line } from './contact.mjs';
import { getAdminClient } from './site.mjs';

const CONFIRM_DAYS = 7;

// wines: the rows of the wines on sale. Returns { error } or { order }, ready to store.
export function buildOrder(payload, wines) {
  const raw = payload?.customer;
  const customer = {
    firstName: line(raw?.firstName, 120),
    lastName: line(raw?.lastName, 120),
    email: line(raw?.email, 200),
    phone: line(raw?.phone, 60),
    city: line(raw?.city, 120),
    postalCode: line(raw?.postalCode, 20),
    country: line(raw?.country, 120),
    notes: String(raw?.notes ?? '').trim().slice(0, 2000),
  };

  if (!`${customer.firstName}${customer.lastName}` || !isEmail(customer.email)) {
    return { error: 'Name and a valid email are required.' };
  }

  const requested = Array.isArray(payload?.items) ? payload.items.slice(0, 50) : [];
  const items = requested.map((item) => {
    const wine = wines.find((row) => row.bottle === item?.bottle);
    const quantity = Number(item?.quantity);

    return wine && Number.isInteger(quantity) && quantity > 0 && quantity <= 999 && {
      bottle: wine.bottle,
      quantity,
      wineName: wine.wine_name,
      price: wine.price || '',
      conditionnement: wine.conditionnement || '',
    };
  });

  // Never drop a line in silence: the estate would answer a different order
  if (!items.length || !items.every(Boolean)) {
    return { error: 'The selection is empty or has an unknown wine.' };
  }

  return { order: { customer, items, lang: payload.lang === 'en' ? 'en' : 'fr' } };
}

const run = async (query) => {
  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
};

export const fetchWinesOnSale = () => run(
  getAdminClient().from('wines').select('bottle, wine_name, price, conditionnement'),
);

export const saveOrder = (order) => run(
  getAdminClient().from('order_requests').insert(order).select().single(),
);

// Marks the order as confirmed. Only one call can get "confirmed" back, so a
// link opened twice does not send the order twice.
export async function confirmOrder(token) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) {
    return { status: 'not_found' };
  }

  const orders = getAdminClient().from('order_requests');
  const oldest = new Date(Date.now() - CONFIRM_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const confirmed = await run(
    orders
      .update({ status: 'confirmed', confirmed_at: new Date().toISOString() })
      .eq('token', token)
      .eq('status', 'pending')
      .gt('created_at', oldest)
      .select()
      .maybeSingle(),
  );

  if (confirmed) {
    return { status: 'confirmed', order: confirmed };
  }

  const order = await run(getAdminClient().from('order_requests').select().eq('token', token).maybeSingle());

  if (!order) {
    return { status: 'not_found' };
  }

  return { status: order.status === 'confirmed' ? 'already_confirmed' : 'expired', order };
}

// The estate did not get the email: the link must work again
export const reopenOrder = (token) => run(
  getAdminClient().from('order_requests').update({ status: 'pending', confirmed_at: null }).eq('token', token),
);
