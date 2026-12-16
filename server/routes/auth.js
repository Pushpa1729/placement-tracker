const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { validateRegister, validateLogin } = require('../validators/auth');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const sign = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, avatar: u.avatar || '' });

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { errors, value } = validateRegister(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const exists = await User.findOne({ email: value.email });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

    const hash = await bcrypt.hash(value.password, 10);
    const user = await User.create({ name: value.name, email: value.email, password: hash });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { errors, value } = validateLogin(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });

    const user = await User.findOne({ email: value.email });
    if (user && !user.password) {
      return res.status(400).json({ message: 'This account uses Google. Click "Continue with Google".' });
    }
    const ok = user && (await bcrypt.compare(value.password, user.password));
    // Same message for both cases so attackers cannot find which emails exist
    if (!ok) return res.status(401).json({ message: 'Incorrect email or password' });

    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/google  { credential }  <- ID token from Google Identity Services
router.post('/google', async (req, res, next) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ message: 'Google sign-in is not configured on the server' });
    }
    const { credential } = req.body || {};
    if (!credential) return res.status(400).json({ message: 'Missing Google credential' });

    let payload;
    try {
      // Google's library checks the signature, expiry and that the token was issued for OUR client id
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (e) {
      return res.status(401).json({ message: 'Google sign-in failed. Please try again.' });
    }
    if (!payload.email || !payload.email_verified) {
      return res.status(401).json({ message: 'Your Google email is not verified' });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatar: payload.picture || '',
      });
    } else if (!user.googleId) {
      // existing email/password account: link it to Google
      user.googleId = payload.sub;
      if (!user.avatar) user.avatar = payload.picture || '';
      await user.save();
    }
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
