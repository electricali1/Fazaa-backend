const router = require("express").Router();
const applicationsController = require("../controllers/applications");
const verifyToken = require("../middleware/verifyToken");

router.get("/mine", verifyToken, applicationsController.mine);
router.put("/:applicationId", verifyToken, applicationsController.update);
router.delete("/:applicationId", verifyToken, applicationsController.withdraw);
router.patch("/:applicationId/accept", verifyToken, applicationsController.accept);
router.patch("/:applicationId/reject", verifyToken, applicationsController.reject);

module.exports = router;
