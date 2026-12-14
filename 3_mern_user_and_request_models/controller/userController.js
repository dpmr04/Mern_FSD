const userServices = require("../service/userServices");
const User = require("../model/userSchema");

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getUsers();
    res.status(200).json({ success: true, message: "Users fetched successfully", data: users });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res) => {
  if (!userServices.isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  const user = await userServices.getUserById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  return res.status(200).json({ success: true, message: "User fetched successfully", data: user });
};

exports.getUserRequests = async (req, res) => {
  if (!userServices.isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  const user = await User.findById(req.params.id).select("_id");
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  const requests = await userServices.getRequestsForUser(req.params.id);
  return res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
};

exports.deleteUser = async (req, res) => {
  if (!userServices.isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  if (user.role === "ADMIN") {
    return res.status(403).json({ success: false, message: "ADMIN account cannot be deleted" });
  }
  const deletedRequests = await userServices.deleteUserAndRequests(req.params.id);
  return res.status(200).json({
    success: true,
    message: "User and their requests deleted successfully",
    deletedRequests,
  });
};
