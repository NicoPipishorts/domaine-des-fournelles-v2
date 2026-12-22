// -- IMPORT NPM
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import useWines, { wineColors } from './useWines';

// -- IMPORT ASSETS
import './styles.scss';
import Data from '../../data';

const WinesPage = ({ lang }) => {

  const { wines } = useWines();

  return (
    <>
      <NavBar lang={lang} />
      <PageLogo />

      <main className="winespage">
        <header className="winespage__header">
          <h1>{Data.navBar.wines[lang]}</h1>
          <p>{Data.winesPage.intro[lang]}</p>
        </header>

        <ul className="winespage__list">
          {wines.map((wine) => (
            <li key={wine.bottle}>
              <Link to={`/vins/${wine.slug}`} style={wineColors(wine)}>
                <img src={wine.image} alt="" />
                <strong>{wine.wineName[lang]}</strong>
                <span>{wine.tagline[lang]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );

};

export default WinesPage;
