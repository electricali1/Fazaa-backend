const router = require("express").Router();
const tasksController = require("../controllers/tasks");
const applicationsController = require("../controllers/applications");
const reviewsController = require("../controllers/reviews");
const verifyToken = require("../middleware/verifyToken");

// mounted at /tasks in server.js

// public
router.get("/", tasksController.index);

// "/mine" must come BEFORE "/:taskId", otherwise Express thinks "mine" is a task id
router.get("/mine", verifyToken, tasksController.mine);
router.get("/:taskId", tasksController.show);

// logged in
router.post("/", verifyToken, tasksController.create);

// owner only (the controller checks the owner)
router.put("/:taskId", verifyToken, tasksController.update);
router.delete("/:taskId", verifyToken, tasksController.deleteTask);
router.patch("/:taskId/done", verifyToken, tasksController.markDone);

router.post("/:taskId/applications", verifyToken, applicationsController.create);
router.get("/:taskId/applications", verifyToken, applicationsController.forTask);

router.post("/:taskId/reviews", verifyToken, reviewsController.create);

module.exports = router;
