import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    fetchProducts();
  }, []);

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

  return (
    <div className="app">
      <header className="app-header">
        <h1>📦 Inventory Management System</h1>
        <p>Manage your products efficiently</p>
      </header>

      <main className="app-main">
        <ProductForm onProductAdded={handleProductAdded} />
        <ProductList
          products={products}
          loading={loading}
          error={error}
          onUpdate={handleProductUpdate}
          onDelete={handleProductDelete}
        />
      </main>

      <footer className="app-footer">
        <p>Built with MERN Stack | © 2025</p>
      </footer>
    </div>
  );
}

export default App;
