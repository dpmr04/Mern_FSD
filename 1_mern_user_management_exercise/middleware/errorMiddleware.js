function errorMiddleware(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  if (
    error.name === 'ValidationError'
    || error.name === 'CastError'
    || (error.status === 400 && error.type === 'entity.parse.failed')
  ) {
    statusCode = 400;
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A user with this email already exists';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Internal server error';
  }

  res.status(statusCode).json({ message });
}

module.exports = errorMiddleware;
