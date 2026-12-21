const router = require("express").Router();
const usersController = require("../controllers/users");
const reviewsController = require("../controllers/reviews");
const verifyToken = require("../middleware/verifyToken");

router.get("/:userId", usersController.show);
router.put("/:userId", verifyToken, usersController.update);
router.get("/:userId/reviews", reviewsController.forUser);

module.exports = router;
