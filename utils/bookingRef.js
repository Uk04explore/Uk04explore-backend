const Booking = require('../models/Booking');

/** Generates a human-readable, sequential-per-day booking reference like UK04-20261204-0007. */
async function generateBookingRef() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const count = await Booking.countDocuments({
    createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
  });
  const seq = String(count + 1).padStart(4, '0');
  return `UK04-${datePart}-${seq}`;
}

module.exports = generateBookingRef;
