import { Link } from 'react-router-dom';

import NavBar from './NavBar';
import PageLogo from './App/PageLogo';

const copy = {
  fr: { title: 'Page introuvable', text: "Cette adresse n'existe pas ou n'existe plus.", wines: 'Voir nos vins', contact: 'Nous contacter' },
  en: { title: 'Page not found', text: 'This address does not exist, or no longer does.', wines: 'See our wines', contact: 'Contact us' },
};

const NotFoundPage = ({ lang }) => (
  <>
    <NavBar lang={lang} />
    <PageLogo />
    <main className="not-found">
      <h1>{copy[lang].title}</h1>
      <p>{copy[lang].text}</p>
      <p><Link to="/vins">{copy[lang].wines}</Link> <Link to="/contact">{copy[lang].contact}</Link></p>
    </main>
  </>
);

export default NotFoundPage;
