const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Product = require('../models/Product');

const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  role: user.role
});

const signup = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400);
      throw new Error('Email is already registered');
    }

    const adminCount = await User.countDocuments({ role: 'admin' });
    const safeRole = role === 'admin' && adminCount === 0 ? 'admin' : 'user';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      role: safeRole
    });

    res.status(201).json({
      message: safeRole === 'admin' ? 'Admin account created' : 'Account created successfully',
      token: createToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    const identifier = (email || username || '').trim().toLowerCase();

    if (!identifier || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { name: new RegExp(`^${escapeRegExp(identifier)}$`, 'i') }]
    }).select('+password');

    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.json({
      message: 'Login successful',
      token: createToken(user),
      user: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res) => {
  res.json({
    user: sanitizeUser(req.user)
  });
};

const logout = async (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
};

const getFavorites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('favorites')
      .populate('favorites');

    res.json({ favorites: user.favorites || [] });
  } catch (error) {
    next(error);
  }
};

const addFavorite = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { favorites: product._id } },
      { new: true }
    )
      .select('favorites')
      .populate('favorites');

    res.json({ message: 'Added to favorites', favorites: user.favorites });
  } catch (error) {
    next(error);
  }
};

const removeFavorite = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { favorites: req.params.productId } },
      { new: true }
    )
      .select('favorites')
      .populate('favorites');

    res.json({ message: 'Removed from favorites', favorites: user.favorites });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  me,
  logout,
  getFavorites,
  addFavorite,
  removeFavorite
};
