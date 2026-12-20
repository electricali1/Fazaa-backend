const mongoose = require("mongoose");
const Application = require("../models/Application");
const Task = require("../models/Task");

async function create(req, res) {
  try {
    const { taskId } = req.params;
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(404).json({ err: "Task not found" });
    }

    const task = await Task.findById(taskId);
    if (!task || task.isDeleted) {
      return res.status(404).json({ err: "Task not found" });
    }
    if (task.status !== "open") {
      return res.status(400).json({ err: "Task is not open" });
    }
    if (task.owner.toString() === req.user._id) {
      return res.status(400).json({ err: "You can't apply to your own task" });
    }

    const application = await Application.create({
      task: task._id,
      helper: req.user._id,
      message: req.body.message,
      proposedPrice: req.body.proposedPrice,
    });
    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ err: "You already applied" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

module.exports = { create };
