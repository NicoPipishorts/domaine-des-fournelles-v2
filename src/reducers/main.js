import { SET_LANG, SET_CURRENT_WINE_VIEW } from '../actions/main';

export const LANG_STORAGE_KEY = 'domaine-des-fournelles-lang';

const readStoredLang = () => {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'fr';
  } catch (_error) {
    return 'fr';
  }
};

export const initialState = {
  lang: readStoredLang(),
  currentWineView: "Elixir",
  currentWineIndex: 0,
};

const reducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case SET_LANG:
      return {
        ...state,
        lang: action.value,
      };

    case SET_CURRENT_WINE_VIEW:
      return {
        ...state,
        currentWineView: action.value,
        currentWineIndex: action.index
      };

    default:
      return state;
  }
};

export default reducer;
