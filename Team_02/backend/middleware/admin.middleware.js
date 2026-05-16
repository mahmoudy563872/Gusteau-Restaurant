const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  res.status(403);
  next(new Error('Admin access required'));
};

module.exports = { adminOnly };
