const authServices = require("../service/authServices");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const cookieOptions = require("../utils/cookieOptions");
const generateToken = require("../utils/generateToken");

const isObject = (value) => value && typeof value === "object" && !Array.isArray(value);

const register = asyncHandler(async (req, res) => {
  if (!isObject(req.body)) {
    throw new AppError(400, "Validation failed", ["Request body must be an object"]);
  }
  const user = await authServices.register(req.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await authServices.findForLogin(email);
  if (!user) throw new AppError(404, "User not found with this email");
  if (!(await user.comparePassword(password))) {
    throw new AppError(401, "Incorrect password");
  }

  res.cookie("token", generateToken(user._id), cookieOptions());
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: user,
  });
});

const logout = asyncHandler(async (_req, res) => {
  const options = cookieOptions();
  res.clearCookie("token", {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
  });
  res.status(200).json({ success: true, message: "Logged out successfully" });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
});

module.exports = { register, login, logout, me };
