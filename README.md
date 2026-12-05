# UK04 Explore - Backend API

Node.js + Express + MongoDB (Mongoose) API serving the customer website, admin/staff website and the Android app.

## Setup

```bash
npm install
npm run seed   # creates the superadmin account + sample vehicles/routes/packages/tours/hotel
npm run dev    # starts on http://localhost:5000
```

`.env` already contains the credentials you shared (Mongo URI, Resend key, Cloudinary cloud name).
Before going live:
1. Open Cloudinary → Settings → API Keys and paste the real `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` into `.env` (the dashboard screenshot only showed them masked).
2. Verify `uk04explore.com` in Resend, then switch `EMAIL_FROM` to `bookings@uk04explore.com`.
3. Add Razorpay keys if/when you want real online payments (bookings work fine without them, in "pay at pickup" mode).
4. Change `JWT_SECRET`/`JWT_REFRESH_SECRET` and the seed admin password for production.

## Testing

```bash
npm test
```

Spins up a real (in-memory) MongoDB and the actual Express app, and checks: registration/login, staff RBAC
(a customer token is rejected on admin-only routes), server-side price calculation for every booking type,
seat-overbooking prevention, contact form, and the admin dashboard summary. All of this was run and passed
during development.

## Deploying to Render

1. New Web Service → point at this `backend/` folder (root directory = `backend`).
2. Build command: `npm install`. Start command: `npm start`.
3. Add every variable from `.env` in Render's Environment tab (don't commit `.env`).
4. After the first deploy, run `npm run seed` once via Render's shell (or a one-off job) to create the superadmin.
5. Update `CUSTOMER_WEB_URL` / `ADMIN_WEB_URL` to your real Vercel URLs so CORS allows them.

## Module map (admin permission names)

`dashboard, vehicles, routes, privateCab, tourPackages, religiousTours, hotels, bookings, messages, staff, reports, settings`
— these are exactly what the admin site's "create staff" screen lets a superadmin toggle per staff member.
