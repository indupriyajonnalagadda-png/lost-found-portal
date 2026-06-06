/**
 * Item Model - MongoDB Schema
 * Handles both Lost and Found items
 */

const mongoose = require('mongoose');

const CATEGORIES = [
  'Electronics', 'Jewelry', 'Clothing', 'Bags & Wallets',
  'Keys', 'Documents', 'Pets', 'Toys', 'Sports Equipment',
  'Books', 'Glasses', 'Vehicles', 'Other'
];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    type: {
      type: String,
      required: [true, 'Item type is required'],
      enum: ['lost', 'found'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    location: {
      address: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
      },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
    },
    contactInfo: {
      name: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
      phone: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: ['active', 'resolved', 'removed'],
      default: 'active',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    bookmarkedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    reward: {
      type: String,
      trim: true,
      default: '',
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    isVerified: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Text Search Index ────────────────────────────────────────────────────────
itemSchema.index({
  title: 'text',
  description: 'text',
  'location.address': 'text',
  tags: 'text',
});

// ─── Compound Indexes for common queries ──────────────────────────────────────
itemSchema.index({ type: 1, status: 1, createdAt: -1 });
itemSchema.index({ category: 1, type: 1 });
itemSchema.index({ postedBy: 1, createdAt: -1 });
itemSchema.index({ 'location.city': 1 });

// ─── Static method: Get stats ─────────────────────────────────────────────────
itemSchema.statics.getStats = async function () {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$type',
        total: { $sum: 1 },
        active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
      },
    },
  ]);
  return stats;
};

module.exports = mongoose.model('Item', itemSchema);
