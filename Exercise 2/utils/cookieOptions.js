const getMaxAge = (expiresIn = "1d") => {
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  if (!match || Number(match[1]) <= 0) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration such as 1d or 10s");
  }

  const unitMilliseconds = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return Number(match[1]) * unitMilliseconds[match[2]];
};

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: getMaxAge(process.env.JWT_EXPIRES_IN),
});

module.exports = { cookieOptions, getMaxAge };
