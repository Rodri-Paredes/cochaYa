const express = require('express');
const router = express.Router();
const { register, login, getMe, refresh, logout, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);
router.post('/refresh', refresh);
router.post('/logout', (req,res,next)=>logout(req,res).catch(next));

module.exports = router;
