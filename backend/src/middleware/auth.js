const jwt = require('jsonwebtoken');
const User = require('../models/User');
async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ message: 'Login required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'Account not found' });
    req.user = user;
    next();
  } catch (_err) { res.status(401).json({ message: 'Invalid or expired token' }); }
}
const allow = (...roles) => (req, res, next) => roles.includes(req.user?.role)
  ? next() : res.status(403).json({ message: 'You do not have permission for this action' });
module.exports = { auth, allow };
