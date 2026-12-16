module.exports = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.statusCode ? error.message : "Internal server error";
  let errors = error.errors;

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(error.errors).map((item) => item.message);
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
    errors = undefined;
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Validation failed";
    errors = [`Invalid value for ${error.path}`];
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON";
    errors = undefined;
  } else if (!error.statusCode) {
    console.error(error);
  }

  const response = { success: false, message };
  if (errors) response.errors = Array.isArray(errors) ? errors : [errors];
  res.status(statusCode).json(response);
};
