/**
 * Item Routes - REST API
 */
const express = require('express');
const router = express.Router();
const {
  getItems, getItem, createItem, updateItem, deleteItem,
  toggleBookmark, getStats, getMyItems,
} = require('../controllers/itemController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/stats', getStats);
router.get('/', optionalAuth, getItems);
router.get('/:id', optionalAuth, getItem);

// Protected routes
router.use(protect);
router.post('/', upload.array('images', 5), createItem);
router.put('/:id', upload.array('images', 5), updateItem);
router.delete('/:id', deleteItem);
router.post('/:id/bookmark', toggleBookmark);
router.get('/user/my-items', getMyItems);

module.exports = router;
