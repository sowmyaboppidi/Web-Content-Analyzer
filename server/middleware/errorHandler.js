export default function errorHandler(err, req, res, next) {
  // Log error for debugging
  console.error('Error:', err.message);
  if (err.stack && process.env.NODE_ENV === 'development') {
    console.error('Stack:', err.stack);
  }

  // Default error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = null;

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  } else if (err.name === 'ScraperError') {
    statusCode = err.statusCode || 500;
    message = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  } else if (err.code === 'ECONNABORTED') {
    statusCode = 408;
    message = 'Request timeout';
  } else if (err.code === 'ENOTFOUND') {
    statusCode = 404;
    message = 'Domain not found';
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'An unexpected error occurred';
    details = null;
  } else if (err.details) {
    details = err.details;
  }

  // Send error response
  const response = {
    error: message,
  };

  if (details) {
    response.details = details;
  }

  res.status(statusCode).json(response);
}
