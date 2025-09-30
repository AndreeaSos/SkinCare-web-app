import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Card,
  Form,
  Button,
  Row,
  Col,
  Alert
} from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import JournalService from "../services/journal.service";

const JournalForm = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    entryDate: new Date().toISOString().split("T")[0],
    skinCondition: "good",
    concerns: "",
    improvements: "",
    selfieUrl: "",
    notes: "",
    userId: user?.id
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchEntry = async () => {
      if (!isEditing) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await JournalService.getEntryById(id);
        const entryData = response.data;

        if (entryData) {
          setFormData({
            entryDate: entryData.entryDate,
            skinCondition: entryData.skinCondition || "good",
            concerns: entryData.concerns || "",
            improvements: entryData.improvements || "",
            selfieUrl: entryData.selfieUrl || "",
            notes: entryData.notes || "",
            userId: entryData.userId
          });
        } else {
          setError("Journal entry not found");
        }
      } catch (error) {
        console.error("Error fetching journal entry:", error);
        setError("Failed to load journal entry data.");
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [isEditing, id, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const journalData = {
        ...formData,
        userId: user.id
      };

      let response;
      if (isEditing) {
        response = await JournalService.updateEntry(id, journalData);
        setSuccess("Journal entry updated successfully!");
      } else {
        response = await JournalService.createEntry(journalData);
        setSuccess("Journal entry added successfully!");
      }

      console.log("Journal entry saved:", response.data);

      // Navigate back after a delay
      setTimeout(() => {
        navigate("/journal");
      }, 1500);

    } catch (error) {
      console.error("Error saving journal entry:", error);

      // Handle different types of errors
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const message = error.response.data?.message || error.response.data || "Unknown error occurred";

        if (status === 404) {
          setError("Journal entry not found.");
        } else if (status === 400) {
          setError(`Invalid data: ${message}`);
        } else if (status === 500) {
          setError("Server error. Please try again later.");
        } else {
          setError(`Error: ${message}`);
        }
      } else if (error.request) {
        // Network error
        setError("Unable to connect to server. Please check your connection and try again.");
      } else {
        // Other error
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return <div className="text-center py-5">Loading...</div>;
  }

  return (
      <Container className="py-4">
        <Card>
          <Card.Header as="h5">
            {isEditing ? "Edit Journal Entry" : "New Journal Entry"}
          </Card.Header>
          <Card.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="required-field">Date</Form.Label>
                    <Form.Control
                        type="date"
                        name="entryDate"
                        value={formData.entryDate}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="required-field">Skin Condition</Form.Label>
                    <Form.Select
                        name="skinCondition"
                        value={formData.skinCondition}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    >
                      <option value="excellent">Excellent</option>
                      <option value="good">Good</option>
                      <option value="fair">Fair</option>
                      <option value="poor">Poor</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Concerns</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        name="concerns"
                        value={formData.concerns}
                        onChange={handleChange}
                        placeholder="Any skin issues or concerns?"
                        disabled={loading}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Improvements</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        name="improvements"
                        value={formData.improvements}
                        onChange={handleChange}
                        placeholder="Any improvements since last entry?"
                        disabled={loading}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Notes</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={4}
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Additional notes about your skin, products used, lifestyle factors, etc."
                    disabled={loading}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Photo URL</Form.Label>
                <Form.Control
                    type="text"
                    name="selfieUrl"
                    value={formData.selfieUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    disabled={loading}
                />
                <Form.Text className="text-muted">
                  Add a URL to a photo of your skin to track visual progress.
                </Form.Text>
              </Form.Group>

              <div className="d-flex justify-content-between mt-4">
                <Button
                    variant="secondary"
                    onClick={() => navigate("/journal")}
                    disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                    variant="primary"
                    type="submit"
                    disabled={loading}
                >
                  {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        {isEditing ? "Updating..." : "Saving..."}
                      </>
                  ) : (
                      isEditing ? "Update Entry" : "Save Entry"
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
  );
};

export default JournalForm;