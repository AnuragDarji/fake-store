import React, { useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useAuth } from "../../context/AuthContext";
import {
  fetchProducts,
  fetchAllProducts,
  fetchCategories,
  setCurrentPage,
  setSearchTerm,
  setSelectedCategory,
  syncWithLocalStorage,
} from "../../store/slices/productsSlice";
import { openProductModal } from "../../store/slices/uiSlice";
import ProductCard from "../ProductCard/ProductCard";
import ProductModal from "../ProductModal/ProductModal";
import styles from "./Dashboard.module.scss";
import { Search, Filter, RefreshCw, Package, ChevronLeft, ChevronRight, Grid3X3 } from "lucide-react";

const ITEMS_PER_PAGE = 10;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const dispatch = useDispatch();

  const {
    paginatedProducts,
    allProducts,
    categories,
    currentPage,
    searchTerm,
    selectedCategory,
    loading,
    error,
  } = useSelector((state) => state.products);

  const { isModalOpen, selectedProduct } = useSelector((state) => state.ui);

  // Fetch initial data
  useEffect(() => {
    dispatch(fetchProducts({ page: currentPage, limit: ITEMS_PER_PAGE }));
    dispatch(fetchAllProducts());
    dispatch(fetchCategories());
    dispatch(syncWithLocalStorage());
  }, [dispatch]);

  // Fetch products when page changes
  useEffect(() => {
    dispatch(fetchProducts({ page: currentPage, limit: ITEMS_PER_PAGE }));
  }, [currentPage, dispatch]);

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return [];

    let filtered = allProducts;

    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (product) => product.category === selectedCategory
      );
    }

    return filtered;
  }, [allProducts, searchTerm, selectedCategory]);

  // Calculate displayed products
  const displayedProducts = useMemo(() => {
    if (searchTerm || selectedCategory !== "all") {
      return filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      );
    }
    return paginatedProducts || [];
  }, [searchTerm, selectedCategory, filteredProducts, currentPage, paginatedProducts]);

  // Calculate total pages and items
  const totalItems = searchTerm || selectedCategory !== "all" ? filteredProducts.length : allProducts.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  // const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  // const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  const handleProductClick = (product) => {
    dispatch(openProductModal(product));
  };

  const handleLogout = () => {
    logout();
  };

  const handlePageChange = (page) => {
    dispatch(setCurrentPage(page));
  };

  const handleSearchChange = (term) => {
    dispatch(setSearchTerm(term));
    dispatch(setCurrentPage(1));
  };

  const handleCategoryChange = (category) => {
    dispatch(setSelectedCategory(category));
    dispatch(setCurrentPage(1));
  };

  const handleRefresh = () => {
    dispatch(fetchProducts({ page: currentPage, limit: ITEMS_PER_PAGE }));
    dispatch(fetchAllProducts());
    dispatch(syncWithLocalStorage());
  };

  // Generate pagination buttons with modern logic
  const getPaginationButtons = () => {
    const buttons = [];
    const maxVisibleButtons = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisibleButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxVisibleButtons - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < maxVisibleButtons) {
      startPage = Math.max(1, endPage - maxVisibleButtons + 1);
    }

    // First page
    if (startPage > 1) {
      buttons.push(1);
      if (startPage > 2) {
        buttons.push('...');
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(i);
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        buttons.push('...');
      }
      buttons.push(totalPages);
    }

    return buttons;
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.logo}>FakeStore</h1>
          
          <div className={styles.userSection}>
            <div className={styles.userInfo}>
              <span className={styles.welcome}>Welcome, {user?.username}</span>
              <small className={styles.updateNote}>
                (Updates persist locally)
              </small>
            </div>
            <button onClick={handleLogout} className={styles.logoutButton}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          {error && (
            <div className={styles.errorBanner}>
              Failed to load products. Please try again.
            </div>
          )}

          {/* Modern Filter Section with Stats */}
          <div className={styles.filterSection}>
            <div className={styles.filterLeft}>
              <div className={styles.searchContainer}>
                <div className={styles.searchInputWrapper}>
                  <Search size={20} className={styles.searchIcon} />
                  <input
                    type="text"
                    placeholder="Search products by name or description..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>
              </div>

              <div className={styles.filterControls}>
                <div className={styles.selectWrapper}>
                  <Filter size={16} className={styles.filterIcon} />
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className={styles.categoryFilter}
                  >
                    <option value="all">All Categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <button onClick={handleRefresh} className={styles.refreshButton}>
                  <RefreshCw size={18} />
                  Refresh
                </button>
              </div>
            </div>

            <div className={styles.filterRight}>
              <div className={styles.productsCount}>
                <Grid3X3 size={18} className={styles.countIcon} />
                <div className={styles.countInfo}>
                  <span className={styles.countNumber}>{totalItems}</span>
                  <span className={styles.countLabel}>Products</span>
                </div>
              </div>

              {/* {totalItems > 0 && (
                <div className={styles.pageInfo}>
                  <span className={styles.pageText}>
                    {startItem}-{endItem} of {totalItems}
                  </span>
                  <span className={styles.pageIndicator}>
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
              )} */}
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p>Loading products...</p>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className={styles.noProducts}>
              <div className={styles.noProductsIcon}>
                <Package size={48} />
              </div>
              <h2>No products found</h2>
              <p>Try adjusting your search or filter criteria</p>
              {(searchTerm || selectedCategory !== "all") && (
                <button 
                  onClick={() => {
                    handleSearchChange("");
                    handleCategoryChange("all");
                  }}
                  className={styles.clearFiltersButton}
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className={styles.productsGrid}>
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => handleProductClick(product)}
                  />
                ))}
              </div>

              {/* Modern Pagination */}
              {totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className={styles.paginationButton}
                  >
                    <ChevronLeft size={20} />
                    Previous
                  </button>

                  <div className={styles.pageNumbers}>
                    {getPaginationButtons().map((page, index) =>
                      page === '...' ? (
                        <span key={`ellipsis-${index}`} className={styles.pageEllipsis}>
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`${styles.pageButton} ${
                            currentPage === page ? styles.active : ''
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={styles.paginationButton}
                  >
                    Next
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {isModalOpen && selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => {}}
        />
      )}
    </div>
  );
};

export default Dashboard;