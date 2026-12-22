// -- IMPORT NPM
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import HeroVideo from './HeroVideo';
import HeroLogo from './HeroLogo';

// -- IMPORT ASSETS
import './styles.scss';

const copy = {
  fr: {
    logo: 'Découvrir le Domaine des Fournelles',
    title: 'Vignerons à Saint-Lager',
    text: 'Brouilly et Côte de Brouilly',
    wines: 'Découvrir nos vins',
    order: 'Commander',
    pause: 'Mettre la vidéo en pause',
    play: 'Lire la vidéo',
  },
  en: {
    logo: 'Discover Domaine des Fournelles',
    title: 'Winegrowers in Saint-Lager, Beaujolais',
    text: 'Brouilly and Côte de Brouilly',
    wines: 'Discover our wines',
    order: 'Order',
    pause: 'Pause the video',
    play: 'Play the video',
  },
};

const HeroPage = ({ lang }) => (
  <>
    <NavBar lang={lang} />
    <PageLogo />

    <main className="container-hero">
      <HeroVideo pauseLabel={copy[lang].pause} playLabel={copy[lang].play} />

      <div className="container-hero__content">
        <HeroLogo label={copy[lang].logo} />
        <h1>{copy[lang].title}</h1>
        <p>{copy[lang].text}</p>
        <div className="container-hero__actions">
          <Link to="/vins">{copy[lang].wines}</Link>
          <Link to="/boutique">{copy[lang].order}</Link>
        </div>
      </div>
    </main>
  </>
);

export default HeroPage;
