const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const Booking = require('../models/Booking');
const { getRazorpay } = require('../config/razorpay');

// Creates a Razorpay order for an existing (Pending) booking. Falls back with a clear error
// if Razorpay keys are not configured yet - the booking itself still works in "pay at pickup" mode.
const createOrder = asyncHandler(async (req, res) => {
  const razorpay = getRazorpay();
  if (!razorpay) {
    throw new ApiError(400, 'Online payments are not configured yet. Choose "Pay at pickup" instead.');
  }
  const booking = await Booking.findOne({ _id: req.params.bookingId, user: req.user._id });
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (booking.paymentStatus === 'Paid') throw new ApiError(400, 'Booking is already paid');

  const order = await razorpay.orders.create({
    amount: Math.round(booking.totalAmount * 100),
    currency: 'INR',
    receipt: booking.bookingRef,
  });

  booking.razorpayOrderId = order.id;
  booking.paymentMethod = 'Razorpay';
  await booking.save();

  res.json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const booking = await Booking.findOne({ razorpayOrderId: razorpay_order_id, user: req.user._id });
  if (!booking) throw new ApiError(404, 'Booking not found for this order');

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    booking.paymentStatus = 'Failed';
    await booking.save();
    throw new ApiError(400, 'Payment verification failed');
  }

  booking.paymentStatus = 'Paid';
  booking.amountPaid = booking.totalAmount;
  booking.razorpayPaymentId = razorpay_payment_id;
  booking.status = 'Confirmed';
  await booking.save();

  res.json({ success: true, data: booking });
});

module.exports = { createOrder, verifyPayment };
