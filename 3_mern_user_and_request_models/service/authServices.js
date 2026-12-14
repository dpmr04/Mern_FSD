const User = require("../model/userSchema");

exports.registerUser = (body) => User.create(body);
exports.findUserByEmail = (email) => User.findOne({ email: email.toLowerCase() });
exports.findUserById = (id) => User.findById(id).select("-password");
