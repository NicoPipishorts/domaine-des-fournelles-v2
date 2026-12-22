import { SET_LANG } from '../actions/main';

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
};

const reducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case SET_LANG:
      return {
        ...state,
        lang: action.value,
      };

    default:
      return state;
  }
};

export default reducer;
