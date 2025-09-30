import React, { useState, useEffect } from "react";
import { 
  Container, 
  Card, 
  Row, 
  Col, 
  Button, 
  Badge,
  Modal
} from "react-bootstrap";
import { 
  FaStar, 
  FaHeart, 
  FaRegHeart, 
  FaEdit, 
  FaTrash, 
  FaCalendarAlt, 
  FaMoneyBillWave 
} from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";
import ProductService from "../services/product.service";
import { formatDate, daysUntilExpiry } from "../utils/formatDate";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await ProductService.getProductById(id);
        setProduct(res.data);
      } catch (error) {
        console.error("Error fetching product:", error);
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchProduct();
  }, [id]);
  
  const handleDelete = async () => {
    try {
      await ProductService.deleteProduct(id);
      setShowDeleteModal(false);
      navigate("/products");
    } catch (error) {
      console.error("Error deleting product:", error);
      setError("Failed to delete product.");
    }
  };
  
  if (loading) {
    return <div className="text-center py-5">Loading...</div>;
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Card className="text-center">
          <Card.Body>
            <Card.Title className="text-danger">Error</Card.Title>
            <Card.Text>{error}</Card.Text>
            <Button variant="primary" onClick={() => navigate("/products")}>
              Back to Products
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }
  
  if (!product) {
    return (
      <Container className="py-5">
        <Card className="text-center">
          <Card.Body>
            <Card.Title>Product Not Found</Card.Title>
            <Card.Text>The requested product could not be found.</Card.Text>
            <Button variant="primary" onClick={() => navigate("/products")}>
              Back to Products
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }
  
  const expiryDays = product.expiryDate ? daysUntilExpiry(product.expiryDate) : null;
  
  return (
    <Container className="py-4">
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h3>{product.name}</h3>
          <div className="d-flex gap-2">
            <Button 
              variant="outline-primary" 
              onClick={() => navigate(`/product/edit/${id}`)}
            >
              <FaEdit /> Edit
            </Button>
            <Button 
              variant="outline-danger"
              onClick={() => setShowDeleteModal(true)}
            >
              <FaTrash /> Delete
            </Button>
          </div>
        </Card.Header>
        
        <Card.Body>
          <Row>
            <Col md={4}>
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="img-fluid rounded mb-3"
                />
              ) : (
                <div className="placeholder-image bg-light rounded d-flex align-items-center justify-content-center" style={{ height: "300px" }}>
                  <span className="text-muted">No Image</span>
                </div>
              )}
              
              <div className="d-flex flex-column gap-2 mt-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <Badge bg="secondary">{product.categoryName}</Badge>
                    {product.isFavorite && (
                      <Badge bg="danger" className="ms-2">
                        <FaHeart /> Favorite
                      </Badge>
                    )}
                  </div>
                  
                  <div className="rating">
                    {product.rating && [...Array(product.rating)].map((_, i) => (
                      <FaStar key={i} className="rating-star" color="#FFD700" />
                    ))}
                  </div>
                </div>
                
                {product.brand && (
                  <p className="mb-2">
                    <strong>Brand:</strong> {product.brand}
                  </p>
                )}
                
                {product.price && (
                  <p className="mb-2">
                    <FaMoneyBillWave className="me-2" />
                    <strong>Price:</strong> ${product.price}
                  </p>
                )}
                
                {product.purchaseDate && (
                  <p className="mb-2">
                    <FaCalendarAlt className="me-2" />
                    <strong>Purchased:</strong> {formatDate(product.purchaseDate)}
                  </p>
                )}
                
                {product.expiryDate && (
                  <p className={`mb-2 ${expiryDays < 30 ? "text-danger" : ""}`}>
                    <FaCalendarAlt className="me-2" />
                    <strong>Expires:</strong> {formatDate(product.expiryDate)}
                    {expiryDays < 30 && (
                      <span className="ms-2 text-danger">
                        ({expiryDays} days left)
                      </span>
                    )}
                  </p>
                )}
              </div>
            </Col>
            
            <Col md={8}>
              {product.ingredients && (
                <div className="mb-4">
                  <h5 className="border-bottom pb-2">Ingredients</h5>
                  <p className="text-muted">{product.ingredients}</p>
                </div>
              )}
              
              {product.notes && (
                <div className="mb-4">
                  <h5 className="border-bottom pb-2">Notes</h5>
                  <p>{product.notes}</p>
                </div>
              )}
            </Col>
          </Row>
        </Card.Body>
        
        <Card.Footer className="bg-white">
          <Button 
            variant="secondary" 
            onClick={() => navigate("/products")}
          >
            Back to Products
          </Button>
        </Card.Footer>
      </Card>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete "{product.name}"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default ProductDetail;
