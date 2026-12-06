const path = require('path');
const fs = require('fs');
const SiteSettings = require('../models/SiteSettings');
const GalleryItem = require('../models/GalleryItem');
const cloudinary = require('../config/cloudinary');

/**
 * First-boot content bootstrap.
 *
 *  - Creates the SiteSettings document with sensible defaults (hero slides, both founders with
 *    their photos, stats, testimonials, destinations, contact) the first time the API runs.
 *  - Seeds "Our Gallery" with the client trip photos in backend/seed-assets/gallery — once.
 *  - Those bundled photos are served by this API at /static/seed/... immediately, and are
 *    moved to Cloudinary automatically as soon as Cloudinary credentials work.
 *
 * Everything is editable/deletable afterwards from the admin dashboard.
 */

const SEED_DIR = path.join(__dirname, '..', 'seed-assets');
const STATIC_PREFIX = '/static/seed';

const publicBaseUrl = () =>
  (process.env.BACKEND_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || 'https://uk04explore-backend-1.onrender.com').replace(/\/+$/, '');

const seedUrl = (rel) => `${publicBaseUrl()}${STATIC_PREFIX}/${rel}`;

const UNSPLASH = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const GALLERY_SEED = [
  { file: 'gallery/01-adiyogi-shiva-group.jpg', caption: 'Group darshan at the Shiv statue', location: 'Uttarakhand', category: 'Yatra' },
  { file: 'gallery/02-maa-durga-group.jpg', caption: 'Winter yatra with our family group', location: 'Maa Durga Dham', category: 'Yatra' },
  { file: 'gallery/03-temple-darshan-group.jpg', caption: 'Morning darshan, all smiles', location: 'Temple Yatra', category: 'Yatra' },
  { file: 'gallery/04-kashi-vishwanath-uttarkashi.jpg', caption: 'Jai Shri Kashi Vishwanath', location: 'Uttarkashi', category: 'Yatra' },
  { file: 'gallery/05-kashi-vishwanath-darshan.jpg', caption: 'Blessings at Kashi Vishwanath', location: 'Uttarkashi', category: 'Yatra' },
  { file: 'gallery/06-mana-first-indian-village.jpg', caption: 'At Mana — the First Indian Village', location: 'Mana, Chamoli', category: 'Tour' },
  { file: 'gallery/07-char-dham-felicitation.jpg', caption: 'Char Dham yatra complete — felicitation evening', location: 'Char Dham', category: 'Yatra' },
];

