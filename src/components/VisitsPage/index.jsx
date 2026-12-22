// -- IMPORT NPM
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import RideForm from './RideForm';

// -- IMPORT ASSETS
import './styles.scss';
import IconVisits from '../../assets/icons/visits-w.svg';
import ImageHero from '../../assets/images/DomainePage-9.jpg';
import ImageVines from '../../assets/images/DomainePage-10.jpg';
import ImageCellar from '../../assets/images/DomainePage-2.jpg';

// In [brackets]: to be given by the estate before this page goes live
const copy = {
  fr: {
    title: 'Les vignes en trottinette, la cave en dégustation',
    intro: 'Partez à travers les vignes du Beaujolais en trottinette électrique tout terrain, puis retrouvez le vigneron en cave, à Saint-Lager, pour goûter les vins du domaine.',
    book: 'Demander une date',
    partner: 'Une balade organisée avec Loisirs Motorsport.',
    facts: [
      ['Environ 20 km', 'de balade dans les vignes'],
      ['1h30 à 2h', 'sur la trottinette'],
      ['6 à 12 personnes', 'amis, famille ou collègues'],
      ['Cave et dégustation', 'avec le vigneron'],
    ],
    stepsTitle: 'Une balade, puis la cave',
    vinesTitle: 'À travers les vignes',
    vinesAlt: 'Les vignes devant la maison du domaine',
    vines: 'Chacun a sa trottinette. Le parcours est guidé par GPS et un chauffeur de Loisirs Motorsport vous accompagne pour l’assistance.',
    cellarTitle: 'À la cave',
    cellarAlt: 'La cave du domaine et ses cuves en inox',
    cellar: 'Au retour, le vigneron vous fait visiter la cave et commente la dégustation.',
    wines: 'Découvrir nos vins',
    bookText: 'Indiquez vos envies dans le formulaire. Loisirs Motorsport organise la balade avec le domaine et vous recontacte pour confirmer.',
    details: [
      ['Tarif', ['[PRIX PAR PERSONNE]']],
      ['Période', ['[MOIS D’OUVERTURE]']],
      ['Âge minimum', ['[ÂGE]']],
      ['Départ', ['[LIEU DE DÉPART]']],
      ['Créneaux', ['Matin, environ 10h à 12h', 'Après-midi, environ 14h à 16h']],
    ],
    formTitle: 'Formulaire de demande pour la balade en trottinette',
    formLink: 'Ouvrir le formulaire dans un nouvel onglet',
  },
  en: {
    title: 'The vineyards by scooter, the cellar by the glass',
    intro: 'Ride through the Beaujolais vineyards on an all-terrain electric scooter, then meet the winemaker in the cellar in Saint-Lager to taste the wines of the estate.',
    book: 'Ask for a date',
    partner: 'A ride organised with Loisirs Motorsport.',
    facts: [
      ['About 20 km', 'through the vineyards'],
      ['1½ to 2 hours', 'on the scooter'],
      ['6 to 12 people', 'friends, family or colleagues'],
      ['Cellar and tasting', 'with the winemaker'],
    ],
    stepsTitle: 'A ride, then the cellar',
    vinesTitle: 'Through the vineyards',
    vinesAlt: 'The vines in front of the estate house',
    vines: 'Everyone has their own scooter. The route is guided by GPS, and a driver from Loisirs Motorsport comes along to help if needed.',
    cellarTitle: 'In the cellar',
    cellarAlt: 'The estate’s cellar and its steel tanks',
    cellar: 'When you are back, the winemaker shows you around the cellar and guides the tasting.',
    wines: 'See our wines',
    bookText: 'Tell us what you would like in the form, which is in French. Loisirs Motorsport organises the ride with the estate and will contact you to confirm.',
    details: [
      ['Price', ['[PRICE PER PERSON]']],
      ['Season', ['[MONTHS OPEN]']],
      ['Minimum age', ['[AGE]']],
      ['Departure', ['[DEPARTURE POINT]']],
      ['Times', ['Morning, about 10 am to 12 pm', 'Afternoon, about 2 to 4 pm']],
    ],
    formTitle: 'Request form for the scooter ride',
    formLink: 'Open the form in a new tab',
  },
};

const VisitsPage = ({ lang }) => {

  const text = copy[lang];

  return (
    <>
      <NavBar lang={lang} />
      <PageLogo />

      <main className="visitspage">

        <section className="visitspage__hero">
          <div className="visitspage__hero-text">
            <h1>{text.title}</h1>
            <p className="visitspage__lead">{text.intro}</p>
            <a className="cta" href="#reserver"><img src={IconVisits} alt="" /><span>{text.book}</span></a>
            <p>{text.partner}</p>
          </div>
          <img className="visitspage__hero-photo" src={ImageHero} alt="" />
        </section>

        <dl className="visitspage__facts">
          {text.facts.map(([value, label]) => (
            <div key={value}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        <section className="visitspage__section">
          <h2>{text.stepsTitle}</h2>
          <div className="visitspage__steps">
            <div>
              <img src={ImageVines} alt={text.vinesAlt} loading="lazy" />
              <h3>{text.vinesTitle}</h3>
              <p>{text.vines}</p>
            </div>
            <div>
              <img src={ImageCellar} alt={text.cellarAlt} loading="lazy" />
              <h3>{text.cellarTitle}</h3>
              <p>{text.cellar} <Link to="/vins">{text.wines}</Link></p>
            </div>
          </div>
        </section>

        <section className="visitspage__section visitspage__booking" id="reserver">
          <div>
            <h2>{text.book}</h2>
            <p>{text.bookText}</p>
            <dl>
              {text.details.map(([label, lines]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{lines.map((line) => <span key={line}>{line}</span>)}</dd>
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
