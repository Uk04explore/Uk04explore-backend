const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const Staff = require('../models/Staff');
const { PERMISSION_MODULES } = require('../models/Staff');

const getAll = asyncHandler(async (req, res) => {
  const staff = await Staff.find().sort({ createdAt: -1 });
  res.json({ success: true, count: staff.length, data: staff, availableModules: PERMISSION_MODULES });
});

const getOne = asyncHandler(async (req, res) => {
  const staff = await Staff.findById(req.params.id);
  if (!staff) throw new ApiError(404, 'Staff member not found');
  res.json({ success: true, data: staff });
});

const create = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role, permissions } = req.body;
  const existing = await Staff.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'A staff account with this email already exists');

  const staff = await Staff.create({
    name,
    email,
    phone,
    password,
    role: role === 'superadmin' && req.staff.role === 'superadmin' ? 'superadmin' : 'staff',
    permissions: Array.isArray(permissions) ? permissions.filter((p) => PERMISSION_MODULES.includes(p)) : [],
    createdBy: req.staff._id,
  });
  res.status(201).json({ success: true, data: staff });
});

const update = asyncHandler(async (req, res) => {
  const staff = await Staff.findById(req.params.id);
  if (!staff) throw new ApiError(404, 'Staff member not found');

  const { name, phone, permissions, isActive, password, role } = req.body;
  if (name !== undefined) staff.name = name;
  if (phone !== undefined) staff.phone = phone;
  if (isActive !== undefined) staff.isActive = isActive;
  if (permissions !== undefined) {
    staff.permissions = permissions.filter((p) => PERMISSION_MODULES.includes(p));
  }
  if (password) staff.password = password;
  if (role && req.staff.role === 'superadmin') staff.role = role;

  await staff.save();
  res.json({ success: true, data: staff });
});

const remove = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.staff._id)) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  const staff = await Staff.findByIdAndDelete(req.params.id);
  if (!staff) throw new ApiError(404, 'Staff member not found');
  res.json({ success: true, data: {} });
});

module.exports = { getAll, getOne, create, update, remove };
