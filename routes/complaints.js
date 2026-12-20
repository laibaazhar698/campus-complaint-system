const express = require('express');
const Complaint = require('../models/Complaint');
const { CATEGORIES, STATUSES } = Complaint;
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// Student: submit a complaint
router.post('/', requireRole('student'), async (req, res) => {
  try {
    const { title, category, location, description } = req.body;
    if (!title || !category || !location || !description)
      return res.status(400).json({ error: 'Title, category, location and description are required.' });
    if (!CATEGORIES.includes(category)) return res.status(400).json({ error: 'Invalid category.' });
    const c = await Complaint.create({ title, category, location, description, student: req.session.user.id });
    res.status(201).json(c);
  } catch (e) { res.status(400).json({ error: 'Could not submit complaint.' }); }
});

// Student: view own complaints
router.get('/mine', requireRole('student'), async (req, res) => {
  const list = await Complaint.find({ student: req.session.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

// Admin: complaint summary (must be before /:id routes)
router.get('/summary', requireRole('admin'), async (req, res) => {
  const [byStatus, byCategory, total] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Complaint.countDocuments()
  ]);
  const toMap = (keys, rows) => Object.fromEntries(keys.map(k => [k, (rows.find(r => r._id === k) || { count: 0 }).count]));
  res.json({ total, byStatus: toMap(STATUSES, byStatus), byCategory: toMap(CATEGORIES, byCategory) });
});

// Admin: view all complaints (optional ?status=)
router.get('/', requireRole('admin'), async (req, res) => {
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const list = await Complaint.find(filter).populate('student', 'name loginId').sort({ createdAt: -1 });
  res.json(list);
});

// Admin: update status
router.patch('/:id/status', requireRole('admin'), async (req, res) => {
  try {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status.' });
    const c = await Complaint.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!c) return res.status(404).json({ error: 'Complaint not found.' });
    res.json(c);
  } catch (e) { res.status(400).json({ error: 'Invalid complaint id.' }); }
});

module.exports = router;
