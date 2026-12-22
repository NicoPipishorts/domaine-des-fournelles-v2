// -- IMPORT NPM
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Helmet } from 'react-helmet';
import { Link, useNavigate, useParams } from 'react-router-dom';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import PageLogo from '../App/PageLogo';
import { CartIcon } from '../BoutiquePage';
import NotFoundPage from '../NotFoundPage';
import useWines, { wineColors } from './useWines';

// -- IMPORT ASSETS
import './styles.scss';
import Data from '../../data';
import IconBoutique from '../../assets/icons/boutique-w.png';

const labels = Data.winesPage;
const MIN_SWIPE = 50;

const Chevron = ({ d }) => (
  <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d={d} /></svg>
);

const WinePage = ({ lang }) => {

  const { slug } = useParams();
  const navigate = useNavigate();
  const top = useRef(null);
  const touchStart = useRef(null);
  const [pointed, setPointed] = useState(null);
  const { wines, loaded } = useWines();

  const index = wines.findIndex((wine) => wine.slug === slug);
  const wine = wines[index];
  const previous = wines[(index - 1 + wines.length) % wines.length];
  const next = wines[(index + 1) % wines.length];

  // The neighbours' bottles must be there when the page slides to them
  useEffect(() => {
    [previous, next].forEach((neighbour) => {
      new Image().src = neighbour.image;
      new Image().src = neighbour.logo;
    });
  }, [previous.image, next.image]);

  if (!wine) {
    return loaded ? <NotFoundPage lang={lang} /> : <NavBar lang={lang} />;
  }

  const name = wine.wineName[lang];
  const band = wines.find((other) => other.bottle === pointed) || wine;

  // The wine leaves on one side and the next one comes in right behind it
  // (see data-wine-move in styles.scss). Without view transitions, or for
  // people who asked for less motion, the page just changes.
  const moveTo = (target, direction) => {
    const show = () => flushSync(() => {
      setPointed(null);
      navigate(`/vins/${target.slug}`);
    });

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show();
      return;
    }

    const root = document.documentElement;
    root.dataset.wineMove = direction;

    const transition = document.startViewTransition(show);
    root.wineTransition = transition;
    transition.finished.finally(() => {
      if (root.wineTransition === transition) {
        delete root.dataset.wineMove;
      }
    });
  };

  const linkTo = (target, direction) => ({
    to: `/vins/${target.slug}`,
    onClick: (event) => {
      // Opening in a new tab stays the browser's business
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();
      moveTo(target, direction);
    },
  });

  const drag = (x) => {
    top.current.classList.toggle('winepage__top--dragged', x !== null);
    top.current.style.setProperty('--drag', `${x || 0}px`);
  };

  const handleTouchStart = ({ touches: [touch] }) => {
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = ({ touches: [touch] }) => {
    const x = touch.clientX - touchStart.current.x;
    const y = touch.clientY - touchStart.current.y;

    if (Math.abs(x) > Math.abs(y)) {
      drag(x);
    }
  };

  const handleTouchEnd = ({ changedTouches: [touch] }) => {
    const x = touch.clientX - touchStart.current.x;
    const y = touch.clientY - touchStart.current.y;

    if (Math.abs(x) < MIN_SWIPE || Math.abs(x) < Math.abs(y)) {
      drag(null);
    } else if (x < 0) {
      moveTo(next, 'next');
    } else {
      moveTo(previous, 'previous');
    }
  };

  const showSheet = (event) => {
    event.preventDefault();
    document.getElementById('fiche').scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const facts = [
    [labels.info.appell, wine.appel],
    [labels.info.region, wine.region],
    [labels.info.cepage, wine.cepage],
    [labels.info.temp, wine.temp],
    [labels.info.garde, wine.garde],
    [labels.info.condition, wine.conditionnement],
  ].filter(([, value]) => value);

  return (
    <>
      <Helmet>
        <title>{`${name}, ${wine.tagline[lang]} | Domaine des Fournelles`}</title>
      </Helmet>

      <NavBar lang={lang} />

      <main className="winepage" style={wineColors(wine)}>

        <PageLogo className="winepage__logo" />

        <section
          key={wine.bottle}
          ref={top}
          className="winepage__top"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => drag(null)}
        >
          <div className="winepage__slide">
            <img className="winepage__bottle" src={wine.image} alt={labels.bottleAlt[lang](name)} />

            <div className="winepage__intro">
              <h1>{wine.logo ? <img className="winepage__name" src={wine.logo} alt={name} /> : name}</h1>
              <p>{wine.tagline[lang]}</p>
              {wine.intro[lang] ? <p className="winepage__short">{wine.intro[lang]}</p> : null}
              <Link className="cta cta--wine" to={`/boutique#${wine.bottle}`}>
                <img src={IconBoutique} alt="" />
                <CartIcon />
                <span>{labels.order[lang]}</span>
              </Link>
            </div>
          </div>

          <a className="winepage__more" href="#fiche" aria-label={labels.more[lang]} onClick={showSheet}>
            <Chevron d="M3 7l8 8 8-8" />
          </a>

          <nav className="winepage__arrows" aria-label={labels.others[lang]}>
            <Link {...linkTo(previous, 'previous')} aria-label={`${labels.previous[lang]} : ${previous.wineName[lang]}`}>
              <Chevron d="M14 3 6 11l8 8" />
              <span>{previous.wineName[lang]}</span>
            </Link>
            <Link {...linkTo(next, 'next')} aria-label={`${labels.next[lang]} : ${next.wineName[lang]}`}>
              <span>{next.wineName[lang]}</span>
              <Chevron d="M8 3l8 8-8 8" />
            </Link>
          </nav>
        </section>

        <div className="winepage__sheet" id="fiche">
          <section>
            <h2>{labels.comment[lang]}</h2>
            <p>{wine.desc[lang]}</p>
          </section>

          <section>
            <h2>{labels.accord[lang]}</h2>
            <ul>
              {wine.assoc[lang].split(', ').map((dish) => <li key={dish}>{dish}</li>)}
            </ul>
          </section>

          <section>
            <h2>{labels.info.title[lang]}</h2>
            <dl>
              {facts.map(([label, value]) => (
                <div key={label.fr}><dt>{label[lang]}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="winepage__hve">La Haute Valeur <br />Environnementale</p>
          </section>

          <section>
            <h2>{labels.info.details[lang]}</h2>
            <dl>
              {Object.entries(wine.caract).map(([key, value]) => (
                <div key={key}>
                  <dt>{labels.info[key][lang]}</dt>
                  <dd>
                    <span className="visually-hidden">{value} / 5</span>
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span key={dot} className={`winepage__dot${dot <= value ? ' winepage__dot--on' : ''}`} />
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* The bottles side by side: the one pointed at comes forward and gives its
            colour to the whole band. On phones, one flat tile of colour per wine. */}
        <section
          className="winepage__others"
          style={wineColors(band)}
          onMouseLeave={() => setPointed(null)}
          onBlur={() => setPointed(null)}
        >
          <h2>{labels.others[lang]}</h2>
          <ul>
            {wines.filter((other) => other !== wine).map((other) => (
              <li key={other.bottle} style={{ '--tile': other.light, '--tile-dark': other.dark, '--tile-text': other.text }}>
                <Link
                  {...linkTo(other, 'other')}
                  onMouseEnter={() => setPointed(other.bottle)}
                  onFocus={() => setPointed(other.bottle)}
                >
                  <img src={other.image} alt="" loading="lazy" />
                  <span>{other.wineName[lang]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

      </main>
    </>
  );

};

export default WinePage;
