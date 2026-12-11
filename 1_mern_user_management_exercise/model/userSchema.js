const crypto = require('node:crypto');
const { promisify } = require('node:util');
const mongoose = require('mongoose');

const scrypt = promisify(crypto.scrypt);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [1, 'Name cannot be empty'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
      match: [
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/,
        'Password must be at least 8 characters and contain uppercase, lowercase, and a special character',
      ],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [19, 'Age must be greater than 18'],
      validate: {
        validator: Number.isInteger,
        message: 'Age must be a whole number',
      },
    },
    role: {
      type: String,
      enum: ['USER'],
      default: 'USER',
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, result) {
        delete result.password;
        return result;
      },
    },
  },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(this.password, salt, 64);
  this.password = `${salt}:${hash.toString('hex')}`;
});

module.exports = mongoose.model('User', userSchema);
