const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Inicia sesión para continuar' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.sid && !await require('../models/Session').exists({_id:decoded.sid,user:decoded.id,revoked:false,expiresAt:{$gt:new Date()}})) return res.status(401).json({message:'Sesión cerrada'});
    req.sessionId=decoded.sid;
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user || !req.user.active) return res.status(401).json({ message: 'Usuario no encontrado' });
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Sesión vencida o inválida' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'No tienes permisos para esta acción' });
  }
  next();
};

module.exports = { protect, authorize };
