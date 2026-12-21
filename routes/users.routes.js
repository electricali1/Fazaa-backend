const router = require("express").Router();
const usersController = require("../controllers/users");
const verifyToken = require("../middleware/verifyToken");

router.get("/:userId", usersController.show);
router.put("/:userId", verifyToken, usersController.update);

module.exports = router;
