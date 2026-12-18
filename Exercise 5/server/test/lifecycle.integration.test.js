const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { test } = require("node:test");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "test-only-workflow-secret";
process.env.JWT_EXPIRES_IN = "1d";
const request = require("supertest");
const { app } = require("../index");
const User = require("../model/userSchema");
const LoanRequest = require("../model/requestSchema");

const userDetails = (email) => ({
  name: "Workflow User",
  email,
  password: "StrongPass!23",
  age: 30,
});

async function registerAndLogin(agent, email) {
  const registered = await agent
    .post("/api/auth/register")
    .send(userDetails(email))
    .expect(201);
  await agent
    .post("/api/auth/login")
    .send({ email, password: "StrongPass!23" })
    .expect(200);
  return registered.body.data;
}

async function createDraft(agent, extra = {}) {
  const response = await agent
    .post("/api/requests")
    .send({
      loanType: "HOME",
      amount: 250000,
      tenureMonths: 120,
      purpose: "Purchase a first home",
      ...extra,
    })
    .expect(201);
  return response.body.data;
}

test("authenticated users and admins complete guarded request lifecycle", { timeout: 30000 }, async () => {
  const database = `mern_fsd_ex5_test_${randomUUID().replace(/-/g, "")}`;
  process.env.MONGO_URI = `mongodb://127.0.0.1:27017/${database}`;
  await mongoose.connect(process.env.MONGO_URI);

  try {
    const userAgent = request.agent(app);
    const otherAgent = request.agent(app);
    const adminAgent = request.agent(app);
    const owner = await registerAndLogin(userAgent, "owner@example.test");
    const other = await registerAndLogin(otherAgent, "other@example.test");
    const admin = await User.create({
      ...userDetails("admin@example.test"),
      role: "ADMIN",
    });
    await adminAgent
      .post("/api/auth/login")
      .send({ email: "admin@example.test", password: "StrongPass!23" })
      .expect(200);

    await adminAgent
      .post("/api/requests")
      .send({ loanType: "HOME", amount: 10000, tenureMonths: 6, purpose: "A valid purpose" })
      .expect(403)
      .expect(({ body }) => assert.equal(body.message, "Access denied: USER role required"));
    await userAgent.post("/api/requests")
      .send({
        loanType: "HOME",
        amount: "not-a-number",
        tenureMonths: 6,
        purpose: "A valid purpose",
      })
      .expect(400)
      .expect(({ body }) => assert.equal(body.message, "Validation failed"));

    const draft = await createDraft(userAgent, {
      user: admin._id,
      status: "APPROVED",
    });
    assert.equal(draft.status, "DRAFT");
    assert.equal(String(draft.user._id), String(owner._id));

    await adminAgent.get("/api/requests").expect(200).expect(({ body }) => {
      assert.equal(body.count, 0);
    });
    await adminAgent.get(`/api/requests/${draft._id}`)
      .expect(404)
      .expect(({ body }) => assert.equal(body.message, "Request not found"));
    await otherAgent.get(`/api/requests/${draft._id}`)
      .expect(403)
      .expect(({ body }) => {
        assert.equal(body.message, "Access denied: you can only access your own requests");
      });
    await otherAgent.patch(`/api/requests/${draft._id}/submit`)
      .expect(403)
      .expect(({ body }) => {
        assert.equal(
          body.message,
          "Access denied: only the owner can edit, submit, cancel or discard this request",
        );
      });

    await userAgent.patch(`/api/requests/${draft._id}`)
      .send({ amount: 300000 })
      .expect(200)
      .expect(({ body }) => {
        assert.equal(body.message, "Draft updated successfully");
        assert.equal(body.data.amount, 300000);
      });
    await userAgent.patch(`/api/requests/${draft._id}`)
      .send({ status: "APPROVED" })
      .expect(400)
      .expect(({ body }) => {
        assert.equal(body.message, "Only loanType, amount, tenureMonths and purpose can be edited");
      });
    await userAgent.patch(`/api/requests/${draft._id}`)
      .send({})
      .expect(400)
      .expect(({ body }) => assert.equal(body.message, "No fields provided to update"));

    await userAgent.patch(`/api/requests/${draft._id}/submit`)
      .expect(200)
      .expect(({ body }) => {
        assert.equal(body.message, "Request submitted successfully");
        assert.equal(body.data.status, "PENDING");
        assert.ok(body.data.submittedAt);
      });
    await userAgent.patch(`/api/requests/${draft._id}/submit`)
      .expect(409)
      .expect(({ body }) => assert.equal(body.message, "Only DRAFT requests can be submitted"));
    await userAgent.patch(`/api/requests/${draft._id}`)
      .send({ amount: 350000 })
      .expect(409)
      .expect(({ body }) => assert.equal(body.message, "Only DRAFT requests can be edited"));
    await userAgent.delete(`/api/requests/${draft._id}`)
      .expect(409)
      .expect(({ body }) => assert.equal(body.message, "Only DRAFT requests can be discarded"));
    await userAgent.patch(`/api/requests/${draft._id}/status`)
      .send({ status: "APPROVED" })
      .expect(403)
      .expect(({ body }) => assert.equal(body.message, "Access denied: ADMIN role required"));
    await adminAgent.get("/api/requests").expect(200).expect(({ body }) => {
      assert.equal(body.count, 1);
      assert.equal(body.data[0].user.email, owner.email);
      assert.equal(Object.hasOwn(body.data[0].user, "password"), false);
    });
    await otherAgent.patch(`/api/requests/${draft._id}/cancel`)
      .expect(403)
      .expect(({ body }) => {
        assert.equal(
          body.message,
          "Access denied: only the owner can edit, submit, cancel or discard this request",
        );
      });

    await userAgent.patch(`/api/requests/${draft._id}/cancel`)
      .expect(200)
      .expect(({ body }) => {
        assert.equal(body.message, "Request cancelled successfully");
        assert.equal(body.data.status, "CANCELLED");
      });
    await userAgent.patch(`/api/requests/${draft._id}/cancel`)
      .expect(409)
      .expect(({ body }) => assert.equal(body.message, "Only PENDING requests can be cancelled"));

    const rejected = await createDraft(userAgent);
    await userAgent.patch(`/api/requests/${rejected._id}/submit`).expect(200);
    await adminAgent.patch(`/api/requests/${rejected._id}/status`)
      .send({ status: "REJECTED" })
      .expect(400)
      .expect(({ body }) => {
        assert.equal(body.message, "Remarks are required when rejecting a request");
      });
    await adminAgent.patch(`/api/requests/${rejected._id}/status`)
      .send({ status: "REJECTED", remarks: "Income documents are incomplete." })
      .expect(200)
      .expect(({ body }) => {
        assert.equal(body.message, "Request rejected successfully");
        assert.equal(body.data.reviewedBy.email, admin.email);
        assert.equal(body.data.remarks, "Income documents are incomplete.");
        assert.ok(body.data.reviewedAt);
      });

    const approved = await createDraft(userAgent);
    await userAgent.patch(`/api/requests/${approved._id}/submit`).expect(200);
    await adminAgent.patch(`/api/requests/${approved._id}/status`)
      .send({ status: "APPROVED" })
      .expect(200)
      .expect(({ body }) => assert.equal(body.data.status, "APPROVED"));
    await adminAgent.patch(`/api/requests/${approved._id}/status`)
      .send({ status: "REJECTED", remarks: "Already decided" })
      .expect(409)
      .expect(({ body }) => {
        assert.equal(body.message, "Only PENDING requests can be approved or rejected");
      });
    await userAgent.patch(`/api/requests/${approved._id}/cancel`)
      .expect(409)
      .expect(({ body }) => assert.equal(body.message, "Only PENDING requests can be cancelled"));

    const discarded = await createDraft(userAgent);
    await userAgent.delete(`/api/requests/${discarded._id}`)
      .expect(200)
      .expect(({ body }) => assert.equal(body.message, "Draft discarded successfully"));
    const storedDiscard = await LoanRequest.findById(discarded._id);
    assert.equal(storedDiscard.isDeleted, true);
    assert.ok(storedDiscard.deletedAt);
    await userAgent.get(`/api/requests/${discarded._id}`)
      .expect(404)
      .expect(({ body }) => assert.equal(body.message, "Request not found"));
    await userAgent.get("/api/requests/my").expect(200).expect(({ body }) => {
      assert.equal(body.data.some((item) => item._id === discarded._id), false);
    });

    await userAgent.get("/api/requests/123")
      .expect(400)
      .expect(({ body }) => assert.equal(body.message, "Invalid request id"));
    await userAgent.post("/api/auth/logout").expect(200);
    await userAgent.get("/api/auth/me")
      .expect(401)
      .expect(({ body }) => assert.equal(body.message, "Not authorized, please login"));
  } finally {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
