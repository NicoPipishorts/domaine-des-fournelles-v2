// -- IMPORT NPM
import React, { useEffect } from 'react';

// --  IMPORT COMPONENTS
import NavbarButton from './Button';

// -- IMPORT ASSETS
import './styles.scss';
import Data from '../../data';
import IconDomaine from '../../assets/icons/domaine-w.png';
import IconWine from '../../assets/icons/wine-w.png';
import IconBoutique from '../../assets/icons/boutique-w.png';
import IconVisits from '../../assets/icons/visits-w.svg';
import IconContact from '../../assets/icons/contact-w.png';

// On phones the bar makes room for the page: it leaves when scrolling down, and
// comes back when scrolling up, at the top and at the end.
const useBarLeavingOnScroll = () => {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;

    const update = () => {
      const now = window.scrollY;
      const atAnEnd = now < 60 || now > root.scrollHeight - window.innerHeight - 4;

      // not for a trembling finger
      if (atAnEnd || Math.abs(now - last) > 8) {
        root.classList.toggle('menu-away', !atAnEnd && now > last);
        last = now;
      }
    };

    window.addEventListener('scroll', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
      root.classList.remove('menu-away');
    };
  }, []);
};

const NavBar = ({ lang }) => {
  useBarLeavingOnScroll();

  return (
    <nav className="navbar" aria-label={Data.navBar.label[lang]}>
      <ul className="navbar__container">
        <NavbarButton title={Data.navBar.domaine[lang]} section="domaine" icon={IconDomaine} />
        <NavbarButton title={Data.navBar.wines[lang]} section="vins" icon={IconWine} />
        <NavbarButton title={Data.navBar.store[lang]} section="boutique" icon={IconBoutique} />
        <NavbarButton title={Data.navBar.visits[lang]} section="visites" icon={IconVisits} />
        <NavbarButton title={Data.navBar.contact[lang]} section="contact" icon={IconContact} />
      </ul>
    </nav>
  );
};

export default NavBar;
