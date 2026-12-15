const express = require("express");
const userController = require("../controller/userController");
const { authorizeRoles, protect } = require("../middleware/authMiddleware");

const router = express.Router();
const adminOnly = [protect, authorizeRoles("ADMIN")];

router.get("/", ...adminOnly, userController.getAllUsers);
router.get("/:id/requests", ...adminOnly, userController.getUserRequests);
router.get("/:id", ...adminOnly, userController.getUser);
router.delete("/:id", ...adminOnly, userController.deleteUser);

module.exports = router;
