const router = require("express").Router();
const authController = require("../controllers/auth");
const verifyToken = require("../middleware/verifyToken");

// mounted at /auth in server.js
router.post("/sign-up", authController.signUp);
router.post("/sign-in", authController.signIn);

// test route: only works with a valid token
router.get("/me", verifyToken, authController.me);

module.exports = router;
