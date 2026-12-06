const mongoose = require('mongoose');

/** One photo in "Our Gallery" (About Us page on website + app). Managed from Admin → Gallery. */
const galleryItemSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    caption: { type: String, default: '', trim: true },
    location: { type: String, default: '', trim: true },
    category: { type: String, enum: ['Yatra', 'Tour', 'Fleet', 'Team', 'Other'], default: 'Yatra' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryItemSchema.index({ order: 1, createdAt: -1 });

module.exports = mongoose.model('GalleryItem', galleryItemSchema);
