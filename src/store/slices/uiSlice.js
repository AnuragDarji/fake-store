import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    selectedProduct: null,
    isModalOpen: false,
    isDeleteConfirmOpen: false,
    modalLoading: false,
  },
  reducers: {
    openProductModal: (state, action) => {
      state.selectedProduct = action.payload;
      state.isModalOpen = true;
    },
    closeProductModal: (state) => {
      state.selectedProduct = null;
      state.isModalOpen = false;
      state.isDeleteConfirmOpen = false;
    },
    openDeleteConfirm: (state) => {
      state.isDeleteConfirmOpen = true;
    },
    closeDeleteConfirm: (state) => {
      state.isDeleteConfirmOpen = false;
    },
    setModalLoading: (state, action) => {
      state.modalLoading = action.payload;
    },
  },
});

export const {
  openProductModal,
  closeProductModal,
  openDeleteConfirm,
  closeDeleteConfirm,
  setModalLoading,
} = uiSlice.actions;

export default uiSlice.reducer;