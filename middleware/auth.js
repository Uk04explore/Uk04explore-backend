const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/tokens');
const User = require('../models/User');
const Staff = require('../models/Staff');

const getBearerToken = (req) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return null;
};

/** Requires a valid customer (User) access token. Attaches req.user. */
const protectUser = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req);
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  if (decoded.type !== 'user') throw new ApiError(401, 'Not authenticated');
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, 'Account not found or disabled');
  req.user = user;
  next();
});

/** Requires a valid staff/admin access token. Attaches req.staff. */
const protectStaff = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req);
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  if (decoded.type !== 'staff') throw new ApiError(401, 'Not authenticated');
  const staff = await Staff.findById(decoded.id);
  if (!staff || !staff.isActive) throw new ApiError(401, 'Account not found or disabled');
  req.staff = staff;
  next();
});

/** If a valid staff token is present, attach req.staff; otherwise continue as a public request. */
const optionalStaff = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req);
  if (!token) return next();
  try {
    const decoded = verifyAccessToken(token);
    if (decoded.type === 'staff') {
      const staff = await Staff.findById(decoded.id);
      if (staff && staff.isActive) req.staff = staff;
    }
  } catch {
    // ignore invalid/expired token for optional auth
  }
  next();
});

/** If a valid customer token is present, attach req.user; otherwise continue as a guest request. */
const optionalUser = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req);
  if (!token) return next();
  try {
    const decoded = verifyAccessToken(token);
    if (decoded.type === 'user') {
      const user = await User.findById(decoded.id);
      if (user && user.isActive) req.user = user;
    }
  } catch {
    // ignore invalid/expired token for optional auth
  }
  next();
});

/** Restricts a route to staff with a given permission module (or superadmin). */
const requirePermission = (module) => (req, res, next) => {
  if (!req.staff) throw new ApiError(401, 'Not authenticated');
  if (!req.staff.hasPermission(module)) {
    throw new ApiError(403, `You do not have access to the "${module}" module`);
  }
  next();
};

const requireSuperadmin = (req, res, next) => {
  if (!req.staff || req.staff.role !== 'superadmin') {
    throw new ApiError(403, 'Only a super admin can perform this action');
  }
  next();
};

module.exports = {
  protectUser,
  protectStaff,
  optionalStaff,
  optionalUser,
  requirePermission,
  requireSuperadmin,
};


  //commit by yatin
