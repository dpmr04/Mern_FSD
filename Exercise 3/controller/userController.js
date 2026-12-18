const mongoose = require("mongoose");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const userServices = require("../service/userServices");

const validateUserId = (id) => {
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
  validateUserId(req.params.id);
  const user = await userServices.getUserById(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: user,
  });
});

const getUserRequests = asyncHandler(async (req, res) => {
  validateUserId(req.params.id);
  const user = await userServices.getUserById(req.params.id);
  if (!user) throw new AppError(404, "User not found");

  const requests = await userServices.getRequestsForUser(req.params.id);
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: requests.length,
    data: requests,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  validateUserId(req.params.id);
  const result = await userServices.deleteUserAndRequests(req.params.id);
  if (!result) throw new AppError(404, "User not found");
  if (result.deletedRequests === null) {
    throw new AppError(403, "ADMIN account cannot be deleted");
  }

  res.status(200).json({
    success: true,
    message: "User and their requests deleted successfully",
    deletedRequests: result.deletedRequests,
  });
});

module.exports = { getAllUsers, getUser, getUserRequests, deleteUser };