function defaultContent() {
  return {
    key: 'main',
    brand: { name: 'UK04 Explore', tagline: 'Think. Travel. Enjoy.', logo: '' },
    heroIntervalMs: 6500,
    heroSlides: [
      {
        kind: 'scene-mountain',
        eyebrow: 'Explore Uttarakhand',
        title: 'Your Gateway to',
        highlight: 'the Himalayas',
        subtitle: 'Cabs, Tempo Travellers, daily routes, tour packages and yatras — booked in one place, driven by locals who know every turn.',
        ctaLabel: 'Book Your Ride',
        ctaLink: '/daily-services',
        order: 0,
      },
      {
        kind: 'scene-temple',
        eyebrow: 'Sacred Journeys',
        title: 'Char Dham &',
        highlight: 'Religious Yatras',
        subtitle: 'Kedarnath, Badrinath, Gangotri, Yamunotri — complete yatras with darshan planning, stays and caring drivers.',
        ctaLabel: 'View Yatras',
        ctaLink: '/religious-tours',
        order: 1,
      },
      {
        kind: 'image',
        image: seedUrl('gallery/06-mana-first-indian-village.jpg'),
        eyebrow: 'Our Fleet',
        title: 'Clean cars,',
        highlight: 'careful drivers',
        subtitle: 'Sedans, SUVs and Tempo Travellers for every group size — all the way to Mana, the First Indian Village.',
        ctaLabel: 'See Our Fleet',
        ctaLink: '/fleet',
        order: 2,
      },
      {
        kind: 'image',
        image: seedUrl('gallery/01-adiyogi-shiva-group.jpg'),
        eyebrow: 'Group Travel',
        title: 'Trips for family,',
        highlight: 'friends & teams',
        subtitle: 'Tell us your dates and budget — we build the itinerary, vehicles and hotels around your group.',
        ctaLabel: 'Plan Your Trip',
        ctaLink: '/plan-your-trip',
        order: 3,
      },
    ],
    stats: [
      { icon: 'users', value: 5000, suffix: '+', label: 'Happy Travellers' },
      { icon: 'map', value: 50, suffix: '+', label: 'Destinations' },
      { icon: 'mountain', value: 4, suffix: '', label: 'Char Dham Yatras' },
      { icon: 'star', value: 4.9, suffix: '★', label: 'User Rating' },
    ],
    about: {
      heading: 'Born in the hills. Built on trust.',
      intro:
        'UK04 Explore is a homegrown Uttarakhand travel brand helping thousands of travellers experience the Himalayas with trusted vehicles, verified hotels and real pahadi hospitality.',
      story:
        'UK04 Explore began as a small taxi service helping families reach the Char Dham. Today we run daily routes across the state, curate family and friends’ tour packages, partner with vetted hotels and organise group yatras end to end — and we still answer every WhatsApp personally.',
      mission: 'To make every journey through Devbhoomi safe, honest and unforgettable.',
      coverImage: seedUrl('gallery/07-char-dham-felicitation.jpg'),
    },
    founders: [
      {
        name: 'Kapil Pargai',
        role: 'Founder',
        bio: 'Kapil leads operations and yatra planning — vehicles, drivers, hotels, permits and darshan timing — so every group travels smoothly from the first pickup to the last drop.',
        photo: seedUrl('founders/kapil-pargai.jpg'),
        order: 0,
      },
      {
        name: 'Neeraj Bisht',
        role: 'Founder',
        bio: 'A proud pahadi and lifelong explorer of Uttarakhand, Neeraj looks after customers, partnerships and growth — sharing the Himalayas the way locals know them, one trusted trip at a time.',
        photo: seedUrl('founders/neeraj-bisht.jpg'),
        order: 1,
      },
    ],
    testimonials: [
      { name: 'Rohit Sharma', place: 'Delhi NCR', rating: 5, text: 'Did the Char Dham yatra with UK04 Explore last season. Patient driver, spotless Innova and hotels better than expected for the price.' },
      { name: 'Priya & Arjun', place: 'Mumbai', rating: 5, text: 'Our Nainital + Mussoorie trip was perfectly planned and they replied on WhatsApp within minutes every time. Would book again.' },
      { name: 'Amit Verma', place: 'Lucknow', rating: 5, text: 'Took a 4-day Rishikesh–Haridwar trip with my parents. Transparent pricing, no hidden charges — felt like travelling with family.' },
    ],
    destinations: [
      { name: 'Nainital', location: 'Nainital', image: UNSPLASH('photo-1626621341517-bbf3d9990a23') },
      { name: 'Mussoorie', location: 'Dehradun', image: UNSPLASH('photo-1587135991058-8816b028691f') },
      { name: 'Auli', location: 'Chamoli', image: UNSPLASH('photo-1483728642387-6c3bdd6c93e5') },
      { name: 'Kedarnath', location: 'Rudraprayag', image: UNSPLASH('photo-1609948543840-8731d35cde91') },
      { name: 'Rishikesh', location: 'Dehradun', image: UNSPLASH('photo-1544550581-5f7ceaf7f992') },
      { name: 'Mana Village', location: 'Chamoli', image: seedUrl('gallery/06-mana-first-indian-village.jpg') },
    ],
    contact: {
      phone: process.env.BUSINESS_PHONE || '+918979836212',
      whatsapp: process.env.BUSINESS_WHATSAPP || process.env.BUSINESS_PHONE || '+918979836212',
      email: process.env.BUSINESS_NOTIFY_EMAIL || 'uk04explore@gmail.com',
      address: 'Uttarakhand, India',
      mapLink: process.env.BUSINESS_ADDRESS_MAP_LINK || '',
      instagram: '',
      facebook: '',
      youtube: '',
    },
  };
}

