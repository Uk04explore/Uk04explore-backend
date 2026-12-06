const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Every module of the admin dashboard a staff member could be granted access to.
const PERMISSION_MODULES = [
  'dashboard',
  'vehicles',
  'routes',
  'privateCab',
  'tourPackages',
  'religiousTours',
  'hotels',
  'bookings',
  'messages',
  'staff',
  'reports',
  'settings',
  'content',
  'gallery',
  'notifications',
];

const staffSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['superadmin', 'staff'], default: 'staff' },
    // superadmin implicitly has every permission; staff only gets what's listed here.
    permissions: {
      type: [{ type: String, enum: PERMISSION_MODULES }],
      default: [],
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

staffSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

staffSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

staffSchema.methods.hasPermission = function hasPermission(module) {
  return this.role === 'superadmin' || this.permissions.includes(module);
};

staffSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Staff', staffSchema);
module.exports.PERMISSION_MODULES = PERMISSION_MODULES;
