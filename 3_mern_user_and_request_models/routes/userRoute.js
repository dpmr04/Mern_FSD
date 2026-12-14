const express = require("express");
const userController = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect, authorizeRoles("ADMIN"));
router.get("/", userController.getAllUsers);
router.get("/:id/requests", userController.getUserRequests);
router.get("/:id", userController.getUserById);
router.delete("/:id", userController.deleteUser);

module.exports = router;
