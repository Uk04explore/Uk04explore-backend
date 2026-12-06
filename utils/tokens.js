const jwt = require('jsonwebtoken');

const signAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });

const signRefreshToken = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });

const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, process.env.JWT_REFRESH_SECRET);

const REFRESH_COOKIE_NAME = 'uk04_refresh_token';

// Website (vercel.app) and API (onrender.com) live on different sites, so the refresh cookie
// must be SameSite=None; Secure in any hosted environment. Render sets RENDER=true itself, so
// this works even if NODE_ENV was accidentally left as "development".
const isHosted = () =>
  process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER) || process.env.COOKIE_CROSS_SITE === 'true';

const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: isHosted(),
  sameSite: isHosted() ? 'none' : 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: '/api/auth',
});

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
};
