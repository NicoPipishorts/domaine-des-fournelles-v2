// -- IMPORT NPM
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

// -- IMPORT ASSETS
import Logo from '../../assets/images/HeroLogo.png';
import pourWine from './pourWine';

const HeroLogo = ({ enter, label }) => {

  const navigate = useNavigate();

  const handleClick = (event) => {
    // Opening in a new tab stays the browser's business
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    event.preventDefault();

    // Not twice, for a double tap
    if (!document.querySelector('.hero-wine')) {
      pourWine(() => navigate('/domaine'));
    }
  };

  return (
    <Link className="hero-logo-link" to="/domaine" aria-label={label} onClick={handleClick}>
      <svg className="hero-logo-link__frame" aria-hidden="true"><rect pathLength="1" /></svg>
      <img src={Logo} alt="" className="container-hero__logo" />
      <span className="hero-logo-link__enter">{enter}</span>
    </Link>
  );

};

export default HeroLogo;
