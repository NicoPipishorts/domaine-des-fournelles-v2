import { legacy_createStore as createStore } from 'redux';

import reducer from '../reducers';

const store = createStore(reducer, globalThis.__REDUX_DEVTOOLS_EXTENSION__?.());

export default store;
