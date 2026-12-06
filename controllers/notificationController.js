const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');
const DeviceToken = require('../models/DeviceToken');
const ApiError = require('../utils/ApiError');
const { createNotification, sendPush } = require('../utils/notify');

/** GET /api/notifications?since=ISO&limit=30 — public feed for the bell icon (web + app). */
const list = asyncHandler(async (req, res) => {
  const filter = req.staff ? {} : { isActive: true };
  if (req.query.since) {
    const since = new Date(req.query.since);
    if (!Number.isNaN(since.getTime())) filter.createdAt = { $gt: since };
  }
  const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);
  const items = await Notification.find(filter).sort({ createdAt: -1 }).limit(limit).select('-pushInfo -createdBy');
  res.json({ success: true, count: items.length, data: items });
});

/** POST /api/notifications — staff sends a custom notification (offer, update...). */
const create = asyncHandler(async (req, res) => {
  const { title, body, image, type, refType, refId, link, push } = req.body;
  if (!title || !String(title).trim()) throw new ApiError(400, 'Title is required');
  const doc = await createNotification({
    title: String(title).trim(),
    body,
    image,
    type: type || 'general',
    refType: refType || '',
    refId: refId || '',
    link: link || '',
    createdBy: req.staff._id,
    push: push !== false,
  });
  if (!doc) throw new ApiError(500, 'Could not create notification');
  res.status(201).json({ success: true, data: doc });
});

const update = asyncHandler(async (req, res) => {
  const allowed = ['title', 'body', 'image', 'type', 'refType', 'refId', 'link', 'isActive'];
  const patch = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  const doc = await Notification.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: doc });
});

/** POST /api/notifications/:id/resend — retry the push (e.g. after enabling Firebase). */
const resend = asyncHandler(async (req, res) => {
  const doc = await Notification.findById(req.params.id);
  if (!doc) throw new ApiError(404, 'Notification not found');
  const result = await sendPush(doc);
  doc.pushStatus = result.status;
  doc.pushInfo = result.info;
  await doc.save();
  res.json({ success: true, data: doc });
});

const remove = asyncHandler(async (req, res) => {
  const doc = await Notification.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, data: {} });
});

/** POST /api/notifications/devices — app registers its FCM token (public, optional login). */
const registerDevice = asyncHandler(async (req, res) => {
  const { token, platform, appVersion } = req.body;
  if (!token || String(token).length < 20) throw new ApiError(400, 'Invalid device token');
  await DeviceToken.findOneAndUpdate(
    { token },
    { token, platform: platform || 'android', appVersion: appVersion || '', lastSeenAt: new Date(), ...(req.user ? { user: req.user._id } : {}) },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true });
});

const deviceStats = asyncHandler(async (req, res) => {
  const [total, android] = await Promise.all([DeviceToken.countDocuments(), DeviceToken.countDocuments({ platform: 'android' })]);
  res.json({ success: true, data: { total, android } });
});

module.exports = { list, create, update, resend, remove, registerDevice, deviceStats };
