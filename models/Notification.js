const mongoose = require('mongoose');

/**
 * An in-app notification (bell icon on website + app). Created automatically when a new
 * tour package / religious tour is published, or manually from Admin → Notifications.
 * If Firebase is configured it's ALSO sent as a push (pushStatus records what happened).
 */
const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, default: '', trim: true, maxlength: 500 },
    image: { type: String, default: '' },
    type: { type: String, enum: ['new-trip', 'offer', 'update', 'general'], default: 'general' },
    // Deep link target, e.g. refType=TourPackage + refId lets the app open that package.
    refType: { type: String, enum: ['TourPackage', 'ReligiousTour', 'Hotel', 'Route', 'Link', ''], default: '' },
    refId: { type: String, default: '' },
    link: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    pushStatus: { type: String, enum: ['skipped', 'sent', 'failed'], default: 'skipped' },
    pushInfo: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
