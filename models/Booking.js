const mongoose = require('mongoose');

const travellerSchema = new mongoose.Schema(
  { name: String, age: Number, gender: String },
  { _id: false }
);

// One unified booking model covers every booking "service" shown on the customer site:
// daily seat routes, private cab, tour packages, religious tours and hotel stays.
const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, required: true, unique: true }, // human readable e.g. UK04-20261204-0001
    bookingType: {
      type: String,
      enum: ['DailyService', 'PrivateCab', 'TourPackage', 'ReligiousTour', 'Hotel'],
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Polymorphic reference to the thing being booked (Route / TourPackage / ReligiousTour / Hotel).
    // Private cab bookings reference a Vehicle instead (or none, for "any available vehicle").
    refModel: { type: String, enum: ['Route', 'TourPackage', 'ReligiousTour', 'Hotel'] },
    refId: { type: mongoose.Schema.Types.ObjectId, refPath: 'refModel' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },

    // Trip details
    travelDate: { type: Date, required: true },
    returnDate: { type: Date },
    pickupLocation: { type: String, trim: true },
    dropLocation: { type: String, trim: true },
    tripType: { type: String, enum: ['OneDay', 'RoundTrip', 'MultiDay'] },
    seats: { type: Number, default: 1 },
    nights: { type: Number },
    roomType: { type: String },

    travellers: { type: [travellerSchema], default: [] },

    // Snapshot contact info (kept even if the user later edits their profile)
    contactName: { type: String, required: true },
    contactPhone: { type: String, required: true },
    contactEmail: { type: String, required: true },

    totalAmount: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['PayAtPickup', 'Razorpay'], default: 'PayAtPickup' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Refunded'], default: 'Pending' },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },

    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    notes: { type: String, default: '' },
    cancelledReason: { type: String },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
