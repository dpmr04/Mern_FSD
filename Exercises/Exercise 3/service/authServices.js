const User = require("../model/userSchema");

const register = async (data) => {
  const user = new User({
    name: data.name,
    email: data.email,
    password: data.password,
    age: data.age,
    role: "USER",
  });
  return user.save();
};

const findForLogin = (email) =>
  User.findOne({ email: email.trim().toLowerCase() }).select("+password");

module.exports = { register, findForLogin };
