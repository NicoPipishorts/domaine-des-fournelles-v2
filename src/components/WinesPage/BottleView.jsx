// -- IMPORT NPM
import { Link } from 'react-router-dom';

// --  IMPORT COMPONENTS
import DotRating from './DotRating';

// -- IMPORT ASSETS
import './styles.scss';
import Data from "../../data";

// Bottles whose name exists as an image. Not CDB: its image reads "Côte de Bourilly".
const titleVisualBottles = new Set([
  'Elixir',
  'Godefroy',
  'Brouilly',
  'BlancDeGamay',
  'Passion',
  'SansArtifice',
]);

const BottleWiew = ( { 
  lang,
  bottle, 
  wineName,
  region,
  appel,
  cepage,
  conditionnement,
  desc,
  caract,
  garde,
  temp,
  assoc,
  bottleImageUrl,
  titleImageUrl,
} ) => {
  const localizedWineName = wineName?.[lang] || wineName?.fr || bottle;
  const hasTitleVisual = Boolean(titleImageUrl || titleVisualBottles.has(bottle));
  
  const dots =
    Object.entries(caract).map(([key, value]) => {      
      return (
        <li key={key}><em className={bottle}>{Data.winesPage.info[key][lang]} : </em>
          <DotRating caracts={value} bottle={bottle} />
        </li>
      );
      });

  const assocArray = assoc[lang].split(", ");
  
  return (
    <>

    <div
      className="winespage__bottles--container"
      data-wine={bottle}
      data-wine-name={localizedWineName}
    >

      <h1 className="visually-hidden">{localizedWineName}</h1>

      <div className={`winespage__bottles`}>
      
        <div className={`winespage__bottles--bottle-container winespage__bottles--bottle-container-${bottle}`}>
        <div
          className={`winespage__bottles--bottle-image${bottleImageUrl ? ' winespage__bottles--bottle-image-custom' : ''}`}
          style={bottleImageUrl ? { backgroundImage: `url(${bottleImageUrl})` } : undefined}
        />
      
          <div
            className={`winespage__bottles--bottle-name winespage__bottles--bottle-name-${bottle}${titleImageUrl ? ' winespage__bottles--bottle-name-custom' : ''}${!hasTitleVisual ? ' winespage__bottles--bottle-name-textual' : ''}`}
            style={titleImageUrl ? { backgroundImage: `url(${titleImageUrl})` } : undefined}
          >
            
          </div>
          
        </div>
      
        <article className={`winespage__bottles--info-container winespage__bottles--info-container-${bottle}`}>
      
          <div
            aria-hidden="true"
            className={`winespage__bottles--info-title winespage__bottles--info-title-${hasTitleVisual ? bottle : 'textual'}`}
          >
            {hasTitleVisual ? null : <span>{localizedWineName}</span>}
          </div>
      
          <p className={`${bottle}`}>
            <em>{Data.winesPage.comment[lang]}</em> 
            <br />
            {desc[lang]}
          </p>

          <Link className="winespage__order" to={`/boutique#${bottle}`}>{Data.winesPage.order[lang]}</Link>
          
          <div className={`winespage__pairing ${bottle}`}>
            <em>{Data.winesPage.accord[lang]}</em> 
            
            <ul className="winespage__bottles--info__association-list">
            {
            assocArray.map((assoc) => (
              <li key={assoc}>{assoc}</li>
            ))
            }
            </ul>
          </div> 
      
          <h2 className={`${bottle}`}>{Data.winesPage.info.title[lang]}</h2>

          <aside>
            <ul className={`${bottle}`}>
              <li><em className={`${bottle}`}>{Data.winesPage.info.domaine[lang]}</em> : Domaine des Fournelles</li>
              <li><em className={`${bottle}`}>{Data.winesPage.info.region[lang]}</em> : {region}</li>
              <li><em className={`${bottle}`}>{Data.winesPage.info.appell[lang]}</em> : {appel}</li>
              <li><em className={`${bottle}`}>{Data.winesPage.info.cepage[lang]}</em> : {cepage}</li>
              <li><em className={`${bottle}`}>{Data.winesPage.info.temp[lang]}</em> : {temp}</li>
              <li><em className={`${bottle}`}>{Data.winesPage.info.condition[lang]}</em> : {conditionnement}</li>
              {garde ? <li><em className={`${bottle}`}>{Data.winesPage.info.garde[lang]}</em> : {garde}</li> : null}
              <li><em className={`${bottle}`}>{Data.winesPage.info.details[lang]}</em> : 
                <ul>
                  {dots}
                </ul>              
              </li>
            </ul>
          </aside>

          <div className="winespage__bottles--info-hve__container">
          
            <div className={`winespage__bottles--info-hve winespage__bottles--info-hve-${bottle}`}>
            La Haute Valeur <br />Environnementale
            </div>
          
          </div>
          
        </article>
      
      </div>

    </div>
    </>
  )

}

export default BottleWiew;
