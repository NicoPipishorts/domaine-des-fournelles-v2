import { wines } from './wines';
import { wineForPage } from './wines/pages';

export const titles = {
  hero: { fr: 'Domaine des Fournelles, vins de Brouilly et Côte de Brouilly', en: 'Domaine des Fournelles, Brouilly and Côte de Brouilly wines' },
  domaine: { fr: 'Le Domaine | Domaine des Fournelles', en: 'The Estate | Domaine des Fournelles' },
  vins: { fr: 'Nos vins | Domaine des Fournelles', en: 'Our wines | Domaine des Fournelles' },
  boutique: { fr: 'Boutique | Domaine des Fournelles', en: 'Shop | Domaine des Fournelles' },
  'visites/trottinette': { fr: 'Balade en trottinette dans les vignes du Beaujolais | Domaine des Fournelles', en: 'Electric scooter ride through the Beaujolais vineyards | Domaine des Fournelles' },
  contact: { fr: 'Contact | Domaine des Fournelles', en: 'Contact | Domaine des Fournelles' },
  admin: { fr: 'Domaine des Fournelles CMS', en: 'Domaine des Fournelles CMS' },
  notFound: { fr: 'Page introuvable | Domaine des Fournelles', en: 'Page not found | Domaine des Fournelles' },
};

// What a page says before any JavaScript runs, to search engines and to the
// apps that preview a shared link. Written into the pages by vite.config.mjs.
// In French: both languages share the same addresses.
// image: public/share/<image>.jpg, 1200 x 630.
// ponytail: wine texts as on file at build time, not as edited in the admin; read Supabase here if that matters.
export const sharedPages = [
  {
    path: '', image: 'accueil', title: titles.hero.fr,
    description: 'Artisan Vigneron à Saint-Lager, dans le Beaujolais : Brouilly, Côte de Brouilly, rosé et blanc de Gamay. Découvrez nos vins et préparez votre commande.',
  },
  {
    path: 'domaine', image: 'domaine', title: titles.domaine.fr,
    description: 'Trois générations de vignerons à Saint-Lager, sur le versant sud-est du mont Brouilly : 7 hectares, des vendanges manuelles et deux crus du Beaujolais.',
  },
  {
    path: 'vins', image: 'nos-vins', title: titles.vins.fr,
    description: 'Elixir, Godefroy, Brouilly, Côte de Brouilly, Sans Artifice, Blanc de Gamay et Passion : sept cuvées du Beaujolais, en rouge, blanc et rosé.',
  },
  {
    path: 'boutique', image: 'boutique', title: titles.boutique.fr,
    description: 'Choisissez vos vins et préparez votre demande de commande. Aucun paiement en ligne : le domaine vous répond pour confirmer.',
  },
  {
    path: 'visites/trottinette', image: 'visites', title: titles['visites/trottinette'].fr,
    description: 'En trottinette électrique à travers les vignes du Beaujolais, puis visite de la cave et dégustation avec le vigneron, à Saint-Lager. De 6 à 12 personnes.',
  },
  {
    path: 'contact', image: 'contact', title: titles.contact.fr,
    description: 'Écrivez au Domaine des Fournelles ou appelez le vigneron. 137 Montée de Godefroy, 69220 Saint-Lager, dans le Beaujolais.',
  },
  ...wines.map(wineForPage).map((wine) => ({
    path: `vins/${wine.slug}`,
    image: wine.slug,
    title: `${wine.wineName.fr}, ${wine.tagline.fr} | Domaine des Fournelles`,
    description: wine.intro.fr,
  })),
];
