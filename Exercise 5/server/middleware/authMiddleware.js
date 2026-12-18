const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, "Not authorized, please login");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(401, "Token expired, please login again");
    }
    throw new AppError(401, "Invalid token");
  }

  const user = await User.findById(payload.id).select("-password");
  if (!user) throw new AppError(401, "User no longer exists");
  req.user = user;
  next();
});

function requireRole(role) {
  return (req, _res, next) => {
    if (req.user.role !== role) {
      return next(new AppError(403, `Access denied: ${role} role required`));
    }
    next();
  };
}

module.exports = { protect, requireRole };
