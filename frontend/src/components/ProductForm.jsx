import React, { useState } from 'react';
import axios from 'axios';
import './ProductForm.css';

const ProductForm = ({ onProductAdded, userRole }) => {
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        quantity: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        if (!formData.name || !formData.category || !formData.price || !formData.quantity) {
            setError('All fields are required');
            return;
        }

        if (parseFloat(formData.price) <= 0) {
            setError('Price must be greater than 0');
            return;
        }

        if (parseInt(formData.quantity) < 0) {
            setError('Quantity cannot be negative');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await axios.post('http://localhost:5000/api/product/add', {
                name: formData.name,
                category: formData.category,
                price: parseFloat(formData.price),
                quantity: parseInt(formData.quantity)
            }, {
                headers: {
                    'role': userRole
                }
            });

            if (response.data.success) {
                setSuccess('Product added successfully!');
                setFormData({
                    name: '',
                    category: '',
                    price: '',
                    quantity: ''
                });
                onProductAdded();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add product');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="product-form-container">
            <h2>Add New Product</h2>
            <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                    <label htmlFor="name">Product Name *</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="category">Category *</label>
                    <input
                        type="text"
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        placeholder="Enter category"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="price">Price ($) *</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            step="0.01"
                            min="0.01"
                            value={formData.price}
                            onChange={handleChange}
                            placeholder="0.00"
                            disabled={isSubmitting}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="quantity">Quantity *</label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min="0"
                            value={formData.quantity}
                            onChange={handleChange}
                            placeholder="0"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>

                {error && <div className="message error">{error}</div>}
                {success && <div className="message success">{success}</div>}

                <button type="submit" disabled={isSubmitting} className="submit-btn">
                    {isSubmitting ? 'Adding Product...' : 'Add Product'}
                </button>
            </form>
        </div>
    );
};

export default ProductForm;
