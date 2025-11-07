import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateProduct,
  deleteProduct,
  fetchProducts,
  syncWithLocalStorage,
  removeProductFromState,
} from '../../store/slices/productsSlice';
import {
  closeProductModal,
  openDeleteConfirm,
  closeDeleteConfirm,
  setModalLoading,
} from '../../store/slices/uiSlice';
import styles from './ProductModal.module.scss';

const ProductModal = ({ product }) => {
  const dispatch = useDispatch();
  const { isDeleteConfirmOpen, modalLoading } = useSelector((state) => state.ui);
  const { currentPage, itemsPerPage, allProducts } = useSelector((state) => state.products);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: product.title,
    price: product.price,
    description: product.description,
    category: product.category
  });

  const [localProduct, setLocalProduct] = useState(product);
  const [deleteError, setDeleteError] = useState('');

  // Update local product when Redux state updates
  useEffect(() => {
    const updatedProduct = allProducts.find(p => p.id === product.id);
    if (updatedProduct) {
      setLocalProduct(updatedProduct);
    }
  }, [allProducts, product.id]);

  useEffect(() => {
    if (!isEditing) {
      setEditForm({
        title: localProduct.title,
        price: localProduct.price,
        description: localProduct.description,
        category: localProduct.category
      });
    }
  }, [localProduct, isEditing]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const getRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className={styles.starFull}>★</span>);
    }

    if (hasHalfStar) {
      stars.push(<span key="half" className={styles.starHalf}>★</span>);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className={styles.starEmpty}>★</span>);
    }

    return stars;
  };

  const handleEdit = () => {
    setIsEditing(true);
    setDeleteError('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({
      title: localProduct.title,
      price: localProduct.price,
      description: localProduct.description,
      category: localProduct.category
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!editForm.title.trim() || !editForm.description.trim() || !editForm.category.trim()) {
      alert('Please fill in all fields');
      return;
    }

    if (editForm.price < 0) {
      alert('Price cannot be negative');
      return;
    }

    dispatch(setModalLoading(true));
    setDeleteError('');
    
    try {
      const result = await dispatch(updateProduct({
        id: localProduct.id,
        updates: editForm
      })).unwrap();
      
      setLocalProduct(prev => ({ ...prev, ...editForm }));
      setIsEditing(false);
      
      dispatch(syncWithLocalStorage());
      dispatch(fetchProducts({ page: currentPage, limit: itemsPerPage }));
      
    } catch (error) {
      console.error('Failed to update product:', error);
      alert('Failed to update product. Please try again.');
    } finally {
      dispatch(setModalLoading(false));
    }
  };

  const handleDelete = async () => {
    dispatch(setModalLoading(true));
    setDeleteError('');
    
    try {
      await dispatch(deleteProduct(localProduct.id)).unwrap();
      
      // Immediate UI update
      dispatch(removeProductFromState(localProduct.id));
      
      // Sync with localStorage
      dispatch(syncWithLocalStorage());
      
      // Close modals
      dispatch(closeDeleteConfirm());
      dispatch(closeProductModal());
      
      // Refresh the products list
      dispatch(fetchProducts({ page: currentPage, limit: itemsPerPage }));
      
    } catch (error) {
      console.error('Failed to delete product:', error);
      setDeleteError('Failed to delete product. Please try again.');
    } finally {
      dispatch(setModalLoading(false));
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !modalLoading) {
      dispatch(closeProductModal());
    }
  };

  const hasLocalUpdates = localProduct.updatedAt;

  return (
    <>
      <div className={styles.modalOverlay} onClick={handleBackdropClick}>
        <div className={styles.modal}>
          <div className={styles.modalHeader}>
            <div className={styles.headerTitle}>
              <h2>{isEditing ? 'Edit Product' : 'Product Details'}</h2>
              {hasLocalUpdates && !isEditing && (
                <span className={styles.localUpdateBadge}>
                  Locally Updated
                </span>
              )}
            </div>
            <button 
              onClick={() => dispatch(closeProductModal())} 
              className={styles.closeButton} 
              disabled={modalLoading}
            >
              ×
            </button>
          </div>

          <div className={styles.modalContent}>
            <div className={styles.productLayout}>
              <div className={styles.imageSection}>
                <img
                  src={localProduct.image}
                  alt={localProduct.title}
                  className={styles.productImage}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
                  }}
                />
                {hasLocalUpdates && (
                  <div className={styles.updateInfo}>
                    <small>Last updated: {new Date(localProduct.updatedAt).toLocaleString()}</small>
                  </div>
                )}
              </div>

              <div className={styles.detailsSection}>
                {isEditing ? (
                  <form onSubmit={handleUpdate} className={styles.editForm}>
                    <div className={styles.formGroup}>
                      <label>Title *</label>
                      <input
                        type="text"
                        name="title"
                        value={editForm.title}
                        onChange={handleInputChange}
                        required
                        disabled={modalLoading}
                        className={styles.formInput}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Price ($) *</label>
                      <input
                        type="number"
                        name="price"
                        value={editForm.price}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0"
                        required
                        disabled={modalLoading}
                        className={styles.formInput}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Description *</label>
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleInputChange}
                        rows="4"
                        required
                        disabled={modalLoading}
                        className={styles.formTextarea}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Category *</label>
                      <input
                        type="text"
                        name="category"
                        value={editForm.category}
                        onChange={handleInputChange}
                        required
                        disabled={modalLoading}
                        className={styles.formInput}
                      />
                    </div>

                    <div className={styles.formNote}>
                      <small>Changes are saved locally and will persist after refresh</small>
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className={styles.cancelButton}
                        disabled={modalLoading}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className={styles.saveButton}
                        disabled={modalLoading}
                      >
                        {modalLoading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h1 className={styles.productTitle}>{localProduct.title}</h1>
                    
                    <div className={styles.ratingSection}>
                      <div className={styles.rating}>
                        <div className={styles.stars}>
                          {getRatingStars(localProduct.rating?.rate || 0)}
                        </div>
                        <span className={styles.ratingText}>
                          {localProduct.rating?.rate || 0} out of 5 ({localProduct.rating?.count || 0} reviews)
                        </span>
                      </div>
                    </div>

                    <div className={styles.priceSection}>
                      <span className={styles.price}>{formatPrice(localProduct.price)}</span>
                      <span className={styles.category}>{localProduct.category}</span>
                    </div>

                    <div className={styles.descriptionSection}>
                      <h3>Description</h3>
                      <p className={styles.description}>{localProduct.description}</p>
                    </div>

                    {hasLocalUpdates && (
                      <div className={styles.localUpdateNotice}>
                        <p>✓ This product has been updated locally</p>
                      </div>
                    )}

                    <div className={styles.actionButtons}>
                      <button
                        onClick={handleEdit}
                        className={styles.editButton}
                        disabled={modalLoading}
                      >
                        Edit Product
                      </button>
                      <button
                        onClick={() => {
                          setDeleteError('');
                          dispatch(openDeleteConfirm());
                        }}
                        className={styles.deleteButton}
                        disabled={modalLoading}
                      >
                        Delete Product
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmModal}>
            <h3>Confirm Deletion</h3>
            <p>Are you sure you want to delete "{localProduct.title}"? This action cannot be undone.</p>
            
            {deleteError && (
              <div className={styles.errorMessage}>
                {deleteError}
              </div>
            )}
            
            <div className={styles.deleteNote}>
              <small>Note: Product will be hidden locally but can be restored by clearing browser data</small>
            </div>
            
            <div className={styles.confirmActions}>
              <button
                onClick={() => {
                  setDeleteError('');
                  dispatch(closeDeleteConfirm());
                }}
                className={styles.cancelButton}
                disabled={modalLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className={styles.confirmDeleteButton}
                disabled={modalLoading}
              >
                {modalLoading ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductModal;