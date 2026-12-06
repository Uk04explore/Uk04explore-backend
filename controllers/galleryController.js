const asyncHandler = require('express-async-handler');
const GalleryItem = require('../models/GalleryItem');
const ApiError = require('../utils/ApiError');

const ALLOWED = ['image', 'caption', 'location', 'category', 'order', 'isActive'];
const pick = (body) => Object.fromEntries(Object.entries(body || {}).filter(([k]) => ALLOWED.includes(k)));

const list = asyncHandler(async (req, res) => {
  const filter = req.staff ? {} : { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  const limit = Math.min(parseInt(req.query.limit, 10) || 200, 500);
  const items = await GalleryItem.find(filter).sort({ order: 1, createdAt: -1 }).limit(limit);
  res.json({ success: true, count: items.length, data: items });
});

const create = asyncHandler(async (req, res) => {
  const item = await GalleryItem.create(pick(req.body));
  res.status(201).json({ success: true, data: item });
});

/** POST /api/gallery/bulk { images: [url], category?, location? } — after a multi-upload. */
const bulkCreate = asyncHandler(async (req, res) => {
  const images = Array.isArray(req.body.images) ? req.body.images.filter(Boolean) : [];
  if (!images.length) throw new ApiError(400, 'No images supplied');
  const maxOrder = (await GalleryItem.findOne().sort({ order: -1 }))?.order ?? 0;
  const docs = await GalleryItem.insertMany(
    images.map((image, i) => ({
      image,
      category: req.body.category || 'Yatra',
      location: req.body.location || '',
      caption: req.body.caption || '',
      order: maxOrder + i + 1,
    }))
  );
  res.status(201).json({ success: true, count: docs.length, data: docs });
});

const update = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!item) throw new ApiError(404, 'Photo not found');
  res.json({ success: true, data: item });
});

/** PATCH /api/gallery/reorder { ids: [id...] } — order follows array position. */
const reorder = asyncHandler(async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  await GalleryItem.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { order: i } } })));
  res.json({ success: true });
});

const remove = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Photo not found');
  res.json({ success: true, data: {} });
});

module.exports = { list, create, bulkCreate, update, reorder, remove };
