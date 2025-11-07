import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    ui: uiReducer,
  },
});

export default store;