const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  nickname: { type: String, required: true, unique: true, index: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  
  // 🔥 НОВОЕ: Роль
  role: { 
    type: String, 
    enum: ['user', 'moderator', 'admin'], 
    default: 'user' 
  },

  passwordHash: { type: String, select: false },
  salt: { type: String, select: false },

  pbkdf2Iterations: { type: Number, default: 100000, select: false },
  pbkdf2Keylen: { type: Number, default: 64, select: false },
  pbkdf2Digest: { type: String, default: 'sha512', select: false },

  created_at: { type: Date, default: Date.now, select: false },
  updated_at: { type: Date, default: Date.now, select: false },
  deleted_at: { type: Date, default: null, select: false }
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

userSchema.methods.setPassword = function(password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  const hashBuffer = crypto.pbkdf2Sync(password, this.salt, this.pbkdf2Iterations, this.pbkdf2Keylen, this.pbkdf2Digest);
  this.passwordHash = hashBuffer.toString('hex');
};

userSchema.methods.checkPassword = function(password) {
  if (!this.passwordHash || !this.salt) return false;
  const hashBuffer = crypto.pbkdf2Sync(password, this.salt, this.pbkdf2Iterations, this.pbkdf2Keylen, this.pbkdf2Digest);
  const storedBuffer = Buffer.from(this.passwordHash, 'hex');
  if (storedBuffer.length !== hashBuffer.length) return false;
  return crypto.timingSafeEqual(storedBuffer, hashBuffer);
};

module.exports = mongoose.model('User', userSchema);