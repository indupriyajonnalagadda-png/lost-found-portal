/**
 * Admin Controller - Platform management
 */

const User = require('../models/User');
const Item = require('../models/Item');

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
const getDashboard = async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers, newUsers, totalItems, activeItems, resolvedItems,
    lostItems, foundItems, recentItems, topCategories,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Item.countDocuments(),
    Item.countDocuments({ status: 'active' }),
    Item.countDocuments({ status: 'resolved' }),
    Item.countDocuments({ type: 'lost' }),
    Item.countDocuments({ type: 'found' }),
    Item.find().sort({ createdAt: -1 }).limit(10).populate('postedBy', 'name email').lean(),
    Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
  ]);

  // Daily item trends (last 7 days)
  const dailyTrends = await Item.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          type: '$type',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      overview: { totalUsers, newUsers, totalItems, activeItems, resolvedItems, lostItems, foundItems },
      recentItems,
      topCategories,
      dailyTrends,
      resolutionRate: totalItems > 0 ? Math.round((resolvedItems / totalItems) * 100) : 0,
    },
  });
};

// ─── Get All Users ────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  const { page = 1, limit = 20, search, role } = req.query;
  const query = {};
  if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
  if (role) query.role = role;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    User.countDocuments(query),
  ]);

  // Attach item counts
  const userIds = users.map((u) => u._id);
  const itemCounts = await Item.aggregate([
    { $match: { postedBy: { $in: userIds } } },
    { $group: { _id: '$postedBy', count: { $sum: 1 } } },
  ]);
  const countMap = {};
  itemCounts.forEach((c) => { countMap[c._id.toString()] = c.count; });
  const enriched = users.map((u) => ({ ...u, itemCount: countMap[u._id.toString()] || 0 }));

  res.json({ success: true, data: enriched, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
};

// ─── Toggle User Active Status ────────────────────────────────────────────────
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot deactivate admin' });

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
};

// ─── Admin: Get All Items ─────────────────────────────────────────────────────
const getAllItems = async (req, res) => {
  const { page = 1, limit = 20, type, status, search } = req.query;
  const query = {};
  if (type) query.type = type;
  if (status) query.status = status;
  if (search) query.$text = { $search: search };

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [items, total] = await Promise.all([
    Item.find(query).populate('postedBy', 'name email').sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    Item.countDocuments(query),
  ]);

  res.json({ success: true, data: items, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
};

// ─── Admin: Remove Item ───────────────────────────────────────────────────────
const removeItem = async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, { status: 'removed' }, { new: true });
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
  res.json({ success: true, message: 'Item removed successfully' });
};

module.exports = { getDashboard, getAllUsers, toggleUserStatus, getAllItems, removeItem };
