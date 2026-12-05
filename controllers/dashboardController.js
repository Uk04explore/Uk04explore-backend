const asyncHandler = require('express-async-handler');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');

const summary = asyncHandler(async (req, res) => {
  const [totalBookings, totalRevenueAgg, activeVehicles, totalRoutes, totalUsers, unreadMessages, recentBookings, statusBreakdown] =
    await Promise.all([
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { paymentStatus: 'Paid' } },
        { $group: { _id: null, total: { $sum: '$amountPaid' } } },
      ]),
      Vehicle.countDocuments({ isActive: true }),
      Route.countDocuments({ isActive: true }),
      User.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      Booking.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email'),
      Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

  res.json({
    success: true,
    data: {
      totalBookings,
      totalRevenue: totalRevenueAgg[0]?.total || 0,
      activeVehicles,
      totalRoutes,
      totalUsers,
      unreadMessages,
      recentBookings,
      statusBreakdown,
    },
  });
});

// Simple time-series for the earnings chart: paid bookings grouped by day, last 30 days.
const earningsTrend = asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const trend = await Booking.aggregate([
    { $match: { paymentStatus: 'Paid', createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$amountPaid' },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.json({ success: true, data: trend });
});

module.exports = { summary, earningsTrend };
