import { env } from './env.mjs';
import { contactPageDefault } from '../../src/content/site.js';
import { wineForPage } from '../../src/content/wines/pages.js';

// The look of the site, within what email apps can show: tables, inline styles,
// no web font, and a logo at a fixed address on the live site.
const SITE = 'https://www.domainedesfournelles.com';
const BLACK = '#151515';
const ORANGE = '#E98B2E';
const RED = '#9F2032';
const GREY = '#666666';
const FONT = "font-family:Roboto,'Helvetica Neue',Helvetica,Arial,sans-serif";

export async function sendEmail({ to, subject, html, text, replyTo }) {
  if (!env.resendApiKey || !env.orderFromEmail) {
    throw new Error('RESEND_API_KEY or ORDER_FROM_EMAIL is missing.');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    // Without a text, Resend makes one from the HTML
    body: JSON.stringify({ from: env.orderFromEmail, to: [to], reply_to: replyTo, subject, html, text }),
  });

  if (!response.ok) {
    throw new Error(`Resend refused the message (${response.status}): ${(await response.text()).slice(0, 300)}`);
  }
}

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const paragraph = (html, style = '') => `<p style="margin:0 0 18px;font-size:16px;line-height:1.6;${style}">${html}</p>`;
const small = (html) => paragraph(html, `margin:0;font-size:14px;color:${GREY};`);
const heading = (text) => `<h2 style="margin:30px 0 8px;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${RED};">${text}</h2>`;

const button = (label, url) => `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;"><tr>
  <td style="background-color:${ORANGE};"><a href="${escapeHtml(url)}" style="display:inline-block;padding:16px 30px;font-size:16px;font-weight:bold;color:${BLACK};text-decoration:none;">${label}</a></td>
</tr></table>`;

// rows: [label, value, link]
const details = (rows) => `
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:15px;line-height:1.5;">
${rows.filter(([, value]) => value).map(([label, value, link]) => `<tr>
  <td width="100" style="padding:6px 14px 6px 0;color:${GREY};vertical-align:top;">${label}</td>
  <td style="padding:6px 0;vertical-align:top;">${link ? `<a href="${escapeHtml(link)}" style="color:${BLACK};">${escapeHtml(value)}</a>` : escapeHtml(value).replace(/\n/g, '<br>')}</td>
</tr>`).join('')}
</table>`;

const phoneLink = (phone) => phone && `tel:${phone.replace(/[^+\d]/g, '')}`;

// One row per wine, marked with the colour it has on the site
const wineRows = (items, lang) => `
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 18px;">
${items.map((item) => `<tr>
  <td width="6" style="background-color:${wineForPage(item).light};border-bottom:4px solid #ffffff;font-size:0;">&nbsp;</td>
  <td style="padding:12px 14px;background-color:#f6f3ee;border-bottom:4px solid #ffffff;font-size:16px;line-height:1.4;">
    <strong>${escapeHtml(item.wineName?.[lang] || item.wineName?.fr || item.bottle)}</strong>
    <span style="font-size:14px;color:${GREY};">${escapeHtml([item.conditionnement, item.price].filter(Boolean).join(' · '))}</span>
  </td>
  <td align="right" style="padding:12px 14px;background-color:#f6f3ee;border-bottom:4px solid #ffffff;font-size:16px;font-weight:bold;white-space:nowrap;">× ${Number(item.quantity)}</td>
</tr>`).join('')}
</table>`;

