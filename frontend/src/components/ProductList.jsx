import React from 'react';
import ProductCard from './ProductCard';
import './ProductList.css';

const ProductList = ({ products, loading, error, onUpdate, onDelete, userRole }) => {
    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading products...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <p>❌ {error}</p>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="empty-container">
                <p>📦 No products found. Add your first product above!</p>
            </div>
        );
    }

    return (
        <div className="product-list-container">
            <h2>Inventory ({products.length} products)</h2>
            <div className="product-grid">
                {products.map((product) => (
                    <ProductCard
                        key={product._id}
                        product={product}
                        onUpdate={onUpdate}
                        onDelete={onDelete}
                        userRole={userRole}
                    />
                ))}
            </div>
        </div>
    );
};

export default ProductList;
