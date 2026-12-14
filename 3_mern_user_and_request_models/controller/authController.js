const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const setCookie = (res, token) =>
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, age } = req.body;
    const user = await authServices.registerUser({ name, email, password, age, role: "USER" });
    const token = generateToken(user);
    setCookie(res, token);
    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: { _id: user._id, name: user.name, email: user.email, age: user.age, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const user = await authServices.findUserByEmail(req.body.email);
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    setCookie(res, generateToken(user));
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

exports.me = async (req, res) => {
  const user = await authServices.findUserById(req.user._id);
  res.status(200).json({ success: true, message: "User profile fetched successfully", data: user });
};
