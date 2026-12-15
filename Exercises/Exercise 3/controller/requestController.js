const mongoose = require("mongoose");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const requestServices = require("../service/requestServices");

const editableFields = new Set([
  "loanType",
  "amount",
  "tenureMonths",
  "purpose",
]);

const validateRequestId = (id) => {
  if (!/^[a-f\d]{24}$/i.test(id) || !mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid request id");
  }
};

const requireOwner = (request, user) => {
  if (request.user.toString() !== user._id.toString()) {
    throw new AppError(
      403,
      "Access denied: only the owner can edit or cancel this request"
    );
  }
};

const requirePending = (request) => {
  if (request.status !== "PENDING") {
    throw new AppError(
      409,
      `Request is already ${request.status} and cannot be changed`
    );
  }
};

const createRequest = asyncHandler(async (req, res) => {
  const request = await requestServices.createRequest({
    user: req.user._id,
    loanType: req.body && req.body.loanType,
    amount: req.body && req.body.amount,
    tenureMonths: req.body && req.body.tenureMonths,
    purpose: req.body && req.body.purpose,
  });
  res.status(201).json({
    success: true,
    message: "Request created successfully",
    data: request,
  });
});

const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await requestServices.getMyRequests(req.user._id);
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: requests.length,
    data: requests,
  });
});

const getAllRequests = asyncHandler(async (_req, res) => {
  const requests = await requestServices.getAllRequests();
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: requests.length,
    data: requests,
  });
});

const getRequest = asyncHandler(async (req, res) => {
  validateRequestId(req.params.id);
  const request = await requestServices.getPopulatedRequestById(req.params.id);
  if (!request) throw new AppError(404, "Request not found");

  if (
    req.user.role !== "ADMIN" &&
    (!request.user || request.user._id.toString() !== req.user._id.toString())
  ) {
    throw new AppError(
      403,
      "Access denied: you can only access your own requests"
    );
  }

  res.status(200).json({
    success: true,
    message: "Request fetched successfully",
    data: request,
  });
});

const updateRequest = asyncHandler(async (req, res) => {
  validateRequestId(req.params.id);
  const request = await requestServices.getRequestById(req.params.id);
  if (!request) throw new AppError(404, "Request not found");
  requireOwner(request, req.user);
  requirePending(request);

  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const keys = Object.keys(body);
  if (keys.length === 0) {
    throw new AppError(400, "No fields provided to update");
  }
  if (keys.some((key) => !editableFields.has(key))) {
    throw new AppError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
  }

  keys.forEach((key) => request.set(key, body[key]));
  await requestServices.saveRequest(request);
  res.status(200).json({
    success: true,
    message: "Request updated successfully",
    data: request,
  });
});

const cancelRequest = asyncHandler(async (req, res) => {
  validateRequestId(req.params.id);
  const request = await requestServices.getRequestById(req.params.id);
  if (!request) throw new AppError(404, "Request not found");
  requireOwner(request, req.user);
  requirePending(request);

  request.status = "CANCELLED";
  await requestServices.saveRequest(request);
  res.status(200).json({
    success: true,
    message: "Request cancelled successfully",
    data: request,
  });
});

const decideRequest = asyncHandler(async (req, res) => {
  validateRequestId(req.params.id);
  const request = await requestServices.getRequestById(req.params.id);
  if (!request) throw new AppError(404, "Request not found");
  requirePending(request);

  const { status, remarks } = req.body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new AppError(400, "Status must be APPROVED or REJECTED");
  }
  if (status === "REJECTED" && (typeof remarks !== "string" || !remarks.trim())) {
    throw new AppError(400, "Remarks are required when rejecting a request");
  }

  request.status = status;
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  if (remarks !== undefined) request.remarks = remarks;
  else request.remarks = undefined;

  await requestServices.saveRequest(request);
  res.status(200).json({
    success: true,
    message:
      status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully",
    data: request,
  });
});

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
};
