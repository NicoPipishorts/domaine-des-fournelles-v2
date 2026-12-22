import { useEffect, useState } from 'react';
import published from 'virtual:published';

import { wines as fallbackWines } from '../../content/wines';
import { localBottleImagesByBottle, localLogosByBottle } from '../../content/wines/assets';
import { wineForPage } from '../../content/wines/pages';
import { fetchPublicWines, hasSupabaseWineReadConfig, normalizeSupabaseWine } from '../../supabase/wines';

const prepare = (wines) => wines.map((wine) => ({
  ...wineForPage(wine),
  image: wine.bottleImageUrl || localBottleImagesByBottle[wine.bottle],
  logo: wine.titleImageUrl || localLogosByBottle[wine.bottle],
}));

const firstWines = prepare(published.wines.length ? published.wines.map(normalizeSupabaseWine) : fallbackWines);

// The wines as they were when the site was published, then the ones from the admin.
// loaded: the list is final, so a wine missing from it does not exist.
const useWines = () => {
  const [state, setState] = useState({ wines: firstWines, loaded: !hasSupabaseWineReadConfig });

  useEffect(() => {
    let ignore = false;

    if (!hasSupabaseWineReadConfig) {
      return undefined;
    }

    fetchPublicWines()
      .catch((error) => {
        console.error('Failed to fetch wines from Supabase', error);
        return [];
      })
      .then((wines) => {
        if (!ignore) {
          setState((current) => ({ wines: wines.length ? prepare(wines) : current.wines, loaded: true }));
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return state;
};

export const wineColors = (wine) => ({
  '--light': wine.light,
  '--dark': wine.dark,
  '--text': wine.text,
  '--accent': wine.accent,
  // the white icons turn black on the pale wines
  '--icon-filter': wine.text === '#fefefe' ? 'none' : 'brightness(0)',
});

export default useWines;
