const express = require('express');
const router = express.Router();
const {
    getAllProducts,
    addProduct,
    updateProductStock,
    deleteProduct
} = require('../controllers/productController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /products - Get all products (accessible to all logged-in users)
router.get('/products', getAllProducts);

// POST /product/add - Add a new product (admin only)
router.post('/product/add', requireAdmin, addProduct);

// PUT /product/update/:id - Update product stock quantity (admin only)
router.put('/product/update/:id', requireAdmin, updateProductStock);

// DELETE /product/delete/:id - Delete a product (admin only)
router.delete('/product/delete/:id', requireAdmin, deleteProduct);

module.exports = router;
