// -- IMPORT NPM
import React from 'react';
import { Link } from 'react-router-dom';

// -- IMPORT ASSETS
import Logo from '../../assets/images/HeroLogo.png';

const HeroLogo = ({ label }) => (
  <Link className="hero-logo-link" to="/domaine" aria-label={label}>
    <svg aria-hidden="true"><rect></rect></svg>
    <img src={Logo} alt="" className="container-hero__logo" />
  </Link>
);

export default HeroLogo;
