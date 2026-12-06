/**
 * Firebase Admin (FCM push) — DORMANT until you switch it on.
 *
 * To enable later (no code change needed):
 *   1. Firebase console → Project settings → Service accounts → "Generate new private key".
 *   2. On Render add env vars:
 *        FCM_ENABLED=true
 *        FIREBASE_SERVICE_ACCOUNT_BASE64=<base64 of that JSON file>
 *      (or FIREBASE_SERVICE_ACCOUNT=<the raw JSON on one line>)
 *   3. Redeploy. Every notification created from then on is also pushed to all app installs.
 *
 * While disabled, getMessaging() returns null and notifications are in-app only.
 */
let messaging = null;
let initError = null;
let initialised = false;

function readServiceAccount() {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (b64) return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
  if (raw) return JSON.parse(raw);
  return null;
}

function getMessaging() {
  if (initialised) return messaging;
  initialised = true;
  if (String(process.env.FCM_ENABLED).toLowerCase() !== 'true') return null;
  try {
    const serviceAccount = readServiceAccount();
    if (!serviceAccount) throw new Error('FIREBASE_SERVICE_ACCOUNT(_BASE64) is not set');
    // eslint-disable-next-line global-require
    const admin = require('firebase-admin');
    if (!admin.apps.length) {
      admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
    }
    messaging = admin.messaging();
    console.log('Firebase Cloud Messaging enabled');
  } catch (err) {
    initError = err.message;
    console.warn(`FCM disabled: ${err.message}`);
    messaging = null;
  }
  return messaging;
}

function fcmStatus() {
  getMessaging();
  return {
    enabled: Boolean(messaging),
    requested: String(process.env.FCM_ENABLED).toLowerCase() === 'true',
    error: initError,
  };
}

module.exports = { getMessaging, fcmStatus };
