const Request = require("../model/requestSchema");

const populateRequestUsers = (query) =>
  query
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

const createRequest = (data) => new Request(data).save();

const getMyRequests = (userId) =>
  populateRequestUsers(
    Request.find({ user: userId }).sort({ createdAt: -1 })
  );

const getAllRequests = () =>
  populateRequestUsers(Request.find().sort({ createdAt: -1 }));

const getRequestById = (id) => Request.findById(id);

const getPopulatedRequestById = (id) =>
  populateRequestUsers(Request.findById(id));

const saveRequest = (request) => request.save();

const deleteRequestsForUser = (userId) => Request.deleteMany({ user: userId });

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  getPopulatedRequestById,
  saveRequest,
};
