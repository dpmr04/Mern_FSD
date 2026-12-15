const mongoose = require("mongoose");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const userServices = require("../service/userServices");

const editableFields = new Set(["name", "email", "password", "age", "role"]);

const validateId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id) || !mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid user id");
  }
};

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await userServices.getAllUsers();
  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    count: users.length,
    data: users,
  });
});

const getUser = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const user = await userServices.getUserById(req.params.id);
  if (!user) {
    throw new AppError(404, "User not found");
  }

  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: user,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    throw new AppError(400, "No fields provided to update");
  }

  const entries = Object.entries(req.body).filter(([field]) =>
    editableFields.has(field)
  );
  if (entries.length === 0) {
    throw new AppError(400, "No fields provided to update");
  }
  if (
    Object.prototype.hasOwnProperty.call(req.body, "role") &&
    req.user.role !== "ADMIN"
  ) {
    throw new AppError(403, "Only ADMIN can change a role");
  }

  validateId(req.params.id);
  const user = await userServices.updateUser(
    req.params.id,
    Object.fromEntries(entries)
  );
  if (!user) {
    throw new AppError(404, "User not found");
  }

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const user = await userServices.deleteUser(req.params.id);
  if (!user) {
    throw new AppError(404, "User not found");
  }

  res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});

module.exports = { getAllUsers, getUser, updateUser, deleteUser };
