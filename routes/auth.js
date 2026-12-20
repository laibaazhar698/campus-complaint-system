const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

// Register: always creates a student. Admin is created with scripts/seedAdmin.js
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required.' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ error: 'Email is already registered.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: 'student' });
    res.status(201).json({ id: user._id, name: user.name, role: user.role });
  } catch (e) { res.status(500).json({ error: 'Registration failed.' }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = email && await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.password)))
      return res.status(401).json({ error: 'Invalid email or password.' });
    req.session.user = { id: user._id.toString(), name: user.name, role: user.role };
    res.json(req.session.user);
  } catch (e) { res.status(500).json({ error: 'Login failed.' }); }
});

router.post('/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

router.get('/me', requireLogin, (req, res) => res.json(req.session.user));

module.exports = router;
