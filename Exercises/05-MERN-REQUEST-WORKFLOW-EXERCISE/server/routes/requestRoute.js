const express = require("express");
const requestController = require("../controller/requestController");
const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.post("/", requireRole("USER"), requestController.create);
router.get("/my", requireRole("USER"), requestController.listMine);
router.get("/", requireRole("ADMIN"), requestController.listAll);
router.get("/:id", requestController.getOne);
router.patch("/:id", requestController.edit);
router.patch("/:id/submit", requestController.submit);
router.delete("/:id", requestController.discard);
router.patch("/:id/cancel", requestController.cancel);
router.patch("/:id/status", requireRole("ADMIN"), requestController.decide);

module.exports = router;
