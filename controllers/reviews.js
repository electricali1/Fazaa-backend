const mongoose = require("mongoose");
const Review = require("../models/Review");
const Task = require("../models/Task");
const Application = require("../models/Application");
const User = require("../models/User");
const createNotification = require("../utils/notify");

async function isAcceptedHelper(taskId, userId) {
  const application = await Application.exists({
    task: taskId,
    helper: userId,
    status: "accepted",
  });
  return Boolean(application);
}

async function create(req, res) {
  try {
    const { taskId } = req.params;
    const { reviewee, rating, comment } = req.body;
    const me = req.user._id;

    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(404).json({ err: "Task not found" });
    }
    const task = await Task.findById(taskId);
    if (!task || task.isDeleted) {
      return res.status(404).json({ err: "Task not found" });
    }
    if (task.status !== "done") {
      return res.status(400).json({ err: "You can only review done tasks" });
    }

    if (!mongoose.isValidObjectId(reviewee)) {
      return res.status(400).json({ err: "Choose who you are reviewing" });
    }
    if (reviewee === me) {
      return res.status(400).json({ err: "You can't review yourself" });
    }

    const ownerId = task.owner.toString();
    const ownerReviewsHelper =
      me === ownerId && (await isAcceptedHelper(task._id, reviewee));
    const helperReviewsOwner =
      reviewee === ownerId && (await isAcceptedHelper(task._id, me));

    if (!ownerReviewsHelper && !helperReviewsOwner) {
      return res.status(403).json({ err: "Not allowed" });
    }

    const review = await Review.create({
      task: task._id,
      reviewer: me,
      reviewee,
      rating,
      comment,
    });

    const user = await User.findById(reviewee);
    const newCount = user.ratingCount + 1;
    const newAvg = (user.ratingAvg * user.ratingCount + review.rating) / newCount;
    await User.updateOne(
      { _id: reviewee },
      { ratingAvg: Math.round(newAvg * 10) / 10, ratingCount: newCount }
    );

    await createNotification({
      user: reviewee,
      task: task._id,
      type: "new_review",
      message: `${req.user.username} gave you ${review.rating} stars`,
    });

    res.status(201).json(review);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ err: "You already reviewed this person for this task" });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

async function forUser(req, res) {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(404).json({ err: "User not found" });
    }

    const reviews = await Review.find({ reviewee: userId })
      .sort({ createdAt: -1 })
      .populate("reviewer", "username")
      .populate("task", "title");
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

module.exports = { create, forUser };
