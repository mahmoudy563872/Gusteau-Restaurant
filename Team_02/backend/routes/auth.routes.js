const express = require('express');
const {
  signup,
  login,
  me,
  logout,
  getFavorites,
  addFavorite,
  removeFavorite
} = require('../controllers/auth.controller');
const { getUsers } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { adminOnly } = require('../middleware/admin.middleware');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, me);
router.post('/logout', protect, logout);

// Used by the existing dashboard Users stat.
router.get('/users', protect, adminOnly, getUsers);

// Favorites are stored in MongoDB so localStorage stays limited to token, cart, and theme.
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:productId', protect, addFavorite);
router.delete('/favorites/:productId', protect, removeFavorite);

module.exports = router;
