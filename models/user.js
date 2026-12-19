const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type:     String,
    required: [true, 'Name is required'],
    trim:     true
  },
  email: {
    type:      String,
    required:  [true, 'Email is required'],
    unique:    true,
    lowercase: true,
    trim:      true,
    match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type:    String,
    default: null
  },
  googleId: {
    type:    String,
    default: null
  },
  avatar: {
    type:    String,
    default: null
  },

  // ▼▼▼ NEW — paste these 8 lines right here, after "avatar" ▼▼▼
  securityQuestion: {
    type: String,
    default: null
  },
  securityAnswer: {
    type: String,
    default: null
  },
  // ▲▲▲ NEW ▲▲▲

  streak: {
    type:    Number,
    default: 0
  },
  lastLogin: {
    type:    Date,
    default: Date.now
  }
}, { timestamps: true });

// ▼▼▼ REPLACE your existing pre('save') block with this one ▼▼▼
UserSchema.pre('save', async function (next) {
  const salt = await bcrypt.genSalt(10);

  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (this.isModified('securityAnswer') && this.securityAnswer) {
    this.securityAnswer = await bcrypt.hash(this.securityAnswer.toLowerCase().trim(), salt);
  }
  next();
});
// ▲▲▲ REPLACE ▲▲▲

UserSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// ▼▼▼ NEW — paste this right after matchPassword ▼▼▼
UserSchema.methods.matchSecurityAnswer = async function (enteredAnswer) {
  if (!this.securityAnswer) return false;
  return await bcrypt.compare(enteredAnswer.toLowerCase().trim(), this.securityAnswer);
};
// ▲▲▲ NEW ▲▲▲

module.exports = mongoose.model('User', UserSchema);