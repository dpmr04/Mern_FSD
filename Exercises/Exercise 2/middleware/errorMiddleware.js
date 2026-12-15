const errorMiddleware = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.statusCode ? err.message : "Internal server error";
  let errors = err.errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((validationError) => validationError.message);
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
    errors = undefined;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid user id";
    errors = undefined;
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
    errors = undefined;
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
    errors = undefined;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON";
    errors = undefined;
  } else if (statusCode < 400 || statusCode > 599) {
    statusCode = 500;
    message = "Internal server error";
    errors = undefined;
  }

  if (statusCode === 500) {
    message = "Internal server error";
    errors = undefined;
  }

  const response = { success: false, message };
  if (errors) {
    response.errors = Array.isArray(errors) ? errors : [errors];
  }
  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
