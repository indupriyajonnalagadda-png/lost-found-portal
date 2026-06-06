/**
 * Items Controller - CRUD for Lost & Found items
 */

const Item = require('../models/Item');
const User = require('../models/User');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');

// ─── Get All Items (with search, filter, pagination) ─────────────────────────
const getItems = async (req, res) => {
  const {
    type, category, status = 'active', search, city,
    page = 1, limit = 12, sortBy = 'createdAt', order = 'desc',
    startDate, endDate,
  } = req.query;

  const query = {};

  // Filters
  if (type && ['lost', 'found'].includes(type)) query.type = type;
  if (category) query.category = category;
  if (status) query.status = status;
  if (city) query['location.city'] = { $regex: city, $options: 'i' };

  // Date range filter
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  // Text search
  if (search && search.trim()) {
    query.$text = { $search: search.trim() };
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;
  const sortOrder = order === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Item.find(query)
      .populate('postedBy', 'name avatar email')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Item.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
      hasMore: pageNum < Math.ceil(total / limitNum),
    },
  });
};

// ─── Get Single Item ──────────────────────────────────────────────────────────
const getItem = async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate('postedBy', 'name avatar email phone location createdAt');

  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  // Increment view count (fire and forget)
  Item.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

  res.json({ success: true, data: item });
};

// ─── Create Item ──────────────────────────────────────────────────────────────
const createItem = async (req, res) => {
  const {
    title, type, category, description, date,
    locationAddress, locationCity, locationState, locationLat, locationLng,
    contactName, contactEmail, contactPhone, reward, tags,
  } = req.body;

  // Basic validation
  if (!title || !type || !category || !description || !date || !locationAddress) {
    return res.status(400).json({ success: false, message: 'Please fill all required fields' });
  }

  // Upload images to Cloudinary
  const images = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      try {
        const result = await uploadToCloudinary(file.buffer, 'lost-found/items');
        images.push({ url: result.secure_url, publicId: result.public_id });
      } catch (err) {
        console.error('Image upload failed:', err);
      }
    }
  }

  const item = await Item.create({
    title: title.trim(),
    type,
    category,
    description: description.trim(),
    date: new Date(date),
    location: {
      address: locationAddress.trim(),
      city: locationCity || '',
      state: locationState || '',
      coordinates: {
        lat: locationLat ? parseFloat(locationLat) : null,
        lng: locationLng ? parseFloat(locationLng) : null,
      },
    },
    contactInfo: {
      name: contactName || req.user.name,
      email: contactEmail || req.user.email,
      phone: contactPhone || '',
    },
    images,
    reward: reward || '',
    tags: tags ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean) : [],
    postedBy: req.user.id,
  });

  const populated = await item.populate('postedBy', 'name avatar email');

  res.status(201).json({
    success: true,
    message: 'Item posted successfully!',
    data: populated,
  });
};

// ─── Update Item ──────────────────────────────────────────────────────────────
const updateItem = async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  // Check ownership or admin
  if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
  }

  const {
    title, category, description, date, status,
    locationAddress, locationCity, locationState,
    contactName, contactEmail, contactPhone, reward,
  } = req.body;

  if (title) item.title = title.trim();
  if (category) item.category = category;
  if (description) item.description = description.trim();
  if (date) item.date = new Date(date);
  if (status) {
    item.status = status;
    if (status === 'resolved') item.resolvedAt = new Date();
  }
  if (locationAddress) item.location.address = locationAddress;
  if (locationCity) item.location.city = locationCity;
  if (locationState) item.location.state = locationState;
  if (contactName) item.contactInfo.name = contactName;
  if (contactEmail) item.contactInfo.email = contactEmail;
  if (contactPhone) item.contactInfo.phone = contactPhone;
  if (reward !== undefined) item.reward = reward;

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      try {
        const result = await uploadToCloudinary(file.buffer, 'lost-found/items');
        item.images.push({ url: result.secure_url, publicId: result.public_id });
      } catch (err) {
        console.error('Image upload error:', err);
      }
    }
  }

  await item.save();
  const updated = await item.populate('postedBy', 'name avatar email');

  res.json({ success: true, message: 'Item updated successfully', data: updated });
};

// ─── Delete Item ──────────────────────────────────────────────────────────────
const deleteItem = async (req, res) => {
  const item = await Item.findById(req.params.id);

  if (!item) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  if (item.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this item' });
  }

  // Delete images from Cloudinary
  for (const img of item.images) {
    if (img.publicId) await deleteFromCloudinary(img.publicId);
  }

  await item.deleteOne();

  res.json({ success: true, message: 'Item deleted successfully' });
};

// ─── Toggle Bookmark ──────────────────────────────────────────────────────────
const toggleBookmark = async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

  const user = await User.findById(req.user.id);
  const bookmarkIndex = user.bookmarks.indexOf(req.params.id);
  const itemBookmarkIndex = item.bookmarkedBy.indexOf(req.user.id);

  let bookmarked;
  if (bookmarkIndex > -1) {
    user.bookmarks.splice(bookmarkIndex, 1);
    if (itemBookmarkIndex > -1) item.bookmarkedBy.splice(itemBookmarkIndex, 1);
    bookmarked = false;
  } else {
    user.bookmarks.push(req.params.id);
    item.bookmarkedBy.push(req.user.id);
    bookmarked = true;
  }

  await Promise.all([user.save({ validateBeforeSave: false }), item.save()]);

  res.json({ success: true, bookmarked, message: bookmarked ? 'Item bookmarked' : 'Bookmark removed' });
};

// ─── Get Stats ────────────────────────────────────────────────────────────────
const getStats = async (req, res) => {
  const [itemStats, totalUsers, recentItems] = await Promise.all([
    Item.getStats(),
    User.countDocuments({ isActive: true }),
    Item.find({ status: 'active' }).sort({ createdAt: -1 }).limit(5).populate('postedBy', 'name').lean(),
  ]);

  const stats = { lost: { total: 0, active: 0, resolved: 0 }, found: { total: 0, active: 0, resolved: 0 } };
  itemStats.forEach((s) => { if (s._id) stats[s._id] = { total: s.total, active: s.active, resolved: s.resolved }; });

  res.json({
    success: true,
    data: {
      ...stats,
      totalUsers,
      totalItems: stats.lost.total + stats.found.total,
      totalResolved: stats.lost.resolved + stats.found.resolved,
      recentItems,
    },
  });
};

// ─── Get User's Items ─────────────────────────────────────────────────────────
const getMyItems = async (req, res) => {
  const { page = 1, limit = 10, status, type } = req.query;
  const query = { postedBy: req.user.id };
  if (status) query.status = status;
  if (type) query.type = type;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [items, total] = await Promise.all([
    Item.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
    Item.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  });
};

module.exports = { getItems, getItem, createItem, updateItem, deleteItem, toggleBookmark, getStats, getMyItems };
