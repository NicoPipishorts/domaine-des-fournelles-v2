// -- IMPORT NPM
import React, { useEffect, useRef } from "react";

// -- IMPORT ASSETS
import './styles.scss';

// Native dialog: it keeps the focus inside, closes with Escape and gives
// the focus back to the thumbnail.
const ModalPhotos = ({ photo, alt, closeLabel, onClose }) => {

  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const close = () => dialog.current.close();

  return (
    <dialog
      ref={dialog}
      className="modal-photos"
      aria-label={alt}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <img src={photo} alt={alt} className="modal-photos__photo" />
      <button type="button" className="modal-photos__close" aria-label={closeLabel} onClick={close}>×</button>
    </dialog>
  );

};

export default ModalPhotos;
