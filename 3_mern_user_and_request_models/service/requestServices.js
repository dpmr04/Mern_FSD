const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

exports.isValidId = (id) => mongoose.isValidObjectId(id);

exports.createRequest = (userId, body) =>
  Request.create({
    user: userId,
    loanType: body.loanType,
    amount: body.amount,
    tenureMonths: body.tenureMonths,
    purpose: body.purpose,
  });

exports.getMyRequests = (userId) => Request.find({ user: userId });
exports.getAllRequests = () => Request.find().populate("user", "name email role");
exports.findRequestById = (id) => Request.findById(id);
exports.getPopulatedRequest = (id) =>
  Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
