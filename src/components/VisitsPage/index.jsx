// -- IMPORT NPM
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import RideForm from './RideForm';

// -- IMPORT ASSETS
import './styles.scss';
import { visitsPageDefault } from '../../content/site';
import { fetchSiteContent, publishedSiteContent } from '../../supabase/site';
import IconVisits from '../../assets/icons/visits-w.svg';
import ImageHero from '../../assets/images/DomainePage-9.jpg';
import ImageVines from '../../assets/images/DomainePage-10.jpg';
import ImageCellar from '../../assets/images/DomainePage-2.jpg';

// The rest of the text comes from the admin (visitsPageDefault in content/site.js)
const labels = {
  fr: {
    book: 'Demander une date',
    stepsTitle: 'Une balade, puis la cave',
    vinesTitle: 'À travers les vignes',
    vinesAlt: 'Les vignes devant la maison du domaine',
    cellarTitle: 'À la cave',
    cellarAlt: 'La cave du domaine et ses cuves en inox',
    wines: 'Découvrir nos vins',
    price: 'Prix',
    months: 'Saison',
    times: 'Créneaux',
    age: 'Âge minimum',
    departure: 'Départ',
    formTitle: 'Formulaire de demande pour la balade en trottinette',
    formLink: 'Ouvrir le formulaire dans un nouvel onglet',
  },
  en: {
    book: 'Ask for a date',
    stepsTitle: 'A ride, then the cellar',
    vinesTitle: 'Through the vineyards',
    vinesAlt: 'The vines in front of the estate house',
    cellarTitle: 'In the cellar',
    cellarAlt: 'The estate’s cellar and its steel tanks',
    wines: 'See our wines',
    price: 'Price',
    months: 'Season',
    times: 'Times',
    age: 'Minimum age',
    departure: 'Departure',
    formTitle: 'Request form for the scooter ride',
    formLink: 'Open the form in a new tab',
  },
};

const VisitsPage = ({ lang }) => {

  const [content, setContent] = useState(() => publishedSiteContent('visits_page'));

  useEffect(() => {
    let ignore = false;

    fetchSiteContent('visits_page')
      .then((nextContent) => {
        if (!ignore) {
          setContent(nextContent);
        }
      })
      .catch((error) => {
        console.error('Failed to fetch the visits page content from Supabase', error);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const text = labels[lang];
  const written = (key) => content[key].fr.trim() && (content[key][lang].trim() || content[key].fr.trim());

  const facts = ['fact1', 'fact2', 'fact3', 'fact4'].filter(written);
  const details = ['price', 'months', 'times', 'age', 'departure'].filter(written);

  return (
    <>
      <NavBar lang={lang} />
      <PageLogo />

      <main className="visitspage">

        <section className="visitspage__hero">
          <div className="visitspage__hero-text">
            <h1>{written('title') || visitsPageDefault.title[lang]}</h1>
            <p className="visitspage__lead">{written('intro')}</p>
            <a className="cta" href="#reserver"><img src={IconVisits} alt="" /><span>{text.book}</span></a>
            <p>{written('partner')}</p>
          </div>
          <img className="visitspage__hero-photo" src={ImageHero} alt="" />
        </section>

        <dl className="visitspage__facts">
          {facts.map((fact) => (
            <div key={fact}><dt>{written(`${fact}Label`)}</dt><dd>{written(fact)}</dd></div>
          ))}
        </dl>

        <section className="visitspage__section">
          <h2>{text.stepsTitle}</h2>
          <div className="visitspage__steps">
            <div>
              <img src={ImageVines} alt={text.vinesAlt} loading="lazy" />
              <h3>{text.vinesTitle}</h3>
              <p>{written('vinesText')}</p>
            </div>
            <div>
              <img src={ImageCellar} alt={text.cellarAlt} loading="lazy" />
              <h3>{text.cellarTitle}</h3>
              <p>{written('cellarText')} <Link to="/vins">{text.wines}</Link></p>
            </div>
          </div>
        </section>

        <section className="visitspage__section visitspage__booking" id="reserver">
          <div>
            <h2>{text.book}</h2>
            <p>{written('bookText')}</p>
            <dl>
              {details.map((detail) => (
                <div key={detail}>
                  <dt>{text[detail]}</dt>
                  <dd>{written(detail).split('\n').map((line) => <span key={line}>{line}</span>)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <RideForm title={text.formTitle} link={text.formLink} />
        </section>

      </main>
    </>
  );

};

export default VisitsPage;
