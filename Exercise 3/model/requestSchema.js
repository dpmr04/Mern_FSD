const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    loanType: {
      type: String,
      enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
      required: [true, "Loan type is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be between 10,000 and 10,000,000"],
      max: [10000000, "Amount must be between 10,000 and 10,000,000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, "Tenure must be between 6 and 360 months"],
      max: [360, "Tenure must be between 6 and 360 months"],
      validate: {
        validator: Number.isInteger,
        message: "Tenure must be a whole number",
      },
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
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "Remarks cannot exceed 300 characters"],
    },
    reviewedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
