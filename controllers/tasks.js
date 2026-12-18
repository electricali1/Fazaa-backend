const mongoose = require("mongoose");
const Task = require("../models/Task");

// the owner fields we show next to a task (never the password or email)
const OWNER_FIELDS = "username accountType companyName ratingAvg ratingCount";

// finds a task and checks that the logged-in user owns it
// returns { task } when OK, or { status, err } when something is wrong
async function findMyTask(taskId, userId) {
  if (!mongoose.isValidObjectId(taskId)) {
    return { status: 404, err: "Task not found" };
  }
  const task = await Task.findById(taskId);
  if (!task || task.isDeleted) {
    return { status: 404, err: "Task not found" };
  }
  // task.owner is an ObjectId, req.user._id is a string, so compare as strings
  if (task.owner.toString() !== userId) {
    return { status: 403, err: "Not allowed" };
  }
  return { task };
}

// the sort options the frontend can send in ?sort=
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_high: { price: -1 },
  price_low: { price: 1 },
};

// GET /tasks (public): open and full tasks
// query params: search, category, paymentType, area, sort
// example: /tasks?search=circuit&category=<id>&sort=price_high
async function index(req, res) {
  try {
    const { search, category, paymentType, area, sort } = req.query;

    // always: not deleted and still open or full
    const filter = { isDeleted: false, status: { $in: ["open", "full"] } };

    // only add a filter when the user actually sent it
    if (search) filter.$text = { $search: search }; // uses the text index on the Task model
    if (category) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({ err: "Invalid category" });
      }
      filter.category = category;
    }
    if (paymentType) filter.paymentType = paymentType;
    if (area) filter.area = area;

    // unknown or missing sort -> newest first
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

// GET /tasks/mine (logged in): tasks I posted, newest first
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

// GET /tasks/:taskId (public): one task with its owner and category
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

// POST /tasks (logged in): create a task, the owner is always me
async function create(req, res) {
  try {
    const data = { ...req.body };
    // the client can't choose these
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

// PUT /tasks/:taskId (owner only): edit a task
async function update(req, res) {
  try {
    const { task, status, err } = await findMyTask(req.params.taskId, req.user._id);
    if (err) return res.status(status).json({ err });

    const changes = { ...req.body };
    // these can't be changed here (status has its own route)
    delete changes.owner;
    delete changes.isDeleted;
    delete changes.status;

    task.set(changes);
    await task.save(); // save() runs the model validations again
    res.status(200).json(task);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

// DELETE /tasks/:taskId (owner only): soft delete
async function deleteTask(req, res) {
  try {
    const { task, status, err } = await findMyTask(req.params.taskId, req.user._id);
    if (err) return res.status(status).json({ err });

    // we keep the task in the database, we only hide it
    task.isDeleted = true;
    await task.save();
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

// PATCH /tasks/:taskId/done (owner only): mark the task as done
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
