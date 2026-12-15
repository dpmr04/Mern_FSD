function errorMiddleware(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = statusCode >= 500 ? 'Internal server error' : err.message;
  let errors = err.errors;

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Email already exists';
    errors = undefined;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((validationError) => validationError.message);
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON body';
    errors = undefined;
  }

  const response = { success: false, message };
  if (errors) {
    response.errors = Array.isArray(errors) ? errors : [errors];
  }
  res.status(statusCode).json(response);
}

module.exports = errorMiddleware;
