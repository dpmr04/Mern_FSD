const User = require("../model/userSchema");

async function register({ name, email, password, age }) {
  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER",
  });
  return user;
}

function findForLogin(email) {
  return User.findOne({ email: email.trim().toLowerCase() }).select("+password");
}

module.exports = { register, findForLogin };
