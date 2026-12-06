const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const staffAuthRoutes = require('./routes/staffAuthRoutes');
const staffRoutes = require('./routes/staffRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const routeRoutes = require('./routes/routeRoutes');
const tourPackageRoutes = require('./routes/tourPackageRoutes');
const religiousTourRoutes = require('./routes/religiousTourRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const planTripRoutes = require('./routes/planTripRoutes');
const contactRoutes = require('./routes/contactRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const siteRoutes = require('./routes/siteRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { SEED_DIR, STATIC_PREFIX } = require('./utils/bootstrap');

const app = express();

app.set('trust proxy', 1);

// ---------- CORS ----------
// Accepts CUSTOMER_WEB_URL, ADMIN_WEB_URL and CORS_ORIGINS (comma separated). Trailing slashes
// are stripped (a browser Origin never has one — "https://x.vercel.app/" would never match).
// Vercel preview deployments of this project (https://uk04explore*.vercel.app) are allowed too.
const normalizeOrigin = (o) => String(o || '').trim().replace(/\/+$/, '').toLowerCase();
const allowedOrigins = new Set(
  [
    process.env.CUSTOMER_WEB_URL,
    process.env.ADMIN_WEB_URL,
    ...(process.env.CORS_ORIGINS || '').split(','),
    'https://uk04explore.com',
    'https://www.uk04explore.com',
    'https://admin.uk04explore.com',
    'https://uk04explorefrontend.vercel.app',
    'https://uk04explore-admin.vercel.app',
    'http://localhost:3000',
    'http://localhost:3001',
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);
const vercelPreview = /^https:\/\/uk04explore[a-z0-9-]*\.vercel\.app$/;

const isAllowedOrigin = (origin) => {
  if (!origin) return true; // mobile app, curl, server-to-server (Next.js SSR)
  const o = normalizeOrigin(origin);
  return allowedOrigins.has(o) || vercelPreview.test(o);
};

app.use(
  cors({
    origin(origin, callback) {
      callback(null, isAllowedOrigin(origin));
    },
    credentials: true,
  })
);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'tiny' : 'dev'));

const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true });
app.use('/api', apiLimiter);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });
app.use('/api/auth/login', authLimiter);
app.use('/api/staff-auth/login', authLimiter);

// Bundled first-boot photos (gallery + founders) — moved to Cloudinary automatically when configured.
app.use(STATIC_PREFIX, express.static(SEED_DIR, { maxAge: '30d', immutable: true }));

const health = (req, res) =>
  res.json({ success: true, message: 'UK04 Explore API is running', time: new Date().toISOString() });
app.get('/', health);
app.get('/api', health);
app.get('/api/health', health);

app.use('/api/auth', authRoutes);
app.use('/api/staff-auth', staffAuthRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/tour-packages', tourPackageRoutes);
app.use('/api/religious-tours', religiousTourRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/plan-trip', planTripRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/site', siteRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/notifications', notificationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
