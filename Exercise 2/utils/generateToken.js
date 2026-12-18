const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  const { JWT_SECRET, JWT_EXPIRES_IN = "1d" } = process.env;
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }

  return jwt.sign({ id: userId.toString() }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

module.exports = generateToken;
