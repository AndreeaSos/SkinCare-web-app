import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Form,
  InputGroup,
  Modal, Alert
} from "react-bootstrap";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaStar,
  FaSearch,
  FaSort,
  FaArrowUp,
  FaArrowDown,
  FaCheck,
  FaShoppingCart
} from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import WishlistService from "../services/wishlist.service";

const Wishlist = () => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [sortDirection, setSortDirection] = useState("desc");

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItemId, setEditItemId] = useState(null);
  const [formData, setFormData] = useState({
    productName: "",
    brand: "",
    price: "",
    priority: "3",
    reasons: "",
    imageUrl: ""
  });

  // Confirmation states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch from real API instead of mock data
        const response = await WishlistService.getItemsByUser(user.id);
        const data = response.data;

        setItems(data);
        setFilteredItems(data);

      } catch (error) {
        console.error("Error fetching wishlist:", error);

        if (error.response) {
          const status = error.response.status;
          if (status === 404) {
            setError("No wishlist items found.");
          } else if (status === 500) {
            setError("Server error. Please try again later.");
          } else {
            setError(`Error loading wishlist: ${error.response.data?.message || 'Unknown error'}`);
          }
        } else if (error.request) {
          setError("Unable to connect to server. Please check your connection.");
        } else {
          setError("An unexpected error occurred while loading wishlist.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchWishlist();
    } else {
      setLoading(false);
      setError("User not authenticated");
    }
  }, [user]);

  useEffect(() => {
    // Filter items based on search term
    const filtered = items
        .filter(item =>
            item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase()))
        );

    // Sort items
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "name") {
        const comparison = a.productName.localeCompare(b.productName);
        return sortDirection === "asc" ? comparison : -comparison;
      } else if (sortBy === "price") {
        const comparison = (a.price || 0) - (b.price || 0);
        return sortDirection === "asc" ? comparison : -comparison;
      } else { // priority
        const comparison = a.priority - b.priority;
        return sortDirection === "asc" ? comparison : -comparison;
      }
    });

    setFilteredItems(sorted);
  }, [items, searchTerm, sortBy, sortDirection]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new field and default to descending for priority, ascending for others
      setSortBy(field);
      setSortDirection(field === "priority" ? "desc" : "asc");
    }
  };

  const handleAddEdit = (item = null) => {
    if (item) {
      setEditItemId(item.id);
      setFormData({
        productName: item.productName,
        brand: item.brand || "",
        price: item.price ? item.price.toString() : "",
        priority: item.priority.toString(),
        reasons: item.reasons || "",
        imageUrl: item.imageUrl || ""
      });
    } else {
      setEditItemId(null);
      setFormData({
        productName: "",
        brand: "",
        price: "",
        priority: "3",
        reasons: "",
        imageUrl: ""
      });
    }

    setShowAddModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.productName.trim()) {
      setError("Product name is required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Process form data
      const itemData = {
        userId: user.id,
        productName: formData.productName.trim(),
        brand: formData.brand.trim() || null,
        price: formData.price ? parseFloat(formData.price) : null,
        priority: parseInt(formData.priority),
        reasons: formData.reasons.trim() || null,
        imageUrl: formData.imageUrl.trim() || null,
      };

      if (editItemId) {
        // Update existing item
        const response = await WishlistService.updateItem(editItemId, itemData);
        const updatedItems = items.map(item =>
            item.id === editItemId ? response.data : item
        );
        setItems(updatedItems);
      } else {
        // Add new item
        const response = await WishlistService.createItem(itemData);
        const newItem = response.data;
        setItems([...items, newItem]);
      }

      // Close modal and reset form
      setShowAddModal(false);
      setEditItemId(null);
      setFormData({
        productName: "",
        brand: "",
        price: "",
        priority: "3",
        reasons: "",
        imageUrl: ""
      });

    } catch (error) {
      console.error("Error saving wishlist item:", error);

      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || "Unknown error occurred";

        if (status === 400) {
          setError(`Invalid data: ${message}`);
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
      setLoading(false);
    }
  };

  const openDeleteConfirmation = (id) => {
    setDeleteItemId(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (deleteItemId) {
      try {
        await WishlistService.deleteItem(deleteItemId);
        const updatedItems = items.filter(item => item.id !== deleteItemId);
        setItems(updatedItems);
        setShowDeleteModal(false);
        setDeleteItemId(null);
        setError(""); // Clear any errors
      } catch (error) {
        console.error("Error deleting wishlist item:", error);

        if (error.response) {
          const status = error.response.status;
          if (status === 404) {
            setError("Wishlist item not found.");
          } else if (status === 500) {
            setError("Server error. Please try again later.");
          } else {
            setError(`Error deleting item: ${error.response.data?.message || 'Unknown error'}`);
          }
        } else {
          setError("Unable to delete item. Please check your connection.");
        }
        setShowDeleteModal(false);
        setDeleteItemId(null);
      }
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      1: <Badge bg="secondary">Low</Badge>,
      2: <Badge bg="info">Medium-Low</Badge>,
      3: <Badge bg="primary">Medium</Badge>,
      4: <Badge bg="warning" text="dark">High</Badge>,
      5: <Badge bg="danger">Must Have</Badge>
    };

    return badges[priority] || <Badge bg="secondary">{priority}</Badge>;
  };

  if (loading) {
    return (
        <Container className="py-4">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading your wishlist...</p>
          </div>
        </Container>
    );
  }

  return (
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="wishlist-title">Skincare Wishlist</h1>
          <Button variant="primary" onClick={() => handleAddEdit()}>
            <FaPlus /> Add to Wishlist
          </Button>
        </div>

        {error && (
            <Alert variant="danger" className="mb-4" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
        )}

        <Card className="mb-4">
          <Card.Body>
            <Row>
              <Col md={8} lg={9}>
                <InputGroup className="mb-3">
                  <InputGroup.Text><FaSearch /></InputGroup.Text>
                  <Form.Control
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={handleSearch}
                  />
                </InputGroup>
              </Col>
              <Col md={4} lg={3}>
                <div className="d-flex justify-content-end">
                  <Button
                      variant="outline-secondary"
                      className="me-2"
                      onClick={() => handleSort("name")}
                  >
                    Name
                    {sortBy === "name" && (
                        sortDirection === "asc" ? <FaArrowUp className="ms-1" /> : <FaArrowDown className="ms-1" />
                    )}
                  </Button>
                  <Button
                      variant="outline-secondary"
                      className="me-2"
                      onClick={() => handleSort("price")}
                  >
                    Price
                    {sortBy === "price" && (
                        sortDirection === "asc" ? <FaArrowUp className="ms-1" /> : <FaArrowDown className="ms-1" />
                    )}
                  </Button>
                  <Button
                      variant="outline-secondary"
                      onClick={() => handleSort("priority")}
                  >
                    Priority
                    {sortBy === "priority" && (
                        sortDirection === "asc" ? <FaArrowUp className="ms-1" /> : <FaArrowDown className="ms-1" />
                    )}
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {!error && filteredItems.length === 0 ? (
            <Card className="text-center py-5">
              <Card.Body>
                <h4>Your Wishlist is Empty</h4>
                <p className="text-muted">
                  Start adding skincare products you want to try!
                </p>
                <Button
                    variant="primary"
                    size="lg"
                    className="mt-3"
                    onClick={() => handleAddEdit()}
                >
                  <FaPlus /> Add First Item
                </Button>
              </Card.Body>
            </Card>
        ) : filteredItems.length > 0 && (
            <Row>
              {filteredItems.map(item => (
                  <Col md={6} lg={4} key={item.id} className="mb-4">
                    <Card className="h-100 wishlist-item-card">
                      {item.imageUrl ? (
                          <Card.Img
                              variant="top"
                              src={item.imageUrl}
                              style={{
                                maxHeight: "350px",
                                width: "auto"
                              }}
                              alt={item.productName}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                          />
                      ) : (
                          <div className="placeholder-image d-flex align-items-center justify-content-center bg-light" style={{ height: "200px" }}>
                            <span className="text-muted">No Image</span>
                          </div>
                      )}

                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <Card.Title>{item.productName}</Card.Title>
                          <div>
                            {getPriorityBadge(item.priority)}
                          </div>
                        </div>

                        {item.brand && (
                            <Card.Subtitle className="mb-2 text-muted">{item.brand}</Card.Subtitle>
                        )}

                        {item.price && (
                            <Card.Text className="mb-2">
                              <strong>Price:</strong> ${item.price.toFixed(2)}
                            </Card.Text>
                        )}

                        {item.reasons && (
                            <div>
                              <Card.Text className="mt-3">
                                <strong>Why I want it:</strong>
                              </Card.Text>
                              <div className="mt-1">
                                {item.reasons}
                              </div>
                            </div>
                        )}
                      </Card.Body>

                      <Card.Footer className="bg-white d-flex justify-content-between">
                        <Button
                            variant="outline-success"
                            size="sm"
                            title="Purchased"
                            onClick={() => openDeleteConfirmation(item.id)}
                        >
                          <FaCheck /> Purchased
                        </Button>
                        <div>
                          <Button
                              variant="outline-primary"
                              size="sm"
                              className="me-2"
                              onClick={() => handleAddEdit(item)}
                          >
                            <FaEdit />
                          </Button>
                          <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => openDeleteConfirmation(item.id)}
                          >
                            <FaTrash />
                          </Button>
                        </div>
                      </Card.Footer>
                    </Card>
                  </Col>
              ))}
            </Row>
        )}

        {/* Add/Edit Modal */}
        <Modal
            show={showAddModal}
            onHide={() => setShowAddModal(false)}
            size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              {editItemId ? "Edit Wishlist Item" : "Add to Wishlist"}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleFormSubmit}>
            <Modal.Body>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="required-field">Product Name</Form.Label>
                    <Form.Control
                        type="text"
                        name="productName"
                        value={formData.productName}
                        onChange={handleFormChange}
                        required
                        disabled={loading}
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
                        onChange={handleFormChange}
                        disabled={loading}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Price</Form.Label>
                    <InputGroup>
                      <InputGroup.Text>$</InputGroup.Text>
                      <Form.Control
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleFormChange}
                          step="0.01"
                          min="0"
                          disabled={loading}
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Priority</Form.Label>
                    <Form.Select
                        name="priority"
                        value={formData.priority}
                        onChange={handleFormChange}
                        disabled={loading}
                    >
                      <option value="1">1 - Low</option>
                      <option value="2">2 - Medium-Low</option>
                      <option value="3">3 - Medium</option>
                      <option value="4">4 - High</option>
                      <option value="5">5 - Must Have</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Why I Want This</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={3}
                    name="reasons"
                    value={formData.reasons}
                    onChange={handleFormChange}
                    placeholder="What makes this product interesting? What skin concerns would it address?"
                    disabled={loading}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Image URL</Form.Label>
                <Form.Control
                    type="text"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com/image.jpg"
                    disabled={loading}
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowAddModal(false)} disabled={loading}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      {editItemId ? "Updating..." : "Adding..."}
                    </>
                ) : (
                    editItemId ? "Update Item" : "Add Item"
                )}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Remove</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to remove this item from your wishlist?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Remove
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
  );
};

export default Wishlist;