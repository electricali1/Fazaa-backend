const router = require("express").Router();
const categoriesController = require("../controllers/categories");

// mounted at /categories in server.js (public, no token needed)
router.get("/", categoriesController.index);

module.exports = router;
