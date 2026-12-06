const mongoose = require('mongoose');

/**
 * Single document (key: "main") holding every piece of editable marketing content that the
 * website AND the Android app render: hero slides, stats, about story, founders, testimonials,
 * popular destinations and contact details. Edited from Admin → Website Content, so nothing
 * here ever needs a code change.
 */

const heroSlideSchema = new mongoose.Schema({
  // scene-mountain = animated hills + car with UK04 plate, scene-temple = animated mandir,
  // image = full-bleed photo (fleet cars, trips...) uploaded from the admin.
  kind: { type: String, enum: ['scene-mountain', 'scene-temple', 'image'], default: 'image' },
  image: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  highlight: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  ctaLabel: { type: String, default: '' },
  ctaLink: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
});

const statSchema = new mongoose.Schema({
  icon: { type: String, default: 'users' }, // users | map | mountain | star | award | car
  value: { type: Number, default: 0 },
  suffix: { type: String, default: '' },
  label: { type: String, default: '' },
});

const founderSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  role: { type: String, default: 'Founder' },
  bio: { type: String, default: '' },
  photo: { type: String, default: '' },
  phone: { type: String, default: '' },
  instagram: { type: String, default: '' },
  order: { type: Number, default: 0 },
});

const testimonialSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  place: { type: String, default: '' },
  text: { type: String, default: '' },
  rating: { type: Number, default: 5, min: 1, max: 5 },
});

const destinationSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  location: { type: String, default: '' },
  image: { type: String, default: '' },
});

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    brand: {
      name: { type: String, default: 'UK04 Explore' },
      tagline: { type: String, default: 'Think. Travel. Enjoy.' },
      logo: { type: String, default: '' },
    },
    heroSlides: { type: [heroSlideSchema], default: [] },
    heroIntervalMs: { type: Number, default: 6000 },
    stats: { type: [statSchema], default: [] },
    about: {
      heading: { type: String, default: '' },
      intro: { type: String, default: '' },
      story: { type: String, default: '' },
      mission: { type: String, default: '' },
      coverImage: { type: String, default: '' },
    },
    founders: { type: [founderSchema], default: [] },
    testimonials: { type: [testimonialSchema], default: [] },
    destinations: { type: [destinationSchema], default: [] },
    contact: {
      phone: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      mapLink: { type: String, default: '' },
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    // Internal flags so first-boot seeding (gallery photos etc.) only ever happens once.
    meta: {
      gallerySeeded: { type: Boolean, default: false },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