let ensurePromise = null;

/** Returns the single SiteSettings doc, creating it with defaults on first use. */
async function ensureSiteSettings() {
  const existing = await SiteSettings.findOne({ key: 'main' });
  if (existing) return existing;
  if (!ensurePromise) {
    const { key, ...defaults } = defaultContent();
    ensurePromise = SiteSettings.findOneAndUpdate(
      { key },
      { $setOnInsert: defaults },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).finally(() => {
      ensurePromise = null;
    });
  }
  return ensurePromise;
}

async function seedGallery(settings) {
  if (settings.meta?.gallerySeeded) return;
  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany(GALLERY_SEED.map((g, i) => ({ image: seedUrl(g.file), caption: g.caption, location: g.location, category: g.category, order: i })));
    console.log(`Gallery seeded with ${GALLERY_SEED.length} photos`);
  }
  await SiteSettings.updateOne({ key: 'main' }, { $set: { 'meta.gallerySeeded': true } });
}

const cloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Moves any bundled /static/seed/ image URLs to Cloudinary (best effort, safe to re-run). */
async function migrateSeedImagesToCloudinary() {
  if (!cloudinaryConfigured()) return;
  const cache = new Map();
  const toCloud = async (url) => {
    if (typeof url !== 'string' || !url.includes(`${STATIC_PREFIX}/`)) return url;
    const rel = url.split(`${STATIC_PREFIX}/`)[1];
    if (cache.has(rel)) return cache.get(rel);
    const file = path.join(SEED_DIR, rel);
    if (!fs.existsSync(file)) return url;
    try {
      const res = await cloudinary.uploader.upload(file, {
        folder: `uk04explore/${path.dirname(rel)}`,
        public_id: path.basename(rel, path.extname(rel)),
        overwrite: false,
        resource_type: 'image',
      });
      cache.set(rel, res.secure_url);
      return res.secure_url;
    } catch (err) {
      console.warn(`Cloudinary upload skipped for ${rel}: ${err.message}`);
      cache.set(rel, url);
      return url;
    }
  };

  const settings = await SiteSettings.findOne({ key: 'main' });
  if (settings) {
    let changed = false;
    for (const slide of settings.heroSlides) {
      const next = await toCloud(slide.image);
      if (next !== slide.image) { slide.image = next; changed = true; }
    }
    for (const f of settings.founders) {
      const next = await toCloud(f.photo);
      if (next !== f.photo) { f.photo = next; changed = true; }
    }
    for (const d of settings.destinations) {
      const next = await toCloud(d.image);
      if (next !== d.image) { d.image = next; changed = true; }
    }
    const cover = await toCloud(settings.about.coverImage);
    if (cover !== settings.about.coverImage) { settings.about.coverImage = cover; changed = true; }
    if (changed) await settings.save();
  }

  const items = await GalleryItem.find({ image: { $regex: `${STATIC_PREFIX}/` } });
  for (const item of items) {
    const next = await toCloud(item.image);
    if (next !== item.image) {
      item.image = next;
      await item.save();
    }
  }
}

/** Called once after the server starts listening. Never throws. */
async function bootstrapContent() {
  try {
    const settings = await ensureSiteSettings();
    await seedGallery(settings);
    await migrateSeedImagesToCloudinary();
  } catch (err) {
    console.warn('Content bootstrap warning:', err.message);
  }
}

module.exports = { ensureSiteSettings, bootstrapContent, defaultContent, SEED_DIR, STATIC_PREFIX };
