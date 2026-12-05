const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const Staff = require('../models/Staff');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
} = require('../utils/tokens');

const STAFF_REFRESH_COOKIE = 'uk04_staff_refresh_token';

const issueTokens = (res, staff) => {
  const accessToken = signAccessToken({ id: staff._id, type: 'staff' });
  const refreshToken = signRefreshToken({ id: staff._id, type: 'staff' });
  res.cookie(STAFF_REFRESH_COOKIE, refreshToken, { ...refreshCookieOptions(), path: '/api/staff-auth' });
  return accessToken;
};

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const staff = await Staff.findOne({ email: email.toLowerCase() }).select('+password');
  if (!staff || !(await staff.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!staff.isActive) throw new ApiError(403, 'Your access has been disabled. Contact your admin.');

  staff.lastLoginAt = new Date();
  await staff.save();

  const accessToken = issueTokens(res, staff);
  res.json({ success: true, accessToken, staff: staff.toSafeObject() });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[STAFF_REFRESH_COOKIE];
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  if (decoded.type !== 'staff') throw new ApiError(401, 'Not authenticated');
  const staff = await Staff.findById(decoded.id);
  if (!staff || !staff.isActive) throw new ApiError(401, 'Not authenticated');

  const accessToken = issueTokens(res, staff);
  res.json({ success: true, accessToken, staff: staff.toSafeObject() });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(STAFF_REFRESH_COOKIE, { path: '/api/staff-auth' });
  res.json({ success: true, message: 'Logged out' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, staff: req.staff.toSafeObject() });
});

module.exports = { login, refresh, logout, me };
