const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateProductAvailability,
  uploadProductImage,
  deleteProduct
} = require('../controllers/product.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

const router = express.Router();

router
  .route('/')
  .get(getProducts)
  .post(protect, adminOnly, createProduct);

router.post('/upload', protect, adminOnly, uploadProductImage);
router.put('/:id/availability', protect, adminOnly, updateProductAvailability);

router
  .route('/:id')
  .get(getProductById)
  .put(protect, adminOnly, updateProduct)
  .delete(protect, adminOnly, deleteProduct);

module.exports = router;
