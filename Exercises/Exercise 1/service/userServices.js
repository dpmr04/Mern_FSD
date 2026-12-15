const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../model/userSchema');

class AppError extends Error {
  constructor(message, statusCode, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

function ensureObjectBody(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError('Request body must be a JSON object', 400);
  }
}

function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new AppError('Invalid user id', 400);
  }
}

async function createUser(input) {
  ensureObjectBody(input);
  const userData = { ...input };
  if (Object.prototype.hasOwnProperty.call(userData, 'password')) {
    userData.password = await bcrypt.hash(String(userData.password), 10);
  }
  return User.create(userData);
}

async function getAllUsers() {
  return User.find().sort({ createdAt: -1 });
}

async function getUserById(id) {
  validateId(id);
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user id', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

async function updateUser(id, input) {
  validateId(id);
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user id', 400);
  }
  ensureObjectBody(input);

  const updates = { ...input };
  if (Object.prototype.hasOwnProperty.call(updates, 'password')) {
    updates.password = await bcrypt.hash(String(updates.password), 10);
  }

  const user = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
    context: 'query',
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

async function deleteUser(id) {
  validateId(id);
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user id', 400);
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
}

module.exports = {
  AppError,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
