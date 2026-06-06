/**
 * Admin Routes - Protected, admin only
 */
const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, toggleUserStatus, getAllItems, removeItem } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle', toggleUserStatus);
router.get('/items', getAllItems);
router.patch('/items/:id/remove', removeItem);

module.exports = router;
