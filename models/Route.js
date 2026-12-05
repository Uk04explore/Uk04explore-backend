const mongoose = require('mongoose');

// Daily shared/seat routes, e.g. Rishikesh -> Kedarnath, 5:00 AM departure.
const routeSchema = new mongoose.Schema(
  {
    from: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    departureTime: { type: String, required: true }, // "05:00 AM"
    serviceType: { type: String, enum: ['Shared', 'Seat Booking'], default: 'Shared' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    totalSeats: { type: Number, required: true, default: 12 },
    pricePerSeat: { type: Number, required: true },
    distanceKm: { type: Number },
    durationHrs: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Route', routeSchema);
