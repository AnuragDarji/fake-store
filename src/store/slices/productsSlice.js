import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productsAPI } from '../../api/productsAPI';

// Helper functions for localStorage
const getLocalStorageProducts = () => {
  try {
    const stored = localStorage.getItem('updatedProducts');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const setLocalStorageProducts = (updatedProducts) => {
  try {
    localStorage.setItem('updatedProducts', JSON.stringify(updatedProducts));
  } catch (error) {
    console.error('Failed to save products to localStorage:', error);
  }
};

// Async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ page, limit = 10 }) => {
    const response = await productsAPI.getProducts(page, limit);
    const updatedProducts = getLocalStorageProducts();
    
    // Merge API data with locally updated products, filter out deleted ones
    const mergedProducts = response
      .map(product => 
        updatedProducts[product.id] ? { ...product, ...updatedProducts[product.id] } : product
      )
      .filter(product => !updatedProducts[product.id]?.deleted);
    
    return mergedProducts;
  }
);

export const fetchAllProducts = createAsyncThunk(
  'products/fetchAllProducts',
  async () => {
    const response = await productsAPI.getAllProducts();
    const updatedProducts = getLocalStorageProducts();
    
    // Merge API data with locally updated products, filter out deleted ones
    const mergedProducts = response
      .map(product => 
        updatedProducts[product.id] ? { ...product, ...updatedProducts[product.id] } : product
      )
      .filter(product => !updatedProducts[product.id]?.deleted);
    
    return mergedProducts;
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async () => {
    const response = await productsAPI.getCategories();
    return response;
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, updates }) => {
    const updatedProduct = { id, ...updates, updatedAt: new Date().toISOString() };
    
    // Save to localStorage for persistence
    const updatedProducts = getLocalStorageProducts();
    updatedProducts[id] = { ...updatedProducts[id], ...updates, updatedAt: new Date().toISOString() };
    setLocalStorageProducts(updatedProducts);
    
    return updatedProduct;
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId) => {
    // Mark as deleted in localStorage
    const updatedProducts = getLocalStorageProducts();
    updatedProducts[productId] = { 
      ...updatedProducts[productId], 
      deleted: true, 
      deletedAt: new Date().toISOString() 
    };
    setLocalStorageProducts(updatedProducts);
    
    return productId;
  }
);

// New action to restore deleted products
export const restoreProduct = createAsyncThunk(
  'products/restoreProduct',
  async (productId) => {
    const updatedProducts = getLocalStorageProducts();
    if (updatedProducts[productId]) {
      delete updatedProducts[productId].deleted;
      delete updatedProducts[productId].deletedAt;
      setLocalStorageProducts(updatedProducts);
    }
    return productId;
  }
);

// New action to clear all local updates
export const clearAllLocalUpdates = createAsyncThunk(
  'products/clearAllLocalUpdates',
  async () => {
    localStorage.removeItem('updatedProducts');
    return true;
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    paginatedProducts: [],
    allProducts: [],
    categories: [],
    currentPage: 1,
    itemsPerPage: 10,
    searchTerm: '',
    selectedCategory: 'all',
    loading: false,
    error: null,
    deletedProducts: [], // Track deleted products for potential restoration
  },
  reducers: {
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
      state.currentPage = 1;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
      state.currentPage = 1;
    },
    clearFilters: (state) => {
      state.searchTerm = '';
      state.selectedCategory = 'all';
      state.currentPage = 1;
    },
    // Manual sync with localStorage
    syncWithLocalStorage: (state) => {
      const updatedProducts = getLocalStorageProducts();
      
      // Update paginated products - filter out deleted ones
      state.paginatedProducts = state.paginatedProducts
        .map(product =>
          updatedProducts[product.id] ? { ...product, ...updatedProducts[product.id] } : product
        )
        .filter(product => !updatedProducts[product.id]?.deleted);
      
      // Update all products - filter out deleted ones
      state.allProducts = state.allProducts
        .map(product =>
          updatedProducts[product.id] ? { ...product, ...updatedProducts[product.id] } : product
        )
        .filter(product => !updatedProducts[product.id]?.deleted);
      
      // Update deleted products list
      state.deletedProducts = Object.keys(updatedProducts)
        .filter(id => updatedProducts[id]?.deleted)
        .map(id => ({ id, ...updatedProducts[id] }));
    },
    // Force remove product from state (immediate UI update)
    removeProductFromState: (state, action) => {
      const productId = action.payload;
      state.paginatedProducts = state.paginatedProducts.filter(p => p.id !== productId);
      state.allProducts = state.allProducts.filter(p => p.id !== productId);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.paginatedProducts = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch All Products
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.allProducts = action.payload;
      })
      // Fetch Categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      // Update Product
      .addCase(updateProduct.fulfilled, (state, action) => {
        const updatedProduct = action.payload;
        const productIndex = state.paginatedProducts.findIndex(p => p.id === updatedProduct.id);
        const allProductIndex = state.allProducts.findIndex(p => p.id === updatedProduct.id);
        
        if (productIndex !== -1) {
          state.paginatedProducts[productIndex] = {
            ...state.paginatedProducts[productIndex],
            ...updatedProduct
          };
        }
        
        if (allProductIndex !== -1) {
          state.allProducts[allProductIndex] = {
            ...state.allProducts[allProductIndex],
            ...updatedProduct
          };
        }
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const productId = action.payload;
        
        // Immediate UI update - remove from both arrays
        state.paginatedProducts = state.paginatedProducts.filter(p => p.id !== productId);
        state.allProducts = state.allProducts.filter(p => p.id !== productId);
        
        // Add to deleted products list
        const updatedProducts = getLocalStorageProducts();
        if (updatedProducts[productId]?.deleted) {
          state.deletedProducts.push({
            id: productId,
            ...updatedProducts[productId]
          });
        }
      })
      // Restore Product
      .addCase(restoreProduct.fulfilled, (state, action) => {
        const productId = action.payload;
        state.deletedProducts = state.deletedProducts.filter(p => p.id !== productId);
      })
      // Clear All Local Updates
      .addCase(clearAllLocalUpdates.fulfilled, (state) => {
        state.deletedProducts = [];
      });
  },
});

export const {
  setCurrentPage,
  setSearchTerm,
  setSelectedCategory,
  clearFilters,
  syncWithLocalStorage,
  removeProductFromState,
} = productsSlice.actions;

export default productsSlice.reducer;