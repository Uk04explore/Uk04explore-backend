const mongoose = require('mongoose');

/** FCM registration tokens from the Android app (and later web push). Stored now so that the
 * day Firebase is switched on, every installed app is already registered. */
const deviceTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true },
    platform: { type: String, enum: ['android', 'ios', 'web'], default: 'android' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appVersion: { type: String, default: '' },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DeviceToken', deviceTokenSchema);
