const mongoose = require("mongoose");
const Application = require("../models/Application");
const Task = require("../models/Task");
const createNotification = require("../utils/notify");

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

    await createNotification({
      user: task.owner,
      task: task._id,
      type: "new_application",
      message: `${req.user.username} applied to "${task.title}"`,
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

async function forTask(req, res) {
  try {
    const { taskId } = req.params;
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(404).json({ err: "Task not found" });
    }

    const task = await Task.findById(taskId);
    if (!task || task.isDeleted) {
      return res.status(404).json({ err: "Task not found" });
    }
    if (task.owner.toString() !== req.user._id) {
      return res.status(403).json({ err: "Not allowed" });
    }

    const applications = await Application.find({ task: task._id })
      .sort({ createdAt: -1 })
      .populate("helper", "username ratingAvg ratingCount skills area whatsappNumber");
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function mine(req, res) {
  try {
    const applications = await Application.find({ helper: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: "task",
        select: "title price paymentType status isDeleted owner",
        populate: { path: "owner", select: "username whatsappNumber" },
      });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function findMyPendingApplication(applicationId, userId) {
  if (!mongoose.isValidObjectId(applicationId)) {
    return { status: 404, err: "Application not found" };
  }
  const application = await Application.findById(applicationId);
  if (!application) {
    return { status: 404, err: "Application not found" };
  }
  if (application.helper.toString() !== userId) {
    return { status: 403, err: "Not allowed" };
  }
  if (application.status !== "pending") {
    return { status: 400, err: "You can only change a pending application" };
  }
  return { application };
}

async function update(req, res) {
  try {
    const { application, status, err } = await findMyPendingApplication(
      req.params.applicationId,
      req.user._id
    );
    if (err) return res.status(status).json({ err });

    if (req.body.message !== undefined) {
      application.message = req.body.message;
    }
    if (req.body.proposedPrice !== undefined) {
      application.proposedPrice = req.body.proposedPrice;
    }

    await application.save();
    res.status(200).json(application);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

async function withdraw(req, res) {
  try {
    const { application, status, err } = await findMyPendingApplication(
      req.params.applicationId,
      req.user._id
    );
    if (err) return res.status(status).json({ err });

    await application.deleteOne();
    res.status(200).json({ message: "Application withdrawn" });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function findPendingApplicationForOwner(applicationId, userId) {
  if (!mongoose.isValidObjectId(applicationId)) {
    return { status: 404, err: "Application not found" };
  }
  const application = await Application.findById(applicationId).populate("task");
  if (!application || !application.task || application.task.isDeleted) {
    return { status: 404, err: "Application not found" };
  }
  if (application.task.owner.toString() !== userId) {
    return { status: 403, err: "Not allowed" };
  }
  if (application.status !== "pending") {
    return { status: 400, err: "This application is not pending" };
  }
  return { application };
}

async function accept(req, res) {
  try {
    const { application, status, err } = await findPendingApplicationForOwner(
      req.params.applicationId,
      req.user._id
    );
    if (err) return res.status(status).json({ err });

    const task = application.task;
    if (task.status !== "open") {
      return res.status(400).json({ err: "Task is full" });
    }

    application.status = "accepted";
    await application.save();

    const acceptedCount = await Application.countDocuments({
      task: task._id,
      status: "accepted",
    });
    if (acceptedCount >= task.workersNeeded) {
      task.status = "full";
      await task.save();
    }

    await createNotification({
      user: application.helper,
      task: task._id,
      type: "application_accepted",
      message: `You were accepted for "${task.title}"`,
    });

    res.status(200).json(application);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function reject(req, res) {
  try {
    const { application, status, err } = await findPendingApplicationForOwner(
      req.params.applicationId,
      req.user._id
    );
    if (err) return res.status(status).json({ err });

    application.status = "rejected";
    await application.save();

    await createNotification({
      user: application.helper,
      task: application.task._id,
      type: "application_rejected",
      message: `Your application for "${application.task.title}" was rejected`,
    });

    res.status(200).json(application);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

module.exports = { create, forTask, mine, update, withdraw, accept, reject };
