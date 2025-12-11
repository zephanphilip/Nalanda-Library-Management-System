const { decryptAndVerify } = require('../utils/tokenUtil');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const bearer = req.headers.authorization || req.headers.Authorization;
    if (!bearer) return res.status(401).json({ message: 'No token provided' });

    const token = bearer.startsWith('Bearer ') ? bearer.split(' ')[1] : bearer;

    const data = decryptAndVerify(token);
    const user = await User.findById(data.id).select('-password');
    if(!user) return res.status(401).json({ message: 'Invalid token user' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token', error: err.message });
  }
};

module.exports = authMiddleware;
