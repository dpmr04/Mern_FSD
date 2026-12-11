const UserServices = require('../service/UserServices');

async function addUser(req, res, next) {
  try {
    const user = await UserServices.addUser(req.body);
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    next(error);
  }
}

async function getAllUsers(_req, res, next) {
  try {
    const users = await UserServices.getAllUsers();
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

async function getAUser(req, res, next) {
  try {
    const user = await UserServices.getAUser(req.params.id);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const user = await UserServices.updateUser(req.params.id, req.body);
    res.status(200).json({ message: 'User updated successfully', user });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const user = await UserServices.deleteUser(req.params.id);
    res.status(200).json({ message: 'User deleted successfully', user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
};
