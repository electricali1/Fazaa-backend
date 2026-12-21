const mongoose = require("mongoose");
const Review = require("../models/Review");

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

module.exports = { forUser };
