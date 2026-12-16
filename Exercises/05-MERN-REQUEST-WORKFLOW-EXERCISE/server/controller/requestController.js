const requestServices = require("../service/requestServices");
const asyncHandler = require("../utils/asyncHandler");

const create = asyncHandler(async (req, res) => {
  const request = await requestServices.createDraft(req.user, req.body);
  res.status(201).json({
    success: true,
    message: "Draft created successfully",
    data: request,
  });
});

const listMine = asyncHandler(async (req, res) => {
  const requests = await requestServices.listMine(req.user);
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: requests.length,
    data: requests,
  });
});

const listAll = asyncHandler(async (_req, res) => {
  const requests = await requestServices.listAll();
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: requests.length,
    data: requests,
  });
});

const getOne = asyncHandler(async (req, res) => {
  const request = await requestServices.getOne(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: "Request fetched successfully",
    data: request,
  });
});

const edit = asyncHandler(async (req, res) => {
  const request = await requestServices.editDraft(req.params.id, req.user, req.body);
  res.status(200).json({
    success: true,
    message: "Draft updated successfully",
    data: request,
  });
});

const submit = asyncHandler(async (req, res) => {
  const result = await requestServices.transitionDraft(req.params.id, req.user, "submit");
  res.status(200).json({ success: true, message: result.message, data: result.request });
});

const discard = asyncHandler(async (req, res) => {
  const result = await requestServices.transitionDraft(req.params.id, req.user, "discard");
  res.status(200).json({ success: true, message: result.message, data: result.request });
});

const cancel = asyncHandler(async (req, res) => {
  const request = await requestServices.cancel(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: "Request cancelled successfully",
    data: request,
  });
});

const decide = asyncHandler(async (req, res) => {
  const result = await requestServices.decide(req.params.id, req.user, req.body);
  res.status(200).json({ success: true, message: result.message, data: result.request });
});

module.exports = { create, listMine, listAll, getOne, edit, submit, discard, cancel, decide };
