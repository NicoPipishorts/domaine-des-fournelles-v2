// -- IMPORT NPM
import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {Helmet} from "react-helmet";
import { useLocation } from 'react-router-dom';

// --  IMPORT COMPONENTS
import HeroPage from '../HeroPage';
import DomainePage from '../DomainePage';
import WinesPage from '../WinesPage';
import WinePage from '../WinesPage/WinePage';
import VisitsPage from '../VisitsPage';
import ContactPage from '../ContactPage';
import BoutiquePage from '../BoutiquePage';
import NotFoundPage from '../NotFoundPage';
import { LANG_STORAGE_KEY } from '../../reducers/main';
import { titles } from '../../content/pages';

const AdminPage = lazy(() => import('../AdminPage'));

// -- IMPORT ASSETS
import './styles.scss';

const App = () => {

  const location = useLocation();
  const lang = useSelector((store) => store.main.lang);
  let pageLoc = (location.pathname).substring(1);
  
  if(!pageLoc) {
    pageLoc = "hero";
  }

  if (pageLoc.startsWith('admin')) {
    pageLoc = 'admin';
  }

  const isFirstPage = useRef(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (_error) {
      // Storage refused (private browsing): the choice lasts for this visit only.
    }
  }, [lang]);

  // On each new page: back to the top, and focus on its title so that
  // screen readers announce it.
  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }

    // "/boutique#Elixir": the page goes to that wine by itself
    if (location.hash) {
      return;
    }

    window.scrollTo(0, 0);

    const heading = [...document.querySelectorAll('h1')].find((element) => element.offsetParent);

    if (heading && pageLoc !== 'admin') {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [location.pathname]);

  const title = (titles[pageLoc.replace(/\/$/, '')] || titles.notFound)[lang];


  return (

    <div className="wrapper"> 
    <Helmet>
        <html lang={pageLoc === 'admin' ? 'fr' : lang} />
        <title>{title}</title>
    </Helmet>
    <Routes>

      <Route
        path='/'
        element={
          <HeroPage 
          lang= {lang}
          />}
      /> 
      <Route
        path='/domaine' 
        element={
          <DomainePage
          lang={lang}
          />
        } 
      />
      <Route
        path='/vins' 
        element={
          <WinesPage
          lang={lang}
          />
        } 
      />
      <Route path='/vins/:slug' element={<WinePage lang={lang} />} />
      {/* ponytail: one visit so far, make /visites an overview when there is a second one */}
      <Route path='/visites' element={<Navigate to="/visites/trottinette" replace />} />
      <Route path='/visites/trottinette' element={<VisitsPage lang={lang} />} />
      <Route
        path='/boutique' 
        element={
          <BoutiquePage
          lang={lang}
          />
        } 
      />
      <Route
        path='/contact' 
        element={
          <ContactPage
          lang={lang}
          />
        } 
      />
      <Route
        path='/admin/*'
        element={
          <Suspense fallback={null}>
            <AdminPage />
          </Suspense>
        }
      />
      <Route path='*' element={<NotFoundPage lang={lang} />} />
    
    </Routes>
    </div>

  )

}

export default App;
