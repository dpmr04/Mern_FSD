const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const AppError = require("../utils/appError");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const SAFE_POPULATE = [
  { path: "user", select: "name email role" },
  { path: "reviewedBy", select: "name email" },
];

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid request id");
}

async function findVisible(id, viewer) {
  validateId(id);
  const request = await Request.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!request) throw new AppError(404, "Request not found");
  if (viewer.role === "ADMIN" && request.status === "DRAFT") {
    throw new AppError(404, "Request not found");
  }
  if (viewer.role === "USER" && !request.user.equals(viewer._id)) {
    throw new AppError(403, "Access denied: you can only access your own requests");
  }
  return request;
}

async function findForOwnerAction(id, user) {
  validateId(id);
  const request = await Request.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!request) throw new AppError(404, "Request not found");
  if (user.role === "ADMIN" && request.status === "DRAFT") {
    throw new AppError(404, "Request not found");
  }
  requireOwner(request, user);
  return request;
}

function requireOwner(request, user) {
  if (!request.user.equals(user._id)) {
    throw new AppError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request",
    );
  }
}

async function populated(request) {
  await request.populate(SAFE_POPULATE);
  return request;
}

async function createDraft(user, body = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) body = {};
  const request = await Request.create({
    user: user._id,
    loanType: body.loanType,
    amount: body.amount,
    tenureMonths: body.tenureMonths,
    purpose: body.purpose,
  });
  return populated(request);
}

async function listMine(user) {
  const requests = await Request.find({
    user: user._id,
    isDeleted: { $ne: true },
  })
    .populate(SAFE_POPULATE)
    .sort({ createdAt: -1 });
  return requests;
}

async function listAll() {
  return Request.find({
    isDeleted: { $ne: true },
    status: { $ne: "DRAFT" },
  })
    .populate(SAFE_POPULATE)
    .sort({ createdAt: -1 });
}

async function getOne(id, viewer) {
  const request = await findVisible(id, viewer);
  return populated(request);
}

async function editDraft(id, user, body) {
  const request = await findForOwnerAction(id, user);
  if (request.status !== "DRAFT") {
    throw new AppError(409, "Only DRAFT requests can be edited");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "No fields provided to update");
  }
  const keys = Object.keys(body);
  if (keys.some((key) => !EDITABLE_FIELDS.includes(key))) {
    throw new AppError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited",
    );
  }
  if (!keys.length) throw new AppError(400, "No fields provided to update");

  const updated = await Request.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true }, status: "DRAFT", user: user._id },
    { $set: body },
    { returnDocument: "after", runValidators: true },
  );
  if (!updated) throw new AppError(409, "Only DRAFT requests can be edited");
  return populated(updated);
}

async function transitionDraft(id, user, action) {
  const request = await findForOwnerAction(id, user);
  const messageByAction = {
    submit: ["Only DRAFT requests can be submitted", "Request submitted successfully"],
    discard: ["Only DRAFT requests can be discarded", "Draft discarded successfully"],
  };
  const [conflictMessage, successMessage] = messageByAction[action];
  if (request.status !== "DRAFT") throw new AppError(409, conflictMessage);

  const update =
    action === "submit"
      ? { $set: { status: "PENDING", submittedAt: new Date() } }
      : { $set: { isDeleted: true, deletedAt: new Date() } };
  const changed = await Request.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true }, status: "DRAFT", user: user._id },
    update,
    { returnDocument: "after", runValidators: true },
  );
  if (!changed) throw new AppError(409, conflictMessage);
  return { request: await populated(changed), message: successMessage };
}

async function cancel(id, user) {
  const request = await findForOwnerAction(id, user);
  if (request.status !== "PENDING") {
    throw new AppError(409, "Only PENDING requests can be cancelled");
  }
  const changed = await Request.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true }, status: "PENDING", user: user._id },
    { $set: { status: "CANCELLED" } },
    { returnDocument: "after" },
  );
  if (!changed) throw new AppError(409, "Only PENDING requests can be cancelled");
  return populated(changed);
}

async function decide(id, admin, body = {}) {
  const request = await findVisible(id, admin);
  if (request.status !== "PENDING") {
    throw new AppError(409, "Only PENDING requests can be approved or rejected");
  }

  const { status, remarks } =
    body && typeof body === "object" && !Array.isArray(body) ? body : {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new AppError(400, "Status must be APPROVED or REJECTED");
  }
  const cleanRemarks = typeof remarks === "string" ? remarks.trim() : "";
  if (status === "REJECTED" && !cleanRemarks) {
    throw new AppError(400, "Remarks are required when rejecting a request");
  }
  if (cleanRemarks.length > 300) {
    throw new AppError(400, "Validation failed", ["Remarks must not exceed 300 characters"]);
  }

  const fields = {
    status,
    reviewedBy: admin._id,
    reviewedAt: new Date(),
  };
  if (remarks !== undefined) fields.remarks = cleanRemarks;
  const changed = await Request.findOneAndUpdate(
    { _id: id, isDeleted: { $ne: true }, status: "PENDING" },
    { $set: fields },
    { returnDocument: "after", runValidators: true },
  );
  if (!changed) {
    throw new AppError(409, "Only PENDING requests can be approved or rejected");
  }
  return {
    request: await populated(changed),
    message: status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully",
  };
}

module.exports = {
  createDraft,
  listMine,
  listAll,
  getOne,
  editDraft,
  transitionDraft,
  cancel,
  decide,
  validateId,
};
