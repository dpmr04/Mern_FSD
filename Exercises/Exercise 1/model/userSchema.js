const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: mongoose.Schema.Types.Mixed,
    email: mongoose.Schema.Types.Mixed,
    password: {
      type: mongoose.Schema.Types.Mixed,
      select: false,
    },
    age: mongoose.Schema.Types.Mixed,
    role: {
      type: mongoose.Schema.Types.Mixed,
      default: 'USER',
    },
  },
  {
    strict: false,
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model('User', userSchema);
