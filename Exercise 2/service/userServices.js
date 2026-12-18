const User = require("../model/userSchema");

const getAllUsers = () => User.find();

const getUserById = (id) => User.findById(id);

const updateUser = async (id, fields) => {
  const user = await User.findById(id);
  if (!user) {
    return null;
  }

  Object.entries(fields).forEach(([field, value]) => {
    user.set(field, value);
  });
  return user.save();
};

const deleteUser = (id) => User.findByIdAndDelete(id);

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
