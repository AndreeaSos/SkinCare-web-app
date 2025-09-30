import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  ListGroup,
  Badge,
  Alert
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaPlus, FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import { formatDate } from "../utils/formatDate";
import JournalService from "../services/journal.service";

const Journal = () => {
  const { user } = useContext(AuthContext);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true);
        setError("");

        // Debug logs
        console.log('Starting to fetch entries...');
        console.log('User ID:', user.id);
        console.log('JournalService:', JournalService);

        // Fetch entries for the current user from the backend
        const response = await JournalService.getEntriesByUser(user.id);
        console.log('API Response:', response);
        const fetchedEntries = response.data;
        console.log('Fetched entries:', fetchedEntries);

        // Sort entries by date (newest first) - backend should handle this but we'll ensure it
        const sortedEntries = fetchedEntries.sort((a, b) =>
            new Date(b.entryDate) - new Date(a.entryDate)
        );

        setEntries(sortedEntries);
      } catch (error) {
        console.error("Error fetching journal entries:", error);

        // Handle different types of errors
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || "Unknown error occurred";

          if (status === 404) {
            setError("No journal entries found.");
          } else if (status === 500) {
            setError("Server error. Please try again later.");
          } else {
            setError(`Error loading entries: ${message}`);
          }
        } else if (error.request) {
          setError("Unable to connect to server. Please check your connection and try again.");
        } else {
          setError("An unexpected error occurred while loading entries.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      console.log('User is valid, fetching entries...');
      fetchEntries();
    } else {
      console.log('User or user.id is missing:', user);
      setLoading(false);
      setError("User not authenticated");
    }
  }, [user]);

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
            <p className="mt-2">Loading your journal entries...</p>
          </div>
        </Container>
    );
  }

  return (
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="journal-title">Skin Journal</h1>
          <Link to="/journal/add">
            <Button variant="primary">
              <FaPlus /> New Entry
            </Button>
          </Link>
        </div>

        {error && (
            <Alert variant="danger" className="mb-4">
              {error}
              <div className="mt-2">
                <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => window.location.reload()}
                >
                  Try Again
                </Button>
              </div>
            </Alert>
        )}

        {!error && entries.length === 0 ? (
            <Card className="text-center py-5">
              <Card.Body>
                <h4>No Journal Entries Yet</h4>
                <p className="text-muted">
                  Start tracking your skin progress by adding your first journal entry.
                </p>
                <Link to="/journal/add">
                  <Button variant="primary" size="lg" className="mt-3">
                    <FaPlus /> Create First Entry
                  </Button>
                </Link>
              </Card.Body>
            </Card>
        ) : entries.length > 0 && (
            <Row>
              <Col lg={4}>
                <Card className="mb-4">
                  <Card.Header>
                    <h5 className="mb-0">Entries ({entries.length})</h5>
                  </Card.Header>
                  <ListGroup variant="flush">
                    {entries.map((entry) => (
                        <ListGroup.Item
                            key={entry.id}
                            action
                            as={Link}
                            to={`/journal/${entry.id}`}
                            className="d-flex justify-content-between align-items-center py-3"
                        >
                          <div>
                            <div className="d-flex align-items-center">
                              <FaCalendarAlt className="me-2 text-primary" />
                              <span>{formatDate(entry.entryDate)}</span>
                            </div>
                            <div className="mt-1">
                              {getSkinConditionBadge(entry.skinCondition)}
                            </div>
                            {entry.concerns && (
                                <div className="mt-1">
                                  <small className="text-muted">
                                    {entry.concerns.length > 30
                                        ? `${entry.concerns.substring(0, 30)}...`
                                        : entry.concerns
                                    }
                                  </small>
                                </div>
                            )}
                          </div>
                          <FaChevronRight className="text-muted" />
                        </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Card>
              </Col>

              <Col lg={8}>
                <Card>
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Latest Entry</h5>
                    <Link to={`/journal/${entries[0].id}`}>
                      <Button variant="outline-primary" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </Card.Header>
                  <Card.Body>
                    <div className="d-flex justify-content-between mb-3">
                      <div>
                        <h6 className="text-muted mb-1">Date</h6>
                        <p className="mb-0">{formatDate(entries[0].entryDate)}</p>
                      </div>
                      <div>
                        <h6 className="text-muted mb-1">Overall Condition</h6>
                        <p className="mb-0">{getSkinConditionBadge(entries[0].skinCondition)}</p>
                      </div>
                    </div>

                    <Row className="mb-3">
                      <Col md={6}>
                        <h6 className="text-muted mb-1">Concerns</h6>
                        <p className="mb-0">{entries[0].concerns || "None noted"}</p>
                      </Col>
                      <Col md={6}>
                        <h6 className="text-muted mb-1">Improvements</h6>
                        <p className="mb-0">{entries[0].improvements || "None noted"}</p>
                      </Col>
                    </Row>

                    <div>
                      <h6 className="text-muted mb-1">Notes</h6>
                      <p className="mb-0">
                        {entries[0].notes
                            ? (entries[0].notes.length > 150
                                    ? `${entries[0].notes.substring(0, 150)}...`
                                    : entries[0].notes
                            )
                            : "No notes added"
                        }
                      </p>
                    </div>

                    {entries[0].selfieUrl && (
                        <div className="mt-3">
                          <h6 className="text-muted mb-2">Photo</h6>
                          <img
                              src={entries[0].selfieUrl}
                              alt="Skin selfie"
                              className="img-thumbnail"
                              style={{ maxHeight: "200px" }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                          />
                        </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
        )}
      </Container>
  );
};

export default Journal;