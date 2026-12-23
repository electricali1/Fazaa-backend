const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    helper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    message: String,
    proposedPrice: {
      type: Number,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);

applicationSchema.index({ task: 1, helper: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;
