const express = require("express");
const requestController = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);

router.post("/", authorizeRoles("USER"), requestController.createRequest);
router.get("/my", authorizeRoles("USER"), requestController.getMyRequests);
router.get("/", authorizeRoles("ADMIN"), requestController.getAllRequests);
router.get("/:id", requestController.getOneRequest);
router.patch("/:id/cancel", authorizeRoles("USER"), requestController.cancelRequest);
router.patch("/:id/status", authorizeRoles("ADMIN"), requestController.decideRequest);
router.patch("/:id", authorizeRoles("USER"), requestController.editRequest);

module.exports = router;
