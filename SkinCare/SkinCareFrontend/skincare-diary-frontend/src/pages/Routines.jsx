import React, { useState, useEffect, useContext } from "react";
import { Container, Row, Col, Card, Button, Tabs, Tab, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import RoutineService from "../services/routine.service";

const Routines = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [routines, setRoutines] = useState({
    morning: [],
    evening: [],
    weekly: []
  });

  useEffect(() => {
    const fetchRoutines = async () => {
      try {
        setLoading(true);
        setError("");

        if (user && user.id) {
          console.log('Fetching routines for user:', user.id);

          const response = await RoutineService.getRoutinesByUser(user.id);
          console.log('Routines response:', response.data);

          // Group routines by day moment
          const fetchedRoutines = {
            morning: [],
            evening: [],
            weekly: []
          };

          response.data.forEach(routine => {
            console.log('Processing routine:', routine);
            if (routine.timeOfDay && fetchedRoutines[routine.timeOfDay.toLowerCase()]) {
              fetchedRoutines[routine.timeOfDay.toLowerCase()].push(routine);
            } else {
              console.warn('Unknown timeOfDay for routine:', routine.timeOfDay);
            }
          });

          console.log('Grouped routines:', fetchedRoutines);
          setRoutines(fetchedRoutines);
        }
      } catch (error) {
        console.error("Error fetching routines:", error);

        if (error.response) {
          const status = error.response.status;
          if (status === 404) {
            setError("No routines found.");
          } else if (status === 500) {
            setError("Server error. Please try again later.");
          } else {
            setError(`Error loading routines: ${error.response.data?.message || 'Unknown error'}`);
          }
        } else if (error.request) {
          setError("Unable to connect to server. Please check your connection.");
        } else {
          setError("An unexpected error occurred while loading routines.");
        }
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchRoutines();
    } else {
      setLoading(false);
      setError("User not authenticated");
    }
  }, [user]);

  // Component for displaying each routine step
  const RoutineCard = ({ routine }) => {
    const [routineDetails, setRoutineDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(true);
    const [detailsError, setDetailsError] = useState("");

    useEffect(() => {
      const fetchRoutineDetails = async () => {
        try {
          setLoadingDetails(true);
          setDetailsError("");

          console.log('Fetching details for routine:', routine.id);
          const response = await RoutineService.getRoutineById(routine.id);
          console.log('Routine details response:', response.data);

          setRoutineDetails(response.data);
        } catch (error) {
          console.error("Error fetching routine details:", error);
          setDetailsError("Failed to load routine details");
        } finally {
          setLoadingDetails(false);
        }
      };

      if (routine.id) {
        fetchRoutineDetails();
      }
    }, [routine.id]);

    if (loadingDetails) {
      return (
          <Card className="mb-4 routine-card">
            <Card.Body className="text-center">
              <div className="spinner-border spinner-border-sm text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2 mb-0">Loading routine details...</p>
            </Card.Body>
          </Card>
      );
    }

    if (detailsError) {
      return (
          <Card className="mb-4 routine-card">
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{routine.name}</h5>
                <Button
                    variant="outline-primary"
                    size="sm"
                    as={Link}
                    to={`/routine/edit/${routine.id}`}
                >
                  Edit
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              <Alert variant="warning" className="mb-0">
                {detailsError}
              </Alert>
            </Card.Body>
          </Card>
      );
    }

    // Folosim produsele din routine sau din routineDetails
    const products = routineDetails?.products || routine.products || [];
    console.log('Products for routine', routine.id, ':', products);

    // Sort steps by step order
    const sortedSteps = [...products].sort((a, b) => (a.stepOrder || 0) - (b.stepOrder || 0));

    return (
        <Card className="mb-4 routine-card">
          <Card.Header>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">{routine.name}</h5>
              <Button
                  variant="outline-primary"
                  size="sm"
                  as={Link}
                  to={`/routine/edit/${routine.id}`}
              >
                Edit
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            {sortedSteps.length === 0 ? (
                <Alert variant="info" className="mb-0">
                  No products in this routine yet.
                </Alert>
            ) : (
                <div className="routine-steps">
                  {sortedSteps.map((step, index) => (
                      <div key={step.id || index} className="routine-step mb-3">
                        <div className="d-flex align-items-start">
                          <div
                              className="step-number me-3"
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
                            {step.stepOrder || index + 1}
                          </div>
                          <div className="step-content flex-grow-1">
                            <h6 className="mb-1">{step.productName || 'Unknown Product'}</h6>
                            {step.brand && (
                                <div className="text-muted small mb-1">{step.brand}</div>
                            )}
                            {step.notes && (
                                <div className="step-notes text-muted small">{step.notes}</div>
                            )}
                          </div>
                        </div>
                      </div>
                  ))}
                </div>
            )}
          </Card.Body>
        </Card>
    );
  };

  if (loading) {
    return (
        <Container className="py-4">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading your routines...</p>
          </div>
        </Container>
    );
  }

  return (
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="routines-title">My Skincare Routines</h1>
          <Link to="/routine/add">
            <Button variant="primary">
              <FaPlus /> Add Routine
            </Button>
          </Link>
        </div>

        {error && (
            <Alert variant="danger" className="mb-4" dismissible onClose={() => setError("")}>
              {error}
            </Alert>
        )}

        <Tabs defaultActiveKey="morning" id="routines-tabs" className="mb-4">
          <Tab eventKey="morning" title="Morning">
            <Row>
              {routines.morning.length > 0 ? (
                  routines.morning.map(routine => (
                      <Col md={6} key={routine.id}>
                        <RoutineCard routine={routine} />
                      </Col>
                  ))
              ) : (
                  <Col>
                    <Card className="text-center py-4">
                      <Card.Body>
                        <p>No morning routines yet.</p>
                        <Link to="/routine/add?type=morning">
                          <Button variant="primary">
                            <FaPlus /> Add Morning Routine
                          </Button>
                        </Link>
                      </Card.Body>
                    </Card>
                  </Col>
              )}
            </Row>
          </Tab>

          <Tab eventKey="evening" title="Evening">
            <Row>
              {routines.evening.length > 0 ? (
                  routines.evening.map(routine => (
                      <Col md={6} key={routine.id}>
                        <RoutineCard routine={routine} />
                      </Col>
                  ))
              ) : (
                  <Col>
                    <Card className="text-center py-4">
                      <Card.Body>
                        <p>No evening routines yet.</p>
                        <Link to="/routine/add?type=evening">
                          <Button variant="primary">
                            <FaPlus /> Add Evening Routine
                          </Button>
                        </Link>
                      </Card.Body>
                    </Card>
                  </Col>
              )}
            </Row>
          </Tab>

          <Tab eventKey="weekly" title="Weekly">
            <Row>
              {routines.weekly.length > 0 ? (
                  routines.weekly.map(routine => (
                      <Col md={6} key={routine.id}>
                        <RoutineCard routine={routine} />
                      </Col>
                  ))
              ) : (
                  <Col>
                    <Card className="text-center py-4">
                      <Card.Body>
                        <p>No weekly routines yet.</p>
                        <Link to="/routine/add?type=weekly">
                          <Button variant="primary">
                            <FaPlus /> Add Weekly Routine
                          </Button>
                        </Link>
                      </Card.Body>
                    </Card>
                  </Col>
              )}
            </Row>
          </Tab>
        </Tabs>
      </Container>
  );
};

export default Routines;