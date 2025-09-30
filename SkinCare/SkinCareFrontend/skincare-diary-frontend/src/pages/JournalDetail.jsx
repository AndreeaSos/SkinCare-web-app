import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Button,
  Badge,
  Modal,
  Alert
} from "react-bootstrap";
import {
  FaCalendarAlt,
  FaEdit,
  FaTrash,
  FaArrowLeft
} from "react-icons/fa";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { formatDate } from "../utils/formatDate";
import JournalService from "../services/journal.service";

const JournalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchEntry = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await JournalService.getEntryById(id);
        const entryData = response.data;

        if (entryData) {
          // Check if the entry belongs to the current user
          if (entryData.userId !== user.id) {
            setError("You don't have permission to view this journal entry.");
            return;
          }
          setEntry(entryData);
        } else {
          setError("Journal entry not found");
        }
      } catch (error) {
        console.error("Error fetching journal entry:", error);

        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || "Unknown error occurred";

          if (status === 404) {
            setError("Journal entry not found.");
          } else if (status === 403) {
            setError("You don't have permission to view this journal entry.");
          } else if (status === 500) {
            setError("Server error. Please try again later.");
          } else {
            setError(`Error loading entry: ${message}`);
          }
        } else if (error.request) {
          setError("Unable to connect to server. Please check your connection and try again.");
        } else {
          setError("An unexpected error occurred while loading the entry.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (id && user?.id) {
      fetchEntry();
    } else {
      setLoading(false);
      setError("Invalid entry ID or user not authenticated");
    }
  }, [id, user]);

  const handleDelete = async () => {
    try {
      setDeleting(true);

      await JournalService.deleteEntry(id);

      // Close modal and navigate back
      setShowDeleteModal(false);
      navigate("/journal", {
        state: { message: "Journal entry deleted successfully!" }
      });

    } catch (error) {
      console.error("Error deleting journal entry:", error);

      let errorMessage = "Failed to delete journal entry.";

      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || "Unknown error occurred";

        if (status === 404) {
          errorMessage = "Journal entry not found.";
        } else if (status === 403) {
          errorMessage = "You don't have permission to delete this entry.";
        } else if (status === 500) {
          errorMessage = "Server error. Please try again later.";
        } else {
          errorMessage = `Error: ${message}`;
        }
      } else if (error.request) {
        errorMessage = "Unable to connect to server. Please check your connection and try again.";
      }

      setError(errorMessage);
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  };

  const getSkinConditionBadge = (condition) => {
    if (!condition) return <Badge bg="secondary">Unknown</Badge>;

    switch (condition.toLowerCase()) {
      case "excellent":
        return <Badge bg="success">Excellent</Badge>;
      case "good":
        return <Badge bg="primary">Good</Badge>;
      case "fair":
        return <Badge bg="warning" text="dark">Fair</Badge>;
      case "poor":
        return <Badge bg="danger">Poor</Badge>;
      default:
        return <Badge bg="secondary">{condition}</Badge>;
    }
  };

  if (loading) {
    return (
        <Container className="py-4">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading journal entry...</p>
          </div>
        </Container>
    );
  }

  if (error || !entry) {
    return (
        <Container className="py-5">
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="text-danger">Error</Card.Title>
              <Card.Text>{error || "Journal entry not found"}</Card.Text>
              <div className="d-flex justify-content-center gap-2">
                <Button variant="primary" onClick={() => navigate("/journal")}>
                  Back to Journal
                </Button>
                <Button
                    variant="outline-secondary"
                    onClick={() => window.location.reload()}
                >
                  Try Again
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Container>
    );
  }

  return (
      <Container className="py-4">
        {error && (
            <Alert variant="danger" className="mb-4" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
        )}

        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <FaCalendarAlt className="me-2" />
              <h4 className="mb-0">Journal Entry: {formatDate(entry.entryDate)}</h4>
            </div>
            <div className="d-flex gap-2">
              <Button
                  variant="outline-primary"
                  onClick={() => navigate(`/journal/edit/${id}`)}
                  disabled={deleting}
              >
                <FaEdit /> Edit
              </Button>
              <Button
                  variant="outline-danger"
                  onClick={() => setShowDeleteModal(true)}
                  disabled={deleting}
              >
                <FaTrash /> Delete
              </Button>
            </div>
          </Card.Header>

          <Card.Body>
            <Row className="mb-4">
              <Col md={6}>
                <h5 className="border-bottom pb-2">Skin Condition</h5>
                <div className="mt-3">
                  {getSkinConditionBadge(entry.skinCondition)}
                </div>
              </Col>

              {entry.selfieUrl && (
                  <Col md={6}>
                    <h5 className="border-bottom pb-2">Photo</h5>
                    <div className="mt-3">
                      <img
                          src={entry.selfieUrl}
                          alt="Skin selfie"
                          className="img-thumbnail"
                          style={{ maxHeight: "200px" }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                      />
                      <div style={{ display: 'none' }} className="text-muted">
                        <small>Unable to load image</small>
                      </div>
                    </div>
                  </Col>
              )}
            </Row>

            <Row className="mb-4">
              <Col md={6}>
                <h5 className="border-bottom pb-2">Concerns</h5>
                <p className="mt-3">{entry.concerns || "None noted"}</p>
              </Col>

              <Col md={6}>
                <h5 className="border-bottom pb-2">Improvements</h5>
                <p className="mt-3">{entry.improvements || "None noted"}</p>
              </Col>
            </Row>

            <div className="mb-4">
              <h5 className="border-bottom pb-2">Notes</h5>
              <p className="mt-3" style={{ whiteSpace: "pre-line" }}>
                {entry.notes || "No notes added"}
              </p>
            </div>

            {entry.createdAt && (
                <div className="text-muted">
                  <small>Created: {formatDate(entry.createdAt)}</small>
                </div>
            )}
          </Card.Body>

          <Card.Footer className="bg-white">
            <Button
                variant="secondary"
                onClick={() => navigate("/journal")}
                disabled={deleting}
            >
              <FaArrowLeft className="me-1" /> Back to Journal
            </Button>
          </Card.Footer>
        </Card>

        {/* Delete Confirmation Modal */}
        <Modal show={showDeleteModal} onHide={() => !deleting && setShowDeleteModal(false)}>
          <Modal.Header closeButton={!deleting}>
            <Modal.Title>Confirm Delete</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete this journal entry from {formatDate(entry.entryDate)}?
            This action cannot be undone.
          </Modal.Body>
          <Modal.Footer>
            <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
            >
              Cancel
            </Button>
            <Button
                variant="danger"
                onClick={handleDelete}
                disabled={deleting}
            >
              {deleting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Deleting...
                  </>
              ) : (
                  "Delete"
              )}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
  );
};

export default JournalDetail;