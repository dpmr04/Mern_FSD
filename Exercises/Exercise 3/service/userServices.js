const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const getAllUsers = () => User.find().sort({ createdAt: -1 });

const getUserById = (id) => User.findById(id);

const getRequestsForUser = (id) =>
  Request.find({ user: id })
    .sort({ createdAt: -1 })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

const deleteUserAndRequests = async (id) => {
  const user = await User.findById(id);
  if (!user) return null;
  if (user.role === "ADMIN") return { user, deletedRequests: null };

  const result = await Request.deleteMany({ user: id });
  await User.deleteOne({ _id: id });
  return { user, deletedRequests: result.deletedCount };
};

module.exports = {
  getAllUsers,
  getUserById,
  getRequestsForUser,
  deleteUserAndRequests,
};
