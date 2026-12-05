const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    pricePerNight: { type: Number, required: true },
    rating: { type: Number, min: 0, max: 5, default: 4 },
    amenities: { type: [String], default: [] }, // WiFi, 24x7 Support, Parking...
    roomTypes: {
      type: [
        new mongoose.Schema(
          { name: String, pricePerNight: Number, capacity: Number },
          { _id: false }
        ),
      ],
      default: [],
    },
    description: { type: String, default: '' },
    isPartner: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hotel', hotelSchema);
