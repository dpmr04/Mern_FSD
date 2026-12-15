const User = require("../model/userSchema");

const register = async (userData) => {
  const user = new User({
    name: userData.name,
    email: userData.email,
    password: userData.password,
    age: userData.age,
    role: "USER",
  });
  return user.save();
};

const findForLogin = (email) =>
  User.findOne({ email: email.trim().toLowerCase() }).select("+password");

module.exports = { register, findForLogin };
