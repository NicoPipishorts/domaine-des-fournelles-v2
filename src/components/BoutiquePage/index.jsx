import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import useWines, { wineColors } from '../WinesPage/useWines';
import './styles.scss';

import logo from '../../assets/images/PageLogo-B.png';
import IconBoutique from '../../assets/icons/boutique-w.png';
import { contactPageDefault } from '../../content/site';
import { fetchSiteContent } from '../../supabase/site';

const CART_STORAGE_KEY = 'domaine-des-fournelles-boutique-cart';
const REQUEST_STORAGE_KEY = 'domaine-des-fournelles-boutique-request';
const CART_STEP_STORAGE_KEY = 'domaine-des-fournelles-boutique-step';

const emptyRequestForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  postalCode: '',
  country: '',
  notes: '',
};

const content = {
  fr: {
    title: 'Préparez votre demande de commande',
    intro: "Ajoutez les cuvées souhaitées à votre panier. La demande est ensuite envoyée au domaine, qui vous répondra avec les délais et les frais de livraison selon votre localisation.",
    cartButton: 'Voir le panier',
    cartTitle: 'Votre sélection',
    cartSubtitle: 'Panier temporaire enregistré localement sur cet appareil.',
    stepSelection: 'Sélection',
    stepProcedure: 'Procédure',
    stepDetails: 'Coordonnées',
    step1Title: 'Vérifiez votre sélection',
    step1Intro: 'Ajustez les quantités avant de passer à la demande.',
    step2Title: 'Comment la demande est traitée',
    step2Intro: 'Aucun paiement en ligne. Vous confirmez votre demande par e-mail, puis le domaine vous répond directement avec un devis.',
    step2Bullet1: 'Vous envoyez une demande de commande, pas un paiement.',
    step2Bullet2: 'Vous recevez un e-mail avec un bouton pour la confirmer.',
    step2Bullet3: 'Une fois confirmée, elle part au domaine et vous en recevez une copie.',
    step2Bullet4: 'Le domaine vous répond avec la disponibilité, les frais de livraison et un devis.',
    emptyCart: "Aucune bouteille sélectionnée pour l'instant.",
    clearCart: 'Vider le panier',
    requestTitle: 'Coordonnées pour la demande',
    requestSubtitle: "Ces informations permettent au domaine de vous recontacter avec la disponibilité et l'estimation de livraison.",
    addToCart: 'Ajouter au panier',
    inCart: 'Déjà dans le panier',
    quantity: 'Qté',
    bottleSize: 'Format',
    noPrice: 'Tarif sur demande',
    requestButton: 'Envoyer ma demande',
    sending: 'Envoi en cours…',
    sentTitle: 'Plus qu’une étape : confirmez par e-mail',
    sentBefore: 'Nous venons d’écrire à ',
    sentAfter: '. Ouvrez cet e-mail et appuyez sur « Confirmer ma demande » : le domaine ne la reçoit qu’après.',
    sentHint: 'Rien reçu après quelques minutes ? Regardez dans les courriers indésirables, ou corrigez votre adresse e-mail.',
    changeEmail: 'Corriger l’e-mail',
    done: 'Terminer',
    errorBefore: "Votre demande n'a pas pu être envoyée. ",
    errorMail: 'Envoyez-la depuis votre messagerie',
    errorMiddle: ', ou ',
    errorCall: 'appelez-nous',
    backButton: 'Retour',
    continueButton: 'Continuer',
    pricePending: 'Prix communiqué au retour du domaine.',
    productFallback: 'Visuel produit',
    openCart: 'Ouvrir le panier',
    fieldFirstName: 'Prénom',
    fieldLastName: 'Nom',
    fieldEmail: 'E-mail',
    fieldPhone: 'Téléphone',
    fieldCity: 'Ville',
    fieldPostalCode: 'Code postal',
    fieldCountry: 'Pays',
    fieldNotes: 'Informations complémentaires',
    requestHint: 'Aucun paiement en ligne. Vous recevrez un e-mail pour confirmer votre demande.',
    price: 'Prix',
    addOne: 'Ajouter une bouteille :',
    removeOne: 'Retirer une bouteille :',
    removeAll: 'Supprimer du panier :',
    closeCart: 'Fermer le panier',
    bottles: ['bouteille', 'bouteilles'],
  },
  en: {
    title: 'Prepare your order request',
    intro: 'Add the wines you want to your cart. The estate will then reply with lead time and shipping costs based on your location.',
    cartButton: 'View cart',
    cartTitle: 'Your selection',
    cartSubtitle: 'Temporary cart stored locally on this device.',
    stepSelection: 'Selection',
    stepProcedure: 'Process',
    stepDetails: 'Details',
    step1Title: 'Review your selection',
    step1Intro: 'Adjust quantities before moving to the request.',
    step2Title: 'How the request works',
    step2Intro: 'No online payment. You confirm your request by email, then the estate replies directly with a quote.',
    step2Bullet1: 'You send an order request, not a payment.',
    step2Bullet2: 'You receive an email with a button to confirm it.',
    step2Bullet3: 'Once confirmed, it goes to the estate and you receive a copy.',
    step2Bullet4: 'The estate replies with availability, shipping costs and a quote.',
    emptyCart: 'No bottles selected yet.',
    clearCart: 'Clear cart',
    requestTitle: 'Contact details for the request',
    requestSubtitle: 'These details let the estate reply with availability and delivery estimate.',
    addToCart: 'Add to cart',
    inCart: 'Already in cart',
    quantity: 'Qty',
    bottleSize: 'Format',
    noPrice: 'Price on request',
    requestButton: 'Send my request',
    sending: 'Sending…',
    sentTitle: 'One more step: confirm by email',
    sentBefore: 'We have just written to ',
    sentAfter: '. Open that email and press “Confirm my request”: the estate only receives it after that.',
    sentHint: 'Nothing after a few minutes? Check your spam folder, or correct your email address.',
    changeEmail: 'Correct my email',
    done: 'Done',
    errorBefore: 'Your request could not be sent. ',
    errorMail: 'Send it from your own email',
    errorMiddle: ', or ',
    errorCall: 'call us',
    backButton: 'Back',
    continueButton: 'Continue',
    pricePending: 'Price confirmed by the estate after review.',
    productFallback: 'Product visual',
    openCart: 'Open the cart',
    fieldFirstName: 'First name',
    fieldLastName: 'Last name',
    fieldEmail: 'Email',
    fieldPhone: 'Phone',
    fieldCity: 'City',
    fieldPostalCode: 'Postal code',
    fieldCountry: 'Country',
    fieldNotes: 'Additional details',
    requestHint: 'No online payment. You will receive an email to confirm your request.',
    price: 'Price',
    addOne: 'Add a bottle:',
    removeOne: 'Remove a bottle:',
    removeAll: 'Remove from cart:',
    closeCart: 'Close the cart',
    bottles: ['bottle', 'bottles'],
  },
};

