const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
} = require('../utils/tokens');
const { sendEmail } = require('../config/email');

// Native apps can't rely on cookies surviving a restart, so a client that sends
// "X-Client: android" also gets the refresh token in the JSON body (and may send it back
// in the body of /auth/refresh). Browsers keep using the httpOnly cookie only.
const isNativeClient = (req) => ['android', 'ios'].includes(String(req.get('X-Client') || '').toLowerCase());

const issueTokens = (res, user) => {
  const accessToken = signAccessToken({ id: user._id, type: 'user' });
  const refreshToken = signRefreshToken({ id: user._id, type: 'user' });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
  res.locals.refreshToken = refreshToken;
  return accessToken;
};

const tokenPayload = (req, res, accessToken, user) => ({
  success: true,
  accessToken,
  ...(isNativeClient(req) ? { refreshToken: res.locals.refreshToken } : {}),
  user: user.toSafeObject(),
});

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, phone, password });
  const accessToken = issueTokens(res, user);

  sendEmail({
    to: email,
    subject: 'Welcome to UK04 Explore!',
    html: `<p>Hi ${name},</p><p>Your account is ready. Start planning your Uttarakhand trip with UK04 Explore.</p>`,
  }).catch((e) => console.error('welcome email failed', e.message));

  res.status(201).json(tokenPayload(req, res, accessToken, user));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been disabled');

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = issueTokens(res, user);
  res.json(tokenPayload(req, res, accessToken, user));
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  if (decoded.type !== 'user') throw new ApiError(401, 'Not authenticated');
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, 'Not authenticated');

  const accessToken = issueTokens(res, user);
  res.json(tokenPayload(req, res, accessToken, user));
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  res.json({ success: true, message: 'Logged out' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, avatarUrl } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
  await req.user.save();
  res.json({ success: true, user: req.user.toSafeObject() });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});

module.exports = { register, login, refresh, logout, me, updateMe, changePassword };


//pushed by yatin
