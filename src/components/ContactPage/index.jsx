// -- IMPORT NPM
import { useEffect, useRef, useState } from 'react';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import MailAway from './MailAway';
import PisarLink from './PisarLink';

// -- IMPORT ASSETS
import './styles.scss';
import { fetchSiteContent, publishedSiteContent } from '../../supabase/site';

const DIRECTIONS_URL = 'https://www.google.com/maps/dir/?api=1&destination=46.10987668364198,4.6699302204054645';

const emptyForm = { fname: '', lname: '', tel: '', email: '', message: '', website: '' };

const copy = {
  fr: {
    optional: 'facultatif',
    sending: 'Envoi en cours…',
    errorBefore: "Votre message n'a pas pu être envoyé. ",
    errorMail: 'Envoyez-le depuis votre messagerie',
    errorAfter: ', ou appelez-nous.',
    mailSubject: 'Message depuis le site',
    directions: 'Itinéraire vers le domaine',
    newTab: 'nouvel onglet',
  },
  en: {
    optional: 'optional',
    sending: 'Sending…',
    errorBefore: 'Your message could not be sent. ',
    errorMail: 'Send it from your own email',
    errorAfter: ', or call us.',
    mailSubject: 'Message from the website',
    directions: 'Directions to the estate',
    newTab: 'new tab',
  },
};

const PhoneLink = ({ number }) => <a href={`tel:${number.replace(/[^+\d]/g, '')}`}>{number}</a>;

const Field = ({ label, note, children }) => (
  <label className="contactpage__field">
    <span>{label}{note ? <small> ({note})</small> : null}</span>
    {children}
  </label>
);

const ContactPage = ({ lang }) => {
  const [content, setContent] = useState(() => publishedSiteContent('contact_page'));
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState('idle'); // idle, sending, sent, error
  const formSection = useRef(null);

  // The form gives its place to a much shorter message
  useEffect(() => {
    if (status === 'sent') {
      formSection.current.focus({ preventScroll: true });
      formSection.current.scrollIntoView({ block: 'center' });
    }
  }, [status]);

  useEffect(() => {
    let ignore = false;

    fetchSiteContent('contact_page')
      .then((data) => {
        if (!ignore && data) {
          setContent(data);
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const text = copy[lang];
  const { left, form: labels } = content;

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('sending');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lang }),
      });
      // A page served in place of the function would also answer 200
      const result = response.ok ? await response.json() : null;

      if (!result?.ok) {
        throw new Error(`Contact form: ${response.status}`);
      }

      setForm(emptyForm);
      setStatus('sent');
    } catch (_error) {
      setStatus('error');
    }
  };

  const mailBody = [`${form.fname} ${form.lname}`.trim(), form.tel, '', form.message].join('\n');
  const mailto = `mailto:${left.email}?subject=${encodeURIComponent(text.mailSubject)}&body=${encodeURIComponent(mailBody)}`;

  return (

    <>
    <NavBar lang={lang} />

    <main className="contactpage__wrapper">

      <PageLogo className="contactpage__logo" />

      <div className="contactpage__container">

        <section className="contactpage__col-left">

          <h1>{left.pageTitle[lang]}</h1>

          <h2>{left.estateTitle[lang]}</h2>

          <p>{left.owners[lang]}</p>

          <p>
            {left.addressLine1[lang]} <br />
            {left.addressLine2[lang]} <br />
            {left.addressLine3[lang]}
          </p>

          <p>
            Guillaume: <PhoneLink number={left.phoneGuillaume} /> <br />
            Mariannick: <PhoneLink number={left.phoneMariannick} />
          </p>

          <p>
            <a href={`mailto:${left.email}`}>{left.email}</a>
          </p>

        </section>

        <section className="contactpage__col-right" ref={formSection} tabIndex="-1">

          {status === 'sent' ? <MailAway /> : <h2>{labels.info1[lang]}</h2>}

          <div role="status">
            {status === 'sent' ? <p className="contactpage__sent">{labels.thanks[lang]}</p> : null}
          </div>

          {status === 'sent' ? null : (
            <form className="contactpage__form" onSubmit={handleSubmit}>

              <div className="contactpage__form--names-container">
                <Field label={labels.fname[lang]}>
                  <input type="text" autoComplete="given-name" maxLength="120" required {...field('fname')} />
                </Field>
                <Field label={labels.lname[lang]}>
                  <input type="text" autoComplete="family-name" maxLength="120" required {...field('lname')} />
                </Field>
              </div>

              <Field label={labels.tel[lang]} note={text.optional}>
                <input type="tel" autoComplete="tel" maxLength="60" {...field('tel')} />
              </Field>

              <Field label={labels.email[lang]}>
                <input type="email" autoComplete="email" maxLength="200" required {...field('email')} />
              </Field>

              <Field label={labels.message[lang]}>
                <textarea maxLength="5000" required {...field('message')} />
              </Field>

              {/* Trap for bots, hidden from everyone else */}
              <div hidden>
                <input type="text" tabIndex="-1" autoComplete="off" aria-hidden="true" {...field('website')} />
              </div>

              <div role="alert">
                {status === 'error' ? (
                  <p className="contactpage__error">
                    {text.errorBefore}<a href={mailto}>{text.errorMail}</a>{text.errorAfter}
                  </p>
                ) : null}
              </div>

              <button type="submit" className="contactpage__submit" disabled={status === 'sending'}>
                {status === 'sending' ? text.sending : labels.button[lang]}
              </button>

            </form>
          )}

        </section>

      </div>

      <a className="contactpage__map" href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
        <span>{text.directions}<span className="visually-hidden"> ({text.newTab})</span></span>
      </a>

      <footer className="contactpage__credit">
        {lang === 'fr' ? 'Site réalisé par' : 'Website by'}{' '}
        <PisarLink />
      </footer>

    </main>

    </>

  );

};

export default ContactPage;