const readLocalStorage = (key, fallback) => {
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const rawValue = window.localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : fallback;
  } catch (_error) {
    return fallback;
  }
};

const allowedSteps = ['selection', 'procedure', 'details'];

const persistLocalStorage = (key, value) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
};

const clipText = (value, maxLength = 140) => {
  if (!value) {
    return '';
  }

  return value.length > maxLength ? `${value.slice(0, value.lastIndexOf(' ', maxLength))}…` : value;
};

const getLocalizedWineName = (wine, lang) => wine?.wineName?.[lang] || wine?.wineName?.fr || wine?.bottle || '';

const ProductCard = ({ copy, lang, wine, chosen, onAdd }) => {
  const [quantity, setQuantity] = useState(1);
  const localizedName = getLocalizedWineName(wine, lang);
  const localizedDescription = wine?.desc?.[lang] || wine?.desc?.fr || '';

  const handleAdd = () => {
    onAdd(quantity);
    setQuantity(1);
  };

  return (
    <article
      className={`boutique__card${chosen ? ' boutique__card--chosen' : ''}`}
      id={wine.bottle}
      style={wineColors(wine)}
    >
      <div className="boutique__card-media">
        {wine.image ? (
          <img src={wine.image} alt="" loading="lazy" />
        ) : (
          <div className="boutique__card-placeholder">
            <img src={logo} alt={copy.productFallback} />
          </div>
        )}
      </div>

      <div className="boutique__card-body">
        <div className="boutique__card-copy">
          <p className="boutique__card-appel">{wine.appel}</p>
          <h2><Link to={`/vins/${wine.slug}`}>{localizedName}</Link></h2>
          <p className="boutique__card-description">{clipText(localizedDescription)}</p>
        </div>

        <div className="boutique__card-meta">
          <div>
            <span>{copy.bottleSize}</span>
            <strong>{wine.conditionnement}</strong>
          </div>
          {wine.price ? (
            <div>
              <span>{copy.price}</span>
              <strong>{wine.price}</strong>
            </div>
          ) : null}
          <div className="boutique__quantity-control boutique__quantity-control--compact">
            <button
              type="button"
              aria-label={`${copy.removeOne} ${localizedName}`}
              aria-disabled={quantity === 1}
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
            >
              -
            </button>
            <span aria-live="polite"><span className="visually-hidden">{copy.quantity} </span>{quantity}</span>
            <button type="button" aria-label={`${copy.addOne} ${localizedName}`} onClick={() => setQuantity(quantity + 1)}>
              +
            </button>
          </div>
        </div>

        <div className="boutique__card-actions">
          <button type="button" className="cta cta--wine" onClick={handleAdd}>
            <img src={IconBoutique} alt="" />
            <span>{copy.addToCart}<span className="visually-hidden"> : {localizedName}</span></span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const CartIcon = () => (
  <svg
    className="boutique__cart-icon"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 4H5L7.2 14.2C7.32 14.76 7.81 15.16 8.38 15.16H17.9C18.47 15.16 18.96 14.77 19.08 14.22L20.4 8.16H6.1"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 19.5C9.5 20.05 9.05 20.5 8.5 20.5C7.95 20.5 7.5 20.05 7.5 19.5C7.5 18.95 7.95 18.5 8.5 18.5C9.05 18.5 9.5 18.95 9.5 19.5Z"
      fill="currentColor"
    />
    <path
      d="M18.5 19.5C18.5 20.05 18.05 20.5 17.5 20.5C16.95 20.5 16.5 20.05 16.5 19.5C16.5 18.95 16.95 18.5 17.5 18.5C18.05 18.5 18.5 18.95 18.5 19.5Z"
      fill="currentColor"
    />
  </svg>
);

const CartItem = ({ copy, item, wine, lang, onDecrease, onIncrease, onRemove }) => (
  <li className="boutique__cart-item">
    <div className="boutique__cart-item-copy">
      <strong>{getLocalizedWineName(wine, lang)}</strong>
      <span>{wine?.price || copy.pricePending}</span>
    </div>
    <div className="boutique__cart-item-actions">
      <div className="boutique__quantity-control boutique__quantity-control--compact">
        <button type="button" onClick={onDecrease} aria-label={`${copy.removeOne} ${getLocalizedWineName(wine, lang)}`}>
          -
        </button>
        <span>{item.quantity}</span>
        <button type="button" onClick={onIncrease} aria-label={`${copy.addOne} ${getLocalizedWineName(wine, lang)}`}>
          +
        </button>
      </div>
      <button type="button" className="boutique__text-action" aria-label={`${copy.removeAll} ${getLocalizedWineName(wine, lang)}`} onClick={onRemove}>
        ×
      </button>
    </div>
  </li>
);

const BoutiquePage = ({ lang = 'fr' }) => {
  const copy = content[lang] || content.fr;
  const { wines } = useWines();
  const chosenBottle = useLocation().hash.slice(1);
  const [cart, setCart] = useState(() => readLocalStorage(CART_STORAGE_KEY, []));
  const [requestForm, setRequestForm] = useState(() => readLocalStorage(REQUEST_STORAGE_KEY, emptyRequestForm));
  const [cartStep, setCartStep] = useState(() => {
    const storedStep = readLocalStorage(CART_STEP_STORAGE_KEY, 'selection');
    return allowedSteps.includes(storedStep) ? storedStep : 'selection';
  });
  const cartDialog = useRef(null);
  const openCart = () => cartDialog.current.showModal();
  const closeCart = () => cartDialog.current.close();
  const [recipientEmail, setRecipientEmail] = useState(contactPageDefault.left.email);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState('idle'); // idle, sending, sent, error

  // "/boutique#Elixir", from a wine page, opens on that wine, ready for "+"
  useEffect(() => {
    const card = chosenBottle && document.getElementById(chosenBottle);

    if (card) {
      card.scrollIntoView({ block: 'center' });
      card.querySelector('.boutique__quantity-control button:last-child').focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    persistLocalStorage(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    persistLocalStorage(REQUEST_STORAGE_KEY, requestForm);
  }, [requestForm]);

  useEffect(() => {
    persistLocalStorage(CART_STEP_STORAGE_KEY, cartStep);
  }, [cartStep]);

  useEffect(() => {
    let ignore = false;

    fetchSiteContent('contact_page')
      .then((data) => {
        if (!ignore) {
          setRecipientEmail(data?.left?.email || contactPageDefault.left.email);
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  );

  const winesByBottle = useMemo(
    () => wines.reduce((accumulator, wine) => {
      accumulator[wine.bottle] = wine;
      return accumulator;
    }, {}),
    [wines],
  );

  const cartDetailed = useMemo(
    () => cart
      .map((item) => ({
        ...item,
        wine: winesByBottle[item.bottle],
      }))
      .filter((item) => item.wine),
    [cart, winesByBottle],
  );

  const updateCart = (nextCart) => {
    setCart(nextCart.filter((item) => item.quantity > 0));
  };

  const changeQuantity = (bottle, delta) => {
    const existingItem = cart.find((item) => item.bottle === bottle);

    if (!existingItem && delta > 0) {
      updateCart([...cart, { bottle, quantity: delta }]);
      return;
    }

    const nextCart = cart
      .map((item) => (
        item.bottle === bottle ? { ...item, quantity: item.quantity + delta } : item
      ));

    updateCart(nextCart);
  };

  const handleAddToCart = (bottle, quantity) => {
    changeQuantity(bottle, quantity);
    setStatus('idle');
    setCartStep('selection');
    openCart();
  };

  const handleRequestField = (field, value) => {
    setRequestForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const requestSummary = useMemo(() => {
    const summaryLines = cartDetailed.map(({ quantity, wine }) => {
      const wineName = getLocalizedWineName(wine, lang);
      return `- ${wineName} x ${quantity}${wine.price ? ` (${wine.price})` : ''}`;
    });

    const customerLines = [
      `${copy.fieldFirstName}: ${requestForm.firstName || '-'}`,
      `${copy.fieldLastName}: ${requestForm.lastName || '-'}`,
      `${copy.fieldEmail}: ${requestForm.email || '-'}`,
      `${copy.fieldPhone}: ${requestForm.phone || '-'}`,
      `${copy.fieldCity}: ${requestForm.city || '-'}`,
      `${copy.fieldPostalCode}: ${requestForm.postalCode || '-'}`,
      `${copy.fieldCountry}: ${requestForm.country || '-'}`,
    ];

    const notesLine = requestForm.notes ? `${copy.fieldNotes}: ${requestForm.notes}` : '';

    return [
      lang === 'fr' ? 'Demande de commande boutique' : 'Shop order request',
      '',
      ...customerLines,
      '',
      lang === 'fr' ? 'Sélection client :' : 'Customer selection:',
      ...summaryLines,
      '',
      notesLine,
    ].filter(Boolean).join('\n');
  }, [cartDetailed, copy, lang, requestForm]);

  // When the site cannot send the request, the visitor still can
  const mailto = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `${lang === 'fr' ? 'Demande de commande' : 'Order request'} - ${requestForm.firstName} ${requestForm.lastName}`.trim(),
  )}&body=${encodeURIComponent(requestSummary)}`;

  // The step just left takes the button pressed with it: move on to the title
  const focusTitle = () => requestAnimationFrame(() => {
    cartDialog.current.scrollTop = 0;
    cartDialog.current.querySelector('.boutique__request-head h3')?.focus();
  });

  const handleRequestSubmit = async (event) => {
    event.preventDefault();
    setStatus('sending');

    try {
      const response = await fetch('/api/order/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: requestForm,
          items: cartDetailed.map(({ bottle, quantity }) => ({ bottle, quantity })),
          lang,
          website,
        }),
      });
      // A page served in place of the function would also answer 200
      const result = response.ok ? await response.json() : null;

      if (!result?.ok) {
        throw new Error(`Order request: ${response.status}`);
      }

      setStatus('sent');
      focusTitle();
    } catch (_error) {
      setStatus('error');
    }
  };

  // The cart is kept until then, in case the address has to be corrected
  const handleCartClose = () => {
    if (status === 'sent') {
      updateCart([]);
      setCartStep('selection');
    }

    if (status !== 'sending') {
      setStatus('idle');
    }
  };

  const steps = [
    { id: 'selection', label: copy.stepSelection },
    { id: 'procedure', label: copy.stepProcedure },
    { id: 'details', label: copy.stepDetails },
  ];

  // An emptied cart always goes back to the first step
  const activeStep = cartDetailed.length ? cartStep : 'selection';
  const isSent = status === 'sent' && activeStep === 'details';
  const currentStepIndex = steps.findIndex((step) => step.id === activeStep);

  const goToStep = (nextStep) => {
    if (!allowedSteps.includes(nextStep)) {
      return;
    }

    if (!cartDetailed.length && nextStep !== 'selection') {
      return;
    }

    setCartStep(nextStep);
    setStatus('idle');
    focusTitle();
  };

  const bottleCount = `${cartCount} ${copy.bottles[cartCount > 1 ? 1 : 0]}`;

  return (
    <>
      <NavBar lang={lang} />

      <main className="boutique__page">
        <PageLogo className="boutique__logo" />
        <header className="boutique__hero">
          <div className="boutique__hero-copy">
            <h1>{copy.title}</h1>
            <p>{copy.intro}</p>
          </div>

          <button type="button" className="boutique__cart-trigger" aria-label={`${copy.openCart}, ${bottleCount}`} onClick={openCart}>
            <CartIcon />
            <strong>{cartCount}</strong>
          </button>
        </header>

        <section className="boutique__catalog">
          {wines.map((wine) => (
            <ProductCard
              key={wine.bottle}
              copy={copy}
              lang={lang}
              wine={wine}
              chosen={wine.bottle === chosenBottle}
              onAdd={(quantity) => handleAddToCart(wine.bottle, quantity)}
            />
          ))}
        </section>
      </main>

      <dialog
        ref={cartDialog}
        className="boutique__cart-panel"
        aria-labelledby="boutique-cart-title"
        onClick={(event) => { if (event.target === event.currentTarget) closeCart(); }}
        onClose={handleCartClose}
      >
        <div className="boutique__cart-content">
          <div className="boutique__cart-head">
            <div>
              <h2 id="boutique-cart-title">{copy.cartTitle}</h2>
              <p>{copy.cartSubtitle}</p>
            </div>
            <button type="button" className="boutique__text-action" aria-label={copy.closeCart} onClick={closeCart}>
              ×
            </button>
          </div>
          <div className="boutique__stepper">
            {steps.map((step, index) => (
              <button
                key={step.id}
                type="button"
                className={`boutique__step${activeStep === step.id ? ' boutique__step--active' : ''}${index < currentStepIndex ? ' boutique__step--complete' : ''}`}
                aria-current={activeStep === step.id ? 'step' : undefined}
                onClick={() => goToStep(step.id)}
                disabled={status === 'sending' || (!cartDetailed.length && step.id !== 'selection')}
              >
                <span>{index + 1}</span>
                <strong>{step.label}</strong>
              </button>
            ))}
          </div>

          {activeStep === 'selection' ? (
            <>
              <div className="boutique__cart-summary">
                <span>{bottleCount}</span>
                <button type="button" className="boutique__secondary-action" onClick={() => updateCart([])} disabled={!cartCount}>
                  {copy.clearCart}
                </button>
              </div>

              <div className="boutique__step-panel">
                <div className="boutique__request-head">
                  <h3 tabIndex="-1">{copy.step1Title}</h3>
                  <p>{copy.step1Intro}</p>
                </div>

                {cartDetailed.length ? (
                  <ul className="boutique__cart-list">
                    {cartDetailed.map(({ bottle, quantity, wine }) => (
                      <CartItem
                        key={bottle}
                        copy={copy}
                        item={{ bottle, quantity }}
                        wine={wine}
                        lang={lang}
                        onDecrease={() => changeQuantity(bottle, -1)}
                        onIncrease={() => changeQuantity(bottle, 1)}
                        onRemove={() => updateCart(cart.filter((item) => item.bottle !== bottle))}
                      />
                    ))}
                  </ul>
                ) : (
                  <div className="boutique__cart-empty">{copy.emptyCart}</div>
                )}

                <div className="boutique__request-actions">
                  <button type="button" className="boutique__primary-action" onClick={() => goToStep('procedure')} disabled={!cartDetailed.length}>
                    {copy.continueButton}
                  </button>
                </div>
              </div>
            </>
          ) : null}

          {activeStep === 'procedure' ? (
            <div className="boutique__step-panel">
              <div className="boutique__request-head">
                <h3 tabIndex="-1">{copy.step2Title}</h3>
                <p>{copy.step2Intro}</p>
              </div>

              <ul className="boutique__procedure-list">
                <li>{copy.step2Bullet1}</li>
                <li>{copy.step2Bullet2}</li>
                <li>{copy.step2Bullet3}</li>
                <li>{copy.step2Bullet4}</li>
              </ul>

              <div className="boutique__request-actions">
                <button type="button" className="boutique__secondary-action" onClick={() => goToStep('selection')}>
                  {copy.backButton}
                </button>
                <button type="button" className="boutique__primary-action" onClick={() => goToStep('details')}>
                  {copy.continueButton}
                </button>
              </div>
            </div>
          ) : null}

          {isSent ? (
            <div className="boutique__step-panel">
              <div className="boutique__request-head">
                <h3 tabIndex="-1">{copy.sentTitle}</h3>
                <p>{copy.sentBefore}<strong className="boutique__sent-address">{requestForm.email}</strong>{copy.sentAfter}</p>
                <p>{copy.sentHint}</p>
              </div>

              <div className="boutique__request-actions">
                <button type="button" className="boutique__secondary-action" onClick={() => goToStep('details')}>
                  {copy.changeEmail}
                </button>
                <button type="button" className="boutique__primary-action" onClick={closeCart}>
                  {copy.done}
                </button>
              </div>
            </div>
          ) : null}

          {activeStep === 'details' && !isSent ? (
            <form className="boutique__request-form boutique__step-panel" onSubmit={handleRequestSubmit}>
              <div className="boutique__request-head">
                <h3 tabIndex="-1">{copy.requestTitle}</h3>
                <p>{copy.requestSubtitle}</p>
              </div>

              <div className="boutique__request-grid boutique__request-grid--two">
                <label>
                  <span>{copy.fieldFirstName}</span>
                  <input autoComplete="given-name" required maxLength="120" value={requestForm.firstName} onChange={(event) => handleRequestField('firstName', event.target.value)} />
                </label>
                <label>
                  <span>{copy.fieldLastName}</span>
                  <input autoComplete="family-name" required maxLength="120" value={requestForm.lastName} onChange={(event) => handleRequestField('lastName', event.target.value)} />
                </label>
              </div>

              <div className="boutique__request-grid boutique__request-grid--two">
                <label>
                  <span>{copy.fieldEmail}</span>
                  <input type="email" autoComplete="email" required maxLength="200" value={requestForm.email} onChange={(event) => handleRequestField('email', event.target.value)} />
                </label>
                <label>
                  <span>{copy.fieldPhone}</span>
                  <input type="tel" autoComplete="tel" maxLength="60" value={requestForm.phone} onChange={(event) => handleRequestField('phone', event.target.value)} />
                </label>
              </div>

              <div className="boutique__request-grid boutique__request-grid--three">
                <label>
                  <span>{copy.fieldCity}</span>
                  <input autoComplete="address-level2" maxLength="120" value={requestForm.city} onChange={(event) => handleRequestField('city', event.target.value)} />
                </label>
                <label>
                  <span>{copy.fieldPostalCode}</span>
                  <input autoComplete="postal-code" required maxLength="20" value={requestForm.postalCode} onChange={(event) => handleRequestField('postalCode', event.target.value)} />
                </label>
                <label>
                  <span>{copy.fieldCountry}</span>
                  <input autoComplete="country-name" required maxLength="120" value={requestForm.country} onChange={(event) => handleRequestField('country', event.target.value)} />
                </label>
              </div>

              <label className="boutique__request-field boutique__request-field--full">
                <span>{copy.fieldNotes}</span>
                <textarea
                  rows="4"
                  maxLength="2000"
                  value={requestForm.notes}
                  onChange={(event) => handleRequestField('notes', event.target.value)}
                />
              </label>

              {/* Trap for bots, hidden from everyone else */}
              <div hidden>
                <input type="text" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" value={website} onChange={(event) => setWebsite(event.target.value)} />
              </div>

              <p className="boutique__request-hint">{copy.requestHint}</p>

              <div role="alert">
                {status === 'error' ? (
                  <p className="boutique__error">
                    {copy.errorBefore}<a href={mailto}>{copy.errorMail}</a>{copy.errorMiddle}<Link to="/contact">{copy.errorCall}</Link>.
                  </p>
                ) : null}
              </div>

              <div className="boutique__request-actions">
                <button type="button" className="boutique__secondary-action" disabled={status === 'sending'} onClick={() => goToStep('procedure')}>
                  {copy.backButton}
                </button>

                <button type="submit" className="boutique__primary-action" disabled={status === 'sending'}>
                  {status === 'sending' ? copy.sending : copy.requestButton}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </dialog>
    </>
  );
};

export default BoutiquePage;
