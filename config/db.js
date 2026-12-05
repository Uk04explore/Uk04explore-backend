const mongoose = require('mongoose');

/** Rewrites a mongodb+srv URI so that any special character inside the user or password
 * portion is percent-encoded. MongoDB connection strings are URI-parsed strictly, so a
 * password containing '-', '@', '/', ':', '+', '?' or '#' breaks authentication unless
 * every one of those is percent-encoded. We do it here so the raw .env value just works. */
function normalizeMongoUri(raw) {
  const m = raw.match(/^(mongodb(?:\+srv)?:\/\/)([^:]+):([^@]+)@(.+)$/);
  if (!m) return raw;
  const [, scheme, user, pass, rest] = m;
  const encodedUser = encodeURIComponent(decodeURIComponent(user));
  const encodedPass = encodeURIComponent(decodeURIComponent(pass));
  return `${scheme}${encodedUser}:${encodedPass}@${rest}`;
}

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in .env');
  }
  mongoose.set('strictQuery', true);
  try {
    const conn = await mongoose.connect(normalizeMongoUri(uri), { serverSelectionTimeoutMS: 20000 });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    const hints = [];
    if (/bad auth|authentication failed/i.test(err.message)) {
      hints.push('Password or user is wrong. Open MongoDB Atlas → Database Access → edit the user and reset the password.');
      hints.push('If the password contains any of - @ / : + ? #, the URI needs the character percent-encoded (this code does that automatically; make sure MONGODB_URI in .env has not been pre-encoded).');
    }
    if (/ENOTFOUND|ETIMEOUT|querySrv/i.test(err.message)) {
      hints.push('DNS lookup for the Atlas cluster failed. Check your internet connection and that the cluster hostname in MONGODB_URI is correct.');
    }
    if (/IP|whitelist|not allowed/i.test(err.message) || /ETIMEOUT/i.test(err.message)) {
      hints.push('Your current IP is probably not whitelisted. Open MongoDB Atlas → Network Access → Add IP Address → "Allow access from anywhere" (0.0.0.0/0) for local development.');
    }
    const prefix = '\n  → ';
    throw new Error(`${err.message}${hints.length ? prefix + hints.join(prefix) : ''}`);
  }
};

module.exports = connectDB;
