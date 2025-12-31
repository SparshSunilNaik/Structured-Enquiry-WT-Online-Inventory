import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './components/Login';
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [userEmail, setUserEmail] = useState('');

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const savedRole = localStorage.getItem('userRole');
    const savedEmail = localStorage.getItem('userEmail');

    if (savedRole && savedEmail) {
      setIsLoggedIn(true);
      setUserRole(savedRole);
      setUserEmail(savedEmail);
    }
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get('http://localhost:5000/api/products');

      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchProducts();
    }
  }, [isLoggedIn]);

  const handleLoginSuccess = (role, email) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    setIsLoggedIn(false);
    setUserRole('');
    setUserEmail('');
    setProducts([]);
  };

  const handleProductAdded = () => {
    fetchProducts();
  };

  const handleProductUpdate = () => {
    fetchProducts();
  };

  // Delete product from state without refetching
  const handleProductDelete = (productId) => {
    setProducts((prevProducts) =>
      prevProducts.filter((product) => product._id !== productId)
    );
  };

  // Show login page if not logged in
  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Show inventory page if logged in
  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>📦 Inventory Management System</h1>
          <p>Manage your products efficiently</p>
        </div>
        <div className="user-info">
          <span className="user-role">
            {userRole === 'admin' ? '👨‍💼 Admin' : '👤 User'}: {userEmail}
          </span>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        {userRole === 'admin' && (
          <ProductForm onProductAdded={handleProductAdded} userRole={userRole} />
        )}
        <ProductList
          products={products}
          loading={loading}
          error={error}
          onUpdate={handleProductUpdate}
          onDelete={handleProductDelete}
          userRole={userRole}
        />
      </main>

      <footer className="app-footer">
        <p>Built with MERN Stack | © 2025</p>
      </footer>
    </div>
  );
}

export default App;
