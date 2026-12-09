const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    // the task this review is about
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    // who writes the review, and who receives it
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // the rating (1 to 5 stars) and an optional comment
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: String,
  },
  { timestamps: true },
);

// one review per person, per task, per reviewee
// (ratingAvg / ratingCount are updated in the reviews controller later)
reviewSchema.index({ task: 1, reviewer: 1, reviewee: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;
