const express = require('express');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const { requireAuth } = require('../middleware/auth');
const { validateApplication } = require('../validators/application');
const { getReminders } = require('../utils/reminders');
const { STATUSES } = require('../utils/constants');

const router = express.Router();
router.use(requireAuth); // every route below needs a logged-in user

const checkId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid application id' });
  }
  next();
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/applications?status=Applied&q=zoho
router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) filter.company = new RegExp(escapeRegex(req.query.q), 'i');
    const apps = await Application.find(filter).sort({ deadline: 1, createdAt: -1 });
    res.json(apps);
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/summary -> count per status
router.get('/summary', async (req, res, next) => {
  try {
    const rows = await Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    rows.forEach((r) => { byStatus[r._id] = r.count; });
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    res.json({ total, byStatus });
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/reminders -> what needs attention today
router.get('/reminders', async (req, res, next) => {
  try {
    const apps = await Application.find({ user: req.userId });
    res.json(getReminders(apps));
  } catch (err) {
    next(err);
  }
});

// POST /api/applications
router.post('/', async (req, res, next) => {
  try {
    const { errors, value } = validateApplication(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });
    const app = await Application.create({ ...value, user: req.userId });
    res.status(201).json(app);
  } catch (err) {
    next(err);
  }
});

// PUT /api/applications/:id
router.put('/:id', checkId, async (req, res, next) => {
  try {
    const { errors, value } = validateApplication(req.body);
    if (errors.length) return res.status(400).json({ message: 'Validation failed', errors });
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, // user check: nobody edits another user's data
      value,
      { new: true, runValidators: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/applications/:id/status  (quick status change from the list)
router.patch('/:id/status', checkId, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}` });
    }
    const app = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status },
      { new: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/applications/:id
router.delete('/:id', checkId, async (req, res, next) => {
  try {
    const app = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
