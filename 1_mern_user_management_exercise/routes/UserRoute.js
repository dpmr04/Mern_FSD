const express = require('express');
const Usercontroller = require('../controller/Usercontroller');

const router = express.Router();

router.post('/', Usercontroller.addUser);
router.get('/', Usercontroller.getAllUsers);
router.get('/:id', Usercontroller.getAUser);
router.put('/:id', Usercontroller.updateUser);
router.patch('/:id', Usercontroller.updateUser);
router.delete('/:id', Usercontroller.deleteUser);

module.exports = router;
