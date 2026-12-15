const getMaxAge = (expiresIn = "1d") => {
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  if (!match || Number(match[1]) <= 0) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration such as 1d or 10s");
  }

  const milliseconds = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return Number(match[1]) * milliseconds[match[2]];
};

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: getMaxAge(process.env.JWT_EXPIRES_IN),
});

module.exports = { cookieOptions, getMaxAge };
