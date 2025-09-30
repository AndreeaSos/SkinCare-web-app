import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./components/common/PrivateRoute";
import AppNavbar from "./components/common/Navbar";

// Pagini
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";
import ProductDetail from "./pages/ProductDetail";
import Routines from "./pages/Routines";
import RoutineForm from "./pages/RoutineForm";
import Journal from "./pages/Journal";
import JournalForm from "./pages/JournalForm";
import JournalDetail from "./pages/JournalDetail";
import Wishlist from "./pages/Wishlist";

// Stiluri
import "bootstrap/dist/css/bootstrap.min.css";
import "./assets/styles/theme.css";

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppNavbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          
          {/* Product Routes */}
          <Route path="/products" element={
            <PrivateRoute>
              <Products />
            </PrivateRoute>
          } />
          <Route path="/product/add" element={
            <PrivateRoute>
              <ProductForm />
            </PrivateRoute>
          } />
          <Route path="/product/edit/:id" element={
            <PrivateRoute>
              <ProductForm />
            </PrivateRoute>
          } />
          <Route path="/product/:id" element={
            <PrivateRoute>
              <ProductDetail />
            </PrivateRoute>
          } />
          
          {/* Routine Routes */}
          <Route path="/routines" element={
            <PrivateRoute>
              <Routines />
            </PrivateRoute>
          } />
          <Route path="/routine/add" element={
            <PrivateRoute>
              <RoutineForm />
            </PrivateRoute>
          } />
          <Route path="/routine/edit/:id" element={
            <PrivateRoute>
              <RoutineForm />
            </PrivateRoute>
          } />
          
          {/* Journal Routes */}
          <Route path="/journal" element={
            <PrivateRoute>
              <Journal />
            </PrivateRoute>
          } />
          <Route path="/journal/add" element={
            <PrivateRoute>
              <JournalForm />
            </PrivateRoute>
          } />
          <Route path="/journal/edit/:id" element={
            <PrivateRoute>
              <JournalForm />
            </PrivateRoute>
          } />
          <Route path="/journal/:id" element={
            <PrivateRoute>
              <JournalDetail />
            </PrivateRoute>
          } />
          
          {/* Wishlist Route */}
          <Route path="/wishlist" element={
            <PrivateRoute>
              <Wishlist />
            </PrivateRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
