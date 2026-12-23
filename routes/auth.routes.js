const router = require("express").Router();
const authController = require("../controllers/auth");
const verifyToken = require("../middleware/verifyToken");

router.post("/sign-up", authController.signUp);
router.post("/sign-in", authController.signIn);

router.get("/me", verifyToken, authController.me);

module.exports = router;
