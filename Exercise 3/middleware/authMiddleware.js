const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    throw new AppError(401, "Not authorized, please login");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(401, "Token expired, please login again");
    }
    if (error.name === "JsonWebTokenError") {
      throw new AppError(401, "Invalid token");
    }
    throw error;
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError(401, "User no longer exists");
  }
  req.user = user;
  next();
});

const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const requiredRole = roles.length === 1 ? roles[0] : "ADMIN";
    return next(
      new AppError(403, `Access denied: ${requiredRole} role required`)
    );
  }
  return next();
};

module.exports = { protect, authorizeRoles };
