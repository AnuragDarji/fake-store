import React from 'react';
import styles from './ProductCard.module.scss';

const ProductCard = ({ product, onClick }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatCategory = (category) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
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

  return (
    <div className={styles.productCard} onClick={onClick}>
      <div className={styles.imageContainer}>
        <img
          src={product.image}
          alt={product.title}
          className={styles.productImage}
          onError={(e) => {
            e.target.src = 'https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg';
          }}
        />
        <div className={styles.categoryBadge}>
          {formatCategory(product.category)}
        </div>
      </div>

      <div className={styles.productInfo}>
        <h3 className={styles.productTitle}>{product.title}</h3>
        
        <div className={styles.rating}>
          <div className={styles.stars}>
            {getRatingStars(product.rating?.rate || 0)}
          </div>
          <span className={styles.ratingCount}>
            ({product.rating?.count || 0})
          </span>
        </div>

        <p className={styles.productDescription}>
          {product.description.length > 100
            ? `${product.description.substring(0, 100)}...`
            : product.description
          }
        </p>

        <div className={styles.priceSection}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <button className={styles.viewDetailsButton}>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;