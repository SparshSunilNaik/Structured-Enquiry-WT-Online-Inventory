const express = require('express');
const router = express.Router();
const {
    getAllProducts,
    addProduct,
    updateProductStock,
    deleteProduct
} = require('../controllers/productController');

// GET /products - Get all products
router.get('/products', getAllProducts);

// POST /product/add - Add a new product
router.post('/product/add', addProduct);

// PUT /product/update/:id - Update product stock quantity
router.put('/product/update/:id', updateProductStock);

// DELETE /product/delete/:id - Delete a product
router.delete('/product/delete/:id', deleteProduct);

module.exports = router;
