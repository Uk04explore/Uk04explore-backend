const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const PlanTripRequest = require('../models/PlanTripRequest');
const { sendEmail } = require('../config/email');

const create = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.user) payload.user = req.user._id;
  const request = await PlanTripRequest.create(payload);

  sendEmail({
    to: process.env.BUSINESS_NOTIFY_EMAIL,
    subject: 'New "Plan Your Trip" request',
    html: `
      <h3>New custom trip request</h3>
      <p><b>Name:</b> ${request.name}</p>
      <p><b>Phone:</b> ${request.phone}</p>
      <p><b>Email:</b> ${request.email || '-'}</p>
      <p><b>Destinations:</b> ${(request.destinations || []).join(', ') || '-'}</p>
      <p><b>Travellers:</b> ${request.travellers}</p>
      <p><b>Budget:</b> ${request.budget ? '₹' + request.budget : '-'}</p>
      <p><b>Message:</b><br/>${(request.message || '').replace(/\n/g, '<br/>')}</p>
    `,
  }).catch((e) => console.error('plan trip notify email failed', e.message));

  res.status(201).json({ success: true, data: request });
});

const getAll = asyncHandler(async (req, res) => {
  const requests = await PlanTripRequest.find().populate('vehiclePreference').sort({ createdAt: -1 });
  res.json({ success: true, count: requests.length, data: requests });
});

const getMine = asyncHandler(async (req, res) => {
  const requests = await PlanTripRequest.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: requests.length, data: requests });
});

const update = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const request = await PlanTripRequest.findByIdAndUpdate(
    req.params.id,
    { ...(status && { status }), ...(adminNotes !== undefined && { adminNotes }) },
    { new: true }
  );
  if (!request) throw new ApiError(404, 'Request not found');
  res.json({ success: true, data: request });
});

module.exports = { create, getAll, getMine, update };
