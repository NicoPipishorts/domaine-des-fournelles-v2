// --  IMPORT COMPONENTS
import PageLogo from '../App/PageLogo';
import HeroVideo from './HeroVideo';
import HeroLogo from './HeroLogo';

// -- IMPORT ASSETS
import './styles.scss';

const copy = {
  fr: {
    enter: 'Entrer',
    label: 'Entrer sur le site du Domaine des Fournelles',
    title: 'Artisan Vigneron à Saint-Lager',
    pause: 'Mettre la vidéo en pause',
    play: 'Lire la vidéo',
  },
  en: {
    enter: 'Enter',
    label: 'Enter the Domaine des Fournelles website',
    title: 'Artisan winegrower in Saint-Lager, Beaujolais',
    pause: 'Pause the video',
    play: 'Play the video',
  },
};

const HeroPage = ({ lang }) => (
  <>
    <PageLogo />

    <main className="container-hero">
      <HeroVideo pauseLabel={copy[lang].pause} playLabel={copy[lang].play} />

      <div className="container-hero__content">
        <HeroLogo enter={copy[lang].enter} label={copy[lang].label} />
        {/* For search engines and screen readers */}
        <h1 className="visually-hidden">{copy[lang].title}</h1>
      </div>
    </main>
  </>
);

export default HeroPage;
