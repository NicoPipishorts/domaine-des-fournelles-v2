// -- IMPORT NPM
import React from 'react';
import { NavLink } from 'react-router-dom';

const NavBarButton = ({ icon, section, title }) => (
  <li>
    <NavLink
      to={`/${section}`}
      className={({ isActive }) => `navbar__button navbar__button--${section}${isActive ? ' navbar__button--selected' : ''}`}
    >
      <img src={icon} alt="" className="navbar__icon" />
      <span>{title}</span>
    </NavLink>
  </li>
);

export default NavBarButton;
