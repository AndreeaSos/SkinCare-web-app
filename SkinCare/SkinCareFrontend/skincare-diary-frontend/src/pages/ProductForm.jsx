import React, {useContext, useEffect, useState} from "react";
import {Alert, Button, Card, Col, Container, Form, Row} from "react-bootstrap";
import {useNavigate, useParams} from "react-router-dom";
import {AuthContext} from "../contexts/AuthContext";
import ProductService from "../services/product.service";

const ProductForm = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    categoryId: "",
    price: "",
    purchaseDate: "",
    expiryDate: "",
    imageUrl: "",
    ingredients: "",
    notes: "",
    rating: 0,
    isFavorite: false,
    userId: user?.id
  });
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  useEffect(() => {
    const fetchData = async () => {

      try {
        setLoading(true);
        const categoriesRes = await ProductService.getProductCategories();
        console.log("ProductForm - Received categories:", categoriesRes.data);
          setCategories(Array.isArray(categoriesRes.data) ? 
            categoriesRes.data.map(cat => ({
              id: cat.id || cat.categoryId || 0,
              name: cat.name || cat.categoryName || "Unknown category"
            })) : []);
        
        // If editing, fetch product details
        if (isEditing) {
          const productRes = await ProductService.getProductById(id);
          setFormData(prev => ({
            ...prev,
            ...productRes.data,
            price: productRes.data.price?.toString() || ""
          }));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [isEditing, id, user]);
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    try {
      // Validate required fields
      if (!formData.name || !formData.categoryId) {
        setError("Name and Category are required fields.");
        return;
      }
      
      // Process price to ensure it's a number
      const processedData = {
        ...formData,
        price: formData.price ? parseFloat(formData.price) : null
      };
      
      if (isEditing) {
        await ProductService.updateProduct(id, processedData);
        setSuccess("Product updated successfully!");
      } else {
        const response = await ProductService.createProduct(processedData);
        setSuccess("Product added successfully!");
        
        // For a cleaner UI, reset the form after successful creation
        if (!isEditing) {
          setFormData({
            name: "",
            brand: "",
            categoryId: "",
            price: "",
            purchaseDate: "",
            expiryDate: "",
            imageUrl: "",
            ingredients: "",
            notes: "",
            rating: 0,
            isFavorite: false,
            userId: user?.id
          });
        }
      }
      
      // Optionally navigate back to products list after a delay
      setTimeout(() => {
        navigate("/products");
      }, 2000);
    } catch (error) {
      console.error("Error saving product:", error);
      setError("Failed to save product. Please try again.");
    }
  };
  
  if (loading) {
    return <div className="text-center py-5">Loading...</div>;
  }
  
  return (
    <Container className="py-4">
      <Card>
        <Card.Header as="h5">
          {isEditing ? "Edit Product" : "Add New Product"}
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Brand</Form.Label>
                  <Form.Control
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Purchase Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="purchaseDate"
                    value={formData.purchaseDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Expiry Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Image URL</Form.Label>
              <Form.Control
                type="text"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Ingredients</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="ingredients"
                value={formData.ingredients}
                onChange={handleChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Rating</Form.Label>
                  <Form.Select
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                  >
                    <option value="0">No Rating</option>
                    <option value="1">1 Star</option>
                    <option value="2">2 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="5">5 Stars</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3 mt-4">
                  <Form.Check
                    type="checkbox"
                    label="Add to Favorites"
                    name="isFavorite"
                    checked={formData.isFavorite}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <div className="d-flex justify-content-between mt-4">
              <Button variant="secondary" onClick={() => navigate("/products")}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                {isEditing ? "Update Product" : "Add Product"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ProductForm;
