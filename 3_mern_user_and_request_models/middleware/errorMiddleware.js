const mongoose = require("mongoose");

const validationErrors = (error) =>
  Object.values(error.errors).map((item) => item.message);

exports.errorMiddleware = (error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validationErrors(error),
    });
  }
  if (error.code === 11000) {
    return res.status(400).json({ success: false, message: "Email already exists" });
  }
  console.error(error);
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Internal server error",
  });
};
