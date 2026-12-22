// -- IMPORT NPM
import { useEffect, useState } from 'react';

// --  IMPORT COMPONENTS
import NavBar from '../NavBar';
import Thumb from './Thumb';
import PageLogo from '../App/PageLogo';

// -- IMPORT ASSETS
import './styles.scss';
import { getDomainParagraphEntries } from '../../content/site';
import { fetchSiteContent, publishedSiteContent } from '../../supabase/site';
import Image1 from '../../assets/images/DomainePage-1.jpg';
import Image2 from '../../assets/images/DomainePage-2.jpg';
import Image3 from '../../assets/images/DomainePage-3.jpg';
import Image4 from '../../assets/images/DomainePage-4.jpg';
import Image5 from '../../assets/images/DomainePage-5.jpg';
import Image6 from '../../assets/images/DomainePage-6.jpg';
import Image7 from '../../assets/images/DomainePage-7.jpg';
import Image8 from '../../assets/images/DomainePage-8.jpg';
import Image9 from '../../assets/images/DomainePage-9.jpg';
import Image10 from '../../assets/images/DomainePage-10.jpg';
import Image11 from '../../assets/images/DomainePage-11.jpg';

import Image1Thumb from '../../assets/images/DomainePage-1-thumb.jpg';
import Image2Thumb from '../../assets/images/DomainePage-2-thumb.jpg';
import Image3Thumb from '../../assets/images/DomainePage-3-thumb.jpg';
import Image4Thumb from '../../assets/images/DomainePage-4-thumb.jpg';
import Image5Thumb from '../../assets/images/DomainePage-5-thumb.jpg';
import Image6Thumb from '../../assets/images/DomainePage-6-thumb.jpg';
import Image7Thumb from '../../assets/images/DomainePage-7-thumb.jpg';
import Image8Thumb from '../../assets/images/DomainePage-8-thumb.jpg';
import Image9Thumb from '../../assets/images/DomainePage-9-thumb.jpg';
import Image10Thumb from '../../assets/images/DomainePage-10-thumb.jpg';
import Image11Thumb from '../../assets/images/DomainePage-11-thumb.jpg';

const GalleryImages = [

  { photo: Image1, thumb: Image1Thumb, alt: { fr: "Taille d'un cep au lever du soleil", en: "Pruning a vine at sunrise" } },
  { photo: Image2, thumb: Image2Thumb, alt: { fr: "La cave et ses cuves en inox", en: "The cellar and its steel tanks" } },
  { photo: Image3, thumb: Image3Thumb, alt: { fr: "Taille de la vigne un matin d'hiver", en: "Pruning the vines on a winter morning" } },
  { photo: Image4, thumb: Image4Thumb, alt: { fr: "Ouillage d'un fût de chêne", en: "Topping up an oak barrel" } },
  { photo: Image11, thumb: Image11Thumb, alt: { fr: "Façade en bois avec l'enseigne du domaine", en: "Wooden wall with the estate's sign" } },
  { photo: Image5, thumb: Image5Thumb, alt: { fr: "Coteau de vignes en automne", en: "Hillside vines in autumn" } },
  { photo: Image6, thumb: Image6Thumb, alt: { fr: "Grappe oubliée au coucher du soleil", en: "A last bunch of grapes at sunset" } },
  { photo: Image7, thumb: Image7Thumb, alt: { fr: "Taille d'une vigne en gobelet", en: "Pruning a bush vine" } },
  { photo: Image8, thumb: Image8Thumb, alt: { fr: "Travail dans les vignes, dans la brume", en: "Work among the vines in the mist" } },
  { photo: Image9, thumb: Image9Thumb, alt: { fr: "Ceps chargés de raisins mûrs", en: "Vines heavy with ripe grapes" } },
  { photo: Image10, thumb: Image10Thumb, alt: { fr: "Les vignes devant la maison du domaine", en: "The vines in front of the estate house" } },
  
]

const DomainePage = ( { lang } ) => {
  const [content, setContent] = useState(() => publishedSiteContent('domain_page'));
  const paragraphEntries = getDomainParagraphEntries(content.paragraphs);

  useEffect(() => {
    let ignore = false;

    fetchSiteContent('domain_page')
      .then((data) => {
        if (!ignore && data) {
          setContent(data);
        }
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
    <NavBar lang={lang} />

    <PageLogo />
    
    <main className="domainepage-container">

      <article className="domainepage__section-text">

        <div className="domainepage__section-text--logo"></div>
        
        <h1><span className="domainepage__section--h1-span">{content.title[lang]}</span></h1>

        {paragraphEntries.map(([paragraphKey, paragraphValue], index) => (
          <div
            key={paragraphKey}
            className={`domainepage__section-text--p-container${index % 2 === 1 ? ' domainepage__section-text--p-container--right' : ''}`}
          >
            <p className={`domainepage__section-text--${paragraphKey}`}>
              {paragraphValue?.[lang]}
            </p>
          </div>
        ))}
    
      </article>

      <section className="domainepage__section-photos">

        {/* <h1>Photos</h1> */}

        <ul className="domainepage__section-photos--ul">

        {
          GalleryImages.map((image) => (
          
            <Thumb 
            photo={image.photo}
            thumb={image.thumb}
            alt={image.alt[lang]}
            lang={lang}
            key={image.thumb}
            />

          ))
        }

        </ul>

      </section>

    </main>

    </>

  )

}

export default DomainePage;
