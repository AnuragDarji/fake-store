const API_BASE = 'https://fakestoreapi.com';

class MockDB {
  constructor() {
    this.updates = this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      return JSON.parse(localStorage.getItem('mockProductDB') || '{}');
    } catch {
      return {};
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem('mockProductDB', JSON.stringify(this.updates));
    } catch (error) {
      console.error('Failed to save to mock DB:', error);
    }
  }

  getProductUpdates(productId) {
    return this.updates[productId];
  }

  updateProduct(productId, updates) {
    this.updates[productId] = {
      ...this.updates[productId],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveToStorage();
    return this.updates[productId];
  }

  deleteProduct(productId) {
    this.updates[productId] = {
      ...this.updates[productId],
      deleted: true,
      deletedAt: new Date().toISOString(),
    };
    this.saveToStorage();
    return true;
  }

  clearAll() {
    this.updates = {};
    localStorage.removeItem('mockProductDB');
  }
}

const mockDB = new MockDB();

export const productsAPI = {
  async getProducts(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    const allProducts = await response.json();

    // Apply mock updates (ignore deleted)
    const updatedProducts = allProducts
      .map((product) => {
        const updates = mockDB.getProductUpdates(product.id);
        if (updates?.deleted) return null;
        return updates ? { ...product, ...updates } : product;
      })
      .filter(Boolean);

    // Simulate pagination
    return updatedProducts.slice(offset, offset + limit);
  },

  async getAllProducts() {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) throw new Error('Failed to fetch all products');
    const products = await response.json();

    return products
      .map((product) => {
        const updates = mockDB.getProductUpdates(product.id);
        if (updates?.deleted) return null;
        return updates ? { ...product, ...updates } : product;
      })
      .filter(Boolean);
  },

  async getProduct(id) {
    const response = await fetch(`${API_BASE}/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    const product = await response.json();

    const updates = mockDB.getProductUpdates(id);
    if (updates?.deleted) throw new Error('Product not found');
    return updates ? { ...product, ...updates } : product;
  },

  async getCategories() {
    const response = await fetch(`${API_BASE}/products/categories`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  },

  async updateProduct(id, updates) {
    // Save updates in local mock DB
    const savedUpdates = mockDB.updateProduct(id, updates);

    // Get original product to merge for UI consistency
    const response = await fetch(`${API_BASE}/products/${id}`);
    if (!response.ok) throw new Error('Failed to fetch original product');
    const originalProduct = await response.json();

    return { ...originalProduct, ...savedUpdates };
  },

  async deleteProduct(id) {
    mockDB.deleteProduct(id);
    return { id, deleted: true };
  },

  getMockDB: () => mockDB,
  clearMockDB: () => mockDB.clearAll(),
};
