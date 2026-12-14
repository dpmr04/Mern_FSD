const mongoose = require("mongoose");

const wholeNumber = (value) => Number.isInteger(value);

const requestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be between 10,000 and 10,000,000"],
      max: [10000000, "Amount must be between 10,000 and 10,000,000"],
      validate: { validator: wholeNumber, message: "Amount must be a whole number" },
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure months is required"],
      min: [6, "Tenure months must be between 6 and 360"],
      max: [360, "Tenure months must be between 6 and 360"],
      validate: { validator: wholeNumber, message: "Tenure months must be a whole number" },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, "Purpose must be between 10 and 200 characters"],
      maxlength: [200, "Purpose must be between 10 and 200 characters"],
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    remarks: { type: String, maxlength: [300, "Remarks must be 300 characters or less"], trim: true, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
