// Smoke test: spins up an in-memory MongoDB + the real Express app, and exercises the
// core flows (customer auth, staff auth/RBAC, catalog, server-priced bookings, contact,
// dashboard). Run with: npm test
// First run downloads a small mongod test binary (needs internet access once).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_access';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test_secret_refresh';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '30d';
process.env.BUSINESS_NOTIFY_EMAIL = 'uk04explore@gmail.com';

const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

(async () => {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  await mongoose.connect(process.env.MONGODB_URI);

  const app = require(path.join(__dirname, '..', 'app.js'));
  const http = require('http');
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  let failures = 0;
  const check = (label, cond, extra) => {
    if (cond) console.log(`PASS - ${label}`);
    else {
      failures++;
      console.log(`FAIL - ${label}`, extra || '');
    }
  };

  const api = async (method, urlPath, body, token) => {
    const res = await fetch(base + urlPath, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    let json = null;
    try {
      json = await res.json();
    } catch {
      /* no body */
    }
    return { status: res.status, json };
  };

  const Staff = require(path.join(__dirname, '..', 'models/Staff'));
  const Vehicle = require(path.join(__dirname, '..', 'models/Vehicle'));
  const Route = require(path.join(__dirname, '..', 'models/Route'));
  const TourPackage = require(path.join(__dirname, '..', 'models/TourPackage'));
  const Hotel = require(path.join(__dirname, '..', 'models/Hotel'));

  await Staff.create({ name: 'Super Admin', email: 'admin@uk04explore.com', password: 'Test@12345', role: 'superadmin' });
  const vehicle = await Vehicle.create({ name: 'Innova Crysta', type: 'SUV', seatingCapacity: 7, pricePerKm: 14, pricePerDay: 3200 });
  const route = await Route.create({ from: 'Rishikesh', to: 'Kedarnath', departureTime: '05:00 AM', serviceType: 'Shared', vehicle: vehicle._id, totalSeats: 4, pricePerSeat: 1200 });
  const pkg = await TourPackage.create({ title: 'Uttarakhand Highlights', nights: 4, days: 5, price: 14999 });
  const hotel = await Hotel.create({ name: 'Aditya Residency', location: 'Rishikesh', pricePerNight: 2200, roomTypes: [{ name: 'Deluxe', pricePerNight: 2200, capacity: 2 }] });

  let r = await api('GET', '/api/health');
  check('health check', r.status === 200 && r.json.success === true);

  r = await api('POST', '/api/auth/register', { name: 'Test Customer', email: 'customer@test.com', phone: '9876543210', password: 'Pass@1234' });
  check('customer register', r.status === 201 && !!r.json.accessToken, JSON.stringify(r.json));
  const userToken = r.json?.accessToken;

  r = await api('POST', '/api/auth/login', { email: 'customer@test.com', password: 'Pass@1234' });
  check('customer login', r.status === 200 && !!r.json.accessToken);

  r = await api('POST', '/api/staff-auth/login', { email: 'admin@uk04explore.com', password: 'Test@12345' });
  check('staff login', r.status === 200 && !!r.json.accessToken, JSON.stringify(r.json));
  const staffToken = r.json?.accessToken;

  r = await api('GET', '/api/vehicles');
  check('public vehicles list', r.status === 200 && r.json.count === 1);

  r = await api('POST', '/api/vehicles', { name: 'Dezire', type: 'Sedan', seatingCapacity: 4 }, userToken);
  check('customer blocked from admin write', r.status === 401 || r.status === 403);

  r = await api('POST', '/api/bookings', { bookingType: 'DailyService', refId: route._id.toString(), seats: 2, travelDate: '2026-12-10', contactPhone: '9876543210' }, userToken);
  check('daily-service booking server-priced correctly', r.status === 201 && r.json.data.totalAmount === 2400, JSON.stringify(r.json));
  const bookingId = r.json?.data?._id;

  r = await api('POST', '/api/bookings', { bookingType: 'DailyService', refId: route._id.toString(), seats: 3, travelDate: '2026-12-10' }, userToken);
  check('overbooking rejected', r.status === 400);

  r = await api('POST', '/api/bookings', { bookingType: 'TourPackage', refId: pkg._id.toString(), travelDate: '2027-01-05', travellers: [{ name: 'A' }, { name: 'B' }] }, userToken);
  check('tour package booking priced for 2 travellers', r.status === 201 && r.json.data.totalAmount === 29998);

  r = await api('POST', '/api/bookings', { bookingType: 'Hotel', refId: hotel._id.toString(), roomType: 'Deluxe', nights: 3, travelDate: '2027-01-05' }, userToken);
  check('hotel booking priced for 3 nights', r.status === 201 && r.json.data.totalAmount === 6600);

  r = await api('GET', '/api/bookings/mine', null, userToken);
  check('customer list own bookings', r.status === 200 && r.json.count === 3);

  r = await api('PATCH', `/api/bookings/${bookingId}/status`, { status: 'Confirmed' }, staffToken);
  check('staff confirm booking', r.status === 200 && r.json.data.status === 'Confirmed');

  r = await api('POST', '/api/contact', { name: 'Jane Doe', email: 'jane@test.com', message: 'Interested in Char Dham Yatra' });
  check('contact message submit', r.status === 201);

  r = await api('GET', '/api/dashboard/summary', null, staffToken);
  check('dashboard summary', r.status === 200 && r.json.data.totalBookings === 3 && r.json.data.unreadMessages === 1);

  r = await api('POST', '/api/plan-trip', { name: 'Guest Planner', phone: '9999999999', destinations: ['Nainital'] });
  check('plan trip guest submit', r.status === 201);

  // ---------- Site content / gallery / notifications ----------
  const { bootstrapContent } = require(path.join(__dirname, '..', 'utils/bootstrap'));
  await bootstrapContent();

  r = await api('GET', '/api/site');
  check('site content bootstrapped', r.status === 200 && r.json.data.founders.length === 2 && r.json.data.heroSlides.length === 4, JSON.stringify(r.json).slice(0, 300));
  check('both founders titled Founder', r.json?.data?.founders?.every((f) => f.role === 'Founder'));

  r = await api('PUT', '/api/site', { about: { heading: 'Hello' } }, userToken);
  check('customer blocked from editing site', r.status === 401 || r.status === 403);

  r = await api('PUT', '/api/site', { stats: [{ icon: 'users', value: 6000, suffix: '+', label: 'Travellers' }] }, staffToken);
  check('staff edits site stats', r.status === 200 && r.json.data.stats[0].value === 6000 && r.json.data.founders.length === 2);

  r = await api('GET', '/api/gallery');
  check('gallery seeded with client photos', r.status === 200 && r.json.count === 7, JSON.stringify(r.json).slice(0, 200));
  const firstPhoto = r.json?.data?.[0]?._id;

  r = await api('PATCH', `/api/gallery/${firstPhoto}`, { caption: 'Edited caption', isActive: false }, staffToken);
  check('staff edits gallery photo', r.status === 200 && r.json.data.caption === 'Edited caption');
  r = await api('GET', '/api/gallery');
  check('hidden photo not public', r.json.count === 6);
  r = await api('POST', '/api/gallery/bulk', { images: ['https://res.cloudinary.com/x/a.jpg', 'https://res.cloudinary.com/x/b.jpg'] }, staffToken);
  check('bulk add gallery photos', r.status === 201 && r.json.count === 2);
  r = await api('DELETE', `/api/gallery/${firstPhoto}`, null, staffToken);
  check('staff deletes gallery photo', r.status === 200);

  r = await api('GET', '/api/static/../../.env');
  check('static seed dir does not leak files', r.status === 404);

  r = await api('POST', '/api/tour-packages', { title: 'Auli Snow Escape', nights: 2, days: 3, price: 9999 }, staffToken);
  check('create tour package', r.status === 201);
  await new Promise((res) => setTimeout(res, 300));
  r = await api('GET', '/api/notifications');
  check('new trip auto-creates notification', r.status === 200 && r.json.count === 1 && r.json.data[0].refType === 'TourPackage' && r.json.data[0].pushStatus === 'skipped', JSON.stringify(r.json).slice(0, 300));

  r = await api('POST', '/api/notifications', { title: 'Diwali offer: 10% off', body: 'Book before 31st' }, staffToken);
  check('staff sends custom notification', r.status === 201);
  r = await api('POST', '/api/notifications', { title: 'Hack' }, userToken);
  check('customer blocked from sending notifications', r.status === 401 || r.status === 403);
  r = await api('POST', '/api/notifications/devices', { token: 'x'.repeat(40), platform: 'android' });
  check('device token registration', r.status === 200);

  const loginRes = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Client': 'android' }, body: JSON.stringify({ email: 'customer@test.com', password: 'Pass@1234' }) }).then((x) => x.json());
  check('android login returns refresh token', !!loginRes.refreshToken);
  r = await api('POST', '/api/auth/refresh', { refreshToken: loginRes.refreshToken });
  check('refresh via body token (app restart)', r.status === 200 && !!r.json.accessToken);

  const corsRes = await fetch(base + '/api/health', { headers: { Origin: 'https://uk04explorefrontend.vercel.app' } });
  check('CORS allows live website origin', corsRes.headers.get('access-control-allow-origin') === 'https://uk04explorefrontend.vercel.app');
  const corsBad = await fetch(base + '/api/health', { headers: { Origin: 'https://evil.example.com' } });
  check('CORS blocks unknown origin', !corsBad.headers.get('access-control-allow-origin') && corsBad.status === 200);

  console.log(`\n${failures === 0 ? 'ALL TESTS PASSED' : failures + ' TEST(S) FAILED'}`);
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
  process.exit(failures === 0 ? 0 : 1);
})().catch((err) => {
  console.error('Test runner crashed:', err);
  process.exit(1);
});