// preview: the line shown next to the subject in the inbox
const layout = ({ lang, preview, title, body, reason }) => {
  const estate = contactPageDefault.left;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4efe8;">
<div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f4efe8;"><tr><td align="center" style="padding:24px 12px;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#ffffff;color:${BLACK};${FONT};">
    <tr><td style="padding:16px 28px;background-color:${BLACK};border-bottom:4px solid ${ORANGE};">
      <a href="${SITE}" style="color:#ffffff;font-size:18px;text-decoration:none;"><img src="${SITE}/email-logo.png" width="96" height="96" alt="Domaine des Fournelles" style="display:block;border:0;"></a>
    </td></tr>
    <tr><td style="padding:34px 28px 36px;">
      <h1 style="margin:0 0 22px;font-size:28px;font-weight:300;line-height:1.25;">${title}</h1>
      ${body}
    </td></tr>
    <tr><td style="padding:22px 28px;background-color:${BLACK};color:#d6d2cc;font-size:13px;line-height:1.7;">
      <strong style="color:#ffffff;">Domaine des Fournelles</strong><br>
      ${estate.addressLine1[lang]} ${estate.addressLine2[lang].replace(/,$/, '')}<br>
      Guillaume <a href="${phoneLink(estate.phoneGuillaume)}" style="color:#ffffff;">${estate.phoneGuillaume}</a><br>
      Mariannick <a href="${phoneLink(estate.phoneMariannick)}" style="color:#ffffff;">${estate.phoneMariannick}</a><br>
      <a href="${SITE}" style="color:#ffffff;">www.domainedesfournelles.com</a>
    </td></tr>
    <tr><td style="padding:14px 28px;background-color:#f4efe8;color:${GREY};font-size:12px;line-height:1.5;">${reason}</td></tr>
  </table>
</td></tr></table>
</body>
</html>`;
};

const pickLang = (lang) => (lang === 'en' ? 'en' : 'fr');

// ----- CONTACT -----

export const contactMessageHtml = ({ name, email, tel, message }) => layout({
  lang: 'fr',
  title: 'Nouveau message du site',
  preview: escapeHtml(message.slice(0, 120)),
  body: `
    <div style="margin:0 0 8px;padding:18px 20px;background-color:#f6f3ee;border-left:6px solid ${RED};font-size:16px;line-height:1.6;">${escapeHtml(message).replace(/\n/g, '<br>')}</div>
    ${heading('De la part de')}
    ${details([['Nom', name], ['E-mail', email, `mailto:${email}`], ['Téléphone', tel, phoneLink(tel)]])}
    <div style="height:22px;"></div>
    ${small('Répondez à cet e-mail : votre réponse part directement à cette personne.')}`,
  reason: 'Message envoyé depuis la page Contact du site.',
});

// Neither the name nor the message is repeated: anyone can type someone else's
// address in the form, and must not be able to write to them through us.
const contactReplyCopy = {
  fr: {
    subject: 'Nous avons bien reçu votre message',
    title: 'Merci pour votre message',
    hello: 'Bonjour,',
    text: 'Votre message est bien arrivé au domaine. Nous vous répondrons dès que possible.',
    call: 'Si c’est urgent, appelez-nous : nos numéros sont en bas de cet e-mail.',
    sign: 'À bientôt,<br>Guillaume et Mariannick Dumontet',
    button: 'Découvrir nos vins',
    reason: 'Vous recevez cet e-mail parce que votre adresse a été indiquée dans le formulaire de contact de notre site. Si ce n’était pas vous, ignorez-le.',
  },
  en: {
    subject: 'We have received your message',
    title: 'Thank you for your message',
    hello: 'Hello,',
    text: 'Your message has reached the estate. We will reply as soon as we can.',
    call: 'If it is urgent, please call us: our numbers are at the bottom of this email.',
    sign: 'See you soon,<br>Guillaume and Mariannick Dumontet',
    button: 'Discover our wines',
    reason: 'You are receiving this email because your address was entered in the contact form on our website. If it was not you, please ignore it.',
  },
};

export function buildContactReplyEmail(requestedLang) {
  const lang = pickLang(requestedLang);
  const copy = contactReplyCopy[lang];

  return {
    subject: `${copy.subject} | Domaine des Fournelles`,
    html: layout({
      lang,
      title: copy.title,
      preview: copy.text,
      body: `${paragraph(copy.hello)}${paragraph(copy.text)}${paragraph(copy.call)}${button(copy.button, `${SITE}/vins`)}${paragraph(copy.sign, 'margin:0;')}`,
      reason: copy.reason,
    }),
  };
}

// ----- ORDERS -----

const orderCopy = {
  fr: {
    confirmSubject: 'Confirmez votre demande de commande',
    confirmTitle: 'Plus qu’une étape',
    hello: 'Bonjour',
    confirmText: 'Merci pour votre demande. Confirmez-la avec le bouton ci-dessous : le domaine ne la reçoit qu’après.',
    confirmButton: 'Confirmer ma demande',
    selection: 'Votre sélection',
    confirmNote: 'Ce lien est valable 7 jours. Vous ne payez rien en ligne : le domaine vous répond avec la disponibilité, les frais de livraison et un devis.',
    receiptSubject: 'Votre demande est bien arrivée au domaine',
    receiptTitle: 'Votre demande est bien arrivée',
    receiptText: 'Le domaine a reçu votre demande. Nous revenons vers vous avec la disponibilité, les frais de livraison et un devis.',
    receiptNote: 'Rien n’a été prélevé. Pour changer votre demande, répondez à cet e-mail.',
    reason: 'Vous recevez cet e-mail parce que votre adresse a été indiquée dans une demande de commande sur notre site. Si ce n’était pas vous, ignorez-le.',
  },
  en: {
    confirmSubject: 'Confirm your order request',
    confirmTitle: 'One more step',
    hello: 'Hello',
    confirmText: 'Thank you for your request. Please confirm it with the button below: the estate only receives it after that.',
    confirmButton: 'Confirm my request',
    selection: 'Your selection',
    confirmNote: 'This link is valid for 7 days. You pay nothing online: the estate replies with availability, shipping costs and a quote.',
    receiptSubject: 'The estate has received your request',
    receiptTitle: 'We have received your request',
    receiptText: 'The estate has received your request. We will get back to you with availability, shipping costs and a quote.',
    receiptNote: 'Nothing has been charged. To change your request, reply to this email.',
    reason: 'You are receiving this email because your address was entered in an order request on our website. If it was not you, please ignore it.',
  },
};

// No name here, for the same reason as in the reply to a message
export function buildConfirmationRequestEmail({ order, confirmUrl }) {
  const lang = pickLang(order.lang);
  const copy = orderCopy[lang];

  return {
    subject: `${copy.confirmSubject} | Domaine des Fournelles`,
    html: layout({
      lang,
      title: copy.confirmTitle,
      preview: copy.confirmText,
      body: `${paragraph(`${copy.hello},`)}${paragraph(copy.confirmText)}${button(copy.confirmButton, confirmUrl)}${heading(copy.selection)}${wineRows(order.items, lang)}${small(copy.confirmNote)}`,
      reason: copy.reason,
    }),
  };
}

// What the link in that email opens, with the look of the emails
const confirmPageCopy = {
  fr: {
    confirmed: ['Merci, votre demande est confirmée', 'Le domaine l’a reçue et vous répond avec la disponibilité, les frais de livraison et un devis. Un récapitulatif vous attend dans votre boîte mail.'],
    already_confirmed: ['Demande déjà confirmée', 'Le domaine a bien votre demande et vous répond par e-mail. Vous n’avez rien d’autre à faire.'],
    expired: ['Ce lien n’est plus valable', 'Il était valable 7 jours. Vous pouvez refaire votre demande depuis la boutique.'],
    not_found: ['Ce lien n’est pas valable', 'Vérifiez qu’il est complet, ou refaites votre demande depuis la boutique.'],
    error: ['Votre demande n’est pas encore partie', 'Un problème est survenu de notre côté. Rouvrez le lien de l’e-mail dans quelques minutes, ou appelez-nous : nos numéros sont ci-dessous.'],
    button: 'Retour à la boutique',
  },
  en: {
    confirmed: ['Thank you, your request is confirmed', 'The estate has received it and will reply with availability, shipping costs and a quote. A summary is waiting in your inbox.'],
    already_confirmed: ['Request already confirmed', 'The estate has your request and will reply by email. There is nothing else to do.'],
    expired: ['This link has expired', 'It was valid for 7 days. You can make your request again from the shop.'],
    not_found: ['This link is not valid', 'Check that it is complete, or make your request again from the shop.'],
    error: ['Your request has not been sent yet', 'Something went wrong on our side. Open the link in the email again in a few minutes, or call us: our numbers are below.'],
    button: 'Back to the shop',
  },
};

export function buildConfirmPage({ status, lang: requestedLang }) {
  const lang = pickLang(requestedLang);
  const [title, text] = confirmPageCopy[lang][status];

  return layout({
    lang,
    title,
    preview: '',
    body: `${paragraph(text)}${button(confirmPageCopy[lang].button, '/boutique')}`,
    reason: '',
  });
}

export function buildCustomerReceiptEmail({ order }) {
  const lang = pickLang(order.lang);
  const copy = orderCopy[lang];

  return {
    subject: `${copy.receiptSubject} | Domaine des Fournelles`,
    html: layout({
      lang,
      title: copy.receiptTitle,
      preview: copy.receiptText,
      body: `${paragraph(`${copy.hello} ${escapeHtml(order.customer?.firstName)}`.trim() + ',')}${paragraph(copy.receiptText)}${heading(copy.selection)}${wineRows(order.items, lang)}${small(copy.receiptNote)}`,
      reason: copy.reason,
    }),
  };
}

export function buildEstateOrderEmail({ order }) {
  const customer = order.customer || {};
  const name = `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || customer.email;
  const bottles = order.items.reduce((total, item) => total + Number(item.quantity), 0);
  const count = `${bottles} bouteille${bottles > 1 ? 's' : ''}`;

  return {
    subject: `[Site Internet][Commande] ${name}, ${count}`,
    html: layout({
      lang: 'fr',
      title: `Nouvelle demande : ${count}`,
      preview: `De la part de ${escapeHtml(name)}`,
      body: `
        ${wineRows(order.items, 'fr')}
        ${heading('Client')}
        ${details([
          ['Nom', name],
          ['E-mail', customer.email, `mailto:${customer.email}`],
          ['Téléphone', customer.phone, phoneLink(customer.phone)],
          ['Livraison', [`${customer.postalCode || ''} ${customer.city || ''}`.trim(), customer.country].filter(Boolean).join(', ')],
          ['Remarques', customer.notes],
          ['Langue', pickLang(order.lang) === 'en' ? 'Anglais' : 'Français'],
        ])}
        <div style="height:22px;"></div>
        ${small('Répondez à cet e-mail avec la disponibilité, les frais de livraison et le devis : votre réponse part directement au client.')}`,
      reason: 'Demande envoyée depuis la boutique du site et confirmée par le client.',
    }),
  };
}
