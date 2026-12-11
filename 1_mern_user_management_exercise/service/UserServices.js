const User = require('../model/userSchema');

const editableFields = new Set(['name', 'email', 'password', 'age']);

function assertEditableFields(data) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    const error = new Error('Request body must be a JSON object');
    error.statusCode = 400;
    throw error;
  }

  const unsupportedFields = Object.keys(data).filter((field) => !editableFields.has(field));
  if (unsupportedFields.length > 0) {
    const error = new Error(`Unsupported field(s): ${unsupportedFields.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
}

async function addUser(userData) {
  assertEditableFields(userData);
  const user = new User(userData);
  return user.save();
}

function getAllUsers() {
  return User.find().sort({ createdAt: -1 });
}

async function getAUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
}

async function updateUser(userId, userData) {
  assertEditableFields(userData);
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(user, userData);
  return user.save();
}

async function deleteUser(userId) {
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
}

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
};
