const express = require("express");
const requestController = require("../controller/requestController");
const { authorizeRoles, protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("USER"),
  requestController.createRequest
);
router.get(
  "/my",
  protect,
  authorizeRoles("USER"),
  requestController.getMyRequests
);
router.get(
  "/",
  protect,
  authorizeRoles("ADMIN"),
  requestController.getAllRequests
);
router.patch(
  "/:id/cancel",
  protect,
  requestController.cancelRequest
);
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("ADMIN"),
  requestController.decideRequest
);
router.patch("/:id", protect, requestController.updateRequest);
router.get("/:id", protect, requestController.getRequest);

module.exports = router;
