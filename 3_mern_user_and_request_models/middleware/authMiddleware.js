const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ success: false, message: "Not authorized, please login" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: "Not authorized, please login" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Not authorized, please login" });
  }
};

exports.authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    const role = roles.join(" or ");
    return res.status(403).json({ success: false, message: `Access denied: ${role} role required` });
  }
  next();
};
