const express = require('express');
const router = express.Router();
const auth = require('../controllers/auth.controller');

router.post('/register', auth.registerUser);
router.post('/admin/login', auth.loginAdmin);
router.post('/login', auth.unifiedLogin);
const passport = require('passport');
const jwt = require('jsonwebtoken');

const generateTokenAndRedirect = (req, res) => {
  const token = jwt.sign({
    id: req.user._id,
    role: 'user',
    email: req.user.email
  }, process.env.JWT_SECRET, { expiresIn: '1d' });
  // Redirect to frontend on 5173 bringing the token in the URL params
  res.redirect(`http://localhost:5173/login?token=${token}`);
};

// Google Auth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false }), generateTokenAndRedirect);

// Facebook Auth
router.get('/facebook', passport.authenticate('facebook', { scope: ['email', 'public_profile'] }));
router.get('/facebook/callback', passport.authenticate('facebook', { session: false }), generateTokenAndRedirect);

module.exports = router;