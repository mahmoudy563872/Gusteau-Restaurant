const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
} = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

const router = express.Router();

router
  .route('/')
  .post(protect, createOrder)
  .get(protect, adminOnly, getOrders);

router.get('/my-orders', protect, getMyOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

router
  .route('/:id')
  .get(protect, getOrderById)
  .put(protect, adminOnly, updateOrderStatus)
  .delete(protect, adminOnly, deleteOrder);

module.exports = router;
