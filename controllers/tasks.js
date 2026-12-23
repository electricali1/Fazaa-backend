const mongoose = require("mongoose");
const Task = require("../models/Task");

const OWNER_FIELDS = "username accountType companyName ratingAvg ratingCount";

async function findMyTask(taskId, userId) {
  if (!mongoose.isValidObjectId(taskId)) {
    return { status: 404, err: "Task not found" };
  }
  const task = await Task.findById(taskId);
  if (!task || task.isDeleted) {
    return { status: 404, err: "Task not found" };
  }
  if (task.owner.toString() !== userId) {
    return { status: 403, err: "Not allowed" };
  }
  return { task };
}

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_high: { price: -1 },
  price_low: { price: 1 },
};

async function index(req, res) {
  try {
    const { search, category, paymentType, area, sort } = req.query;

    const filter = { isDeleted: false, status: { $in: ["open", "full"] } };

    if (search) filter.$text = { $search: search };
    if (category) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({ err: "Invalid category" });
      }
      filter.category = category;
    }
    if (paymentType) filter.paymentType = paymentType;
    if (area) filter.area = area;

    const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const tasks = await Task.find(filter)
      .sort(sortBy)
      .populate("owner", OWNER_FIELDS)
      .populate("category", "name");
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function mine(req, res) {
  try {
    const tasks = await Task.find({ owner: req.user._id, isDeleted: false })
      .sort({ createdAt: -1 })
      .populate("category", "name");
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function show(req, res) {
  try {
    const { taskId } = req.params;
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(404).json({ err: "Task not found" });
    }
    const task = await Task.findById(taskId)
      .populate("owner", OWNER_FIELDS)
      .populate("category", "name");
    if (!task || task.isDeleted) {
      return res.status(404).json({ err: "Task not found" });
    }
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function create(req, res) {
  try {
    const data = { ...req.body };
    delete data.isDeleted;
    delete data.status;
    data.owner = req.user._id;

    const task = await Task.create(data);
    res.status(201).json(task);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

async function update(req, res) {
  try {
    const { task, status, err } = await findMyTask(req.params.taskId, req.user._id);
    if (err) return res.status(status).json({ err });

    const changes = { ...req.body };
    delete changes.owner;
    delete changes.isDeleted;
    delete changes.status;

    task.set(changes);
    await task.save();
    res.status(200).json(task);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

async function deleteTask(req, res) {
  try {
    const { task, status, err } = await findMyTask(req.params.taskId, req.user._id);
    if (err) return res.status(status).json({ err });

    task.isDeleted = true;
    await task.save();
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function markDone(req, res) {
  try {
    const { task, status, err } = await findMyTask(req.params.taskId, req.user._id);
    if (err) return res.status(status).json({ err });

    task.status = "done";
    await task.save();
    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

module.exports = { index, mine, show, create, update, deleteTask, markDone };
