import React from "react";
import { Card, Badge } from "react-bootstrap";
import { FaStar, FaHeart, FaRegHeart, FaExclamationTriangle } from "react-icons/fa";
import { Link } from "react-router-dom";
import { formatDate, daysUntilExpiry } from "../../utils/formatDate";

const ProductCard = ({ product, compact = false }) => {
  const expiryDays = product.expiryDate ? daysUntilExpiry(product.expiryDate) : null;
  
  return (
    <Card className="product-card h-100">
      {product.imageUrl ? (
        <Card.Img 
          variant="top" 
          src={product.imageUrl} 
          alt={product.name} 
          className="product-image"
        />
      ) : (
        <div className="product-image-placeholder d-flex align-items-center justify-content-center bg-light" style={{ height: "200px" }}>
          <span className="text-muted">No Image</span>
        </div>
      )}
      
      {product.isFavorite && (
        <div className="favorite-badge">
          <FaHeart color="#F8BBD0" />
        </div>
      )}
      
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <Card.Title>{product.name}</Card.Title>
          <div className="rating">
            {product.rating && [...Array(product.rating)].map((_, i) => (
              <FaStar key={i} className="rating-star" color="#FFD700" />
            ))}
          </div>
        </div>
        
        {product.brand && <Card.Subtitle className="mb-2 text-muted">{product.brand}</Card.Subtitle>}
        
        {!compact && (
          <>
            <div className="my-2">
              <Badge bg="secondary">{product.categoryName}</Badge>
            </div>
            
            {product.purchaseDate && (
              <Card.Text className="small">
                <strong>Purchased:</strong> {formatDate(product.purchaseDate)}
              </Card.Text>
            )}
          </>
        )}
        
        {product.expiryDate && (
          <Card.Text className={`small ${expiryDays < 30 ? "text-danger" : ""}`}>
            <strong>Expires:</strong> {formatDate(product.expiryDate)}
            {expiryDays < 30 && (
              <FaExclamationTriangle className="ms-2 text-warning" title="Expiring soon" />
            )}
          </Card.Text>
        )}
        
        {!compact && product.notes && (
          <Card.Text className="product-notes mt-2">
            {product.notes.length > 100 ? `${product.notes.substring(0, 100)}...` : product.notes}
          </Card.Text>
        )}
      </Card.Body>
      
      <Card.Footer className="bg-white border-top-0">
        <Link to={`/product/${product.id}`} className="btn btn-sm btn-outline-primary w-100">
          View Details
        </Link>
      </Card.Footer>
    </Card>
  );
};

export default ProductCard;
