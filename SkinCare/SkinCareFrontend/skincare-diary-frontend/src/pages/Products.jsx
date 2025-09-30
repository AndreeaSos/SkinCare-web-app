import React, { useState, useEffect, useContext } from "react";
import { Container, Row, Col, Card, Button, Form, InputGroup } from "react-bootstrap";
import { FaPlus, FaSearch, FaFilter } from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import ProductService from "../services/product.service";
import ProductCard from "../components/products/ProductCard";
import { Link } from "react-router-dom";

const Products = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "",
    search: "",
    sortBy: "name",
    favorite: false
  });

  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes] = await Promise.all([
          ProductService.getProductsByUser(user.id),
          ProductService.getProductCategories()
        ]);
        
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (error) {
        console.error("Error fetching products data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const filteredProducts = products
    .filter(product => 
      (filters.category ? product.categoryId.toString() === filters.category : true) &&
      (filters.search ? 
        product.name.toLowerCase().includes(filters.search.toLowerCase()) || 
        (product.brand && product.brand.toLowerCase().includes(filters.search.toLowerCase())) 
        : true) &&
      (filters.favorite ? product.isFavorite : true)
    )
    .sort((a, b) => {
      if (filters.sortBy === "name") {
        return a.name.localeCompare(b.name);
      } else if (filters.sortBy === "expiry") {
        return new Date(a.expiryDate) - new Date(b.expiryDate);
      } else if (filters.sortBy === "rating") {
        return b.rating - a.rating;
      }
      return 0;
    });

  if (loading) {
    return <div className="text-center py-5">Loading...</div>;
  }

  return (
    <Container className="products-container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="products-title">My Skincare Products</h1>
        <Link to="/product/add">
          <Button variant="primary" className="add-product-btn">
            <FaPlus /> Add Product
          </Button>
        </Link>
      </div>

      <Card className="filter-card mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <InputGroup>
                  <InputGroup.Text><FaSearch /></InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by name or brand"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value="">All Categories</option>
                  {categories && categories.length > 0 ? (
                    categories.map(category => (
                      <option key={category.id || 'unknown'} value={category.id || 'unknown'}>
                        {category.name || 'Categorie necunoscuta'}
                      </option>
                    ))
                  ) : (
                    <option value="">Nicio categorie disponibila</option>
                  )}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Select
                  name="sortBy"
                  value={filters.sortBy}
                  onChange={handleFilterChange}
                >
                  <option value="name">Sort by Name</option>
                  <option value="expiry">Sort by Expiry Date</option>
                  <option value="rating">Sort by Rating</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3 d-flex align-items-center">
                <Form.Check
                  type="checkbox"
                  id="favorite-filter"
                  label="Favorites Only"
                  name="favorite"
                  checked={filters.favorite}
                  onChange={handleFilterChange}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row>
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <Col md={4} sm={6} key={product.id} className="mb-4">
              <ProductCard product={product} />
            </Col>
          ))
        ) : (
          <Col>
            <div className="text-center py-5">
              <p>No products found matching your filters.</p>
              <Button variant="outline-primary" onClick={() => setFilters({
                category: "",
                search: "",
                sortBy: "name",
                favorite: false
              })}>
                Reset Filters
              </Button>
            </div>
          </Col>
        )}
      </Row>
    </Container>
  );
};

export default Products;
