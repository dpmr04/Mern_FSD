const express = require('express');
const userController = require('../controller/userController');

const router = express.Router();

router.route('/')
  .post(userController.addUser)
  .get(userController.getAllUsers);

router.route('/:id')
  .get(userController.getAUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;
