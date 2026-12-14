const requestServices = require("../service/requestServices");

const lockedMessage = (status) =>
  `Request is already ${status} and cannot be changed`;

exports.createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createRequest(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequests(req.user._id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequests();
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOneRequest = async (req, res) => {
  if (!requestServices.isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid request id" });
  }
  const request = await requestServices.findRequestById(req.params.id);
  if (!request) return res.status(404).json({ success: false, message: "Request not found" });
  if (req.user.role !== "ADMIN" && !request.user.equals(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Access denied: you can only access your own requests",
    });
  }
  const populated = await requestServices.getPopulatedRequest(req.params.id);
  return res.status(200).json({
    success: true,
    message: "Request fetched successfully",
    data: populated,
  });
};

exports.editRequest = async (req, res, next) => {
  try {
    if (!requestServices.isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid request id" });
    }
    const request = await requestServices.findRequestById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (!request.user.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Access denied: only the owner can edit or cancel this request",
      });
    }
    if (request.status !== "PENDING") {
      return res.status(409).json({ success: false, message: lockedMessage(request.status) });
    }
    const keys = Object.keys(req.body);
    if (keys.length === 0) {
      return res.status(400).json({ success: false, message: "No fields provided to update" });
    }
    const allowed = ["loanType", "amount", "tenureMonths", "purpose"];
    if (keys.some((key) => !allowed.includes(key))) {
      return res.status(400).json({
        success: false,
        message: "Only loanType, amount, tenureMonths and purpose can be edited",
      });
    }
    keys.forEach((key) => {
      request[key] = req.body[key];
    });
    await request.save();
    return res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelRequest = async (req, res) => {
  if (!requestServices.isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid request id" });
  }
  const request = await requestServices.findRequestById(req.params.id);
  if (!request) return res.status(404).json({ success: false, message: "Request not found" });
  if (!request.user.equals(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Access denied: only the owner can edit or cancel this request",
    });
  }
  if (request.status !== "PENDING") {
    return res.status(409).json({ success: false, message: lockedMessage(request.status) });
  }
  request.status = "CANCELLED";
  await request.save();
  return res.status(200).json({
    success: true,
    message: "Request cancelled successfully",
    data: { _id: request._id, status: request.status },
  });
};

exports.decideRequest = async (req, res, next) => {
  try {
    if (!requestServices.isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid request id" });
    }
    const request = await requestServices.findRequestById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    if (request.status !== "PENDING") {
      return res.status(409).json({ success: false, message: lockedMessage(request.status) });
    }
    const status = req.body.status;
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be APPROVED or REJECTED" });
    }
    if (status === "REJECTED" && !req.body.remarks) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request",
      });
    }
    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (req.body.remarks !== undefined) request.remarks = req.body.remarks;
    await request.save();
    return res.status(200).json({
      success: true,
      message: status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully",
      data: {
        _id: request._id,
        status: request.status,
        reviewedBy: request.reviewedBy,
        remarks: request.remarks,
        reviewedAt: request.reviewedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
