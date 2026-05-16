const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'Mahmoud';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '202302484';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'mahmoud.admin@gusteau.local';

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  role: user.role
});

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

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

const getAdminAccount = async () => {
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  return User.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase() },
    {
      name: ADMIN_USERNAME,
      email: ADMIN_EMAIL.toLowerCase(),
      password: hashedPassword,
      role: 'admin'
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );
};

const adminLogin = async (req, res, next) => {
  try {
    const username = String(req.body.username || req.body.email || '').trim();
    const password = String(req.body.password || '');

    if (!username || !password) {
      res.status(400);
      throw new Error('Username and password are required');
    }

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      res.status(401);
      throw new Error('Invalid admin username or password');
    }

    const admin = await getAdminAccount();

    res.json({
      message: 'Admin login successful',
      token: createToken(admin),
      user: sanitizeUser(admin)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  adminLogin
};
