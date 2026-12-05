const mongoose = require('mongoose');

// "Plan Your Trip" custom itinerary request - sales lead, not a confirmed booking.
const planTripRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    destinations: { type: [String], default: [] },
    startDate: { type: Date },
    endDate: { type: Date },
    travellers: { type: Number, default: 1 },
    budget: { type: Number },
    needHotel: { type: Boolean, default: false },
    needVehicle: { type: Boolean, default: false },
    vehiclePreference: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'QuoteSent', 'Converted', 'Closed'],
      default: 'New',
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlanTripRequest', planTripRequestSchema);
