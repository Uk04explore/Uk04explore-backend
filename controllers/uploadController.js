const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const { streamUpload } = require('../middleware/upload');

// Single image upload (e.g. avatar). folder is one of the catalog names for organization in Cloudinary.
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');
  const folder = req.body.folder || 'misc';
  const result = await streamUpload(req.file.buffer, folder);
  res.status(201).json({ success: true, url: result.secure_url, publicId: result.public_id });
});

// Multiple images in one request (gallery for a vehicle/package/hotel).
const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) throw new ApiError(400, 'No image files provided');
  const folder = req.body.folder || 'misc';
  const results = await Promise.all(req.files.map((f) => streamUpload(f.buffer, folder)));
  res.status(201).json({
    success: true,
    images: results.map((r) => ({ url: r.secure_url, publicId: r.public_id })),
  });
});

module.exports = { uploadImage, uploadImages };
