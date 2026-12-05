const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const tourPackageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Friends & Family', 'Trekking', 'Adventure', 'Honeymoon', 'Weekend Getaway'],
      default: 'Friends & Family',
    },
    images: { type: [String], default: [] },
    nights: { type: Number, required: true },
    days: { type: Number, required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    destinations: { type: [String], default: [] },
    inclusions: { type: [String], default: [] },
    exclusions: { type: [String], default: [] },
    itinerary: { type: [itineraryDaySchema], default: [] },
    description: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TourPackage', tourPackageSchema);
