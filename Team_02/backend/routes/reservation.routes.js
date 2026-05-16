const express = require('express');
const {
  createReservation,
  getMyReservations,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation
} = require('../controllers/reservation.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

const router = express.Router();

router
  .route('/')
  .post(protect, createReservation)
  .get(protect, adminOnly, getReservations);

router.get('/my-reservations', protect, getMyReservations);

router
  .route('/:id')
  .get(protect, getReservationById)
  .put(protect, updateReservation)
  .delete(protect, deleteReservation);

module.exports = router;
