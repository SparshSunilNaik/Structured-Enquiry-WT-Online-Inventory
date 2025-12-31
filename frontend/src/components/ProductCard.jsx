import React, { useState } from 'react';
import axios from 'axios';
import './ProductCard.css';

const ProductCard = ({ product, onUpdate, onDelete, userRole }) => {
    const [quantity, setQuantity] = useState(product.quantity);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');

    const handleUpdateStock = async () => {
        if (quantity < 0) {
            setError('Quantity cannot be negative');
            return;
        }

        setIsUpdating(true);
        setError('');

        try {
            const response = await axios.put(
                `http://localhost:5000/api/product/update/${product._id}`,
                { quantity: parseInt(quantity) },
                {
                    headers: {
                        'role': userRole
                    }
                }
            );

            if (response.data.success) {
                onUpdate();
                alert('Stock updated successfully!');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update stock');
        } finally {
            setIsUpdating(false);
        }
    };

    const getStockStatus = () => {
        if (product.quantity === 0) return 'out-of-stock';
        if (product.quantity < 10) return 'low-stock';
        return 'in-stock';
    };

    const handleDelete = async () => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        setIsDeleting(true);
        setError('');

        try {
            const response = await axios.delete(
                `http://localhost:5000/api/product/delete/${product._id}`,
                {
                    headers: {
                        'role': userRole
                    }
                }
            );

            if (response.data.success) {
                onDelete(product._id);
                alert('Product deleted successfully!');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete product');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className={`product-card ${getStockStatus()}`}>
            <div className="product-header">
                <h3>{product.name}</h3>
                <span className={`stock-badge ${getStockStatus()}`}>
                    {product.quantity === 0 ? 'Out of Stock' :
                        product.quantity < 10 ? 'Low Stock' : 'In Stock'}
                </span>
            </div>

            <div className="product-details">
                <p className="category">
                    <span className="label">Category:</span> {product.category}
                </p>
                <p className="price">
                    <span className="label">Price:</span> ${product.price.toFixed(2)}
                </p>
                <p className="quantity">
                    <span className="label">Current Stock:</span> {product.quantity} units
                </p>
            </div>

            {/* Only show update/delete controls for admin users */}
            {userRole === 'admin' && (
                <div className="update-section">
                    <label htmlFor={`qty-${product._id}`}>Update Stock:</label>
                    <div className="update-controls">
                        <input
                            id={`qty-${product._id}`}
                            type="number"
                            min="0"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            disabled={isUpdating}
                        />
                        <button
                            onClick={handleUpdateStock}
                            disabled={isUpdating || isDeleting}
                            className="update-btn"
                        >
                            {isUpdating ? 'Updating...' : 'Update'}
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={isDeleting || isUpdating}
                            className="delete-btn"
                        >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                    {error && <p className="error-message">{error}</p>}
                </div>
            )}
        </div>
    );
};

export default ProductCard;
