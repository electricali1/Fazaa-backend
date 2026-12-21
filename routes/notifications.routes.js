const router = require("express").Router();
const notificationsController = require("../controllers/notifications");
const verifyToken = require("../middleware/verifyToken");

router.get("/", verifyToken, notificationsController.index);
router.patch("/read-all", verifyToken, notificationsController.markAllRead);
router.patch("/:notificationId/read", verifyToken, notificationsController.markRead);

module.exports = router;
