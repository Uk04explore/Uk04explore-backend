const asyncHandler = require('express-async-handler');
const ApiError = require('./ApiError');

/**
 * Generic CRUD handlers for simple catalog resources (Vehicle, Route, TourPackage,
 * ReligiousTour, Hotel). Public reads only return isActive:true docs unless the request
 * is authenticated as staff (adminView=true), so the admin dashboard can see inactive items too.
 */
function crudFactory(Model, { populate } = {}) {
  const getAll = asyncHandler(async (req, res) => {
    const adminView = Boolean(req.staff);
    const filter = adminView ? {} : { isActive: true };
    if (req.query.featured === 'true') filter.isFeatured = true;

    let query = Model.find(filter).sort({ createdAt: -1 });
    if (populate) query = query.populate(populate);
    const items = await query;
    res.json({ success: true, count: items.length, data: items });
  });

  const getOne = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const item = await query;
    if (!item) throw new ApiError(404, `${Model.modelName} not found`);
    res.json({ success: true, data: item });
  });

  const createOne = asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);
    res.status(201).json({ success: true, data: item });
  });

  const updateOne = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) throw new ApiError(404, `${Model.modelName} not found`);
    res.json({ success: true, data: item });
  });

  const deleteOne = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) throw new ApiError(404, `${Model.modelName} not found`);
    res.json({ success: true, data: {} });
  });

  return { getAll, getOne, createOne, updateOne, deleteOne };
}

module.exports = crudFactory;
