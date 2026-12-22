// -- IMPORT NPM
import { useState } from 'react';

// --  IMPORT COMPONENTS
import ModalPhotos from './ModalPhotos';

const Thumb = ({ photo, thumb, alt, lang }) => {

  const [show, setShow] = useState(false);

  return (
    <li className="domainepage__section-photos--li">
      <img src={thumb} alt={alt} />
      <button
        type="button"
        className="domainepage__section-photos--open"
        aria-label={`${lang === 'fr' ? 'Agrandir la photo' : 'Enlarge the photo'} : ${alt}`}
        onClick={() => setShow(true)}
      >
        <span aria-hidden="true">+</span>
      </button>
      {show ? (
        <ModalPhotos
          photo={photo}
          alt={alt}
          closeLabel={lang === 'fr' ? 'Fermer' : 'Close'}
          onClose={() => setShow(false)}
        />
      ) : null}
    </li>
  );

};

export default Thumb;
