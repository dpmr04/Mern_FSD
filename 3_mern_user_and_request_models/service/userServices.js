const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

exports.isValidId = (id) => mongoose.isValidObjectId(id);
exports.getUsers = () => User.find().select("-password");
exports.getUserById = (id) => User.findById(id).select("-password");
exports.getRequestsForUser = (userId) => Request.find({ user: userId });
exports.deleteUserAndRequests = async (id) => {
  const result = await Request.deleteMany({ user: id });
  await User.findByIdAndDelete(id);
  return result.deletedCount;
};
