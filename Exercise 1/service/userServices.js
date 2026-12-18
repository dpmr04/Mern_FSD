const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../model/userSchema');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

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

function validateName(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError('Name cannot be empty', 400);
  }
}

function validateEmail(value) {
  if (typeof value !== 'string' || !emailPattern.test(value.trim())) {
    throw new AppError('Email must be a valid email address', 400);
  }
}

function validatePassword(value) {
  if (typeof value !== 'string' || !passwordPattern.test(value)) {
    throw new AppError(
      'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a special character',
      400,
    );
  }
}

function validateAge(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 18) {
    throw new AppError('Age must be 18 or above', 400);
  }
}

function validateRole(value) {
  if (value !== 'USER' && value !== 'ADMIN') {
    throw new AppError('Role must be USER or ADMIN', 400);
  }
}

function validateCreateInput(input) {
  validateName(input.name);
  validateEmail(input.email);
  validatePassword(input.password);
  if (Object.prototype.hasOwnProperty.call(input, 'age')) {
    validateAge(input.age);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'role')) {
    validateRole(input.role);
  }
}

function validateUpdateInput(input) {
  if (Object.keys(input).length === 0) {
    throw new AppError('No fields provided to update', 400);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'name')) {
    validateName(input.name);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'email')) {
    validateEmail(input.email);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'password')) {
    validatePassword(input.password);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'age')) {
    validateAge(input.age);
  }
  if (Object.prototype.hasOwnProperty.call(input, 'role')) {
    validateRole(input.role);
  }
}

async function createUser(input) {
  ensureObjectBody(input);
  validateCreateInput(input);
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
  validateUpdateInput(input);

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
