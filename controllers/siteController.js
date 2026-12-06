const asyncHandler = require('express-async-handler');
const SiteSettings = require('../models/SiteSettings');
const { ensureSiteSettings } = require('../utils/bootstrap');
const { fcmStatus } = require('../config/firebase');

const EDITABLE_SECTIONS = ['brand', 'heroSlides', 'heroIntervalMs', 'stats', 'about', 'founders', 'testimonials', 'destinations', 'contact'];

const sortByOrder = (arr = []) => [...arr].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

function shape(doc, { adminView = false } = {}) {
  const obj = doc.toObject();
  obj.heroSlides = sortByOrder(obj.heroSlides).filter((s) => adminView || s.isActive !== false);
  obj.founders = sortByOrder(obj.founders);
  return obj;
}

/** GET /api/site — public; everything the website + app need to render marketing content. */
const getSite = asyncHandler(async (req, res) => {
  const doc = await ensureSiteSettings();
  res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=300');
  res.json({ success: true, data: shape(doc, { adminView: Boolean(req.staff) }) });
});

/** PUT /api/site — staff with "content" permission. Body may contain any subset of sections. */
const updateSite = asyncHandler(async (req, res) => {
  await ensureSiteSettings();
  const $set = { updatedBy: req.staff._id };
  EDITABLE_SECTIONS.forEach((key) => {
    if (req.body[key] !== undefined) $set[key] = req.body[key];
  });
  const doc = await SiteSettings.findOneAndUpdate({ key: 'main' }, { $set }, { new: true, runValidators: true });
  res.json({ success: true, data: shape(doc, { adminView: true }) });
});

/** GET /api/site/status — lets the admin see whether push (Firebase) is live. */
const getStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { fcm: fcmStatus(), nodeEnv: process.env.NODE_ENV || 'development' } });
});

module.exports = { getSite, updateSite, getStatus };
