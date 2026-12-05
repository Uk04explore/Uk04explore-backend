const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const Booking = require('../models/Booking');
const Route = require('../models/Route');
const Vehicle = require('../models/Vehicle');
const TourPackage = require('../models/TourPackage');
const ReligiousTour = require('../models/ReligiousTour');
const Hotel = require('../models/Hotel');
const generateBookingRef = require('../utils/bookingRef');
const { sendEmail } = require('../config/email');

const REF_MODEL_BY_TYPE = {
  DailyService: 'Route',
  TourPackage: 'TourPackage',
  ReligiousTour: 'ReligiousTour',
  Hotel: 'Hotel',
};
const MODEL_LOOKUP = { Route, TourPackage, ReligiousTour, Hotel };

/** Computes the authoritative price server-side so a client can never alter the amount charged. */
async function priceBooking(bookingType, body) {
  switch (bookingType) {
    case 'DailyService': {
      const route = await Route.findById(body.refId);
      if (!route || !route.isActive) throw new ApiError(404, 'Route not found');
      const seats = Number(body.seats) || 1;
      const confirmedSeats = await Booking.aggregate([
        { $match: { refId: route._id, bookingType: 'DailyService', status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, taken: { $sum: '$seats' } } },
      ]);
      const taken = confirmedSeats[0]?.taken || 0;
      if (taken + seats > route.totalSeats) {
        throw new ApiError(400, `Only ${route.totalSeats - taken} seat(s) left on this route`);
      }
      return {
        refModel: 'Route',
        refId: route._id,
        vehicle: route.vehicle,
        totalAmount: route.pricePerSeat * seats,
        seats,
      };
    }
    case 'PrivateCab': {
      const vehicle = await Vehicle.findById(body.vehicle);
      if (!vehicle || !vehicle.isActive) throw new ApiError(404, 'Vehicle not found');
      const days = body.tripType === 'MultiDay' && body.returnDate
        ? Math.max(1, Math.ceil((new Date(body.returnDate) - new Date(body.travelDate)) / 86400000))
        : 1;
      const amount = body.tripType === 'RoundTrip' ? vehicle.pricePerDay * 2 : vehicle.pricePerDay * days;
      return { vehicle: vehicle._id, totalAmount: amount };
    }
    case 'TourPackage': {
      const pkg = await TourPackage.findById(body.refId);
      if (!pkg || !pkg.isActive) throw new ApiError(404, 'Tour package not found');
      const travellers = Math.max(1, (body.travellers || []).length || 1);
      const unitPrice = pkg.discountPrice || pkg.price;
      return { refModel: 'TourPackage', refId: pkg._id, totalAmount: unitPrice * travellers };
    }
    case 'ReligiousTour': {
      const tour = await ReligiousTour.findById(body.refId);
      if (!tour || !tour.isActive) throw new ApiError(404, 'Religious tour not found');
      const travellers = Math.max(1, (body.travellers || []).length || 1);
      const unitPrice = tour.discountPrice || tour.price;
      return { refModel: 'ReligiousTour', refId: tour._id, totalAmount: unitPrice * travellers };
    }
    case 'Hotel': {
      const hotel = await Hotel.findById(body.refId);
      if (!hotel || !hotel.isActive) throw new ApiError(404, 'Hotel not found');
      const nights = Math.max(1, Number(body.nights) || 1);
      const room = hotel.roomTypes.find((r) => r.name === body.roomType);
      const perNight = room ? room.pricePerNight : hotel.pricePerNight;
      return { refModel: 'Hotel', refId: hotel._id, totalAmount: perNight * nights, nights };
    }
    default:
      throw new ApiError(400, 'Invalid booking type');
  }
}

const create = asyncHandler(async (req, res) => {
  const { bookingType } = req.body;
  if (!REF_MODEL_BY_TYPE[bookingType] && bookingType !== 'PrivateCab') {
    throw new ApiError(400, 'Invalid booking type');
  }

  const priced = await priceBooking(bookingType, req.body);
  const bookingRef = await generateBookingRef();

  const booking = await Booking.create({
    bookingRef,
    bookingType,
    user: req.user._id,
    travelDate: req.body.travelDate,
    returnDate: req.body.returnDate,
    pickupLocation: req.body.pickupLocation,
    dropLocation: req.body.dropLocation,
    tripType: req.body.tripType,
    roomType: req.body.roomType,
    travellers: req.body.travellers || [],
    contactName: req.body.contactName || req.user.name,
    contactPhone: req.body.contactPhone || req.user.phone,
    contactEmail: req.body.contactEmail || req.user.email,
    paymentMethod: req.body.paymentMethod === 'Razorpay' ? 'Razorpay' : 'PayAtPickup',
    notes: req.body.notes,
    ...priced,
  });

  sendEmail({
    to: booking.contactEmail,
    subject: `Booking received - ${booking.bookingRef}`,
    html: `<p>Hi ${booking.contactName},</p><p>We've received your ${bookingType} booking (<b>${booking.bookingRef}</b>) for ₹${booking.totalAmount}. Our team will confirm it shortly.</p>`,
  }).catch((e) => console.error('booking email failed', e.message));

  sendEmail({
    to: process.env.BUSINESS_NOTIFY_EMAIL,
    subject: `New booking ${booking.bookingRef} (${bookingType})`,
    html: `<p>New ${bookingType} booking from ${booking.contactName} (${booking.contactPhone}) - ₹${booking.totalAmount}.</p>`,
  }).catch((e) => console.error('booking admin notify failed', e.message));

  res.status(201).json({ success: true, data: booking });
});

const populateOpts = [
  { path: 'user', select: 'name email phone' },
  { path: 'vehicle' },
  { path: 'refId' },
];

const getMine = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).populate(populateOpts).sort({ createdAt: -1 });
  res.json({ success: true, count: bookings.length, data: bookings });
});

const getOneMine = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id }).populate(populateOpts);
  if (!booking) throw new ApiError(404, 'Booking not found');
  res.json({ success: true, data: booking });
});

const cancelMine = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (['Cancelled', 'Completed'].includes(booking.status)) {
    throw new ApiError(400, `Booking already ${booking.status.toLowerCase()}`);
  }
  booking.status = 'Cancelled';
  booking.cancelledReason = req.body.reason || 'Cancelled by customer';
  await booking.save();
  res.json({ success: true, data: booking });
});

// ---- Admin/staff side ----

const getAll = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.bookingType) filter.bookingType = req.query.bookingType;
  const bookings = await Booking.find(filter).populate(populateOpts).sort({ createdAt: -1 });
  res.json({ success: true, count: bookings.length, data: bookings });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (status) booking.status = status;
  if (paymentStatus) {
    booking.paymentStatus = paymentStatus;
    if (paymentStatus === 'Paid') booking.amountPaid = booking.totalAmount;
  }
  await booking.save();

  if (status === 'Confirmed') {
    sendEmail({
      to: booking.contactEmail,
      subject: `Booking confirmed - ${booking.bookingRef}`,
      html: `<p>Hi ${booking.contactName},</p><p>Your booking <b>${booking.bookingRef}</b> is confirmed. Safe travels with UK04 Explore!</p>`,
    }).catch((e) => console.error('confirm email failed', e.message));
  }

  res.json({ success: true, data: booking });
});

module.exports = { create, getMine, getOneMine, cancelMine, getAll, updateStatus };
