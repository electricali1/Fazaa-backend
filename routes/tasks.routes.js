const router = require("express").Router();
const tasksController = require("../controllers/tasks");
const applicationsController = require("../controllers/applications");
const reviewsController = require("../controllers/reviews");
const verifyToken = require("../middleware/verifyToken");


router.get("/", tasksController.index);

router.get("/mine", verifyToken, tasksController.mine);
router.get("/:taskId", tasksController.show);

router.post("/", verifyToken, tasksController.create);

router.put("/:taskId", verifyToken, tasksController.update);
router.delete("/:taskId", verifyToken, tasksController.deleteTask);
router.patch("/:taskId/done", verifyToken, tasksController.markDone);

router.post("/:taskId/applications", verifyToken, applicationsController.create);
router.get("/:taskId/applications", verifyToken, applicationsController.forTask);

router.post("/:taskId/reviews", verifyToken, reviewsController.create);

module.exports = router;
