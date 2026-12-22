// -- IMPORT NPM
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import HeroVideo from './HeroVideo';
import HeroLogo from './HeroLogo';

// -- IMPORT ASSETS
import './styles.scss';
import IconWine from '../../assets/icons/wine-w.png';
import IconBoutique from '../../assets/icons/boutique-w.png';

const copy = {
  fr: {
    logo: 'Découvrir le Domaine des Fournelles',
    title: 'Artisan Vigneron à Saint-Lager',
    text: 'Brouilly et Côte de Brouilly',
    wines: 'Découvrir nos vins',
    order: 'Commander',
    pause: 'Mettre la vidéo en pause',
    play: 'Lire la vidéo',
  },
  en: {
    logo: 'Discover Domaine des Fournelles',
    title: 'Artisan winegrower in Saint-Lager, Beaujolais',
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
          <Link className="cta" to="/vins"><img src={IconWine} alt="" /><span>{copy[lang].wines}</span></Link>
          <Link className="cta cta--dark" to="/boutique"><img src={IconBoutique} alt="" /><span>{copy[lang].order}</span></Link>
        </div>
      </div>
    </main>
  </>
);

export default HeroPage;
