// Address and colours of each wine's page. The text comes from the wine itself
// (Supabase, edited in the admin); tagline and intro are the ones shown until
// they are saved there.
// light, dark: background. text: on it. accent: headings and dots.
const pages = {
  Elixir: {
    slug: 'elixir', light: '#283556', dark: '#181C30', text: '#fefefe', accent: '#B4CB60',
    tagline: { fr: 'Côte de Brouilly', en: 'Côte de Brouilly' },
    intro: {
      fr: 'Des fruits rouges bien mûrs et une subtile nuance vanillée et boisée, après 8 mois en fûts de chêne.',
      en: 'Ripe red fruits with a subtle hint of vanilla and oak, after 8 months in oak barrels.',
    },
  },
  Godefroy: {
    slug: 'godefroy', light: '#e5da5e', dark: '#c9bc3b', text: '#151515', accent: '#8a1a2a',
    tagline: { fr: 'Côte de Brouilly', en: 'Côte de Brouilly' },
    intro: {
      fr: 'Des notes de fraises des bois et de framboise, une belle minéralité et des tanins fins.',
      en: 'Notes of wild strawberry and raspberry, with minerality and fine tannins.',
    },
  },
  Brouilly: {
    slug: 'brouilly', light: '#9f2442', dark: '#7a1a31', text: '#fefefe', accent: '#f9bd80',
    tagline: { fr: 'Cru du Beaujolais', en: 'Beaujolais cru' },
    intro: {
      fr: 'Des notes de mûre, figue et prune confite. Rond, souple et fruité, il se veut convivial et harmonieux.',
      en: 'Notes of blackberry, fig and candied plum. Round, supple and fruity, it is friendly and harmonious.',
    },
  },
  CDB: {
    slug: 'cote-de-brouilly', light: '#5a6769', dark: '#44515c', text: '#fefefe', accent: '#fefefe',
    tagline: { fr: 'Cru du Beaujolais', en: 'Beaujolais cru' },
    intro: {
      fr: 'Un fruité intense aux notes de mûre et de cassis, des tanins tendres et de l’élégance.',
      en: 'Intense fruit with notes of blackberry and cassis, soft tannins and elegance.',
    },
  },
  SansArtifice: {
    slug: 'sans-artifice', light: '#c6c7ca', dark: '#aba29d', text: '#151515', accent: '#33302F',
    tagline: { fr: 'Brouilly sans sulfites ajoutés', en: 'Brouilly without added sulphites' },
    intro: {
      fr: 'Des arômes frais de myrtille et de mûre, une bouche tendue et équilibrée, une finale longue et droite.',
      en: 'Fresh aromas of blueberry and blackberry, taut and balanced, with a long, straight finish.',
    },
  },
  BlancDeGamay: {
    slug: 'blanc-de-gamay', light: '#5d7594', dark: '#40536b', text: '#fefefe', accent: '#fefefe',
    tagline: { fr: 'Blanc élevé un an en fût de chêne', en: 'White wine aged a year in oak' },
    intro: {
      fr: 'Du Gamay pressé comme un vin blanc, puis élevé un an en fût de chêne pour sa complexité et sa structure.',
      en: 'Gamay pressed as for a white wine, then aged a year in oak barrels for complexity and structure.',
    },
  },
  Passion: {
    slug: 'passion', light: '#eecdcb', dark: '#d9bab8', text: '#151515', accent: '#7a1a31',
    tagline: { fr: 'Rosé, Beaujolais-Villages', en: 'Rosé, Beaujolais-Villages' },
    intro: {
      fr: 'Un rosé frais et mordant, aux notes fruitées et acidulées, pour les chaudes journées d’été.',
      en: 'A fresh, punchy rosé with fruity, tangy notes, for hot summer days.',
    },
  },
};

export const shortTexts = ({ bottle, tagline, intro }) => ({
  tagline: tagline || pages[bottle]?.tagline || { fr: '', en: '' },
  intro: intro || pages[bottle]?.intro || { fr: '', en: '' },
});

// A wine added in the admin has a page too, in neutral colours.
// Emptied in the admin: the tagline becomes the appellation, the intro goes.
export const wineForPage = (wine) => {
  const { tagline, intro } = shortTexts(wine);

  return {
    slug: wine.bottle.toLowerCase(),
    light: '#4b4644', dark: '#33302F', text: '#fefefe', accent: '#fefefe',
    ...pages[wine.bottle],
    ...wine,
    tagline: { fr: tagline.fr || wine.appel, en: tagline.en || tagline.fr || wine.appel },
    intro: { fr: intro.fr, en: intro.fr && (intro.en || intro.fr) },
  };
};
