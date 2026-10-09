const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sessions = require('../lib/sessions');
const Session = require('../models/Session');
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, password } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (typeof name !== 'string' || name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72)) return res.status(400).json({ message: 'Nombre, correo válido y contraseña de de 8 caracteres como mínimo y 72 bytes como máximo son obligatorios' });

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'No se pudo registrar esta cuenta' });
    }

    // Create new user (password is hashed in the model pre-save hook)
    const user = await User.create({ name, email, password, role: 'citizen' });

    res.status(201).json(await sessions.create(user));
  } catch (error) {
    res.status(400).json({ message: 'No se pudo completar la autenticación' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { password } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || typeof password !== 'string') return res.status(400).json({ message: 'Introduce correo y contraseña' });

    // Find user and include the password field explicitly
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
    }

    res.json(await sessions.create(user));
  } catch (error) {
    res.status(400).json({ message: 'No se pudo completar la autenticación' });
  }
};

// @desc    Get logged-in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  res.json(req.user);
};

const refresh = async (req, res) => {
 try {
  const value = req.body.refreshToken;
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) return res.status(401).json({message:'Sesión vencida'});
  const session = await Session.findOne({refreshHash:sessions.hash(value), revoked:false, expiresAt:{$gt:new Date()}});
  const user = session && await User.findById(session.user);
  if (!user?.active) return res.status(401).json({message:'Sesión vencida'});
  res.json({token:sessions.token(session)});
 } catch { res.status(500).json({message:'No se pudo renovar la sesión'}); }
};
const logout = async (req, res) => {
 if (typeof req.body.refreshToken === 'string') await Session.updateOne({refreshHash:sessions.hash(req.body.refreshToken)}, {$set:{revoked:true}});
 res.json({message:'Sesión cerrada'});
};
const updateProfile = async (req, res) => {
 try {
  const user = await User.findById(req.user._id).select('+password');
  if (typeof req.body.name !== 'string' || req.body.name.trim().length < 2 || req.body.name.length > 100) return res.status(400).json({message:'Introduce un nombre de 2 a 100 caracteres'});
  if (req.body.newPassword) {
   if (typeof req.body.currentPassword !== 'string' || !await user.matchPassword(req.body.currentPassword)) return res.status(400).json({message:'La contraseña actual no coincide'});
   if (typeof req.body.newPassword !== 'string' || req.body.newPassword.length < 8 || Buffer.byteLength(req.body.newPassword)>72) return res.status(400).json({message:'Usa entre 8 caracteres y 72 bytes para la contraseña'});
   user.password=req.body.newPassword;
  }
  user.name=req.body.name.trim(); await user.save();
  if (req.body.newPassword) await Session.updateMany({user:user._id,_id:{$ne:req.sessionId}},{$set:{revoked:true}});
  res.json({_id:user._id,name:user.name,email:user.email,role:user.role});
 } catch { res.status(400).json({message:'No se pudo actualizar el perfil'}); }
};
module.exports = { register, login, getMe, refresh, logout, updateProfile };
