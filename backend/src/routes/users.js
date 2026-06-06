/**
 * User Routes
 */
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

// Get user public profile
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('name avatar location bio createdAt');
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const items = await Item.find({ postedBy: req.params.id, status: { $ne: 'removed' } })
    .sort({ createdAt: -1 }).limit(10).lean();

  res.json({ success: true, data: { user, items } });
});

module.exports = router;
