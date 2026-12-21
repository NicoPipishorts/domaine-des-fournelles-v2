export const SET_LANG = 'SET_LANG';
export const setLang = (value) => ({
  type: SET_LANG,
  value,
});

export const SET_CURRENT_WINE_VIEW = 'SET_CURRENT_WINE_VIEW';
export const setCurrentWineView = (value, index) => ({
  type: SET_CURRENT_WINE_VIEW,
  value,
  index,
});
