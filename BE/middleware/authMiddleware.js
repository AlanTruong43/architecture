const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded.id) throw new Error('Token payload invalid');
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(401).json({ message: 'Not authorized as an admin' });
};

const requirePermission = (perm) => (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }
  const perms = req.user.permissions;
  if (!perms || perms.length === 0) return next(); // super admin
  if (perms.includes(perm)) return next();
  res.status(403).json({ message: `Permission '${perm}' required` });
};

module.exports = { protect, admin, requirePermission };
