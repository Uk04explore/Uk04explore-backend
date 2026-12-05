const mongoose = require('mongoose');

const religiousTourSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true }, // e.g. "Char Dham Yatra"
    images: { type: [String], default: [] },
    temples: { type: [String], default: [] }, // Kedarnath, Badrinath, Gangotri, Yamunotri
    nights: { type: Number, required: true },
    days: { type: Number, required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    inclusions: { type: [String], default: [] },
    itinerary: {
      type: [
        new mongoose.Schema(
          { day: Number, title: String, description: String },
          { _id: false }
        ),
      ],
      default: [],
    },
    description: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReligiousTour', religiousTourSchema);
