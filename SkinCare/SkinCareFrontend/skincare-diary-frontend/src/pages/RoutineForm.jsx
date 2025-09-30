import React, {useContext, useEffect, useState} from "react";
import {Alert, Button, Card, Col, Container, Form, ListGroup, Row} from "react-bootstrap";
import {useLocation, useNavigate, useParams} from "react-router-dom";
import {AuthContext} from "../contexts/AuthContext";
import {FaArrowDown, FaArrowUp, FaPlus, FaTrash} from "react-icons/fa";
import RoutineService from "../services/routine.service";
import ProductService from "../services/product.service";

const RoutineForm = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  // Get type from query parameter if available
  const searchParams = new URLSearchParams(location.search);
  const typeFromQuery = searchParams.get("type");

  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: "",
    timeOfDay: typeFromQuery || "morning",
    userId: user?.id,
    products: []
  });

  const [userProducts, setUserProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const productsResponse = await ProductService.getProductsByUser(user.id);
        console.log('Fetched user products:', productsResponse.data);
        setUserProducts(productsResponse.data);

        // If editing, fetch routine details from API
        if (isEditing) {
          try {
            const response = await RoutineService.getRoutineById(id);
            const routineData = response.data;
            console.log('Fetched routine for editing:', routineData);

            if (routineData) {
              setFormData({
                name: routineData.name,
                timeOfDay: routineData.timeOfDay,
                userId: routineData.userId,
                products: routineData.products || []
              });
            } else {
              setError("Routine not found");
            }
          } catch (routineError) {
            console.error("Error fetching routine:", routineError);
            setError("Failed to load routine for editing.");
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchData();
    } else {
      setLoading(false);
      setError("User not authenticated");
    }
  }, [isEditing, id, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [
        ...prev.products,
        {
          id: Math.random().toString(36).substr(2, 9), // temporary id
          productId: "",
          productName: "",
          brand: "",
          stepOrder: prev.products.length + 1,
          notes: ""
        }
      ]
    }));
  };

  const handleRemoveProduct = (index) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index).map((product, i) => ({
        ...product,
        stepOrder: i + 1
      }))
    }));
  };

  const handleProductChange = (index, field, value) => {
    setFormData(prev => {
      const updatedProducts = [...prev.products];

      if (field === "productId" && value) {
        // Find the selected product from userProducts
        const selectedProduct = userProducts.find(p => p.id.toString() === value.toString());
        if (selectedProduct) {
          updatedProducts[index] = {
            ...updatedProducts[index],
            productId: selectedProduct.id,
            productName: selectedProduct.name,
            brand: selectedProduct.brand
          };
        }
      } else {
        updatedProducts[index] = {
          ...updatedProducts[index],
          [field]: value
        };
      }

      return {
        ...prev,
        products: updatedProducts
      };
    });
  };

  const moveProductStep = (index, direction) => {
    if (
        (direction === "up" && index === 0) ||
        (direction === "down" && index === formData.products.length - 1)
    ) {
      return; // Can't move first item up or last item down
    }

    const newIndex = direction === "up" ? index - 1 : index + 1;

    setFormData(prev => {
      const updatedProducts = [...prev.products];

      // Swap the items
      [updatedProducts[index], updatedProducts[newIndex]] = [
        updatedProducts[newIndex],
        updatedProducts[index]
      ];

      // Update the stepOrder values
      return {
        ...prev,
        products: updatedProducts.map((product, i) => ({
          ...product,
          stepOrder: i + 1
        }))
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate form
    if (!formData.name.trim()) {
      setError("Routine name is required");
      return;
    }

    if (formData.products.length === 0) {
      setError("At least one product is required in the routine");
      return;
    }

    // Validate that all products have a selected productId
    const invalidProducts = formData.products.filter(product => !product.productId);
    if (invalidProducts.length > 0) {
      setError("Please select a product for all steps in the routine");
      return;
    }

    try {
      setSaving(true);

      // Prepare routine data for API
      const routineData = {
        name: formData.name.trim(),
        timeOfDay: formData.timeOfDay,
        userId: user.id,
        products: formData.products.map((product, index) => ({
          productId: product.productId,
          stepOrder: index + 1,
          notes: product.notes?.trim() || null
        }))
      };

      console.log("Saving routine:", routineData);

      let response;
      if (isEditing) {
        response = await RoutineService.updateRoutine(id, routineData);
        setSuccess("Routine updated successfully!");
      } else {
        response = await RoutineService.createRoutine(routineData);
        setSuccess("Routine created successfully!");
      }

      console.log("Routine saved:", response.data);

      // Navigate back to routines after a delay
      setTimeout(() => {
        navigate("/routines");
      }, 1500);

    } catch (error) {
      console.error("Error saving routine:", error);

      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || "Unknown error occurred";

        if (status === 400) {
          setError(`Invalid data: ${message}`);
        } else if (status === 404) {
          setError("Routine or user not found.");
        } else if (status === 500) {
          setError("Server error. Please try again later.");
        } else {
          setError(`Error: ${message}`);
        }
      } else if (error.request) {
        setError("Unable to connect to server. Please check your connection.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
        <Container className="py-4">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading...</p>
          </div>
        </Container>
    );
  }

  return (
      <Container className="py-4">
        <Card>
          <Card.Header as="h5">
            {isEditing ? "Edit Routine" : "Create New Routine"}
          </Card.Header>
          <Card.Body>
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError("")}>
                  {error}
                </Alert>
            )}
            {success && <Alert variant="success">{success}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="required-field">Routine Name</Form.Label>
                    <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={saving}
                        placeholder="e.g., Morning Hydration"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Time of Day</Form.Label>
                    <Form.Select
                        name="timeOfDay"
                        value={formData.timeOfDay}
                        onChange={handleChange}
                        disabled={saving}
                    >
                      <option value="morning">Morning</option>
                      <option value="evening">Evening</option>
                      <option value="weekly">Weekly</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5>Products in Routine</h5>
                <Button
                    variant="success"
                    size="sm"
                    onClick={handleAddProduct}
                    disabled={saving}
                >
                  <FaPlus /> Add Product
                </Button>
              </div>

              {formData.products.length === 0 ? (
                  <Alert variant="info">
                    No products added yet. Click "Add Product" to start building your routine.
                  </Alert>
              ) : (
                  <ListGroup className="mb-4">
                    {formData.products.map((product, index) => (
                        <ListGroup.Item key={product.id} className="py-3">
                          <Row>
                            <Col md={1} className="d-flex align-items-center justify-content-center">
                              <div
                                  className="step-number"
                                  style={{
                                    width: '30px',
                                    height: '30px',
                                    borderRadius: '50%',
                                    backgroundColor: '#007bff',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    fontWeight: 'bold'
                                  }}
                              >
                                {index + 1}
                              </div>
                            </Col>

                            <Col md={5}>
                              <Form.Group className="mb-3">
                                <Form.Label className="required-field">Product</Form.Label>
                                <Form.Select
                                    value={product.productId}
                                    onChange={(e) => handleProductChange(index, "productId", e.target.value)}
                                    required
                                    disabled={saving}
                                >
                                  <option value="">Select a product</option>
                                  {userProducts && userProducts.length > 0 ? (
                                      userProducts.map(p => (
                                          <option key={p.id} value={p.id}>
                                            {p.name} {p.brand ? `(${p.brand})` : ''}
                                          </option>
                                      ))
                                  ) : (
                                      <option value="">No products available</option>
                                  )}
                                </Form.Select>
                              </Form.Group>
                            </Col>

                            <Col md={5}>
                              <Form.Group className="mb-3">
                                <Form.Label>Notes</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={2}
                                    value={product.notes}
                                    onChange={(e) => handleProductChange(index, "notes", e.target.value)}
                                    placeholder="Optional instructions or notes"
                                    disabled={saving}
                                />
                              </Form.Group>
                            </Col>

                            <Col md={1} className="d-flex flex-column align-items-center justify-content-center">
                              <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  className="mb-1"
                                  disabled={index === 0 || saving}
                                  onClick={() => moveProductStep(index, "up")}
                              >
                                <FaArrowUp />
                              </Button>

                              <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  className="mb-1"
                                  disabled={index === formData.products.length - 1 || saving}
                                  onClick={() => moveProductStep(index, "down")}
                              >
                                <FaArrowDown />
                              </Button>

                              <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleRemoveProduct(index)}
                                  disabled={saving}
                              >
                                <FaTrash />
                              </Button>
                            </Col>
                          </Row>
                        </ListGroup.Item>
                    ))}
                  </ListGroup>
              )}

              <div className="d-flex justify-content-between mt-4">
                <Button
                    variant="secondary"
                    onClick={() => navigate("/routines")}
                    disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                    variant="primary"
                    type="submit"
                    disabled={saving}
                >
                  {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        {isEditing ? "Updating..." : "Creating..."}
                      </>
                  ) : (
                      isEditing ? "Update Routine" : "Create Routine"
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
  );
};

export default RoutineForm;