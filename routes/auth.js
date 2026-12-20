const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

// COMSATS registration number format, e.g. FA23-BSE-059
const REG_NO = /^(FA|SP)\d{2}-[A-Z]{3}-\d{3}$/;

// Register: always creates a student. Admin is created with scripts/seedAdmin.js
router.post('/register', async (req, res) => {
  try {
    const { name, regNo, password } = req.body;
    if (!name || !regNo || !password) return res.status(400).json({ error: 'Name, registration number and password are required.' });
    const loginId = String(regNo).trim().toUpperCase();
    if (!REG_NO.test(loginId)) return res.status(400).json({ error: 'Registration number must look like FA23-BSE-059.' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (await User.findOne({ loginId })) return res.status(409).json({ error: 'This registration number is already registered.' });
    const user = await User.create({ name, loginId, password: await bcrypt.hash(password, 10), role: 'student' });
    res.status(201).json({ id: user._id, name: user.name, role: user.role });
  } catch (e) { res.status(500).json({ error: 'Registration failed.' }); }
});

// Login: each panel states which role it is for, so a student cannot sign in through the admin panel and vice versa
router.post('/login', async (req, res) => {
  try {
    const { loginId, password, role } = req.body;
    const user = loginId && await User.findOne({ loginId: String(loginId).trim().toUpperCase() });
    if (!user || user.role !== role || !(await bcrypt.compare(password || '', user.password)))
      return res.status(401).json({ error: 'Invalid ID or password for this panel.' });
    req.session.user = { id: user._id.toString(), name: user.name, loginId: user.loginId, role: user.role };
    res.json(req.session.user);
  } catch (e) { res.status(500).json({ error: 'Login failed.' }); }
});

router.post('/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

router.get('/me', requireLogin, (req, res) => res.json(req.session.user));

module.exports = router;
