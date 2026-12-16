const assert = require("node:assert/strict");
const { test } = require("node:test");

process.env.JWT_SECRET = "test-only-secret";

const request = require("supertest");
const { app } = require("../index");
const Request = require("../model/requestSchema");
const User = require("../model/userSchema");
const requestServices = require("../service/requestServices");

test("health endpoint returns the service status without requiring a database request", async () => {
  const response = await request(app).get("/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    status: "OK",
    message: "Server is running",
  });
});

test("unknown routes return the documented 404 response", async () => {
  const response = await request(app).get("/unknown");
  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {
    success: false,
    message: "Route not found",
  });
});

test("request schema defaults new records to private, non-deleted drafts", () => {
  const draft = new Request({
    user: "507f1f77bcf86cd799439011",
    loanType: "HOME",
    amount: 250000,
    tenureMonths: 120,
    purpose: "Purchase a first home",
  });

  assert.equal(draft.status, "DRAFT");
  assert.equal(draft.isDeleted, false);
  assert.equal(draft.submittedAt, undefined);
  assert.equal(draft.reviewedBy, undefined);
});

test("request model rejects out-of-contract loan fields", async () => {
  const invalid = new Request({
    user: "507f1f77bcf86cd799439011",
    loanType: "CAR",
    amount: 5000,
    tenureMonths: 12.5,
    purpose: "short",
  });
  let validation;
  try {
    await invalid.validate();
  } catch (error) {
    validation = error;
  }

  assert.ok(validation.errors.loanType);
  assert.ok(validation.errors.amount);
  assert.ok(validation.errors.tenureMonths);
  assert.ok(validation.errors.purpose);
});

test("user model rejects weak passwords and age below 18", async () => {
  const invalid = new User({
    name: "Test User",
    email: "test@example.com",
    password: "weakpass",
    age: 17,
  });
  let validation;
  try {
    await invalid.validate();
  } catch (error) {
    validation = error;
  }

  assert.ok(validation.errors.password);
  assert.ok(validation.errors.age);
});

test("malformed request ids use the API contract error", () => {
  assert.throws(
    () => requestServices.validateId("123"),
    (error) => error.statusCode === 400 && error.message === "Invalid request id",
  );
});
