const Notification = require('../models/Notification');
const { getMessaging } = require('../config/firebase');

/** FCM topic every app install subscribes to. */
const FCM_TOPIC_ALL = 'all';

/** Sends a push to every device subscribed to the "all" topic. Never throws. */
async function sendPush(doc) {
  const messaging = getMessaging();
  if (!messaging) return { status: 'skipped', info: 'Firebase not enabled (in-app only)' };
  try {
    const id = await messaging.send({
      topic: FCM_TOPIC_ALL,
      notification: {
        title: doc.title,
        body: doc.body || undefined,
        ...(doc.image ? { imageUrl: doc.image } : {}),
      },
      data: {
        notificationId: String(doc._id),
        type: doc.type || 'general',
        refType: doc.refType || '',
        refId: doc.refId || '',
        link: doc.link || '',
      },
      android: { priority: 'high', notification: { channelId: 'uk04_trips', color: '#9BE06F' } },
    });
    return { status: 'sent', info: id };
  } catch (err) {
    return { status: 'failed', info: err.message };
  }
}

/** Creates an in-app notification and (if Firebase is on) pushes it. Never throws, so it's
 * safe to call from inside other request handlers (e.g. right after a package is created). */
async function createNotification({ title, body = '', image = '', type = 'general', refType = '', refId = '', link = '', createdBy, push = true }) {
  try {
    const doc = await Notification.create({ title, body, image, type, refType, refId: refId ? String(refId) : '', link, createdBy });
    if (push) {
      const result = await sendPush(doc);
      doc.pushStatus = result.status;
      doc.pushInfo = result.info;
      await doc.save();
    }
    return doc;
  } catch (err) {
    console.warn('createNotification failed:', err.message);
    return null;
  }
}

/** Builds the "new trip plan" notification for a freshly-created package / religious tour. */
function notifyNewTrip(item, modelName, staffId) {
  if (!item || item.isActive === false) return null;
  const isYatra = modelName === 'ReligiousTour';
  const price = item.discountPrice || item.price;
  const duration = item.days ? `${item.days}D/${item.nights || 0}N` : '';
  return createNotification({
    title: isYatra ? `🛕 New Yatra: ${item.title}` : `🏔️ New Trip Plan: ${item.title}`,
    body: [duration, price ? `from ₹${Number(price).toLocaleString('en-IN')}` : '', 'Tap to view & book.']
      .filter(Boolean)
      .join(' · '),
    image: item.images?.[0] || '',
    type: 'new-trip',
    refType: modelName,
    refId: item._id,
    createdBy: staffId,
  });
}

module.exports = { createNotification, notifyNewTrip, sendPush, FCM_TOPIC_ALL };
