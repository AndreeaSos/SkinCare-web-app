import React, { useState, useEffect, useContext } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import ProductService from "../services/product.service";
import ProductCard from "../components/products/ProductCard";
import productService from "../services/product.service";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [expiringProducts, setExpiringProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (user && user.id) {

          // Set expiring products (expiry date < 30 days from now)
          const thirtyDaysFromNow = new Date();
          thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

          const response = await productService.getProductsByUser(user.id)
          const products = response.data;

          const expiring = products.filter(p =>
            new Date(p.expiryDate) < thirtyDaysFromNow
          );
          
          setExpiringProducts(expiring);
          setRecentProducts(products);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return <div className="text-center py-5">Loading...</div>;
  }

  return (
      <Container className="dashboard-container py-4">
        <h1 className="dashboard-title mb-4">SkinCare Diary</h1>

        <Row>
          <Col md={8}>
            <Card className="welcome-card mb-4">
              <Card.Body>
                <h2>Hello, {user?.username}!</h2>
                <p>Welcome back to your skincare diary.</p>
                <p>Keep track of your skincare products, routines, and skin progress all in one place.</p>

                <Row className="mt-4">
                  <Col sm={6} className="mb-3">
                    <Link to="/products">
                      <Button variant="outline-light" className="w-100">
                        My Products
                      </Button>
                    </Link>
                  </Col>
                  <Col sm={6} className="mb-3">
                    <Link to="/routines">
                      <Button variant="outline-light" className="w-100">
                        My Routines
                      </Button>
                    </Link>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className="stats-card mb-4">
              <Card.Header>Quick Stats</Card.Header>
              <Card.Body>
                <div className="stat-item mb-3">
                  <h5>Products</h5>
                  <p className="h3">{recentProducts.length}</p>
                </div>

                <div className="stat-item mb-3">
                  <h5>Expiring Soon</h5>
                  <p className="h3">{expiringProducts.length}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {expiringProducts.length > 0 && (
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between">
                <span>Products Expiring Soon</span>
                <Link to="/products" className="small">View All</Link>
              </Card.Header>
              <Card.Body>
                <Row>
                  {expiringProducts.slice(0, 3).map(product => (
                      <Col md={4} key={product.id} className="mb-3">
                        <ProductCard product={product} compact={true}/>
                      </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
        )}

        {recentProducts.length > 0 && (
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between">
                <span>Recently Added Products</span>
                <Link to="/products" className="small">View All</Link>
              </Card.Header>
              <Card.Body>
                <Row>
                  {recentProducts.map(product => (
                      <Col md={4} key={product.id} className="mb-3">
                        <ProductCard product={product} compact={true}/>
                      </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
        )}
      </Container>
  );
};

export default Dashboard;
