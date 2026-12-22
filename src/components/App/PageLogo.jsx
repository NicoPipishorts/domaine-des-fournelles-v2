// -- IMPORT NPM
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';

// -- IMPORT ASSETS
import './styles.scss';
import { setLang } from  '../../actions/main';

const languages = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
];

// Language choice, plus the logo (a link to the home page) when it has a class
const PageLogo = ({ className }) => {

  const lang = useSelector((state) => state.main.lang);
  const dispatch = useDispatch();

  return (
    <>
      <div className="langNav__container">
        {languages.map(({ code, name }) => (
          <button
            key={code}
            type="button"
            lang={code}
            title={name}
            aria-label={name}
            aria-pressed={lang === code}
            className={`langNav__button langNav__button--${code}${lang === code ? '' : '-unselected'}`}
            onClick={() => dispatch(setLang(code))}
          />
        ))}
      </div>

      {className ? (
        <Link
          to="/"
          className={className}
          aria-label={lang === 'fr' ? 'Domaine des Fournelles, accueil' : 'Domaine des Fournelles, home'}
        />
      ) : null}
    </>
  );

};

export default PageLogo;
