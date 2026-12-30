export class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || (err.name === "ValidationError" ? 400 : 500);
  const code = err.code || (err.name === "CastError" ? "INVALID_ID" : "SERVER_ERROR");

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  }

  let message = err.message || "Something went wrong";
  if (err.name === "CastError") {
    message = "Invalid resource identifier";
  } else if (err.code === 11000) {
    message = "An account with this email already exists";
  } else if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Internal server error. Please try again later.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
  });
};
