const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // e.g. "Tempo Traveller"
    type: { type: String, enum: ['Tempo Traveller', 'SUV', 'Sedan', 'Hatchback', 'Bus', 'Other'], default: 'SUV' },
    seatingCapacity: { type: Number, required: true },
    images: { type: [String], default: [] },
    pricePerKm: { type: Number, default: 0 },
    pricePerDay: { type: Number, default: 0 },
    features: { type: [String], default: [] }, // AC, Music System, Luggage Carrier...
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
